import * as repo from "../repositories/supportRepository.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function getSupportData() {
  const [paymentMethods, bankAccounts, transactionCategories] = await Promise.all([
    repo.getPaymentMethods(),
    repo.getBankAccounts(),
    repo.getTransactionCategories(),
  ]);
  return { paymentMethods, bankAccounts, transactionCategories };
}

export async function listBankAccounts() {
  return repo.getBankAccounts();
}

export async function createBankAccount(payload) {
  const bank = String(payload.bank || "").trim();
  const accountNumber = String(payload.accountNumber || "").trim();
  const accountName = String(payload.accountName || "").trim();
  if (!bank || !accountNumber || !accountName) {
    throw httpError(400, "Nama bank, nomor rekening, dan nama pemilik wajib diisi.");
  }
  return repo.insertBankAccount({
    bank: bank.slice(0, 50),
    accountNumber: accountNumber.slice(0, 30),
    accountName: accountName.slice(0, 100),
    active: payload.active !== false,
  });
}

export async function updateBankAccount(id, payload) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    throw httpError(400, "ID rekening tidak valid.");
  }
  const existing = await repo.findBankAccountById(numId);
  if (!existing) throw httpError(404, "Rekening bank tidak ditemukan.");

  const bank = payload.bank !== undefined ? String(payload.bank).trim() : existing.bank;
  const accountNumber =
    payload.accountNumber !== undefined ? String(payload.accountNumber).trim() : existing.accountNumber;
  const accountName =
    payload.accountName !== undefined ? String(payload.accountName).trim() : existing.accountName;

  if (!bank || !accountNumber || !accountName) {
    throw httpError(400, "Nama bank, nomor rekening, dan nama pemilik wajib diisi.");
  }

  return repo.updateBankAccountById(numId, {
    bank: bank.slice(0, 50),
    accountNumber: accountNumber.slice(0, 30),
    accountName: accountName.slice(0, 100),
    active: payload.active !== undefined ? Boolean(payload.active) : existing.active,
  });
}

export async function removeBankAccount(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    throw httpError(400, "ID rekening tidak valid.");
  }
  const deleted = await repo.deleteBankAccountById(numId);
  if (!deleted) throw httpError(404, "Rekening bank tidak ditemukan.");
  return { id: numId, deleted: true };
}

export async function listWaTemplates() {
  return repo.getWaTemplates();
}

export async function saveWaTemplate(key, payload) {
  const existing = await repo.findWaTemplateByKey(key);
  if (!existing) throw httpError(404, "Template WhatsApp tidak ditemukan.");

  const body = typeof payload.body === "string" ? payload.body : existing.body;
  const includeQris =
    typeof payload.includeQris === "boolean" ? payload.includeQris : existing.includeQris;

  return repo.updateWaTemplate(key, body, includeQris);
}

export async function listSettings() {
  return repo.getAllSettings();
}

export async function saveSetting(key, value) {
  const safeKey = String(key || "").trim();
  if (!safeKey || !/^[a-z0-9_]+$/i.test(safeKey)) {
    throw httpError(400, "Key pengaturan tidak valid.");
  }
  return repo.upsertSetting(safeKey, typeof value === "string" ? value : String(value ?? ""));
}
