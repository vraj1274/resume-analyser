const pool = require('../config/db');

class JobMatchingService {
  
  /**
   * Find suitable jobs for a candidate based on their resume analysis
   */
  async findJobMatches(analysisId, limit = 10) {
    try {
      // Get candidate's analysis data
      const analysisResult = await pool.query(
        `SELECT ra.*, u.name as candidate_name, u.email as candidate_email 
         FROM resume_analysis ra 
         JOIN userdata u ON ra.user_id = u.id 
         WHERE ra.id = $1`,
        [analysisId]
      );

      if (analysisResult.rows.length === 0) {
        throw new Error('Resume analysis not found');
      }

      const analysis = analysisResult.rows[0];
      const geminiResponse = typeof analysis.gemini_response === 'string' 
        ? JSON.parse(analysis.gemini_response) 
        : analysis.gemini_response;

      // Extract candidate skills and experience
      const candidateSkills = this.extractSkills(geminiResponse);
      const candidateExperience = this.extractExperienceYears(geminiResponse);
      const candidateLevel = analysis.career_level || 'entry';

      // Find matching jobs
      const jobsResult = await pool.query(
        `SELECT jp.*, jc.name as category_name 
         FROM job_postings jp 
         LEFT JOIN job_categories jc ON jp.industry = jc.name 
         WHERE jp.status = 'active' 
         ORDER BY jp.created_at DESC 
         LIMIT $1`,
        [limit * 2] // Get more jobs to filter and rank
      );

      const jobs = jobsResult.rows;
      const jobMatches = [];

      // Calculate match scores for each job
      for (const job of jobs) {
        const matchData = await this.calculateJobMatch(
          candidateSkills,
          candidateExperience,
          candidateLevel,
          job,
          geminiResponse
        );

        if (matchData.matchScore >= 30) { // Only include jobs with decent match
          jobMatches.push({
            ...job,
            ...matchData
          });
        }
      }

      // Sort by match score and limit results
      jobMatches.sort((a, b) => b.matchScore - a.matchScore);
      const topMatches = jobMatches.slice(0, limit);

      // Save matches to database for future reference
      await this.saveJobMatches(analysisId, topMatches);

      return {
        candidateProfile: {
          name: analysis.candidate_name,
          email: analysis.candidate_email,
          careerLevel: candidateLevel,
          skills: candidateSkills,
          experienceYears: candidateExperience
        },
        matches: topMatches,
        totalFound: jobMatches.length
      };

    } catch (error) {
      console.error('Error finding job matches:', error);
      throw error;
    }
  }

  /**
   * Calculate match score between candidate and job
   */
  async calculateJobMatch(candidateSkills, candidateExperience, candidateLevel, job, geminiResponse) {
    const requiredSkills = job.required_skills || [];
    const preferredSkills = job.preferred_skills || [];
    const niceToHaveSkills = job.nice_to_have_skills || [];

    // Skills matching
    const matchingSkills = candidateSkills.filter(skill => 
      requiredSkills.some(req => req.toLowerCase().includes(skill.toLowerCase())) ||
      preferredSkills.some(pref => pref.toLowerCase().includes(skill.toLowerCase()))
    );

    const missingRequiredSkills = requiredSkills.filter(skill => 
      !candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
    );

    const missingPreferredSkills = preferredSkills.filter(skill => 
      !candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
    );

    // Calculate scores
    const skillsMatchScore = this.calculateSkillsScore(candidateSkills, requiredSkills, preferredSkills);
    const experienceScore = this.calculateExperienceScore(candidateExperience, job.experience_level);
    const levelScore = this.calculateLevelScore(candidateLevel, job.experience_level);

    // Overall match score (weighted average)
    const matchScore = Math.round(
      skillsMatchScore * 0.5 + 
      experienceScore * 0.3 + 
      levelScore * 0.2
    );

    // Generate skill gap analysis
    const skillGapAnalysis = await this.generateSkillGapAnalysis(
      candidateSkills,
      requiredSkills,
      preferredSkills,
      job.title
    );

    // Generate recommendation
    const recommendation = this.generateJobRecommendation(
      matchScore,
      matchingSkills,
      missingRequiredSkills,
      job
    );

    return {
      matchScore,
      skillsMatchScore,
      experienceScore,
      levelScore,
      matchingSkills,
      missingRequiredSkills,
      missingPreferredSkills,
      skillGapAnalysis,
      recommendation,
      salaryFitScore: this.calculateSalaryFit(geminiResponse, job),
      locationFitScore: 85 // Default for now, can be enhanced with location preferences
    };
  }

