import "reflect-metadata";
import express, { Express, Request, Response, NextFunction } from "express";
import bodyParser from "body-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dev from "./config/default";
import { AppDataSource } from "./config/database";
import { startDailyDevotionalPublish } from "./services/dailyDevotional";

import testRouter from "./routes/test.router";
import { createInitialAdmin } from "./scripts/createSystemAdmin";
import authRoutes from "./routes/auth.router";
import adminRouter from "./routes/admin.router";
import devotionalRouter from "./routes/devotional.router";
import teachingRouter from "./routes/teaching.router";
import teachingSeriesRouter from "./routes/teachingSeries.router";
import testimonyRouter from "./routes/testimony.router";
import newsletterRouter from "./routes/newsletter.router";
import contactRouter from "./routes/contact.router";
import bibleCollegeRouter from "./routes/bibleCollege.router";

const app: Express = express();

// CORS middleware — MUST be before all other middleware and routes
app.use((req: Request, res: Response, next: NextFunction) => {
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:5173',  // Vite default
    'http://localhost:3000',  // React default
    'http://localhost:8080',  // Your frontend port
    'http://localhost:4173',  // Vite preview
  ].filter(Boolean) as string[];
  
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Admin-Secret");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// HTTPS Redirect Middleware (for production behind proxy)
app.use((req: Request, res: Response, next: NextFunction) => {
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(`https://${req.header('host')}${req.url}`);
  }
  next();
});

// Security Headers with Helmet
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://www.youtube.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      frameSrc: ["'self'", "https://www.youtube.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'", "https:"],
      fontSrc: ["'self'", "https:", "data:"],
    },
  },
  crossOriginEmbedderPolicy: false, // Allow YouTube embeds
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }
}));

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit login attempts
  message: { success: false, message: 'Too many login attempts, please try again later.' },
  skipSuccessfulRequests: true,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit contact form submissions
  message: { success: false, message: 'Too many messages sent, please try again later.' }
});

app.use(globalLimiter);

// Trust proxy (for accurate IP addresses behind reverse proxy)
app.set('trust proxy', 1);

// Initialize PostgreSQL connection
AppDataSource.initialize()
  .then(async () => {
    console.log("Connected to PostgreSQL database");
    console.log("Database name:", AppDataSource.options.database);
    await createInitialAdmin();
    
    // Start the daily devotional publishing scheduler after DB connection
    startDailyDevotionalPublish();
  })
  .catch((err) => {
    console.log("Error connecting to database:", err);
    process.exit(1);
  });

// Request parsing with size limits
app.use(bodyParser.json({ limit: '10mb' })); // Increased for image uploads
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// Apply rate limiting to specific routes
app.use("/auth", authLimiter);
app.use("/contact", contactLimiter);

app.use("/test", testRouter);
app.use("/auth", authRoutes);

// All routers mounted without global auth — each router handles its own auth internally
app.use("/devotional", devotionalRouter);
app.use("/teaching", teachingRouter);
app.use("/teaching-series", teachingSeriesRouter);
app.use("/testimony", testimonyRouter);
app.use("/newsletter", newsletterRouter);
app.use("/contact", contactRouter);
app.use("/bible-college", bibleCollegeRouter);
app.use("/admin", adminRouter);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

export default app
