# NCIC Website Backend

Node.js/Express/TypeScript/PostgreSQL backend for the NCIC Church Management System.

## Tech Stack

- **Runtime:** Node.js 24.x
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL with TypeORM
- **Authentication:** JWT
- **Email:** Nodemailer

## Project Structure

```
NCIC-Backend/
├── src/
│   ├── controllers/     # Request handlers (10 controllers)
│   ├── entities/        # TypeORM database models (9 entities)
│   ├── routes/          # Express route definitions (10 routes)
│   ├── middleware/      # Authentication & validation middleware
│   ├── scripts/         # Utility scripts (admin, debugging)
│   ├── services/        # Business logic (cron jobs, etc.)
│   ├── utils/           # Helper functions (email, password generation)
│   └── config/          # Configuration (database, defaults)
├── dist/                # Compiled JavaScript (production build)
├── .cpanel.yml          # cPanel deployment configuration
├── .htaccess            # Passenger/Node.js configuration
├── health-check.js      # Deployment verification script
└── package.json         # Dependencies and scripts
```

## Getting Started

### Local Development

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd NCIC-Backend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Create `.env` file:**

   ```bash
   # Copy from .env.example or create with:
   NODE_ENV=development
   SERVER_PORT=8001

   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_password
   DB_NAME=ncic_web_db
   DB_SYNC=true

   JWT_SECRET=your_jwt_secret_key

   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   ```

4. **Start development server:**

   ```bash
   npm run dev
   ```

   Server will start on port 8001: `http://localhost:8001`

### Available Scripts

```bash
npm start              # Run with ts-node (development)
npm run dev            # Run with nodemon (auto-restart)
npm run build          # Compile TypeScript to JavaScript
npm run start:prod     # Run compiled code (production)
npm run debug          # Debug admin login
npm run test-api       # Test API endpoints
npm run reset-password # Reset admin password
npm run check-db       # Check database connection
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register admin user
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/logout` - Logout

### Devotionals

- `GET /api/devotional/today` - Get today's devotional (public)
- `GET /api/devotional` - Get all devotionals (admin)
- `POST /api/devotional/add` - Add devotional (admin)
- `PUT /api/devotional/:id` - Update devotional (admin)
- `DELETE /api/devotional/:id` - Delete devotional (admin)

### Teachings

- `GET /api/teaching` - Get all teachings
- `POST /api/teaching` - Add teaching (admin)
- `PUT /api/teaching/:id` - Update teaching (admin)
- `DELETE /api/teaching/:id` - Delete teaching (admin)

### Teaching Series

- `GET /api/teachingSeries` - Get all series
- `POST /api/teachingSeries` - Add series (admin)

### Testimonies

- `GET /api/testimony/video` - Get video testimonies
- `GET /api/testimony/written` - Get written testimonies
- `POST /api/testimony/video` - Add video testimony (admin)
- `POST /api/testimony/written` - Add written testimony (admin)

### Contact

- `POST /api/contact` - Submit contact message
- `GET /api/contact` - Get all messages (admin)

### Newsletter

- `POST /api/newsletter/subscribe` - Subscribe to newsletter
- `GET /api/newsletter` - Get all subscribers (admin)

### Bible College

- `POST /api/bibleCollege/apply` - Submit application
- `GET /api/bibleCollege` - Get all applications (admin)

### Test

- `GET /api/test` - Health check endpoint

## Database

### Entities

1. **Admin** - Admin user accounts
2. **Devotional** - Daily devotional content
3. **Teaching** - Sermon/teaching recordings
4. **TeachingSeries** - Teaching series metadata
5. **VideoTestimony** - Video testimony links
6. **WrittenTestimony** - Written testimonies
7. **Newsletter** - Newsletter subscribers
8. **ContactMessage** - Contact form submissions
9. **BibleCollegeApplication** - Bible college applications

### Synchronization

