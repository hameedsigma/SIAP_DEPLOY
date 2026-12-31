import { pool } from "../config/db.js";

export async function getPaymentMethods() {
  const [rows] = await pool.execute(
    "SELECT method_id, method_name, description, is_active FROM payment_methods ORDER BY method_id ASC"
  );
  return rows.map((r) => ({
    id: r.method_id,
    name: r.method_name,
    description: r.description || "",
    active: Boolean(r.is_active),
  }));
}

function mapBankAccount(r) {
  return {
    id: r.account_id,
    bank: r.bank_name,
    accountNumber: r.account_number,
    accountName: r.account_holder,
    active: Boolean(r.is_active),
  };
}

export async function getBankAccounts() {
  const [rows] = await pool.execute(
    "SELECT account_id, bank_name, account_number, account_holder, is_active FROM bank_accounts ORDER BY account_id ASC"
  );
  return rows.map(mapBankAccount);
}

export async function findBankAccountById(id) {
  const [rows] = await pool.execute(
    "SELECT account_id, bank_name, account_number, account_holder, is_active FROM bank_accounts WHERE account_id = ?",
    [id]
  );
  return rows[0] ? mapBankAccount(rows[0]) : null;
}

export async function insertBankAccount(account) {
  const [result] = await pool.execute(
    "INSERT INTO bank_accounts (bank_name, account_number, account_holder, is_active) VALUES (?, ?, ?, ?)",
    [account.bank, account.accountNumber, account.accountName, account.active ? 1 : 0]
  );
  return findBankAccountById(result.insertId);
}

export async function updateBankAccountById(id, account) {
  await pool.execute(
    "UPDATE bank_accounts SET bank_name = ?, account_number = ?, account_holder = ?, is_active = ? WHERE account_id = ?",
    [account.bank, account.accountNumber, account.accountName, account.active ? 1 : 0, id]
  );
  return findBankAccountById(id);
}

export async function deleteBankAccountById(id) {
  const [result] = await pool.execute("DELETE FROM bank_accounts WHERE account_id = ?", [id]);
  return result.affectedRows > 0;
}

export async function getTransactionCategories() {
  const [rows] = await pool.execute(
    "SELECT category_id, category_name, description FROM transaction_categories ORDER BY category_id ASC"
  );
  return rows.map((r) => ({
    id: r.category_id,
    name: r.category_name,
    description: r.description || "",
  }));
}

export async function getWaTemplates() {
  const [rows] = await pool.execute(
    "SELECT template_key, template_name, message_body, include_qris, is_active, updated_at FROM wa_message_templates ORDER BY template_id ASC"
  );
  return rows.map((r) => ({
    key: r.template_key,
    name: r.template_name,
    body: r.message_body,
    includeQris: Boolean(r.include_qris),
    active: Boolean(r.is_active),
    updatedAt: r.updated_at,
  }));
}

export async function findWaTemplateByKey(key) {
  const [rows] = await pool.execute(
    "SELECT template_key, template_name, message_body, include_qris, is_active, updated_at FROM wa_message_templates WHERE template_key = ?",
    [key]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    key: r.template_key,
    name: r.template_name,
    body: r.message_body,
    includeQris: Boolean(r.include_qris),
    active: Boolean(r.is_active),
    updatedAt: r.updated_at,
  };
}

export async function updateWaTemplate(key, body, includeQris) {
  await pool.execute(
    "UPDATE wa_message_templates SET message_body = ?, include_qris = ? WHERE template_key = ?",
    [body, includeQris ? 1 : 0, key]
  );
  return findWaTemplateByKey(key);
}

export async function getAllSettings() {
  const [rows] = await pool.execute(
    "SELECT setting_key, setting_value FROM app_settings ORDER BY setting_key ASC"
  );
  const map = {};
  for (const r of rows) {
    map[r.setting_key] = r.setting_value ?? "";
  }
  return map;
}

export async function upsertSetting(key, value, description = null) {
  await pool.execute(
    `INSERT INTO app_settings (setting_key, setting_value, description)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [key, value ?? "", description]
  );
  return { key, value: value ?? "" };
}
