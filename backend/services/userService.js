import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";
import * as repo from "../repositories/userRepository.js";
import { generateUserId, todayDateId } from "../utils/idGenerator.js";

const VALID_ROLES = ["Admin", "Kasir", "Staf Operasional"];
const VALID_STATUSES = ["Aktif", "Nonaktif"];

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function listUsers() {
  return repo.findAllUsers();
}

export async function createUser(payload) {
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const role = payload.role || "Kasir";

  if (!name || !email) {
    throw httpError(400, "Nama dan email wajib diisi.");
  }
  if (!VALID_ROLES.includes(role)) {
    throw httpError(400, "Peran pengguna tidak valid.");
  }

  const rawPassword = String(payload.password || "password123");
  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const conn = await pool.getConnection();
  try {
    const id = await generateUserId(conn);
    return await repo.insertUser(conn, {
      id,
      name,
      email,
      passwordHash,
      phone: String(payload.phone || "-").trim() || "-",
      role,
      status: VALID_STATUSES.includes(payload.status) ? payload.status : "Aktif",
      joined: payload.joined || todayDateId(),
    });
  } finally {
    conn.release();
  }
}

export async function updateUser(id, payload) {
  const existing = await repo.findUserById(id);
  if (!existing) throw httpError(404, "Pengguna tidak ditemukan.");

  const role = payload.role ?? existing.role;
  const status = payload.status ?? existing.status;
  if (!VALID_ROLES.includes(role)) throw httpError(400, "Peran pengguna tidak valid.");
  if (!VALID_STATUSES.includes(status)) throw httpError(400, "Status pengguna tidak valid.");

  return repo.updateUserById(id, {
    name: payload.name !== undefined ? String(payload.name).trim() : existing.name,
    email: payload.email !== undefined ? String(payload.email).trim().toLowerCase() : existing.email,
    phone: payload.phone !== undefined ? String(payload.phone).trim() || "-" : existing.phone,
    role,
    status,
  });
}

export async function removeUser(id) {
  const deleted = await repo.deleteUserById(id);
  if (!deleted) throw httpError(404, "Pengguna tidak ditemukan.");
  return { id, deleted: true };
}
