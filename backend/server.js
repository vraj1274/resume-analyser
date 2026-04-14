const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

/**
 * 1. STOP BACKEND FROM CRASHING (Global Error Handlers)
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ UNHANDLED REJECTION:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('❌ UNCAUGHT EXCEPTION:', err.message);
  console.error('STACK:', err.stack);
});

const pool = require('./config/db');
const { createUsersTable } = require('./models/userModel');
const { createResumeAnalysisTable } = require('./models/resumeAnalysisModel');
const { createGeneratedResumesTable } = require('./models/generatedResumeModel');

/**
 * 2. Validate Essential Environment Variables
 */
const validateEnv = () => {
    // Required env variables check as requested
    const required = [
        'GEMINI_API_KEY',
        'CLOUDINARY_CLOUD_NAME',
        'CLOUDINARY_API_KEY',
        'CLOUDINARY_API_SECRET',
        'POSTGRES_USER',
        'POSTGRES_HOST',
        'POSTGRES_DB',
        'POSTGRES_PASSWORD',
        'POSTGRES_PORT',
        'JWT_SECRET'
    ];
    
    required.forEach(key => { 
        if (!process.env[key]) {
            console.warn(`⚠️ WARNING: ${key} is missing from .env`);
        }
    });

    // Critical checks that should fail startup
    const missingCritical = ['POSTGRES_USER', 'POSTGRES_DB', 'POSTGRES_PASSWORD', 'JWT_SECRET'].filter(key => !process.env[key]);
    if (missingCritical.length > 0) {
        console.error('❌ CRITICAL ERROR: Missing core DB or Auth variables:', missingCritical.join(', '));
        process.exit(1);
    }

    console.log('✅ Environment check finished.');
};

const app = express();

/**
 * 2. Process Catch-all (Prevent crashes and Vite connection loss)
 * As requested to stop the server from crashing silently
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

/**
 * 3. Core Middleware
 */
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

/**
 * 4. API Routes
 */
app.get('/', (req, res) => {
  res.status(200).send('<h1>Resume Analysis Backend API is Live</h1>');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Register Module Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/recruiter', require('./routes/recruiter'));
app.use('/api/job-matching', require('./routes/jobMatching'));
app.use('/api/candidate', require('./routes/candidate'));

/**
 * 5. Error Handling
 */
app.use((err, req, res, next) => {
  console.error('❌ SERVER ERROR CATCH-ALL:', err.message);
  console.error('STACK:', err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

/**
 * 6. Startup
 */
const startServer = async () => {
  validateEnv();

  try {
    console.log('⏳ Connecting to Database...');
    await pool.query('SELECT NOW()');
    console.log('✅ Database connected.');

    // Ensure tables exist
    console.log('⏳ Synchronizing database tables...');
    await createUsersTable();
    await createResumeAnalysisTable();
    await createGeneratedResumesTable();
    console.log('✅ Database synchronization complete.');
  } catch (err) {
    console.error('❌ DATABASE SYNCHRONIZATION FAILED:', err.message);
    // Continue running even if migrations fail, unless DB is unreachable
    if (err.message.includes('connect')) process.exit(1);
  }

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`\n🚀 ==========================================`);
    console.log(`🚀 BACKEND SERVER RUNNING ON PORT ${PORT}`);
    console.log(`🚀 Base URL: http://localhost:${PORT}`);
    console.log(`🚀 ==========================================\n`);
  });
};

startServer();
