import * as service from "../services/transactionService.js";
import { ok } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const list = asyncHandler(async (_req, res) => {
  const data = await service.listTransactions();
  return ok(res, 200, "Daftar transaksi berhasil diambil", data, { total: data.length });
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.createTransaction(req.body || {});
  return ok(res, 201, "Transaksi berhasil disimpan", data);
});
