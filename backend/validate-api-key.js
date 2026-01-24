const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

console.log('\n🔍 Gemini API Key Validation\n');
console.log('API Key present:', !!process.env.GEMINI_API_KEY);
console.log('API Key value:', process.env.GEMINI_API_KEY?.substring(0, 20) + '...');

async function validateKey() {
  try {
    console.log('\n📡 Testing Gemini API connection...\n');
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    console.log('✅ Model initialized');
    
    console.log('📝 Sending test prompt...');
    const result = await model.generateContent('Say "Success" if you can read this.');
    
    console.log('✅ Got response from API');
    
    const response = result.response;
    const text = response.text();
    
    console.log('✅ Response text:', text.substring(0, 100));
    console.log('\n✅ SUCCESS! API key is valid and working!\n');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Error code:', error.code);
    console.error('Error status:', error.status);
    console.error('\nFull error:', error);
    
    process.exit(1);
  }
}

validateKey();
