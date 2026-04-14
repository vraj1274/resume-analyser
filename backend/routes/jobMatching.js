const express = require('express');
const router = express.Router();
const jobMatchingService = require('../services/jobMatchingService');
const authMiddleware = require('../middleware/auth');
const pool = require('../config/db');

// Get job matches for a resume analysis
router.get('/matches/:analysisId', authMiddleware, async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { limit = 10 } = req.query;

    // Verify the analysis belongs to the user or user is recruiter
    const analysisCheck = await pool.query(
      `SELECT ra.*, u.role as user_role 
       FROM resume_analysis ra 
       JOIN userdata u ON ra.user_id = u.id 
       WHERE ra.id = $1 AND (ra.user_id = $2 OR $3 = 'recruiter')`,
      [analysisId, req.user.userId, req.user.role]
    );

    if (analysisCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Resume analysis not found or access denied'
      });
    }

    const matches = await jobMatchingService.findJobMatches(analysisId, parseInt(limit));

    res.json({
      success: true,
      data: matches
    });

  } catch (error) {
    console.error('Error getting job matches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to find job matches',
      error: error.message
    });
  }
});

// Get career progression recommendations
router.get('/career-progression/:analysisId', authMiddleware, async (req, res) => {
  try {
    const { analysisId } = req.params;

    // Verify access
    const analysisCheck = await pool.query(
      `SELECT ra.* FROM resume_analysis ra 
       WHERE ra.id = $1 AND (ra.user_id = $2 OR $3 = 'recruiter')`,
      [analysisId, req.user.userId, req.user.role]
    );

    if (analysisCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Resume analysis not found or access denied'
      });
    }

    const progression = await jobMatchingService.getCareerProgression(analysisId);

    res.json({
      success: true,
      data: progression
    });

  } catch (error) {
    console.error('Error getting career progression:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get career progression',
      error: error.message
    });
  }
});

// Get market intelligence for a job title
router.get('/market-intelligence', authMiddleware, async (req, res) => {
  try {
    const { jobTitle, location } = req.query;

    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Job title is required'
      });
    }

    const intelligence = await jobMatchingService.getMarketIntelligence(jobTitle, location);

    res.json({
      success: true,
      data: intelligence
    });

  } catch (error) {
    console.error('Error getting market intelligence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get market intelligence',
      error: error.message
    });
  }
});

// Create or update job posting (for recruiters)
router.post('/job-postings', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can create job postings'
      });
    }

    const {
      title,
      description,
      company_name,
      location,
      job_type = 'full-time',
      salary_min,
      salary_max,
      currency = 'USD',
      remote_allowed = false,
      required_skills = [],
      preferred_skills = [],
      nice_to_have_skills = [],
      experience_level,
      industry,
      department
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }

    const result = await pool.query(
      `INSERT INTO job_postings 
       (recruiter_id, title, description, company_name, location, job_type, 
        salary_min, salary_max, currency, remote_allowed, required_skills, 
        preferred_skills, nice_to_have_skills, experience_level, industry, department) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) 
       RETURNING *`,
      [
        req.user.userId, title, description, company_name, location, job_type,
        salary_min, salary_max, currency, remote_allowed, required_skills,
        preferred_skills, nice_to_have_skills, experience_level, industry, department
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Job posting created successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Error creating job posting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job posting',
      error: error.message
    });
  }
});

// Get job postings (with optional filtering)
router.get('/job-postings', authMiddleware, async (req, res) => {
  try {
    const { 
      industry, 
      location, 
      experience_level, 
      job_type, 
      remote_allowed,
      skills,
      limit = 20,
      offset = 0 
    } = req.query;

    let query = `
      SELECT jp.*, jc.name as category_name 
      FROM job_postings jp 
      LEFT JOIN job_categories jc ON jp.industry = jc.name 
      WHERE jp.status = 'active'
    `;
    
    const params = [];
    let paramCount = 0;

    if (industry) {
      paramCount++;
      query += ` AND LOWER(jp.industry) LIKE LOWER($${paramCount})`;
      params.push(`%${industry}%`);
    }

    if (location) {
      paramCount++;
      query += ` AND (LOWER(jp.location) LIKE LOWER($${paramCount}) OR jp.remote_allowed = true)`;
      params.push(`%${location}%`);
    }

    if (experience_level) {
      paramCount++;
      query += ` AND LOWER(jp.experience_level) = LOWER($${paramCount})`;
      params.push(experience_level);
    }

    if (job_type) {
      paramCount++;
      query += ` AND jp.job_type = $${paramCount}`;
      params.push(job_type);
    }

    if (remote_allowed === 'true') {
      query += ` AND jp.remote_allowed = true`;
    }

    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      paramCount++;
      query += ` AND (jp.required_skills && $${paramCount} OR jp.preferred_skills && $${paramCount})`;
      params.push(skillsArray);
    }

    query += ` ORDER BY jp.created_at DESC`;
    
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(parseInt(limit));
    
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(parseInt(offset));

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: result.rows.length
      }
    });

  } catch (error) {
    console.error('Error getting job postings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job postings',
      error: error.message
    });
  }
});

// Get job categories
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM job_categories ORDER BY name`
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Error getting job categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job categories',
      error: error.message
    });
  }
});

// Get skills database
router.get('/skills', authMiddleware, async (req, res) => {
  try {
    const { category, search, limit = 50 } = req.query;

    let query = `SELECT * FROM skills_database WHERE 1=1`;
    const params = [];
    let paramCount = 0;

    if (category) {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }

    if (search) {
      paramCount++;
      query += ` AND LOWER(skill_name) LIKE LOWER($${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY popularity_score DESC, market_demand DESC`;
    
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(parseInt(limit));

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Error getting skills:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get skills',
      error: error.message
    });
  }
});

// Get saved job matches for a user
router.get('/saved-matches', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT jm.*, jp.title, jp.company_name, jp.location, jp.salary_min, jp.salary_max,
              ra.file_name, ra.created_at as analysis_date
       FROM job_matches jm
       JOIN job_postings jp ON jm.job_posting_id = jp.id
       JOIN resume_analysis ra ON jm.analysis_id = ra.id
       WHERE ra.user_id = $1
       ORDER BY jm.match_score DESC, jm.created_at DESC`,
      [req.user.userId]
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Error getting saved matches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get saved matches',
      error: error.message
    });
  }
});

module.exports = router;

// Get candidates matching a specific job posting (for recruiters)
router.get('/job/:jobId/candidates', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can access candidate matches'
      });
    }

    const { jobId } = req.params;
    const { limit = 10 } = req.query;

    // Verify job posting exists and belongs to recruiter
    const jobCheck = await pool.query(
      `SELECT * FROM job_postings WHERE id = $1 AND recruiter_id = $2`,
      [jobId, req.user.userId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found or access denied'
      });
    }

    // Get candidates with matches for this job, sorted by match score
    const result = await pool.query(
      `SELECT
         jm.*,
         ra.id as analysis_id,
         ra.candidate_name,
         ra.candidate_email,
         ra.file_name,
         ra.overall_score,
         ra.gemini_response,
         ra.summary,
         ra.career_level,
         ra.created_at as analysis_date
       FROM job_matches jm
       JOIN resume_analysis ra ON jm.analysis_id = ra.id
       WHERE jm.job_posting_id = $1
       ORDER BY jm.match_score DESC, jm.created_at DESC
       LIMIT $2`,
      [jobId, parseInt(limit)]
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Error getting candidates for job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get candidates for job',
      error: error.message
    });
  }
});
