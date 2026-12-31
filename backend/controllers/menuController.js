import * as service from "../services/menuService.js";
import { ok } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const list = asyncHandler(async (req, res) => {
  const all = await service.listMenuTemplates();
  const data = req.user ? all : all.filter((m) => m.active);
  return ok(res, 200, "Template harga berhasil diambil", data, { total: data.length });
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.createMenuTemplate(req.body || {});
  return ok(res, 201, "Item template harga berhasil ditambahkan", data);
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.updateMenuTemplate(req.params.id, req.body || {});
  return ok(res, 200, "Item template harga berhasil diperbarui", data);
});

export const remove = asyncHandler(async (req, res) => {
  const data = await service.removeMenuTemplate(req.params.id);
  return ok(res, 200, "Item template harga berhasil dihapus", data);
});
