import dotenv from 'dotenv';
dotenv.config(); // This loads .env into process.env

// Build fallback only if DATABASE_URL is not set
if (!process.env.DATABASE_URL) {
  const user = encodeURIComponent(process.env.MYSQL_USER);
  const password = encodeURIComponent(process.env.MYSQL_PASSWORD);
  const host = process.env.MYSQL_HOST;
  const database = process.env.MYSQL_DB;
  const port = process.env.MYSQL_PORT || '3306';

  process.env.DATABASE_URL = `mysql://${user}:${password}@${host}:${port}/${database}`;
}

// Export config
export const env = {
  MYSQL_HOST: process.env.MYSQL_HOST,
  MYSQL_USER: process.env.MYSQL_USER,
  MYSQL_PASSWORD: process.env.MYSQL_PASSWORD,
  MYSQL_DB: process.env.MYSQL_DB,
  DATABASE_URL: process.env.DATABASE_URL, // Now safe to export
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
};