// ============================================================
//  api/index.js — Vercel Serverless Function entry point
//  Seluruh Express app di-mount di sini sebagai serverless handler.
//  Semua route /api/v1/* ditangani oleh Express yang sama.
// ============================================================
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "../backend/config/env.js";
import apiRoutes from "../backend/routes/index.js";
import { notFoundHandler, errorHandler } from "../backend/middleware/errorHandler.js";

const app = express();

const corsOptions = {
  origin: (origin, cb) => {
    // Izinkan: tanpa origin (curl/Postman), origin terdaftar, atau sesama domain vercel.app
    if (
      !origin ||
      env.corsOrigins.includes(origin) ||
      origin.endsWith(".vercel.app")
    ) {
      return cb(null, true);
    }
    return cb(new Error(`Origin ${origin} tidak diizinkan CORS`), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(helmet());
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json({ limit: "5mb" }));

app.use("/api/v1", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