  /**
   * Calculate skills matching score
   */
  calculateSkillsScore(candidateSkills, requiredSkills, preferredSkills) {
    if (requiredSkills.length === 0) return 100;

    const requiredMatches = requiredSkills.filter(skill => 
      candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
    ).length;

    const preferredMatches = preferredSkills.filter(skill => 
      candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
    ).length;

    const requiredScore = (requiredMatches / requiredSkills.length) * 100;
    const preferredBonus = preferredSkills.length > 0 ? (preferredMatches / preferredSkills.length) * 20 : 0;

    return Math.min(100, Math.round(requiredScore + preferredBonus));
  }

  /**
   * Calculate experience score
   */
  calculateExperienceScore(candidateYears, jobExperienceLevel) {
    const experienceMap = {
      'entry': { min: 0, max: 2 },
      'junior': { min: 1, max: 3 },
      'mid': { min: 2, max: 5 },
      'senior': { min: 4, max: 8 },
      'lead': { min: 6, max: 12 },
      'executive': { min: 8, max: 20 }
    };

    const jobExp = experienceMap[jobExperienceLevel?.toLowerCase()] || { min: 0, max: 10 };
    
    if (candidateYears >= jobExp.min && candidateYears <= jobExp.max) {
      return 100;
    } else if (candidateYears < jobExp.min) {
      return Math.max(0, (candidateYears / jobExp.min) * 80);
    } else {
      // Overqualified but still good
      return Math.max(70, 100 - ((candidateYears - jobExp.max) * 5));
    }
  }

  /**
   * Calculate career level score
   */
  calculateLevelScore(candidateLevel, jobExperienceLevel) {
    const levelHierarchy = ['entry', 'junior', 'mid', 'senior', 'lead', 'executive'];
    const candidateIndex = levelHierarchy.indexOf(candidateLevel?.toLowerCase()) || 0;
    const jobIndex = levelHierarchy.indexOf(jobExperienceLevel?.toLowerCase()) || 0;

    const diff = Math.abs(candidateIndex - jobIndex);
    
    if (diff === 0) return 100;
    if (diff === 1) return 85;
    if (diff === 2) return 70;
    return 50;
  }

  /**
   * Generate skill gap analysis with learning recommendations
   */
  async generateSkillGapAnalysis(candidateSkills, requiredSkills, preferredSkills, jobTitle) {
    const missingRequired = requiredSkills.filter(skill => 
      !candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
    );

    const missingPreferred = preferredSkills.filter(skill => 
      !candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
    );

    // Get skill market data
    const skillsData = await pool.query(
      `SELECT skill_name, category, market_demand, popularity_score 
       FROM skills_database 
       WHERE skill_name = ANY($1)`,
      [missingRequired.concat(missingPreferred)]
    );

    const skillsMap = {};
    skillsData.rows.forEach(skill => {
      skillsMap[skill.skill_name] = skill;
    });

    return {
      criticalGaps: missingRequired.map(skill => ({
        skill,
        priority: 'high',
        marketDemand: skillsMap[skill]?.market_demand || 50,
        learningPath: this.generateLearningPath(skill, jobTitle),
        estimatedLearningTime: this.estimateLearningTime(skill)
      })),
      improvementAreas: missingPreferred.map(skill => ({
        skill,
        priority: 'medium',
        marketDemand: skillsMap[skill]?.market_demand || 50,
        learningPath: this.generateLearningPath(skill, jobTitle),
        estimatedLearningTime: this.estimateLearningTime(skill)
      })),
      strengthAreas: candidateSkills.slice(0, 5).map(skill => ({
        skill,
        marketValue: skillsMap[skill]?.popularity_score || 70
      }))
    };
  }

