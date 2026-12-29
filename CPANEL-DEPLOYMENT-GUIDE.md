# cPanel Production Deployment Guide

## ✅ Configuration Overview

### Production Stack
- **Runtime**: Node.js (compiled JavaScript from TypeScript)
- **Entry Point**: `dist/index.js` (compiled from `src/index.ts`)
- **Dependencies**: Production only (devDependencies removed after build)
- **Build Process**: Automated via `.cpanel.yml`

---

## 📋 Deployment Flow

### What Happens During Deployment

```
1. Git Push → cPanel Git Hook
2. .cpanel.yml executes:
   ├── Copy src/ files to /home/newcreb/ncic-backend/
   ├── Copy package.json, tsconfig.json, .env, .htaccess
   ├── Run: npm install (all deps including dev)
   ├── Run: npm run build (compiles TS → JS into dist/)
   ├── Verify: dist/index.js exists
   ├── Run: health-check.js
   └── Clean: npm prune --production (removes devDeps)
3. Passenger starts: node dist/index.js
```

---

## 🔧 Key Configuration Files

### 1. `.cpanel.yml` - Deployment Script

```yaml
deployment:
  tasks:
    - Copy source files
    - npm install (with devDependencies)
    - npm run build (TypeScript → JavaScript)
    - Verify build succeeded
    - npm prune --production (remove devDeps)
```

**Why devDependencies during build?**
- TypeScript compiler (`tsc`) is in devDependencies
- Needed to compile `.ts` → `.js`
- Removed after build to save space

---

### 2. `.htaccess` - Passenger Configuration

```apache
PassengerEnabled On
PassengerAppType node
PassengerStartupFile dist/index.js    # ← Runs compiled JS
PassengerAppRoot /home/newcreb/ncic-backend
PassengerNodejs /home/newcreb/nodevenv/ncic-backend/24/bin/node
```

**Critical**: `PassengerStartupFile` MUST be `dist/index.js` (NOT `src/index.ts`)

---

### 3. `package.json` - Dependencies

```json
{
  "dependencies": {
    // Runtime dependencies (kept in production)
    "express": "^4.21.2",
    "typeorm": "^1.1.4",
    "pg": "^8.23.1",
    // ... etc
  },
  "devDependencies": {
    // Build-time only (removed after build)
    "typescript": "^5.7.3",
    "ts-node": "^10.9.2",
    "@types/express": "^4.17.25"
    // ... etc
  },
  "scripts": {
    "start:prod": "node dist/index.js",  // ← Production command
    "build": "tsc"                        // ← Compiles TypeScript
  }
}
```

**Important**:
- ✅ `typescript` in `devDependencies` (not dependencies)
- ✅ `start:prod` runs compiled JS (not TypeScript)
- ✅ `build` script compiles with `tsc`

---

### 4. `tsconfig.json` - TypeScript Compiler

```json
{
  "compilerOptions": {
    "outDir": "./dist",        // Output compiled JS here
    "rootDir": "./src",        // Source TypeScript here
    "module": "commonjs",
    "target": "es2018"
  },
  "include": ["src/**/*"]
}
```

**Result**: `src/index.ts` → `dist/index.js`

---

## 🚀 Deployment Steps

### Pre-Deployment Checklist

```bash
# 1. Test build locally
cd NCIC-Backend
npm install
npm run build

# 2. Verify dist/index.js exists
ls -la dist/index.js

# 3. Test compiled version locally
npm run start:prod

# 4. Should output:
# ✅ Server started 🚀 on port 8001
# ✅ Connected to PostgreSQL database
```

---

### Deploy to cPanel

#### Method 1: Git Deployment (Recommended)

```bash
# 1. Commit changes
git add .
git commit -m "Deploy to production"
git push origin main

# 2. cPanel automatically:
#    - Pulls latest code
#    - Runs .cpanel.yml deployment tasks
#    - Builds application
#    - Restarts Passenger

# 3. Monitor deployment
# Check cPanel → Git Version Control → View Log
```

#### Method 2: Manual Upload

```bash
# 1. Build locally
npm run build

# 2. Upload via cPanel File Manager:
#    - src/
#    - dist/
#    - package.json
#    - .env
#    - .htaccess

# 3. SSH/Terminal in cPanel:
cd /home/newcreb/ncic-backend
npm install --production
touch tmp/restart.txt  # Restart Passenger
```

---

## 🔍 Verification

### 1. Check Build Output

```bash
# SSH into cPanel
cd /home/newcreb/ncic-backend

# Verify files exist
ls -la dist/index.js          # ✅ Should exist
ls -la node_modules/express/  # ✅ Should exist
ls -la node_modules/typescript/  # ❌ Should NOT exist (pruned)
```

### 2. Check Application Logs

```bash
cd /home/newcreb/ncic-backend

# Check error logs
cat stderr.log

# Check application logs
cat stdout.log

# Should see:
# Server started 🚀 on port 8001
# Connected to PostgreSQL database
```

### 3. Test API

