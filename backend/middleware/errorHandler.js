import { fail } from "../utils/response.js";

export function notFoundHandler(req, res) {
  return fail(res, 404, `Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, _req, res, _next) {
  // Error terkontrol dari service (memiliki status HTTP eksplisit)
  if (err?.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    return fail(res, err.statusCode, err.message);
  }

  // Duplicate key MySQL/MariaDB
  if (err?.code === "ER_DUP_ENTRY") {
    return fail(res, 409, "Data dengan nilai unik tersebut sudah terdaftar.");
  }

  // Body JSON tidak valid
  if (err?.type === "entity.parse.failed") {
    return fail(res, 400, "Format JSON tidak valid.");
  }

  // Payload terlalu besar (mis. gambar QRIS melebihi limit)
  if (err?.type === "entity.too.large") {
    return fail(res, 413, "Ukuran data terlalu besar (maksimal 5 MB).");
  }

  console.error("[SERVER ERROR]", err?.code || err?.name || "Error", err?.message || err);
  // Debug: tampilkan error detail di response (hapus setelah masalah teratasi)
  return fail(res, 500, `[DEBUG] ${err?.code || err?.name}: ${err?.message}`);
}
