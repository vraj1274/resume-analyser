#!/usr/bin/env node

/**
 * Quick test script to validate Gemini API connectivity and key
 * Usage: node test-gemini.js
 */

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGeminiAPI() {
  console.log('🔍 Testing Gemini API Connection...\n');

  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY is not set in .env file');
    process.exit(1);
  }

  console.log('✅ GEMINI_API_KEY found in environment');

  try {
    console.log('📡 Initializing Gemini AI client...');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    console.log('📝 Sending test prompt to Gemini API...');
    const result = await model.generateContent('Hello, respond with "API is working!" in JSON: {"status": "working"}');
    
    if (!result) {
      throw new Error('No response from API');
    }

    const response = result.response;
    const text = response.text();

    console.log('\n✅ SUCCESS! Gemini API is working correctly\n');
    console.log('Response:', text);
    console.log('\n✅ Your API key is valid and the service is accessible');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ FAILED! Error connecting to Gemini API:\n');
    console.error('Error Message:', error.message);
    
    if (error.message.includes('API key')) {
      console.error('\n💡 Possible causes:');
      console.error('   - Invalid API key in .env file');
      console.error('   - API key has been disabled or deleted');
      console.error('\nSolution: Get a new API key from https://makersuite.google.com/app/apikey');
    } else if (error.message.includes('quota') || error.message.includes('429')) {
      console.error('\n💡 Your API quota has been exceeded');
      console.error('Solution: Wait a while or upgrade your plan at https://console.cloud.google.com');
    } else if (error.message.includes('network') || error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Network connectivity issue');
      console.error('Solution: Check your internet connection');
    }

    console.error('\nFull error details:', error);
    process.exit(1);
  }
}

testGeminiAPI();
