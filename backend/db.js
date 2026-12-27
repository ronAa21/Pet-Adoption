import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const poolConfig = process.env.USE_CLOUD_DB === 'true' ? {
  connectionString: process.env.DB_URL,
  ssl: { rejectUnauthorized: false }, // Required for cloud Postgres connections
  max: 5
} : {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "postgres",
  port: Number(process.env.DB_PORT || 5432),
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "pet_society",
  max: 5
}

export const pool = new pg.Pool(poolConfig);
