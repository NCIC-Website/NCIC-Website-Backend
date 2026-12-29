# Database Configuration Review

## 📊 Current Configuration Analysis

### ✅ What's Good

1. **Environment-driven configuration** - All settings come from `.env`
2. **SSL support** - Configured and toggleable
3. **Connection pooling** - Properly configured
4. **All entities registered** - 9 entities properly imported
5. **Synchronize controlled by env** - Can be toggled safely

### ⚠️ Critical Issues for Production

#### 1. **DB_SYNC=true in Development**

**Current `.env`:**
```env
DB_SYNC=true
```

**Risk**: 
- ✅ **OK for local development** - Auto-creates/updates tables
- ❌ **DANGEROUS in production** - Can drop columns/tables with data!

**What synchronize does:**
- Automatically creates tables if they don't exist
- Adds new columns
- **DROPS columns that are removed from entities**
- **DROPS tables that are removed**
- Can cause **DATA LOSS** in production

---

#### 2. **No Migration System**

**Current:**
```typescript
migrations: [],
```

**Problem**: No controlled way to change schema in production

**Recommendation**: Implement TypeORM migrations for production schema changes

---

## 🔧 Recommended Configuration

### For Local Development (Current `.env`)

```env
# PostgreSQL Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=ncic_web_db
DB_SYNC=true              # ✅ OK for local development
DB_LOGGING=true           # ✅ Helpful for debugging
DB_SSL=false              # ✅ Not needed locally
DB_SSL_REJECT_UNAUTHORIZED=false
DB_POOL_MAX=10
DB_POOL_MIN=2
```

**This is SAFE for local development.**

---

### For Production (Needs separate `.env.production`)

```env
# PostgreSQL Database
DB_HOST=your-production-db-host.com
DB_PORT=5432
DB_USERNAME=ncic_prod_user
DB_PASSWORD=your-strong-password-here
DB_NAME=ncic_production_db
DB_SYNC=false             # ⚠️ CRITICAL: Must be false
DB_LOGGING=false          # Reduce log noise
DB_SSL=true               # ✅ Required for secure connection
DB_SSL_REJECT_UNAUTHORIZED=true  # ✅ Verify SSL certificate
DB_POOL_MAX=20            # More connections for production
DB_POOL_MIN=5
```

**Key differences:**
- `DB_SYNC=false` - **NEVER** enable in production
- `DB_SSL=true` - Encrypt database connections
- `DB_LOGGING=false` - Reduce overhead
- Higher connection pool for traffic

---

## 📋 Entity Registration Review

### Current Entities (9 total) ✅

```typescript
entities: [
  Admin,                    // ✅ User accounts
  Devotional,              // ✅ Daily devotionals
  Teaching,                // ✅ Teaching content
  TeachingSeries,          // ✅ Teaching series
  VideoTestimony,          // ✅ Video testimonies
  WrittenTestimony,        // ✅ Written testimonies
  Newsletter,              // ✅ Newsletter subscribers
  ContactMessage,          // ✅ Contact form submissions
  BibleCollegeApplication, // ✅ Bible college applications
]
```

**All entities properly imported from `../entities/` directory.**

---

## 🔒 SSL Configuration Analysis

### Current Implementation ✅

```typescript
ssl: process.env.DB_SSL === 'true' ? {
  rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
} : false,
```

**What this does:**
- If `DB_SSL=true`, enables SSL with certificate verification
- If `DB_SSL=false`, disables SSL (local development)
- `rejectUnauthorized` can be disabled for self-signed certs (not recommended in prod)

**Production Best Practice:**
```env
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=true
```

---

## 🏊 Connection Pool Configuration

### Current Settings ✅

```typescript
extra: {
  max: parseInt(process.env.DB_POOL_MAX || '10'),
  min: parseInt(process.env.DB_POOL_MIN || '2'),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
}
```

**Analysis:**
- **max: 10** - Maximum 10 concurrent connections (OK for small traffic)
- **min: 2** - Keep 2 connections alive (good for responsiveness)
- **idleTimeout: 30s** - Close idle connections after 30 seconds
- **connectionTimeout: 2s** - Fail fast if can't connect

**Recommendations by Traffic:**

| Traffic Level | max | min | Why |
|--------------|-----|-----|-----|
| **Development** | 10 | 2 | Current (good) |
| **Low (<100 users)** | 15 | 3 | Slight increase |
| **Medium (100-1000)** | 25 | 5 | Handle spikes |
| **High (1000+)** | 50 | 10 | Scale up |

---

## ⚠️ Production Deployment Checklist

### Before First Deployment

- [ ] Create production database
- [ ] Create dedicated database user (not root/postgres)
- [ ] Grant only necessary permissions
- [ ] Enable SSL on database server
- [ ] Get SSL certificate (if using managed DB)
- [ ] Update `.env` with production credentials
- [ ] **Verify `DB_SYNC=false`**
- [ ] Test connection from cPanel server

### Schema Setup Options

**Option 1: Manual Schema Creation (Recommended for first deploy)**

```sql
-- Run this on production database BEFORE first deployment
-- This creates tables without using synchronize

-- 1. Enable synchronize locally
-- 2. Export schema:
pg_dump -h localhost -U postgres -d ncic_web_db --schema-only > schema.sql

-- 3. Import to production:
psql -h production-host -U prod_user -d ncic_production_db < schema.sql

-- 4. Deploy with DB_SYNC=false
```

