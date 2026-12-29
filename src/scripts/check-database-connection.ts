/**
 * Database Connection Test Script
 * Run: npx ts-node src/scripts/check-database-connection.ts
 */

import 'reflect-metadata';
import dotenv from 'dotenv';
import { AppDataSource } from '../config/database';

dotenv.config();

async function checkDatabaseConnection() {
  try {
    console.log('\n🔍 Testing Database Connection...\n');
    
    // Display current configuration
    console.log('📋 Configuration:');
    console.log(`  Host:     ${process.env.DB_HOST}`);
    console.log(`  Port:     ${process.env.DB_PORT}`);
    console.log(`  Database: ${process.env.DB_NAME}`);
    console.log(`  Username: ${process.env.DB_USERNAME}`);
    console.log(`  SSL:      ${process.env.DB_SSL}`);
    console.log(`  Sync:     ${process.env.DB_SYNC}`);
    console.log(`  Logging:  ${process.env.DB_LOGGING}\n`);
    
    // Warn if sync is enabled
    if (process.env.DB_SYNC === 'true' && process.env.NODE_ENV === 'production') {
      console.log('⚠️  WARNING: DB_SYNC=true in production environment!');
      console.log('   This can cause DATA LOSS. Set DB_SYNC=false\n');
    }
    
    // Attempt connection
    console.log('🔌 Connecting to database...');
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully!\n');
    
    // Check tables
    const queryRunner = AppDataSource.createQueryRunner();
    
    try {
      const tables = await queryRunner.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name
      `);
      
      console.log(`📊 Found ${tables.length} tables in database:\n`);
      
      if (tables.length === 0) {
        console.log('   ⚠️  No tables found!');
        console.log('   This is expected for a new database.');
        console.log('   Tables will be created when you run the application.\n');
      } else {
        tables.forEach((t: any, i: number) => {
          console.log(`   ${i + 1}. ${t.table_name}`);
        });
        console.log('');
      }
      
      // Check expected tables
      const expectedTables = [
        'admins',
        'devotionals',
        'teachings',
        'teaching_series',
        'video_testimonies',
        'written_testimonies',
        'newsletters',
        'contact_messages',
        'bible_college_applications'
      ];
      
      const existingTableNames = tables.map((t: any) => t.table_name);
      const missingTables = expectedTables.filter(t => !existingTableNames.includes(t));
      
      if (missingTables.length > 0) {
        console.log(`⚠️  Missing tables (${missingTables.length}):`);
        missingTables.forEach(t => console.log(`   - ${t}`));
        console.log('\n   These will be created when you run the application');
        console.log('   if DB_SYNC=true, or you need to create them manually.\n');
      } else {
        console.log('✅ All expected tables exist!\n');
      }
      
      // Check admin count
      if (existingTableNames.includes('admins')) {
        const adminCount = await queryRunner.query('SELECT COUNT(*) as count FROM admins');
        console.log(`👤 Admin accounts: ${adminCount[0].count}`);
        
        if (adminCount[0].count === 0) {
          console.log('   ⚠️  No admin accounts found!');
          console.log('   Run the application to create initial admin.\n');
        }
      }
      
    } finally {
      await queryRunner.release();
    }
    
    // Close connection
    await AppDataSource.destroy();
    
    console.log('\n✅ All checks passed!');
    console.log('🎉 Database is ready to use.\n');
    
  } catch (error: any) {
    console.error('\n❌ Database connection failed!\n');
    console.error('Error:', error.message);
    
    // Provide helpful troubleshooting
    console.error('\n💡 Troubleshooting steps:\n');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('   1. Is PostgreSQL running?');
      console.error('   2. Is the host/port correct?');
      console.error('   3. Check firewall settings');
    } else if (error.code === '3D000') {
      console.error('   1. Database does not exist');
      console.error('   2. Create it with: CREATE DATABASE ' + process.env.DB_NAME);
    } else if (error.code === '28P01') {
      console.error('   1. Username or password is incorrect');
      console.error('   2. Check credentials in .env file');
    } else if (error.message.includes('SSL')) {
      console.error('   1. Try setting DB_SSL=true in .env');
      console.error('   2. Or DB_SSL=false if SSL is not required');
    } else {
      console.error('   1. Check all database credentials');
      console.error('   2. Verify PostgreSQL is accessible');
      console.error('   3. Check .env file settings');
    }
    
    console.error('\n');
    process.exit(1);
  }
}

checkDatabaseConnection();
