const express = require('express');
const multer = require('multer');
const pool = require('../config/db');
const { getResumeFile } = require('../models/fileModel');
const FileProcessor = require('../services/fileProcessor');
const EnhancedGeminiService = require('../services/enhancedGeminiService');

const AnalysisSchema = require('../models/analysisSchema');
const authMiddleware = require('../middleware/auth');
const { saveResumeAnalysis, getResumeAnalysesByUser } = require('../models/resumeAnalysisModel');
const { authenticateToken } = require('../middleware');
const { requireRole } = require('../middleware/roleAuth');
const analyticsService = require('../services/analyticsService');

const router = express.Router();
const analysisSchema = new AnalysisSchema();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Initialize Enhanced Gemini service
const geminiService = new EnhancedGeminiService();


// Upload and analyze resumes (Protected route - requires authentication)
router.post('/upload', authMiddleware, upload.array('resumes', 100), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded. Please select resume files.',
        error: 'NO_FILES'
      });
    }

    const results = [];
    const errors = [];

    for (const file of req.files) {
      try {
        // Validate file
        FileProcessor.validateFile(file);

        // Extract text from uploaded file
        const extractedText = await FileProcessor.extractTextFromFile(file);

        if (!extractedText || extractedText.trim().length === 0) {
          errors.push({ fileName: file.originalname, error: 'Could not extract text' });
          continue;
        }

        // Analyze resume using Enhanced Gemini API
        const analysis = await geminiService.analyzeResumeEnhanced(extractedText);

        // Add heuristic analytics
        const heuristicAnalysis = analyticsService.analyze(extractedText);
        analysis.personalityAnalysis = heuristicAnalysis.personality_analysis;
        analysis.sectionStrength = heuristicAnalysis.section_strength;

        // Extract key fields
        const overallScore = analysis.overallScore || 'N/A';
        const summary = analysis.summary || '';
        const careerLevel = analysis.careerLevel || 'unknown';
        const skillMatchPercentage = analysis.skillMatchPercentage || 0;
        const experienceRelevancePercentage = analysis.experienceRelevancePercentage || 0;
        const resumeQualityScore = analysis.resumeQualityScore || 0;
        const jobDescriptionMatchPercentage = analysis.jobDescriptionMatchPercentage || 0;
        const projectRelevanceScore = analysis.projectRelevanceScore || 0;
        const roleFitClassification = analysis.roleFitClassification || 'Other';
        const dynamicAttributes = analysis.dynamicAttributes || {};

        // Save resume and analysis to database
        const dbResult = await pool.query(
          `INSERT INTO resume_analysis 
           (user_id, file_name, file_data, file_type, gemini_response, overall_score, summary, career_level, candidate_name, candidate_email, status,
            skill_match_percentage, experience_relevance_percentage, resume_quality_score, job_description_match_percentage, project_relevance_score, role_fit_classification, dynamic_attributes) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'reviewed', $11, $12, $13, $14, $15, $16, $17) 
           RETURNING id, file_name, file_type, gemini_response, overall_score, summary, career_level, candidate_name, candidate_email, created_at`,
          [
            req.user.userId,
            file.originalname,
            file.buffer,
            file.mimetype,
            JSON.stringify(analysis),
            overallScore,
            summary,
            careerLevel,
            analysis.candidateName || null,
            analysis.candidateEmail || null,
            skillMatchPercentage,
            experienceRelevancePercentage,
            resumeQualityScore,
            jobDescriptionMatchPercentage,
            projectRelevanceScore,
            roleFitClassification,
            JSON.stringify(dynamicAttributes)
          ]
        );

        const saved = dbResult.rows[0];

        // Generate and save recommendations
        const recommendations = await geminiService.generateRecommendations(analysis);

        if (recommendations.length > 0) {
          for (const rec of recommendations) {
            await pool.query(
              `INSERT INTO resume_recommendations 
               (analysis_id, recommendation_type, recommendation_text, priority) 
               VALUES ($1, $2, $3, $4)`,
              [saved.id, rec.type, JSON.stringify(rec), rec.priority]
            );
          }
        }

        // AUTO-GENERATE JOB MATCHES - New Feature
        try {
          const jobMatchingService = require('../services/jobMatchingService');
          const jobMatches = await jobMatchingService.findJobMatches(saved.id, 5);
          console.log(`✅ Generated ${jobMatches.matches?.length || 0} job matches for analysis ${saved.id}`);
        } catch (jobMatchError) {
          console.warn('⚠️ Job matching failed (non-critical):', jobMatchError.message);
        }

        results.push({
          id: saved.id,
          fileName: saved.file_name,
          fileType: saved.file_type,
          geminiResponse: saved.gemini_response,
          overallScore: saved.overall_score,
          summary: saved.summary,
          careerLevel: saved.career_level,
          createdAt: saved.created_at,
          recommendations: recommendations
        });
      } catch (fileError) {
        console.error(`Error processing file ${file.originalname}:`, fileError);
        errors.push({ fileName: file.originalname, error: fileError.message });
      }
    }

    res.json({
      success: true,
      message: `Processed ${results.length} resumes successfully`,
      data: results,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('===== ANALYSIS ERROR =====');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    console.error('Status:', error.status);
    console.error('Stack:', error.stack);
    console.error('==========================');

    // Log detailed information about the request
    console.log('File details:', req.file?.originalname);

    // Handle specific error types
    if (error.message.includes('Unsupported file type')) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported file type. Please upload PDF, DOCX, or TXT files only.',
        error: 'UNSUPPORTED_FILE_TYPE'
      });
    }

    if (error.message.includes('File size')) {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Please upload a file smaller than 10MB.',
        error: 'FILE_TOO_LARGE'
      });
    }

    // Handle Gemini API specific errors
    if (error.message.includes('GEMINI_API_KEY') || error.message.includes('API key') || error.message.includes('invalid API')) {
      return res.status(500).json({
        success: false,
        message: 'Server API key configuration error. The Gemini API key may be invalid or expired.',
        error: 'API_KEY_ERROR',
        details: 'Contact administrator to verify GEMINI_API_KEY in server configuration'
      });
    }

    if (error.message.includes('quota') || error.message.includes('RESOURCE_EXHAUSTED')) {
      return res.status(503).json({
        success: false,
        message: 'API quota exceeded. Please try again in a few moments.',
        error: 'API_QUOTA_EXCEEDED'
      });
    }

    if (error.message.includes('authentication failed') || error.message.includes('UNAUTHENTICATED')) {
      return res.status(500).json({
        success: false,
        message: 'API authentication failed. The Gemini API key may be invalid.',
        error: 'API_AUTHENTICATION_ERROR'
      });
    }

    if (error.message.includes('Network error') || error.message.includes('ECONNREFUSED')) {
      return res.status(503).json({
        success: false,
        message: 'Unable to reach the analysis service. Please try again later.',
        error: 'SERVICE_UNAVAILABLE'
      });
    }

    // Return more detailed error information
    res.status(500).json({
      success: false,
      message: 'Failed to analyze resume. Please try again later.',
      error: error.message || 'ANALYSIS_FAILED',
      // Only include details in development mode
      ...(process.env.NODE_ENV === 'development' && { details: error.stack })
    });
  }
});

