/**
 * Test API login endpoint directly
 * Run: npx ts-node test-api-login.ts
 */

import dotenv from 'dotenv';
dotenv.config();

const API_URL = process.env.BASE_URL || 'http://localhost:8001';
const email = process.env.AdminEmail || '';
const password = process.env.AdminPassword || '';

async function testLogin() {
  console.log('\n🧪 Testing Admin Login API Endpoint\n');
  console.log(`📡 API URL: ${API_URL}`);
  console.log(`📧 Email: ${email}`);
  console.log(`🔐 Password: ${password.substring(0, 3)}***\n`);

  try {
    const url = `${API_URL}/auth/admin-login`;
    console.log(`🚀 POST ${url}\n`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });

    console.log(`📊 Status: ${response.status} ${response.statusText}\n`);

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ ✅ ✅ LOGIN SUCCESSFUL! ✅ ✅ ✅\n');
      console.log('Response:');
      console.log(JSON.stringify(data, null, 2));
      console.log('\n🎉 Backend API is working correctly!');
      console.log('\nIf frontend login fails, the issue is:');
      console.log('  1. Frontend .env has wrong VITE_API_URL');
      console.log('  2. CORS blocking the request');
      console.log('  3. Frontend not sending correct data\n');
    } else {
      console.log('❌ LOGIN FAILED\n');
      console.log('Response:');
      console.log(JSON.stringify(data, null, 2));
      console.log('\nPossible issues:');
      console.log('  - Wrong email or password in .env');
      console.log('  - Admin account inactive');
      console.log('  - Database connection issue\n');
    }

  } catch (error: any) {
    console.error('❌ ❌ ❌ REQUEST FAILED ❌ ❌ ❌\n');
    console.error('Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Backend is not running!');
      console.log('   Start it with: npm start\n');
    } else if (error.message.includes('fetch')) {
      console.log('\n💡 Cannot reach API endpoint');
      console.log('   Check BASE_URL in .env or use http://localhost:8001\n');
    }
  }
}

testLogin();
