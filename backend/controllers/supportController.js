import * as service from "../services/supportService.js";
import { ok } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const publicConfig = asyncHandler(async (_req, res) => {
  const settings = await service.listSettings();
  return ok(res, 200, "Konfigurasi publik berhasil diambil", {
    businessName: settings.business_name || "Dapur Pejabat",
    businessTagline: settings.business_tagline || "Solusi konsumsi acara profesional",
    adminWhatsapp: settings.admin_whatsapp || "6281200000000",
  });
});

export const supportData = asyncHandler(async (_req, res) => {
  const data = await service.getSupportData();
  return ok(res, 200, "Data pendukung berhasil diambil", data);
});

export const listBankAccounts = asyncHandler(async (_req, res) => {
  const data = await service.listBankAccounts();
  return ok(res, 200, "Daftar rekening bank berhasil diambil", data, { total: data.length });
});

export const createBankAccount = asyncHandler(async (req, res) => {
  const data = await service.createBankAccount(req.body || {});
  return ok(res, 201, "Rekening bank berhasil ditambahkan", data);
});

export const updateBankAccount = asyncHandler(async (req, res) => {
  const data = await service.updateBankAccount(req.params.id, req.body || {});
  return ok(res, 200, "Rekening bank berhasil diperbarui", data);
});

export const deleteBankAccount = asyncHandler(async (req, res) => {
  const data = await service.removeBankAccount(req.params.id);
  return ok(res, 200, "Rekening bank berhasil dihapus", data);
});

export const listWaTemplates = asyncHandler(async (_req, res) => {
  const data = await service.listWaTemplates();
  return ok(res, 200, "Template WhatsApp berhasil diambil", data, { total: data.length });
});

export const updateWaTemplate = asyncHandler(async (req, res) => {
  const data = await service.saveWaTemplate(req.params.key, req.body || {});
  return ok(res, 200, "Template WhatsApp berhasil disimpan", data);
});

export const listSettings = asyncHandler(async (_req, res) => {
  const data = await service.listSettings();
  return ok(res, 200, "Pengaturan berhasil diambil", data);
});

export const updateSetting = asyncHandler(async (req, res) => {
  const data = await service.saveSetting(req.params.key, req.body?.value);
  return ok(res, 200, "Pengaturan berhasil disimpan", data);
});
