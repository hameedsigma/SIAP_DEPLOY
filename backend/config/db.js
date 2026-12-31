import mysql from "mysql2/promise";
import { env } from "./env.js";

// Deteksi apakah kita terhubung ke host cloud (bukan lokal).
// TiDB Cloud Serverless wajib menggunakan TLS; koneksi tanpa SSL
// langsung ditolak dan menghasilkan ER_UNKNOWN_ERROR.
// Untuk development lokal (127.0.0.1 / localhost), SSL dimatikan
// agar XAMPP / MySQL lokal tetap bekerja tanpa sertifikat.
const isLocalhost =
  env.db.host === "127.0.0.1" ||
  env.db.host === "localhost" ||
  env.db.host.startsWith("192.168.");

const sslConfig = isLocalhost
  ? undefined              // lokal: tanpa SSL
  : { rejectUnauthorized: true }; // cloud: wajib TLS penuh

export const pool = mysql.createPool({
  host:             env.db.host,
  port:             env.db.port,
  user:             env.db.user,
  password:         env.db.password,
  database:         env.db.database,
  ssl:              sslConfig,
  connectionLimit:  10,
  waitForConnections: true,
  queueLimit:       0,
  charset:          "utf8mb4",
  // TiDB Cloud menutup koneksi idle; keepalive mencegah koneksi
  // yang sudah stale dipakai lagi dari pool dan memunculkan error.
  enableKeepAlive:  true,
  keepAliveInitialDelay: 30000, // 30 detik
});

export async function testConnection() {
  const start = Date.now();
  const [rows] = await pool.execute("SELECT 1 AS ok");
  return {
    connected: rows?.[0]?.ok === 1,
    latencyMs: Date.now() - start,
  };
}
