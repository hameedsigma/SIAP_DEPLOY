import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
  charset: "utf8mb4",
});

export async function testConnection() {
  const start = Date.now();
  const [rows] = await pool.execute("SELECT 1 AS ok");
  return {
    connected: rows?.[0]?.ok === 1,
    latencyMs: Date.now() - start,
  };
}
