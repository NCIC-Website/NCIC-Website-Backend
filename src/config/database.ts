import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { Admin } from '../entities/Admin.entity';
import { Devotional } from '../entities/Devotional.entity';
import { Teaching } from '../entities/Teaching.entity';
import { TeachingSeries } from '../entities/TeachingSeries.entity';
import { VideoTestimony } from '../entities/VideoTestimony.entity';
import { WrittenTestimony } from '../entities/WrittenTestimony.entity';
import { Newsletter } from '../entities/Newsletter.entity';
import { ContactMessage } from '../entities/ContactMessage.entity';
import { BibleCollegeApplication } from '../entities/BibleCollegeApplication.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'ncic_web',
  synchronize: process.env.DB_SYNC === 'true', // Should ALWAYS be false in production!
  logging: process.env.DB_LOGGING === 'true',
  entities: [
    Admin,
    Devotional,
    Teaching,
    TeachingSeries,
    VideoTestimony,
    WrittenTestimony,
    Newsletter,
    ContactMessage,
    BibleCollegeApplication,
  ],
  migrations: [],
  subscribers: [],
  // SSL configuration for production databases
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  } : false,
  // Connection pool settings
  extra: {
    max: parseInt(process.env.DB_POOL_MAX || '10'), // maximum pool size
    min: parseInt(process.env.DB_POOL_MIN || '2'),  // minimum pool size
    idleTimeoutMillis: 30000, // close idle clients after 30 seconds
    connectionTimeoutMillis: 2000, // return error after 2 seconds if connection cannot be established
  }
});


