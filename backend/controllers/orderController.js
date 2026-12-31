import * as service from "../services/orderService.js";
import { ok } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const list = asyncHandler(async (_req, res) => {
  const data = await service.listOrders();
  return ok(res, 200, "Daftar pesanan berhasil diambil", data, { total: data.length });
});

export const getById = asyncHandler(async (req, res) => {
  const data = await service.getOrder(req.params.id);
  return ok(res, 200, "Detail pesanan berhasil diambil", data);
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.createOrder(req.body || {});
  return ok(res, 201, "Permintaan pesanan berhasil dikirim", data);
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.updateOrder(req.params.id, req.body || {});
  return ok(res, 200, "Pesanan berhasil diperbarui", data);
});

export const remove = asyncHandler(async (req, res) => {
  const data = await service.removeOrder(req.params.id);
  return ok(res, 200, "Pesanan berhasil dihapus", data);
});
