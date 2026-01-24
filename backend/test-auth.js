// Simple test script to verify authentication endpoints
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000/api/auth';

async function testSignup() {
    console.log('\n🧪 Testing Signup...');
    
    const testUser = {
        name: 'Test User',
        email: `test${Date.now()}@example.com`,
        password: 'testpassword123'
    };
    
    try {
        const response = await fetch(`${BASE_URL}/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testUser)
        });
        
        const data = await response.json();
        
        if (data.success) {
            console.log('✅ Signup successful!');
            console.log('User:', data.user);
            console.log('Token received:', data.token ? 'Yes' : 'No');
            return data.token;
        } else {
            console.log('❌ Signup failed:', data.message);
            return null;
        }
    } catch (error) {
        console.log('❌ Signup error:', error.message);
        return null;
    }
}

async function testLogin(email, password) {
    console.log('\n🧪 Testing Login...');
    
    try {
        const response = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            console.log('✅ Login successful!');
            console.log('User:', data.user);
            console.log('Token received:', data.token ? 'Yes' : 'No');
            return data.token;
        } else {
            console.log('❌ Login failed:', data.message);
            return null;
        }
    } catch (error) {
        console.log('❌ Login error:', error.message);
        return null;
    }
}

async function testTokenVerification(token) {
    console.log('\n🧪 Testing Token Verification...');
    
    try {
        const response = await fetch(`${BASE_URL}/verify`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            console.log('✅ Token verification successful!');
            console.log('User:', data.user);
        } else {
            console.log('❌ Token verification failed:', data.message);
        }
    } catch (error) {
        console.log('❌ Token verification error:', error.message);
    }
}

async function runTests() {
    console.log('🚀 Starting Authentication Tests...');
    console.log('Make sure your server is running on http://localhost:5000');
    
    // Test signup
    const signupToken = await testSignup();
    
    if (signupToken) {
        // Test token verification
        await testTokenVerification(signupToken);
        
        // Test login with the same user
        const testEmail = `test${Date.now()}@example.com`;
        const loginToken = await testLogin(testEmail, 'testpassword123');
        
        if (loginToken) {
            await testTokenVerification(loginToken);
        }
    }
    
    console.log('\n✨ Tests completed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = { testSignup, testLogin, testTokenVerification };