```bash
# Test from browser or curl
curl https://api.newcreationchurchethiopia.com/test

# Should return:
# { "success": true, "message": "NCIC API is running" }
```

---

## 🐛 Troubleshooting

### Issue: "npm error code 1" during build

**Cause**: TypeScript compilation failed

**Solution**:
```bash
# Test locally first
cd NCIC-Backend
npm run build

# Fix any TypeScript errors
# Then redeploy
```

---

### Issue: "Cannot find module"

**Cause**: 
- Dependencies not installed
- Build didn't complete
- Wrong startup file

**Solution**:
```bash
cd /home/newcreb/ncic-backend

# Check if dist/index.js exists
ls -la dist/index.js

# Reinstall dependencies
rm -rf node_modules
npm install --production=false
npm run build
npm prune --production

# Restart
touch tmp/restart.txt
```

---

### Issue: "Application not accessible"

**Causes**:
1. Build failed
2. Wrong startup file in .htaccess
3. Database connection issues
4. Environment variables missing

**Debug Steps**:
```bash
# 1. Check .htaccess
cat .htaccess
# PassengerStartupFile should be: dist/index.js

# 2. Check if dist/index.js exists
ls -la dist/index.js

# 3. Check environment variables
cat .env

# 4. Check logs
cat stderr.log
cat stdout.log

# 5. Try running manually
node dist/index.js
# Fix any errors that appear
```

---

### Issue: "Database connection failed"

**Solution**:
```bash
# Check .env has correct database credentials
cat .env | grep DB_

# Should have:
# DB_HOST=your-db-host
# DB_PORT=5432
# DB_USERNAME=your-username
# DB_PASSWORD=your-password
# DB_NAME=ncic_web_db
```

---

## 📊 Production vs Development

| Aspect | Development | Production |
|--------|-------------|------------|
| **Command** | `npm start` | Passenger auto-starts |
| **Runtime** | `ts-node` (TypeScript) | `node` (JavaScript) |
| **Entry** | `src/index.ts` | `dist/index.js` |
| **Dependencies** | All (dev + prod) | Production only |
| **Source Maps** | Yes | No |
| **Watch Mode** | Yes (nodemon) | No |

---

## ⚙️ Environment Variables

### Required in Production `.env`

```env
# Server
SERVER_PORT=8001

# Database
DB_HOST=your-production-db-host
DB_PORT=5432
DB_USERNAME=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=ncic_web_db
DB_SYNC=false              # ⚠️ NEVER true in production!
DB_SSL=true                # Usually true in production
DB_LOGGING=false           # Set to false in production

# Admin
AdminEmail=ncic.tech@gmail.com
AdminPassword=your-secure-password
AdminFirstName=New
AdminMiddleName=Church

# JWT
JWT_SECRET=your-long-random-secret-key

# CORS
FRONTEND_URL=https://newcreationchurchethiopia.com
NODE_ENV=production

# Email
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**⚠️ Critical Settings for Production**:
- `DB_SYNC=false` - Prevents automatic schema changes
- `NODE_ENV=production` - Enables production optimizations
- `DB_SSL=true` - Secure database connection

---

## 🔄 Restart Application

### Method 1: Touch restart.txt (Recommended)

```bash
cd /home/newcreb/ncic-backend
touch tmp/restart.txt
```

### Method 2: cPanel UI

1. Go to: **Setup Node.js App**
2. Find your app
3. Click **Stop App** → **Start App**

### Method 3: Restart All Passenger Apps

```bash
passenger-config restart-app /home/newcreb/ncic-backend
```

---

## 📝 Deployment Checklist

Before deploying:

- [ ] Code compiles locally (`npm run build`)
- [ ] No TypeScript errors
- [ ] `.env` configured for production
- [ ] `DB_SYNC=false` in production .env
- [ ] Tested locally with `npm run start:prod`
- [ ] All routes working
- [ ] Database migrations applied (if any)

After deploying:

- [ ] `dist/index.js` exists on server
- [ ] No errors in `stderr.log`
- [ ] API endpoint responds: `/test`
- [ ] Admin login works
- [ ] Database connected (check logs)

---

## 🎯 Quick Reference

**Production Startup**: `node dist/index.js`  
**Build Command**: `npm run build`  
**Deploy**: Git push → auto-deploy  
**Restart**: `touch tmp/restart.txt`  
**Logs**: `stderr.log` and `stdout.log`  

**Files on Production Server**:
```
/home/newcreb/ncic-backend/
├── src/           # TypeScript source
├── dist/          # Compiled JavaScript (THIS RUNS!)
├── node_modules/  # Production dependencies only
├── .env
├── .htaccess
└── package.json
```

---

## ✅ Success Indicators

Deployment succeeded when:

1. ✅ `.cpanel.yml` completes without errors
2. ✅ `dist/index.js` file exists
3. ✅ `health-check.js` passes
4. ✅ API responds at: `https://api.newcreationchurchethiopia.com/test`
5. ✅ No errors in `stderr.log`
6. ✅ Application logs show "Server started"

**You're live! 🎉**
