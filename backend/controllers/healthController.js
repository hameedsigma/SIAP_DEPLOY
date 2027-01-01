import { testConnection } from "../config/db.js";
import { ok } from "../utils/response.js";

export async function healthCheck(_req, res) {
  try {
    const db = await testConnection();
    return ok(res, 200, "Service healthy", {
      status: "ok",
      database: db.connected ? "connected" : "down",
      latencyMs: db.latencyMs,
      version: "1.0.0",
    });
  } catch (err) {
    // Tampilkan error detail sementara untuk debug
    return ok(res, 503, "Database unavailable", {
      status: "degraded",
      database: "down",
      latencyMs: null,
      version: "1.0.0",
      debug: {
        error: err.message,
        code: err.code,
        host: process.env.DB_HOST || "NOT_SET",
        port: process.env.DB_PORT || "NOT_SET",
        user: process.env.DB_USER || "NOT_SET",
        dbName: process.env.DB_NAME || "NOT_SET",
      },
    });
  }
}
