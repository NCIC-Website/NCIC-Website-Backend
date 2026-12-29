// Quick health check script for cPanel deployment
const fs = require('fs');
const path = require('path');

console.log('=== Deployment Health Check ===\n');

// Check if dist folder exists
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  console.log('✓ dist folder exists');
  const files = fs.readdirSync(distPath);
  console.log(`  Found ${files.length} compiled files`);
} else {
  console.error('✗ dist folder NOT found - build may have failed');
  process.exit(1);
}

// Check if index.js exists
const indexPath = path.join(distPath, 'index.js');
if (fs.existsSync(indexPath)) {
  console.log('✓ dist/index.js exists');
} else {
  console.error('✗ dist/index.js NOT found');
  process.exit(1);
}

// Check environment variables (optional - warn only, don't fail)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('✓ .env file exists');
} else {
  console.warn('⚠ .env file NOT found - must be created manually on production server');
  console.warn('  This is expected during first deployment');
  // Don't fail - .env is created manually after deployment
}

// Check node_modules
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('✓ node_modules exists');
} else {
  console.error('✗ node_modules NOT found');
  process.exit(1);
}

// Verify package.json exists
const packageJsonPath = path.join(__dirname, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  console.log('✓ package.json exists');
} else {
  console.error('✗ package.json NOT found');
  process.exit(1);
}

console.log('\n=== All critical checks passed ===');
console.log('Note: Remember to create .env file manually on production server if not present');
process.exit(0);
