const express = require('express');
const multer = require('multer');
const pool = require('../config/db');
const { requireRole } = require('../middleware/roleAuth');
const FileProcessor = require('../services/fileProcessor');
const EnhancedGeminiService = require('../services/enhancedGeminiService');

const router = express.Router();
const geminiService = new EnhancedGeminiService();

// Configure multer for bulk uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Get all candidates with filtering
router.get('/candidates', requireRole('recruiter'), async (req, res) => {
  try {
    const { 
      minScore, 
      maxScore, 
      careerLevel, 
      skills, 
      status,
      minSkillMatch,
      minJobMatch,
      roleFit,
      customFilters,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT 
        ra.id,
        ra.user_id as user_id,
        COALESCE(ra.candidate_name, u.name) as candidate_name,
        COALESCE(ra.candidate_email, u.email) as candidate_email,
        ra.file_name,
        ra.overall_score,
        ra.summary,
        ra.career_level,
        ra.status,
        ra.gemini_response,
        ra.created_at,
        ra.skill_match_percentage,
        ra.experience_relevance_percentage,
        ra.resume_quality_score,
        ra.job_description_match_percentage,
        ra.project_relevance_score,
        ra.role_fit_classification,
        ra.dynamic_attributes,
        rs.rating as my_rating,
        rs.notes as my_notes,
        rs.shortlisted_at
      FROM resume_analysis ra
      JOIN userdata u ON ra.user_id = u.id
      LEFT JOIN recruiter_shortlist rs ON ra.id = rs.analysis_id AND rs.recruiter_id = $1
      WHERE (u.role = 'candidate' OR ra.user_id = $1)
    `;

    const params = [req.user.userId];
    let paramIndex = 2;

    // Apply filters
    if (minScore) {
      query += ` AND CAST(SPLIT_PART(ra.overall_score, '/', 1) AS FLOAT) >= $${paramIndex}`;
      params.push(parseFloat(minScore));
      paramIndex++;
    }

    if (maxScore) {
      query += ` AND CAST(SPLIT_PART(ra.overall_score, '/', 1) AS FLOAT) <= $${paramIndex}`;
      params.push(parseFloat(maxScore));
      paramIndex++;
    }

    if (careerLevel) {
      query += ` AND ra.career_level = $${paramIndex}`;
      params.push(careerLevel);
      paramIndex++;
    }

    if (status) {
      query += ` AND ra.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (minSkillMatch) {
      query += ` AND ra.skill_match_percentage >= $${paramIndex}`;
      params.push(parseFloat(minSkillMatch));
      paramIndex++;
    }

    if (minJobMatch) {
      query += ` AND ra.job_description_match_percentage >= $${paramIndex}`;
      params.push(parseFloat(minJobMatch));
      paramIndex++;
    }

    if (roleFit) {
      query += ` AND ra.role_fit_classification = $${paramIndex}`;
      params.push(roleFit);
      paramIndex++;
    }

    if (customFilters) {
      try {
        const parsedCustomFilters = JSON.parse(customFilters);
        parsedCustomFilters.forEach(filter => {
          if (filter.field && filter.value) {
            query += ` AND ra.gemini_response::text ILIKE $${paramIndex}`;
            params.push(`%${filter.value}%`);
            paramIndex++;
          }
        });
      } catch (err) {
        console.error('Failed to parse customFilters:', err);
      }
    }

    // Skills filtering (search in gemini_response JSON)
    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      query += ` AND (`;
      skillsArray.forEach((skill, index) => {
        if (index > 0) query += ` OR `;
        query += `ra.gemini_response::text ILIKE $${paramIndex}`;
        params.push(`%${skill}%`);
        paramIndex++;
      });
      query += `)`;
    }

    // Sorting
    const allowedSortFields = ['created_at', 'overall_score', 'career_level'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ra.${sortField} ${order}`;

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) 
      FROM resume_analysis ra
      JOIN userdata u ON ra.user_id = u.id
      WHERE u.role = 'candidate'
    `;
    const countResult = await pool.query(countQuery);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch candidates',
      error: error.message
    });
  }
});

