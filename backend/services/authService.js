import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import * as userRepo from "../repositories/userRepository.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function login(payload) {
  const email = String(payload.email || "").trim().toLowerCase();
  const password = String(payload.password || "");

  if (!email || !email.includes("@")) {
    throw httpError(400, "Email wajib diisi dengan format yang valid.");
  }
  if (!password) {
    throw httpError(400, "Password wajib diisi.");
  }

  const user = await userRepo.findUserAuthByEmail(email);
  if (!user) {
    throw httpError(401, "Email atau password salah.");
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw httpError(401, "Email atau password salah.");
  }

  if (user.status !== "Aktif") {
    throw httpError(403, "Akun Anda sedang nonaktif. Hubungi administrator.");
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    joined: user.joined,
  };

  const token = jwt.sign(
    {
      sub: safeUser.id,
      email: safeUser.email,
      name: safeUser.name,
      role: safeUser.role,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  return { token, user: safeUser };
}

export async function getProfile(userId) {
  const user = await userRepo.findUserById(userId);
  if (!user) throw httpError(404, "Pengguna tidak ditemukan.");
  if (user.status !== "Aktif") {
    throw httpError(403, "Akun Anda sedang nonaktif. Hubungi administrator.");
  }
  return user;
}

export async function changePassword(userId, payload) {
  const currentPassword = String(payload.currentPassword || "");
  const newPassword = String(payload.newPassword || "");

  if (!currentPassword || !newPassword) {
    throw httpError(400, "Password lama dan password baru wajib diisi.");
  }
  if (newPassword.length < 8) {
    throw httpError(400, "Password baru minimal 8 karakter.");
  }

  const user = await userRepo.findUserAuthById(userId);
  if (!user) throw httpError(404, "Pengguna tidak ditemukan.");

  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) {
    throw httpError(401, "Password lama tidak sesuai.");
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await userRepo.updatePasswordHash(userId, newHash);
  return { updated: true };
}