  /**
   * Generate learning path for a skill
   */
  generateLearningPath(skill, jobTitle) {
    const learningPaths = {
      'JavaScript': ['FreeCodeCamp JavaScript Course', 'MDN Web Docs', 'JavaScript.info', 'Build projects'],
      'Python': ['Python.org Tutorial', 'Codecademy Python', 'Real Python', 'Practice on LeetCode'],
      'React': ['React Official Docs', 'React Tutorial', 'Build React Projects', 'Learn React Hooks'],
      'SQL': ['W3Schools SQL', 'SQLBolt', 'Practice on HackerRank', 'Learn database design'],
      'AWS': ['AWS Free Tier', 'AWS Training', 'Cloud Practitioner Cert', 'Hands-on Labs'],
      'Machine Learning': ['Coursera ML Course', 'Kaggle Learn', 'Scikit-learn docs', 'Build ML projects']
    };

    return learningPaths[skill] || [
      `Search for "${skill}" courses on Coursera/Udemy`,
      `Read official ${skill} documentation`,
      `Practice ${skill} on coding platforms`,
      `Build projects using ${skill}`
    ];
  }

  /**
   * Estimate learning time for a skill
   */
  estimateLearningTime(skill) {
    const timeEstimates = {
      'JavaScript': '2-3 months',
      'Python': '2-3 months',
      'React': '1-2 months',
      'SQL': '3-4 weeks',
      'AWS': '2-4 months',
      'Machine Learning': '4-6 months',
      'Communication': '1-2 months',
      'Leadership': '3-6 months'
    };

    return timeEstimates[skill] || '1-3 months';
  }

  /**
   * Generate job recommendation text
   */
  generateJobRecommendation(matchScore, matchingSkills, missingSkills, job) {
    if (matchScore >= 80) {
      return `Excellent match! You have ${matchingSkills.length} key skills for this ${job.title} role. ${missingSkills.length > 0 ? `Consider learning ${missingSkills.slice(0, 2).join(', ')} to become an even stronger candidate.` : 'You meet all the requirements!'}`;
    } else if (matchScore >= 60) {
      return `Good match for this ${job.title} position. You have ${matchingSkills.length} relevant skills. Focus on developing ${missingSkills.slice(0, 3).join(', ')} to increase your chances.`;
    } else if (matchScore >= 40) {
      return `Potential match with some skill gaps. You have ${matchingSkills.length} matching skills for this ${job.title} role. Consider this as a growth opportunity and work on ${missingSkills.slice(0, 2).join(', ')}.`;
    } else {
      return `This ${job.title} role requires significant skill development. Focus on learning ${missingSkills.slice(0, 3).join(', ')} before applying.`;
    }
  }

  /**
   * Calculate salary fit score
   */
  calculateSalaryFit(geminiResponse, job) {
    // This is a simplified calculation
    // In a real app, you'd have more sophisticated salary analysis
    if (!job.salary_min || !job.salary_max) return 75; // Default if no salary info
    
    const avgSalary = (job.salary_min + job.salary_max) / 2;
    const experienceLevel = geminiResponse.careerLevel || 'entry';
    
    // Simple salary expectations based on level
    const expectedSalary = {
      'entry': 50000,
      'junior': 65000,
      'mid': 85000,
      'senior': 110000,
      'lead': 140000,
      'executive': 180000
    }[experienceLevel] || 70000;

    const ratio = avgSalary / expectedSalary;
    
    if (ratio >= 0.9 && ratio <= 1.3) return 100;
    if (ratio >= 0.7 && ratio <= 1.5) return 85;
    if (ratio >= 0.5 && ratio <= 2.0) return 70;
    return 50;
  }

  /**
   * Extract skills from gemini response
   */
  extractSkills(geminiResponse) {
    const skills = [];
    
    if (geminiResponse.skills) {
      if (Array.isArray(geminiResponse.skills)) {
        skills.push(...geminiResponse.skills);
      } else if (typeof geminiResponse.skills === 'object') {
        if (geminiResponse.skills.technical) skills.push(...geminiResponse.skills.technical);
        if (geminiResponse.skills.soft) skills.push(...geminiResponse.skills.soft);
      }
    }
    
    if (geminiResponse.technicalSkills) skills.push(...geminiResponse.technicalSkills);
    if (geminiResponse.softSkills) skills.push(...geminiResponse.softSkills);
    
    return [...new Set(skills)]; // Remove duplicates
  }

