#!/usr/bin/env node

/**
 * DIAGNOSTIC SCRIPT - Find the root cause of the 500 error
 * Run this from the backend directory: node diagnose.js
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('\n' + '='.repeat(60));
console.log('   RESUME ANALYSIS - ERROR DIAGNOSIS');
console.log('='.repeat(60) + '\n');

// Step 1: Check Environment Variables
console.log('📋 STEP 1: Checking Environment Variables');
console.log('-'.repeat(60));

const requiredVars = ['GEMINI_API_KEY', 'POSTGRES_USER', 'POSTGRES_HOST', 'POSTGRES_DB', 'POSTGRES_PASSWORD', 'POSTGRES_PORT', 'JWT_SECRET'];
let envOk = true;

requiredVars.forEach(varName => {
  const value = process.env[varName];
  const isSet = !!value;
  const display = isSet ? (varName === 'GEMINI_API_KEY' ? value.substring(0, 15) + '...' : value) : 'NOT SET ⚠️';
  console.log(`  ${varName}: ${display}`);
  if (!value) {
    envOk = false;
  }
});

if (!envOk) {
  console.log('\n❌ CRITICAL: Some environment variables are missing!');
  console.log('   Make sure your .env file is in backend/ directory\n');
  process.exit(1);
}

console.log('\n✅ All environment variables are set\n');

// Step 2: Check Node Dependencies
console.log('📋 STEP 2: Checking Node Dependencies');
console.log('-'.repeat(60));

const requiredPackages = [
  '@google/generative-ai',
  'express',
  'dotenv',
  'pg',
  'cors',
  'multer',
  'pdf-parse',
  'mammoth'
];

let depsOk = true;

requiredPackages.forEach(pkg => {
  try {
    require.resolve(pkg);
    console.log(`  ✅ ${pkg}`);
  } catch (e) {
    console.log(`  ❌ ${pkg} - NOT INSTALLED`);
    depsOk = false;
  }
});

if (!depsOk) {
  console.log('\n❌ CRITICAL: Some dependencies are missing!');
  console.log('   Run: npm install\n');
  process.exit(1);
}

console.log('\n✅ All dependencies are installed\n');

// Step 3: Test Gemini API Key
console.log('📋 STEP 3: Testing Gemini API Key');
console.log('-'.repeat(60));

async function testGeminiAPI() {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    
    console.log('  Initializing Gemini AI client...');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    console.log('  Sending test request to Gemini API...');
    const result = await model.generateContent('Say "Working!" in one word.');
    
    if (!result) {
      throw new Error('No response from API');
    }

    const response = result.response;
    const text = response.text();

    console.log('\n✅ Gemini API is working correctly!');
    console.log(`   Response: "${text.substring(0, 50)}..."\n`);
    return true;

  } catch (error) {
    console.error('\n❌ Gemini API Test FAILED');
    console.error(`   Error: ${error.message}`);
    
    if (error.message.includes('API_KEY')) {
      console.error('   Cause: Invalid API key');
      console.error('   Solution: Check GEMINI_API_KEY in .env file');
    } else if (error.message.includes('quota') || error.message.includes('429')) {
      console.error('   Cause: API quota exceeded');
      console.error('   Solution: Wait 60 seconds or check your Gemini API plan');
    } else if (error.message.includes('network') || error.message.includes('ECONNREFUSED')) {
      console.error('   Cause: Network connectivity issue');
      console.error('   Solution: Check your internet connection');
    } else if (error.message.includes('UNAUTHENTICATED')) {
      console.error('   Cause: API authentication failed');
      console.error('   Solution: Generate new API key from https://makersuite.google.com/app/apikey');
    } else {
      console.error(`   Full error: ${error}\n`);
    }
    
    return false;
  }
}

// Step 4: Test Database Connection
console.log('📋 STEP 4: Testing Database Connection');
console.log('-'.repeat(60));

async function testDatabase() {
  try {
    const { Pool } = require('pg');
    const pool = new Pool({
      user: process.env.POSTGRES_USER,
      host: process.env.POSTGRES_HOST,
      database: process.env.POSTGRES_DB,
      password: process.env.POSTGRES_PASSWORD,
      port: process.env.POSTGRES_PORT,
    });

    console.log('  Attempting to connect to PostgreSQL...');
    const result = await pool.query('SELECT NOW()');
    
    console.log('\n✅ Database connection successful!');
    console.log(`   Server time: ${result.rows[0].now}\n`);
    
    await pool.end();
    return true;

  } catch (error) {
    console.error('\n❌ Database Connection FAILED');
    console.error(`   Error: ${error.message}`);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('   Cause: PostgreSQL server is not running');
      console.error('   Solution: Start PostgreSQL service');
    } else if (error.message.includes('password')) {
      console.error('   Cause: Invalid database credentials');
      console.error('   Solution: Check POSTGRES_PASSWORD in .env file');
    } else if (error.message.includes('does not exist')) {
      console.error('   Cause: Database does not exist');
      console.error(`   Solution: Create database "${process.env.POSTGRES_DB}"`);
    }
    
    return false;
  }
}

// Run all tests
async function runDiagnostics() {
  const geminiOk = await testGeminiAPI();
  const dbOk = await testDatabase();

  console.log('='.repeat(60));
  console.log('   DIAGNOSIS SUMMARY');
  console.log('='.repeat(60) + '\n');

  const allOk = geminiOk && dbOk;

  if (allOk) {
    console.log('✅ ALL TESTS PASSED!\n');
    console.log('Your configuration is correct. The 500 error might be due to:');
    console.log('  1. A malformed resume file');
    console.log('  2. An issue with file text extraction');
    console.log('  3. The Gemini API returning unexpected format');
    console.log('\nSolution: Try uploading a simple .txt file with a few lines\n');
  } else {
    console.log('❌ TESTS FAILED\n');
    console.log('Please fix the issues above before trying to upload a resume.\n');
  }

  console.log('='.repeat(60) + '\n');
  process.exit(allOk ? 0 : 1);
}

runDiagnostics();
