#!/usr/bin/env node

/**
 * Test Resume Upload - Simulates what the frontend does
 */

const fs = require('fs');
const FormData = require('form-data');
const axios = require('axios');
require('dotenv').config();

// Create a test resume file
const testResume = `John Doe
Senior Software Engineer

EXPERIENCE:
- 5 years as Full Stack Developer at Tech Corp
- Led team of 3 developers
- Built scalable REST APIs

SKILLS:
- JavaScript, React, Node.js
- PostgreSQL, MongoDB
- AWS, Docker, Kubernetes

EDUCATION:
- BS Computer Science, State University
`;

async function testUpload() {
  try {
    console.log('🧪 Testing Resume Upload...\n');
    
    // Create a temporary text file
    const testFile = '/tmp/test-resume.txt';
    fs.writeFileSync(testFile, testResume);
    console.log('✅ Test resume file created');

    // Create form data
    const formData = new FormData();
    formData.append('resume', fs.createReadStream(testFile));

    // Get auth token (you need to be logged in first)
    // For now, we'll try with a dummy token to see what error we get
    const token = 'test-token';

    console.log('📤 Uploading to http://localhost:5000/api/analysis/upload...\n');

    const response = await axios.post('http://localhost:5000/api/analysis/upload', formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ SUCCESS!\n');
    console.log('Response:', JSON.stringify(response.data, null, 2));

  } catch (error) {
    console.log('❌ ERROR!\n');
    
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Message:', error.response.data?.message);
      console.log('Error:', error.response.data?.error);
      console.log('Details:', error.response.data?.details);
      console.log('\nFull Response:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Error:', error.message);
    }
  }
}

testUpload();