// Download a resume file
router.get('/download/:id', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const resumeId = req.params.id;

    // Query the database directly
    const result = await pool.query(
      'SELECT file_data, file_name, file_type FROM resume_analysis WHERE id = $1 AND user_id = $2',
      [resumeId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'File not found or access denied'
      });
    }

    const file = result.rows[0];

    // Set response headers
    res.setHeader('Content-Type', file.file_type);
    res.setHeader('Content-Disposition', `attachment; filename="${file.file_name}"`);

    // Convert Buffer to proper format if needed
    const fileData = file.file_data instanceof Buffer
      ? file.file_data
      : Buffer.from(file.file_data);

    // Send the file
    res.send(fileData);

  } catch (error) {
    console.error('Error downloading file:', error);
    console.error('Error details:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to download file',
      error: error.message
    });
  }
});

// Get all resume analyses for the logged-in user
router.get('/user', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    console.log('Fetching analyses for user:', userId);

    const query = `
      SELECT 
        id,
        user_id,
        file_name,
        file_type,
        gemini_response,
        overall_score,
        summary,
        career_level,
        candidate_name,
        candidate_email,
        status,
        skill_match_percentage,
        experience_relevance_percentage,
        resume_quality_score,
        job_description_match_percentage,
        project_relevance_score,
        role_fit_classification,
        dynamic_attributes,
        created_at
      FROM resume_analysis
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [userId]);

    console.log('Analyses found:', result.rows.length);

    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: [],
        message: 'No analyses found'
      });
    }

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching user analyses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analyses',
      error: error.message
    });
  }
});

// Get recommendations for a specific analysis
router.get('/recommendations/:analysisId', authMiddleware, async (req, res) => {
  try {
    const { analysisId } = req.params;
    const userId = req.user.userId;

    // Verify ownership
    const ownerCheck = await pool.query(
      'SELECT user_id FROM resume_analysis WHERE id = $1',
      [analysisId]
    );

    if (ownerCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    if (ownerCheck.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const result = await pool.query(
      `SELECT * FROM resume_recommendations 
       WHERE analysis_id = $1 
       ORDER BY 
         CASE priority 
           WHEN 'high' THEN 1 
           WHEN 'medium' THEN 2 
           WHEN 'low' THEN 3 
         END,
         created_at DESC`,
      [analysisId]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommendations',
      error: error.message
    });
  }
});

// Delete a resume analysis
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const result = await pool.query(
      'DELETE FROM resume_analysis WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found or access denied'
      });
    }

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