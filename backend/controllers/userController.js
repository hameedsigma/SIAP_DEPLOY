import * as service from "../services/userService.js";
import { ok } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const list = asyncHandler(async (_req, res) => {
  const data = await service.listUsers();
  return ok(res, 200, "Daftar pengguna berhasil diambil", data, { total: data.length });
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.createUser(req.body || {});
  return ok(res, 201, "Pengguna berhasil ditambahkan", data);
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.updateUser(req.params.id, req.body || {});
  return ok(res, 200, "Pengguna berhasil diperbarui", data);
});

export const remove = asyncHandler(async (req, res) => {
  const data = await service.removeUser(req.params.id);
  return ok(res, 200, "Pengguna berhasil dihapus", data);
});
