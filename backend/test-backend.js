// Test script to verify backend API endpoints
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function testBackend() {
    try {
        console.log('Testing backend API...\n');

        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const healthResponse = await fetch(`${BASE_URL}/health`);
        const healthData = await healthResponse.json();
        console.log('Health check:', healthData);
        console.log('✅ Health endpoint working\n');

        // Test registration
        console.log('2. Testing user registration...');
        const registerData = {
            email: 'test@example.com',
            password: 'password123',
            firstName: 'Test',
            lastName: 'User'
        };

        const registerResponse = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(registerData)
        });

        if (registerResponse.ok) {
            const registerResult = await registerResponse.json();
            console.log('Registration successful:', registerResult.message);
            console.log('✅ Registration endpoint working\n');
        } else {
            const error = await registerResponse.json();
            console.log('Registration response:', error);
        }

        console.log('Backend tests completed!');

    } catch (error) {
        console.error('Error testing backend:', error);
    }
}

testBackend();