  /**
   * Extract experience years from gemini response
   */
  extractExperienceYears(geminiResponse) {
    if (geminiResponse.experience?.totalYears) {
      const years = geminiResponse.experience.totalYears.toString().match(/\d+/);
      return years ? parseInt(years[0]) : 0;
    }
    
    if (geminiResponse.experience?.years) {
      const years = geminiResponse.experience.years.toString().match(/\d+/);
      return years ? parseInt(years[0]) : 0;
    }
    
    return 0;
  }

  /**
   * Save job matches to database
   */
  async saveJobMatches(analysisId, matches) {
    try {
      // Clear existing matches
      await pool.query('DELETE FROM job_matches WHERE analysis_id = $1', [analysisId]);
      
      // Insert new matches
      for (const match of matches) {
        await pool.query(
          `INSERT INTO job_matches 
           (analysis_id, job_posting_id, match_score, matching_skills, missing_skills, 
            skill_gap_analysis, salary_fit_score, location_fit_score, experience_fit_score, overall_recommendation) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            analysisId,
            match.id,
            match.matchScore,
            match.matchingSkills,
            match.missingRequiredSkills,
            JSON.stringify(match.skillGapAnalysis),
            match.salaryFitScore,
            match.locationFitScore,
            match.experienceScore,
            match.recommendation
          ]
        );
      }
    } catch (error) {
      console.error('Error saving job matches:', error);
    }
  }

  /**
   * Get career progression recommendations
   */
  async getCareerProgression(analysisId) {
    try {
      const analysisResult = await pool.query(
        `SELECT * FROM resume_analysis WHERE id = $1`,
        [analysisId]
      );

      if (analysisResult.rows.length === 0) {
        throw new Error('Resume analysis not found');
      }

      const analysis = analysisResult.rows[0];
      const geminiResponse = typeof analysis.gemini_response === 'string' 
        ? JSON.parse(analysis.gemini_response) 
        : analysis.gemini_response;

      const currentLevel = analysis.career_level || 'entry';
      const candidateSkills = this.extractSkills(geminiResponse);

      // Find career paths from current level
      const pathsResult = await pool.query(
        `SELECT * FROM career_paths 
         WHERE LOWER(from_role) LIKE $1 OR LOWER(from_role) LIKE $2
         ORDER BY typical_salary_increase_percent DESC`,
        [`%${currentLevel}%`, `%${geminiResponse.suitableRoles?.[0] || ''}%`]
      );

      const careerPaths = pathsResult.rows.map(path => {
        const missingSkills = path.required_skills.filter(skill => 
          !candidateSkills.some(cSkill => cSkill.toLowerCase().includes(skill.toLowerCase()))
        );

        const readinessScore = Math.max(0, 100 - (missingSkills.length * 20));

        return {
          ...path,
          missingSkills,
          readinessScore,
          timeToReady: this.calculateTimeToReady(missingSkills),
          learningPlan: missingSkills.map(skill => ({
            skill,
            learningPath: this.generateLearningPath(skill, path.to_role),
            estimatedTime: this.estimateLearningTime(skill)
          }))
        };
      });

      return {
        currentRole: geminiResponse.suitableRoles?.[0] || `${currentLevel} level professional`,
        currentLevel,
        careerPaths: careerPaths.slice(0, 5), // Top 5 paths
        skillsInventory: candidateSkills
      };

    } catch (error) {
      console.error('Error getting career progression:', error);
      throw error;
    }
  }

  /**
   * Calculate time to be ready for a role
   */
  calculateTimeToReady(missingSkills) {
    if (missingSkills.length === 0) return 'Ready now';
    if (missingSkills.length <= 2) return '3-6 months';
    if (missingSkills.length <= 4) return '6-12 months';
    return '1-2 years';
  }

  /**
   * Get market intelligence for a job title
   */
  async getMarketIntelligence(jobTitle, location = null) {
    try {
      let query = `SELECT * FROM market_intelligence WHERE LOWER(job_title) LIKE LOWER($1)`;
      let params = [`%${jobTitle}%`];

      if (location) {
        query += ` AND LOWER(location) LIKE LOWER($2)`;
        params.push(`%${location}%`);
      }

      query += ` ORDER BY demand_score DESC LIMIT 5`;

      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error getting market intelligence:', error);
      throw error;
    }
  }
}

module.exports = new JobMatchingService();