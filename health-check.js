#!/usr/bin/env node

/**
 * Quick Health Check - Shows what's working and what's not
 * Run: node health-check.js
 */

require('dotenv').config();
const http = require('http');

console.log('\n🏥 HEALTH CHECK - Resume Analysis Backend\n');
console.log('=' .repeat(50) + '\n');

// Function to check HTTP endpoint
function checkEndpoint(url, name) {
  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      console.log(`❌ ${name} - NO RESPONSE (timeout)`);
      resolve(false);
    }, 3000);

    http.get(url, (res) => {
      clearTimeout(timeoutId);
      if (res.statusCode === 200) {
        console.log(`✅ ${name} - Working`);
        resolve(true);
      } else {
        console.log(`⚠️  ${name} - Error: ${res.statusCode}`);
        resolve(false);
      }
    }).on('error', (err) => {
      clearTimeout(timeoutId);
      console.log(`❌ ${name} - Not responding (${err.code})`);
      resolve(false);
    });
  });
}

async function checkHealth() {
  // Check Health Endpoint
  console.log('1️⃣  Checking Backend Health...');
  const healthOk = await checkEndpoint('http://localhost:5000/api/health', '   Health Check');
  
  if (!healthOk) {
    console.log('\n❌ Backend server is not running!');
    console.log('   Start it with: cd backend && npm run dev\n');
    process.exit(1);
  }

  console.log('\n2️⃣  Checking Gemini API...');
  const geminiOk = await checkEndpoint('http://localhost:5000/api/debug/gemini', '   Gemini API');

  if (!geminiOk) {
    console.log('\n⚠️  Gemini API might be having issues');
    console.log('   Check your API key in backend/.env\n');
  }

  console.log('\n' + '='.repeat(50));
  
  if (healthOk && geminiOk) {
    console.log('\n✅ Everything looks good! You should be able to upload resumes now.\n');
  } else if (healthOk && !geminiOk) {
    console.log('\n⚠️  Backend is running but Gemini API has issues.');
    console.log('   The most likely cause is an invalid or expired API key.');
    console.log('   Get a new key at: https://makersuite.google.com/app/apikey\n');
  } else {
    console.log('\n❌ Backend server is not responding.');
    console.log('   Make sure it\'s running: cd backend && npm run dev\n');
  }

  console.log('='.repeat(50) + '\n');
}

checkHealth();
