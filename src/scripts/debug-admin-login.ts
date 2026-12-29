/**
 * Debug script to test admin login credentials
 * Run: npx ts-node debug-admin-login.ts
 */

import 'reflect-metadata';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database';
import { Admin } from '../entities/Admin.entity';

dotenv.config();

async function debugAdminLogin() {
  try {
    console.log('\n🔍 Starting Admin Login Debug...\n');
    
    // Initialize database
    await AppDataSource.initialize();
    console.log('✅ Database connected\n');

    const adminRepo = AppDataSource.getRepository(Admin);

    // Get the email to test from environment
    const testEmail = process.env.AdminEmail || 'admin@example.com';
    const testPassword = process.env.AdminPassword || '';

    console.log(`🔎 Looking for admin with email: ${testEmail}\n`);

    // Find the admin
    const admin = await adminRepo.findOne({ where: { email: testEmail } });

    if (!admin) {
      console.log('❌ PROBLEM: No admin found with this email!');
      console.log('\n📋 All admins in database:');
      const allAdmins = await adminRepo.find();
      if (allAdmins.length === 0) {
        console.log('   No admins exist in the database!');
        console.log('\n💡 Solution: Run the app once to create initial admin');
      } else {
        allAdmins.forEach((a, i) => {
          console.log(`   ${i + 1}. Email: ${a.email}, Role: ${a.role}, Status: ${a.status}`);
        });
      }
      await AppDataSource.destroy();
      return;
    }

    console.log('✅ Admin found!');
    console.log(`   ID: ${admin.id}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Name: ${admin.first_name} ${admin.middle_name || ''}`);
    console.log(`   Role: ${admin.role}`);
    console.log(`   Status: ${admin.status}`);
    console.log(`   Hashed Password: ${admin.password.substring(0, 20)}...`);
    console.log(`   Last Login: ${admin.last_login || 'Never'}\n`);

    // Check status
    if (admin.status !== 'active') {
      console.log('❌ PROBLEM: Admin account is INACTIVE!');
      console.log('💡 Solution: Set status to "active" in database\n');
    }

    // Test password
    console.log(`🔐 Testing password from .env...\n`);
    
    if (!testPassword) {
      console.log('❌ PROBLEM: No AdminPassword in .env file!');
      console.log('💡 Solution: Add AdminPassword=your_password to .env\n');
      await AppDataSource.destroy();
      return;
    }

    console.log(`   Testing password: "${testPassword}"`);
    const isValid = await bcrypt.compare(testPassword, admin.password);

    if (isValid) {
      console.log('✅ ✅ ✅ PASSWORD MATCHES! ✅ ✅ ✅');
      console.log('\n📝 Login credentials are correct!');
      console.log('   The issue might be:');
      console.log('   1. Frontend sending wrong data');
      console.log('   2. Database connection issue in production');
      console.log('   3. CORS or network issue');
    } else {
      console.log('❌ ❌ ❌ PASSWORD DOES NOT MATCH! ❌ ❌ ❌');
      console.log('\n📝 Possible issues:');
      console.log('   1. Wrong password in .env file');
      console.log('   2. Password was changed in database manually');
      console.log('   3. Password was hashed differently');
      
      // Generate a new hash to compare
      console.log('\n🔧 Generating new hash for comparison:');
      const newHash = await bcrypt.hash(testPassword, 10);
      console.log(`   New hash: ${newHash.substring(0, 30)}...`);
      console.log(`   DB hash:  ${admin.password.substring(0, 30)}...`);
      
      console.log('\n💡 To reset password, run:');
      console.log('   npx ts-node reset-admin-password.ts');
    }

    console.log('\n');
    await AppDataSource.destroy();
    console.log('✅ Database connection closed\n');

  } catch (error) {
    console.error('❌ Error:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

debugAdminLogin();