**Option 2: First Deploy with Sync (Risky, but works for new DB)**

```env
# ONLY for FIRST deployment to EMPTY database
DB_SYNC=true

# After tables are created:
# 1. Immediately change to: DB_SYNC=false
# 2. Restart application
```

---

## 🔄 Handling Schema Changes

### Current Problem

No migration system means schema changes require:
1. Manual SQL scripts, or
2. Temporarily enabling `DB_SYNC=true` (risky)

### Recommended Solution: TypeORM Migrations

**Step 1: Enable Migrations**

Update `src/config/database.ts`:

```typescript
export const AppDataSource = new DataSource({
  // ... existing config
  migrations: ['dist/migrations/*.js'],  // Compiled migrations
  migrationsRun: false,  // Don't auto-run (manual control)
});
```

**Step 2: Create Migration**

```bash
# Generate migration from entity changes
npx typeorm migration:generate -d src/config/database.ts src/migrations/AddNewColumn

# Creates: src/migrations/1234567890-AddNewColumn.ts
```

**Step 3: Run Migration in Production**

```bash
# After deployment
npx typeorm migration:run -d dist/config/database.js
```

**This is safer than `synchronize=true`** because:
- ✅ Controlled, reviewable changes
- ✅ Rollback capability
- ✅ Won't drop columns unexpectedly
- ✅ Can include data transformations

---

## 🗄️ Database Verification Script

Create `src/scripts/check-database-connection.ts`:

```typescript
import 'reflect-metadata';
import dotenv from 'dotenv';
import { AppDataSource } from '../config/database';

dotenv.config();

async function checkDatabaseConnection() {
  try {
    console.log('\n🔍 Testing Database Connection...\n');
    
    console.log('Config:');
    console.log(`  Host: ${process.env.DB_HOST}`);
    console.log(`  Port: ${process.env.DB_PORT}`);
    console.log(`  Database: ${process.env.DB_NAME}`);
    console.log(`  Username: ${process.env.DB_USERNAME}`);
    console.log(`  SSL: ${process.env.DB_SSL}`);
    console.log(`  Sync: ${process.env.DB_SYNC}\n`);
    
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully!\n');
    
    // Check if tables exist
    const queryRunner = AppDataSource.createQueryRunner();
    const tables = await queryRunner.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log(`📊 Found ${tables.length} tables:`);
    tables.forEach((t: any) => console.log(`  - ${t.table_name}`));
    
    await queryRunner.release();
    await AppDataSource.destroy();
    
    console.log('\n✅ All checks passed!\n');
    
  } catch (error) {
    console.error('\n❌ Database connection failed:');
    console.error(error);
    process.exit(1);
  }
}

checkDatabaseConnection();
```

**Run before deployment:**
```bash
npm run check-db  # Add to package.json scripts
```

---

## 🚨 Common Issues & Solutions

### Issue: "Connection timeout"

**Causes:**
- Wrong host/port
- Firewall blocking connection
- Database server not running

**Debug:**
```bash
# Test connection with psql
psql -h DB_HOST -p DB_PORT -U DB_USERNAME -d DB_NAME

# Check if port is open
telnet DB_HOST DB_PORT
```

---

### Issue: "SSL connection required"

**Cause:** Database requires SSL but `DB_SSL=false`

**Solution:**
```env
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=true
```

---

### Issue: "Too many connections"

**Cause:** Connection pool exhausted

**Solutions:**
1. Increase pool: `DB_POOL_MAX=25`
2. Check for connection leaks in code
3. Scale database server

---

### Issue: "Column doesn't exist" after deployment

**Cause:** Schema mismatch between code and database

**Solutions:**
1. If new database: Enable `DB_SYNC=true` for first run only
2. If existing database: Run migration or manual SQL
3. Never use `DB_SYNC=true` on production with data!

---

## ✅ Final Checklist

### Development Environment
- [x] `DB_SYNC=true` - Auto schema updates
- [x] `DB_LOGGING=true` - See SQL queries
- [x] `DB_SSL=false` - Local doesn't need SSL
- [x] Connection pool: 10/2 - Adequate for local

### Production Environment
- [ ] `DB_SYNC=false` - **CRITICAL**
- [ ] `DB_LOGGING=false` - Reduce overhead
- [ ] `DB_SSL=true` - Secure connection
- [ ] `DB_SSL_REJECT_UNAUTHORIZED=true` - Verify cert
- [ ] Strong database password
- [ ] Dedicated database user (not root)
- [ ] Schema created manually or via migration
- [ ] Connection tested from production server
- [ ] Backup strategy in place

---

## 📝 Recommended Package.json Scripts

Add these to `package.json`:

```json
{
  "scripts": {
    "check-db": "ts-node src/scripts/check-database-connection.ts",
    "migration:generate": "typeorm migration:generate",
    "migration:run": "typeorm migration:run",
    "migration:revert": "typeorm migration:revert"
  }
}
```

---

## 🎯 Summary

### Current State ✅
- Configuration is **good for development**
- All entities properly registered
- SSL and pooling correctly configured
- Environment-driven (can easily switch dev/prod)

### Action Items for Production 🚀
1. Create separate `.env.production` file
2. Set `DB_SYNC=false` in production
3. Enable SSL (`DB_SSL=true`)
4. Use strong database credentials
5. Consider implementing migrations
6. Test connection from production server
7. Have rollback plan ready

**Your database configuration is well-structured. Just need to ensure proper production settings!**
