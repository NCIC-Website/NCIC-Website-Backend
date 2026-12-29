import dotenv from 'dotenv';
dotenv.config();

const dev = {
  app: {
    host: 'localhost',
    port: process.env.SERVER_PORT,
  },
  db: {
    type: 'postgres' as const,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME ,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'ncic_jwt_secret_change_in_production',
    expiresIn: '24h',
  },
};

export default dev;