**Development:** `DB_SYNC=true` (auto-creates/updates tables)  
**Production:** `DB_SYNC=false` (manual migrations only)

## Production Deployment

### Prerequisites

Before deploying to Yegara Host cPanel:

1. Contact Yegara Host support for PostgreSQL details:
   - Database host
   - Database port
   - SSL requirements

2. Review deployment documentation:
   - `CPANEL-CONFIG-VERIFICATION.md` - Pre-deployment checklist
   - `PRE-DEPLOYMENT-SAFETY-AUDIT.md` - Complete deployment guide

### Deployment Process

1. **Commit and push to Git** (already done)

2. **Setup Node.js app in cPanel:**
   - Version: 24.x
   - Application root: `ncic-backend`
   - Startup file: `dist/index.js`

3. **Configure Git deployment in cPanel:**
   - Point to your Git repository
   - Deploy to `ncic-backend` directory

4. **Create production `.env` manually on server:**

   ```bash
   ssh username@server
   cd ~/ncic-backend
   nano .env
   ```

   Required variables:

   ```
   NODE_ENV=production
   PORT=8080

   DB_HOST=<from Yegara Host>
   DB_PORT=<from Yegara Host>
   DB_USERNAME=newcreb_ncic_user
   DB_PASSWORD=<secure password>
   DB_NAME=newcreb_ncic_db
   DB_SYNC=false
   DB_SSL=true

   JWT_SECRET=<64+ character random string>

   SMTP_USER=<your email>
   SMTP_PASS=<your password>
   ```

5. **Set .env permissions:**

   ```bash
   chmod 600 .env
   ```

6. **Deploy via cPanel Git deployment**

The `.cpanel.yml` file includes:

- Automatic rollback on failure
- Environment validation
- TypeScript compilation
- Health checks
- Production optimization

## Security

- JWT authentication for protected routes
- bcrypt password hashing
- Helmet.js security headers
- Rate limiting
- XSS protection
- CORS configuration
- Input validation with express-validator
- .env file never committed to Git (600 permissions in production)

## Environment Variables

### Required

- `NODE_ENV` - Environment (development/production)
- `SERVER_PORT` - Server port
- `DB_HOST` - PostgreSQL host
- `DB_PORT` - PostgreSQL port
- `DB_USERNAME` - Database user
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `DB_SYNC` - Auto-sync schema (true/false)
- `JWT_SECRET` - JWT signing secret
- `SMTP_USER` - Email account
- `SMTP_PASS` - Email password

### Optional

- `DB_SSL` - Enable SSL (true/false)
- `DB_SSL_REJECT_UNAUTHORIZED` - Validate SSL cert (true/false)
- `DB_POOL_MAX` - Max connection pool size
- `DB_POOL_MIN` - Min connection pool size
- `DB_LOGGING` - Enable SQL logging (true/false)

## Troubleshooting

### Local Development

**Port already in use:**

```bash
# Find and kill process on port 8001
netstat -ano | findstr :8001
taskkill /PID <process_id> /F
```

**Database connection failed:**

```bash
# Check PostgreSQL is running
# Verify credentials in .env
npm run check-db
```

**Admin login fails:**

```bash
npm run debug
```

### Production

**Application won't start:**

1. Check `.env` file exists and has correct permissions (600)
2. Verify PostgreSQL connection details
3. Check cPanel error logs
4. Verify `dist/index.js` exists after build

**Build failed during deployment:**

- Check TypeScript compilation errors
- Verify all dependencies installed
- Review deployment logs in cPanel

**Database connection errors:**

- Verify PostgreSQL host/port/credentials
- Check SSL settings match hosting provider requirements
- Confirm database and user exist

## Support

For deployment issues:

- Review `PRE-DEPLOYMENT-SAFETY-AUDIT.md`
- Contact Yegara Host support for server configuration
- Check cPanel deployment logs

## License

Private - NCIC Church Management System
