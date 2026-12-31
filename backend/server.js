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

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      // Izinkan request tanpa origin (curl, Postman, same-origin) atau dari origin terdaftar
      if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`Origin ${origin} tidak diizinkan CORS`), false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" })); // cukup untuk gambar QRIS base64 maks 2 MB
app.use(morgan("dev"));

app.use("/api/v1", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, async () => {
  console.log(`[API] Dapur Pejabat POS Backend berjalan di http://localhost:${env.port}`);
  try {
    const db = await testConnection();
    console.log(`[DB]  Terhubung ke ${env.db.database}@${env.db.host}:${env.db.port} (${db.latencyMs}ms)`);
  } catch (err) {
    console.warn(`[DB]  Belum terhubung ke MySQL (${err.code || err.message}). Pastikan MySQL di XAMPP sudah dijalankan.`);
  }
});
