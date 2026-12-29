/**
 * Reset admin password utility
 * Run: npx ts-node reset-admin-password.ts
 */

import 'reflect-metadata';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database';
import { Admin } from '../entities/Admin.entity';
import readline from 'readline';

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function resetAdminPassword() {
  try {
    console.log('\n🔐 Admin Password Reset Utility\n');
    
    await AppDataSource.initialize();
    console.log('✅ Database connected\n');

    const adminRepo = AppDataSource.getRepository(Admin);

    // Ask for email
    const email = await question('Enter admin email: ');
    
    const admin = await adminRepo.findOne({ where: { email: email.trim() } });

    if (!admin) {
      console.log('\n❌ No admin found with that email!');
      
      console.log('\n📋 Available admins:');
      const allAdmins = await adminRepo.find();
      if (allAdmins.length === 0) {
        console.log('   No admins in database');
      } else {
        allAdmins.forEach((a, i) => {
          console.log(`   ${i + 1}. ${a.email} (${a.role})`);
        });
      }
      
      rl.close();
      await AppDataSource.destroy();
      return;
    }

    console.log(`\n✅ Found: ${admin.first_name} (${admin.email})`);
    
    // Ask for new password
    const newPassword = await question('Enter new password: ');
    
    if (newPassword.length < 6) {
      console.log('\n❌ Password must be at least 6 characters!');
      rl.close();
      await AppDataSource.destroy();
      return;
    }

    // Hash and save
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await adminRepo.save(admin);

    console.log('\n✅ ✅ ✅ Password updated successfully! ✅ ✅ ✅');
    console.log(`\nYou can now login with:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${newPassword}`);
    console.log('\n⚠️  Make sure to update your .env file with the new password!\n');

    rl.close();
    await AppDataSource.destroy();

  } catch (error) {
    console.error('\n❌ Error:', error);
    rl.close();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

resetAdminPassword();
