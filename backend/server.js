const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const { createUsersTable } = require('./models/userModel');
const { createResumeAnalysisTable } = require('./models/resumeAnalysisModel');

const app = express();

// Initialize database
async function initializeDatabase() {
  try {
    await createUsersTable();
    await createResumeAnalysisTable();
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    console.error('Please check your database connection and environment variables');
    process.exit(1);
  }
}

initializeDatabase();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Backend server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Debug endpoint for API key validation
app.get('/api/debug/gemini', async (req, res) => {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({
        success: false,
        message: 'GEMINI_API_KEY not found in environment variables'
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    const result = await model.generateContent('Hello, are you working?');
    const response = result.response;
    const text = response.text();

    res.json({
      success: true,
      message: 'Gemini API is working correctly',
      response: text.substring(0, 100),
      apiKeyValid: true
    });
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Gemini API error',
      error: error.message,
      errorCode: error.code || 'UNKNOWN'
    });
  }
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/analysis', require('./routes/analysis'));

// Serve static files from React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
