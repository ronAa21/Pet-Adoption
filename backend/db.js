import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

// Cloud URL (e.g. Aiven): strip sslmode so the explicit ssl option below is used
// instead of pg's strict verify-full behaviour (Aiven uses its own CA chain).
function cloudConnectionString(url) {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("sslmode");
    return parsed.toString();
  } catch {
    return url;
  }
}

const poolConfig = process.env.USE_CLOUD_DB === 'true' ? {
  connectionString: cloudConnectionString(process.env.DB_URL),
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
