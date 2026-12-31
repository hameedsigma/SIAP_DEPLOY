import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { fail } from "../utils/response.js";

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }
  const token = header.slice(7).trim();
  try {
    req.user = jwt.verify(token, env.jwt.secret);
  } catch {
    req.user = null;
  }
  return next();
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return fail(res, 401, "Sesi tidak valid atau belum login. Silakan login terlebih dahulu.");
  }
  const token = header.slice(7).trim();
  try {
    req.user = jwt.verify(token, env.jwt.secret);
    return next();
  } catch {
    return fail(res, 401, "Sesi tidak valid atau telah berakhir. Silakan login kembali.");
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return fail(res, 401, "Silakan login terlebih dahulu.");
    }
    if (!allowedRoles.includes(req.user.role)) {
      return fail(res, 403, "Anda tidak memiliki izin untuk mengakses fitur ini.");
    }
    return next();
  };
}
