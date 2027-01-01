import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { testConnection } from "./config/db.js";
import apiRoutes from "./routes/index.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.set("trust proxy", 1);

if (
  process.env.NODE_ENV === "production" &&
  (!env.jwt.secret || env.jwt.secret.includes("change-me") || env.jwt.secret.includes("local-dev"))
) {
  console.warn("[SECURITY] JWT_SECRET produksi belum diganti! Set nilai acak yang kuat di .env.");
}

const corsOptions = {
  origin: (origin, cb) => {
    // Izinkan request tanpa origin (curl, Postman, same-origin) atau dari origin terdaftar
    if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
    return cb(new Error(`Origin ${origin} tidak diizinkan CORS`), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(helmet());
app.use(cors(corsOptions));
// Tangani semua preflight OPTIONS request secara eksplisit
app.options("*", cors(corsOptions));
app.use(express.json({ limit: "5mb" })); // cukup untuk gambar QRIS base64 maks 2 MB
app.use(morgan("dev"));

app.use("/api/v1", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, "0.0.0.0", async () => {
  console.log(`[API] Dapur Pejabat POS Backend berjalan di port ${env.port}`);
  console.log(`[CORS] Origins diizinkan: ${env.corsOrigins.join(", ")}`);
  try {
    const db = await testConnection();
    console.log(`[DB]  Terhubung ke ${env.db.database}@${env.db.host}:${env.db.port} (${db.latencyMs}ms)`);
  } catch (err) {
    const isLocal =
      env.db.host === "127.0.0.1" ||
      env.db.host === "localhost";
    const hint = isLocal
      ? "Pastikan MySQL / XAMPP sudah dijalankan secara lokal."
      : "Periksa nilai DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME di environment variables Railway.";
    console.warn(`[DB]  Gagal terhubung ke database (${err.code || err.message}). ${hint}`);
  }
});
