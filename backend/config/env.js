import dotenv from "dotenv";

// Hanya load .env di development lokal.
// Di Railway/production, env var sudah diset di platform — dotenv tidak perlu jalan.
if (process.env.NODE_ENV !== "production") {
  dotenv.config();
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  db: {
    host:     process.env.DB_HOST     || "127.0.0.1",
    // TiDB Cloud Serverless pakai port 4000; MySQL lokal / XAMPP pakai 3306.
    port:     Number(process.env.DB_PORT) || 4000,
    user:     process.env.DB_USER     || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME     || "dapur_pejabat_pos",
  },
  jwt: {
    secret:    process.env.JWT_SECRET  || "dev-only-secret",
    expiresIn: process.env.JWT_EXPIRES || "8h",
  },
};