// Shortlist a candidate
router.post('/shortlist/:analysisId', requireRole('recruiter'), async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { rating, notes } = req.body;

    const result = await pool.query(
      `INSERT INTO recruiter_shortlist (recruiter_id, analysis_id, rating, notes)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (recruiter_id, analysis_id) 
       DO UPDATE SET rating = $3, notes = $4, shortlisted_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [req.user.userId, analysisId, rating, notes]
    );

    // Update resume status
    await pool.query(
      `UPDATE resume_analysis SET status = 'shortlisted' WHERE id = $1`,
      [analysisId]
    );

    res.json({
      success: true,
      message: 'Candidate shortlisted successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error shortlisting candidate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to shortlist candidate',
      error: error.message
    });
  }
});

// Remove from shortlist
router.delete('/shortlist/:analysisId', requireRole('recruiter'), async (req, res) => {
  try {
    const { analysisId } = req.params;

    await pool.query(
      `DELETE FROM recruiter_shortlist 
       WHERE recruiter_id = $1 AND analysis_id = $2`,
      [req.user.userId, analysisId]
    );

    // Update resume status back to reviewed
    await pool.query(
      `UPDATE resume_analysis SET status = 'reviewed' WHERE id = $1`,
      [analysisId]
    );

    res.json({
      success: true,
      message: 'Candidate removed from shortlist'
    });
  } catch (error) {
    console.error('Error removing from shortlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from shortlist',
      error: error.message
    });
  }
});

// Get shortlisted candidates
router.get('/shortlisted', requireRole('recruiter'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        ra.id,
        ra.user_id as user_id,
        COALESCE(ra.candidate_name, u.name) as candidate_name,
        COALESCE(ra.candidate_email, u.email) as candidate_email,
        ra.file_name,
        ra.overall_score,
        ra.summary,
        ra.career_level,
        ra.gemini_response,
        rs.rating,
        rs.notes,
        rs.shortlisted_at,
        ra.skill_match_percentage,
        ra.experience_relevance_percentage,
        ra.resume_quality_score,
        ra.job_description_match_percentage,
        ra.project_relevance_score,
        ra.role_fit_classification,
        ra.dynamic_attributes
      FROM recruiter_shortlist rs
      JOIN resume_analysis ra ON rs.analysis_id = ra.id
      JOIN userdata u ON ra.user_id = u.id
      WHERE rs.recruiter_id = $1
      ORDER BY rs.shortlisted_at DESC`,
      [req.user.userId]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching shortlisted candidates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shortlisted candidates',
      error: error.message
    });
  }
});

// Bulk upload resumes (for recruiters collecting candidate resumes)
router.post('/bulk-upload', requireRole('recruiter'), upload.array('resumes', 100), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const results = [];
    const errors = [];
    const processedFiles = new Set(); // To avoid processing the same file multiple times if accidentally sent

    for (const file of req.files) {
      // Create a unique key for the file to prevent duplicate processing in the same request
      const fileKey = `${file.originalname}-${file.size}`;
      if (processedFiles.has(fileKey)) {
        console.log(`Skipping duplicate file in request: ${file.originalname}`);
        continue;
      }
      processedFiles.add(fileKey);

      try {
        FileProcessor.validateFile(file);
        const extractedText = await FileProcessor.extractTextFromFile(file);
        
        if (!extractedText || extractedText.trim().length === 0) {
          errors.push({ fileName: file.originalname, error: 'Could not extract text' });
          continue;
        }

        const analysis = await geminiService.analyzeResumeEnhanced(extractedText);

        // Create anonymous candidate entry or link to existing
        const result = await pool.query(
          `INSERT INTO resume_analysis 
           (user_id, file_name, file_data, file_type, gemini_response, overall_score, summary, career_level, candidate_name, candidate_email, status, skill_match_percentage, experience_relevance_percentage, resume_quality_score, job_description_match_percentage, project_relevance_score, role_fit_classification, dynamic_attributes) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'reviewed', $11, $12, $13, $14, $15, $16, $17) 
           RETURNING id`,
          [
            req.user.userId,
            file.originalname,
            file.buffer,
            file.mimetype,
            JSON.stringify(analysis),
            analysis.overallScore || 'N/A',
            analysis.summary || '',
            analysis.careerLevel || 'unknown',
            analysis.candidateName || null,
            analysis.candidateEmail || null,
            analysis.skillMatchPercentage || 0,
            analysis.experienceRelevancePercentage || 0,
            analysis.resumeQualityScore || 0,
            analysis.jobDescriptionMatchPercentage || 0,
            analysis.projectRelevanceScore || 0,
            analysis.roleFitClassification || 'Other',
            JSON.stringify(analysis.dynamicAttributes || {})
          ]
        );

        results.push({
          fileName: file.originalname,
          analysisId: result.rows[0].id,
          score: analysis.overallScore,
          candidateName: analysis.candidateName,
          candidateEmail: analysis.candidateEmail
        });
      } catch (error) {
        errors.push({ fileName: file.originalname, error: error.message });
      }
    }

    res.json({
      success: true,
      message: `Processed ${results.length} resumes successfully`,
      results,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Bulk upload failed',
      error: error.message
    });
  }
});

// Delete a resume analysis
router.delete('/analysis/:id', requireRole('recruiter'), async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ DELETE REQUEST: Recruiter ${req.user.userId} attempting to delete analysis ${id}`);
    
    // Recruiters can delete resumes they uploaded OR resumes belonging to candidates
    const result = await pool.query(
      `DELETE FROM resume_analysis 
       WHERE id = $1 AND (user_id = $2 OR EXISTS (SELECT 1 FROM userdata u WHERE u.id = resume_analysis.user_id AND u.role = 'candidate'))
       RETURNING *`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      console.log(`❌ DELETE FAILED: Analysis ${id} not found or recruiter ${req.user.userId} unauthorized`);
      return res.status(404).json({
        success: false,
        message: 'Analysis not found or access denied'
      });
    }

    console.log(`✅ DELETE SUCCESS: Analysis ${id} deleted`);
    res.json({
      success: true,
      message: 'Analysis deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting analysis:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete analysis',
      error: error.message
    });
  }
});

module.exports = router;
