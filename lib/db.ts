import { Pool } from "pg";

// Dynamically check if we are running inside a Docker container
const isDocker = process.env.IS_DOCKER === "true" || process.env.HOSTNAME === "0.0.0.0";

const connectionString = process.env.DATABASE_URL || (
  isDocker
    ? "postgresql://postgres:password@db:5432/io_project_os"
    : "postgresql://postgres:password@localhost:54322/io_project_os"
);

export const pool = new Pool({
  connectionString,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (process.env.NODE_ENV === "development") {
    console.log("Executed query", { text, duration, rows: res.rowCount });
  }
  return res;
}
