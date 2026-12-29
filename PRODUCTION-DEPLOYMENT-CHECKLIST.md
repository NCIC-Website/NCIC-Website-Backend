# Production Deployment Checklist

## 📋 Pre-Deployment Review

### 1. ✅ Package.json Configuration
- [x] TypeScript in devDependencies (not dependencies)
- [x] Production dependencies properly separated
- [x] `start:prod` script uses compiled code: `node dist/index.js`
- [x] `build` script compiles TypeScript: `tsc`

### 2. ✅ TypeScript Configuration (tsconfig.json)
- [x] `outDir: "./dist"` - Compiled output location
- [x] `rootDir: "./src"` - Source code location
- [x] No problematic path aliases (removed for production compatibility)
- [x] Proper include/exclude settings

### 3. ⚠️ Database Configuration **CRITICAL**

**Current Development (.env):**
```env
DB_SYNC=true  # ✅ OK for development
```

**Required for Production:**
```env
DB_SYNC=false  # ⚠️ MUST BE FALSE IN PRODUCTION!
```

**Why this matters:**
- `DB_SYNC=true` automatically syncs schema with entities
- Can **DROP columns and tables** that have been removed from code
- **DATA LOSS** can occur in production
- Always use migrations or manual SQL for production schema changes

---

## 🔧 Configuration Files Review

### 1. `.cpanel.yml` - Deployment Script ✅

**Current configuration:**
```yaml
deployment:
  tasks:
    - Copy src/ to server
    - npm install (with devDependencies)
    - npm run build (compile TypeScript)
    - Verify dist/index.js exists
    - npm prune --production (remove devDependencies)
```

**This is correct!** It:
- ✅ Copies source code
- ✅ Installs TypeScript temporarily for build
- ✅ Compiles to JavaScript
- ✅ Removes devDependencies after build
- ✅ Verifies build succeeded

---

### 2. `.htaccess` - Application Config ✅

```apache
PassengerStartupFile dist/index.js  # ✅ Correct!
```

**This runs the compiled JavaScript, not TypeScript.**

---

### 3. Database Connection (`src/config/database.ts`) ✅

**Current implementation:**
```typescript
synchronize: process.env.DB_SYNC === 'true'
```

**This is perfect!** Environment-controlled, safe when configured properly.

**Entity Registration:** ✅ All 9 entities properly imported

**SSL Configuration:** ✅ Properly configured with env variables

**Connection Pooling:** ✅ Configured with reasonable defaults

---

## 📝 Step-by-Step Deployment Guide

### Phase 1: Pre-Deployment Testing (Local)

```bash
# 1. Test build
cd NCIC-Backend
npm install
npm run build

# 2. Verify dist/index.js exists
ls -la dist/index.js  # ✅ Should exist

# 3. Test compiled version
npm run start:prod

# 4. Check database connection
npm run check-db

# 5. Expected output:
# ✅ Database connected successfully!
# ✅ All expected tables exist
```

**If any step fails, fix before deploying!**

---

### Phase 2: Production Database Setup

#### Option A: New Database (First Time Deployment)

```bash
# 1. Create database on production server
# (Via cPanel, SSH, or database management tool)

# 2. Create .env.production with:
DB_HOST=your-production-db-host
DB_PORT=5432
DB_USERNAME=your-prod-user
DB_PASSWORD=strong-password-here
DB_NAME=ncic_prod_db
DB_SYNC=true  # ⚠️ ONLY for FIRST deployment!
DB_SSL=true
DB_LOGGING=false

# 3. After FIRST deployment completes:
# IMMEDIATELY change to:
DB_SYNC=false  # ⚠️ CRITICAL!

# 4. Restart application
```

**Why this works:**
- First run creates all tables
- Immediately disable to prevent future data loss

---

#### Option B: Manual Schema Import (Recommended)

```bash
# 1. Export schema from development
pg_dump -h localhost -U postgres -d ncic_web_db --schema-only > schema.sql

# 2. Review schema.sql (optional but good practice)

# 3. Import to production
psql -h prod-host -U prod-user -d ncic_prod_db < schema.sql

# 4. Deploy with DB_SYNC=false from start
```

**Why this is better:**
- More control over schema
- Review before applying
- No risk of accidental changes

---

### Phase 3: Deploy to cPanel

#### Method 1: Git Deployment (Recommended)

```bash
# 1. Update .env for production
# (In your production .env file on cPanel)

# 2. Commit and push
git add .
git commit -m "Production deployment"
git push origin main

# 3. In cPanel → Git Version Control
# Click "Pull or Deploy" → "Update"

# 4. Monitor deployment log
# Should see:
# ✅ npm install completed
# ✅ npm run build completed
# ✅ health-check passed
# ✅ npm prune completed
```

---

#### Method 2: Manual Upload

```bash
# 1. Build locally
npm run build

# 2. Upload via cPanel File Manager:
#    - src/ folder
#    - dist/ folder (optional, can build on server)
#    - package.json
#    - package-lock.json
#    - tsconfig.json
#    - .env
#    - .htaccess
#    - health-check.js

# 3. SSH/Terminal on cPanel:
cd /home/newcreb/ncic-backend
npm install
npm run build
touch tmp/restart.txt
```

---

### Phase 4: Post-Deployment Verification

