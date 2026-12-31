import dotenv from "dotenv";

// dotenv hanya mengisi variabel yang BELUM ada di process.env.
// Di Railway / Render, env var platform sudah tersedia sebelum proses
// Node.js dimulai, sehingga nilai di file .env lokal tidak menimpa
// konfigurasi produksi. File .env hanya dipakai saat development lokal.
dotenv.config();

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
