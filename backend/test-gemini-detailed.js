#!/usr/bin/env node

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function test() {
  console.log('\n🔍 Detailed Gemini API Test\n');
  
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log('API Key:', apiKey.substring(0, 15) + '...');
    console.log('Creating client...');
    
    const genAI = new GoogleGenerativeAI(apiKey);
    
    console.log('Getting model: gemini-2.0-flash');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    console.log('Sending content...');
    const result = await model.generateContent('Say "OK"');
    
    console.log('Result object:', typeof result);
    console.log('Has response:', !!result.response);
    
    if (result.response) {
      console.log('Response type:', typeof result.response);
      console.log('Response methods:', Object.getOwnPropertyNames(result.response).slice(0, 10));
      
      const text = result.response.text();
      console.log('\n✅ SUCCESS!\n');
      console.log('Response:', text);
      console.log('\nAPI Key is VALID!\n');
    }
    
  } catch (error) {
    console.error('\n❌ ERROR:\n');
    console.error('Message:', error.message);
    console.error('\nFull Error:', error);
    
    // Check if it's a quota error
    if (error.message.includes('429') || error.message.includes('quota')) {
      console.error('\n⚠️ QUOTA LIMIT REACHED');
      console.error('Please wait a moment and try again');
    } else if (error.message.includes('API key')) {
      console.error('\n⚠️ API KEY ISSUE');
      console.error('Get new key from: https://makersuite.google.com/app/apikey');
    }
  }
}

test();