```bash
# 1. Check if dist/index.js exists
ls -la /home/newcreb/ncic-backend/dist/index.js

# 2. Check application logs
cat /home/newcreb/ncic-backend/stderr.log
cat /home/newcreb/ncic-backend/stdout.log

# 3. Test API endpoint
curl https://api.newcreationchurchethiopia.com/test

# Expected response:
# {"success": true, "message": "NCIC API is running"}

# 4. Test admin login
curl -X POST https://api.newcreationchurchethiopia.com/auth/admin-login \
  -H "Content-Type: application/json" \
  -d '{"email":"ncic.tech@gmail.com","password":"your-password"}'

# Expected response:
# {"success": true, "token": "...", "user": {...}}
```

---

## ⚠️ Critical Production Settings

### Environment Variables (.env)

```env
# ⚠️ CRITICAL SETTINGS
DB_SYNC=false              # MUST be false!
NODE_ENV=production        # Enables prod optimizations
DB_SSL=true                # Secure database connection
DB_LOGGING=false           # Reduce overhead

# Server
SERVER_PORT=8001

# Database
DB_HOST=production-db-host
DB_PORT=5432
DB_USERNAME=prod_user
DB_PASSWORD=strong-password-123!@#
DB_NAME=ncic_production_db

# JWT
JWT_SECRET=long-random-secret-change-this-in-production

# CORS
FRONTEND_URL=https://newcreationchurchethiopia.com

# Email
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Admin (for initial setup)
AdminEmail=ncic.tech@gmail.com
AdminPassword=secure-password-here
AdminFirstName=New
AdminMiddleName=Church
```

---

## 🔍 Troubleshooting Guide

### Issue: Build fails during deployment

**Error:** "npm error code 1"

**Causes:**
1. TypeScript compilation errors
2. Missing dependencies
3. Memory issues

**Solutions:**
```bash
# Test build locally first
npm run build

# Check for TypeScript errors
npx tsc --noEmit

# Fix errors, then redeploy
```

---

### Issue: "Cannot find module" in production

**Causes:**
1. Missing dependencies
2. Import path issues
3. Build didn't complete

**Solutions:**
```bash
cd /home/newcreb/ncic-backend

# Check if dist/index.js exists
ls -la dist/index.js

# Rebuild
npm install
npm run build

# Restart
touch tmp/restart.txt
```

---

### Issue: Database connection fails

**Error:** "Connection timeout" or "Authentication failed"

**Solutions:**
```bash
# 1. Test database connection
npm run check-db

# 2. Check .env credentials
cat .env | grep DB_

# 3. Test with psql
psql -h DB_HOST -p 5432 -U DB_USERNAME -d DB_NAME

# 4. Check SSL requirement
# If database requires SSL: DB_SSL=true
```

---

### Issue: Application not accessible

**Causes:**
1. Build failed
2. Wrong startup file
3. Node.js app not configured

**Solutions:**
```bash
# 1. Check .htaccess
cat .htaccess
# Should have: PassengerStartupFile dist/index.js

# 2. Check cPanel Node.js App settings
# Application startup file: dist/index.js
# NOT: src/index.ts or index.js

# 3. Restart
touch tmp/restart.txt

# 4. Check logs
cat stderr.log
```

---

## 📊 Deployment Checklist

### Before Deployment
- [ ] Code builds locally without errors
- [ ] All tests pass (if any)
- [ ] Database connection tested locally
- [ ] `.env.production` prepared
- [ ] `DB_SYNC=false` in production env
- [ ] Strong passwords set
- [ ] SSL certificates ready (if needed)

### During Deployment
- [ ] Backup current database
- [ ] Deploy via Git or manual upload
- [ ] Monitor deployment logs
- [ ] Verify build completed
- [ ] Check for errors in logs

### After Deployment
- [ ] API health check passes
- [ ] Admin login works
- [ ] Database connected
- [ ] All endpoints responding
- [ ] Check application logs
- [ ] Monitor for errors
- [ ] Verify `DB_SYNC=false`

---

## 🚨 Emergency Rollback

If deployment fails:

```bash
# 1. In cPanel Git Version Control
# Find previous successful deployment
# Click "Revert" or redeploy previous version

# 2. Or restore from backup
cp -R /backup/ncic-backend/* /home/newcreb/ncic-backend/

# 3. Restart
touch tmp/restart.txt

# 4. Verify
curl https://api.newcreationchurchethiopia.com/test
```

---

## 📞 Support & Documentation

**Documentation:**
- `DATABASE-CONFIGURATION-REVIEW.md` - Database setup details
- `CPANEL-DEPLOYMENT-GUIDE.md` - Detailed deployment guide
- `DEVELOPMENT-GUIDE.md` - Development workflow

**Scripts:**
```bash
npm run check-db       # Test database connection
npm run debug          # Debug admin login
npm run test-api       # Test API endpoint
npm run build          # Build for production
```

---

## ✅ Success Indicators

Deployment is successful when:

1. ✅ `.cpanel.yml` completes without errors
2. ✅ `dist/index.js` exists on server
3. ✅ No errors in `stderr.log`
4. ✅ API responds: https://api.newcreationchurchethiopia.com/test
5. ✅ Database connected (check logs)
6. ✅ Admin login works
7. ✅ `DB_SYNC=false` confirmed in production

**You're live! 🎉**

---

## 🎯 Key Takeaways

1. **TypeScript builds to JavaScript** - Production runs `dist/index.js`
2. **DB_SYNC must be false** - Prevent data loss in production
3. **Test locally first** - Catch issues before deployment
4. **Monitor logs** - Watch for errors after deployment
5. **Have rollback plan** - Be ready to revert if needed

**Your configuration is production-ready when these settings are correct!**
