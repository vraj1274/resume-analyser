const express = require('express');
const multer = require('multer');
const pool = require('../config/db');
const { getResumeFile } = require('../models/fileModel');
const FileProcessor = require('../services/fileProcessor');
const GeminiService = require('../services/geminiService');

const AnalysisSchema = require('../models/analysisSchema');
const authMiddleware = require('../middleware/auth');
const { saveResumeAnalysis, getResumeAnalysesByUser } = require('../models/resumeAnalysisModel');
const { authenticateToken } = require('../middleware');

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

// Initialize Gemini service
const geminiService = new GeminiService();


// Upload and analyze resume (Protected route - requires authentication)
router.post('/upload', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        message: 'No file uploaded. Please select a resume file.',
        error: 'NO_FILE'
      });
    }

    // Validate file
    FileProcessor.validateFile(req.file);

    // Extract text from uploaded file
    const extractedText = await FileProcessor.extractTextFromFile(req.file);
    
    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Could not extract text from the uploaded file. Please ensure the file contains readable text.',
        error: 'TEXT_EXTRACTION_FAILED'
      });
    }

    // Analyze resume using Gemini API
    const analysis = await geminiService.analyzeResume(extractedText);

    // Save resume and analysis to database
    const result = await pool.query(
      `INSERT INTO resume_analysis 
       (user_id, file_name, file_data, file_type, gemini_response) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, file_name, file_type, gemini_response, created_at`,
      [
        req.user.userId,
        req.file.originalname,
        req.file.buffer,
        req.file.mimetype,
        JSON.stringify(analysis)
      ]
    );

    const saved = result.rows[0];

    res.json({
      success: true,
      message: 'Resume analyzed and saved successfully',
      data: {
        id: saved.id,
        fileName: saved.file_name,
        fileType: saved.file_type,
        geminiResponse: saved.gemini_response,
        createdAt: saved.created_at
      }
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

module.exports = router;