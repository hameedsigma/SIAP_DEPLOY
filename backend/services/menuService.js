import { pool } from "../config/db.js";
import * as repo from "../repositories/menuRepository.js";
import { generateMenuId } from "../utils/idGenerator.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function listMenuTemplates() {
  return repo.findAllMenuTemplates();
}

export async function createMenuTemplate(payload) {
  const name = String(payload.name || "").trim();
  const price = Number(payload.price) || 0;
  if (!name) throw httpError(400, "Nama item wajib diisi.");
  if (price <= 0) throw httpError(400, "Harga per satuan harus lebih dari 0.");

  const conn = await pool.getConnection();
  try {
    const id = await generateMenuId(conn);
    return await repo.insertMenu(conn, {
      id,
      category: String(payload.category || "Nasi Box").trim(),
      name,
      desc: String(payload.desc || "").trim(),
      price,
      unit: String(payload.unit || "porsi").trim(),
      popular: Boolean(payload.popular),
      active: payload.active !== false,
    });
  } finally {
    conn.release();
  }
}

export async function updateMenuTemplate(id, payload) {
  const existing = await repo.findMenuById(id);
  if (!existing) throw httpError(404, "Item template harga tidak ditemukan.");

  const price = payload.price !== undefined ? Number(payload.price) : existing.price;
  if (price <= 0) throw httpError(400, "Harga per satuan harus lebih dari 0.");

  return repo.updateMenuById(id, {
    category: payload.category !== undefined ? String(payload.category).trim() : existing.category,
    name: payload.name !== undefined ? String(payload.name).trim() : existing.name,
    desc: payload.desc !== undefined ? String(payload.desc).trim() : existing.desc,
    price,
    unit: payload.unit !== undefined ? String(payload.unit).trim() : existing.unit,
    popular: payload.popular !== undefined ? Boolean(payload.popular) : existing.popular,
    active: payload.active !== undefined ? Boolean(payload.active) : existing.active,
  });
}

export async function removeMenuTemplate(id) {
  const deleted = await repo.deleteMenuById(id);
  if (!deleted) throw httpError(404, "Item template harga tidak ditemukan.");
  return { id, deleted: true };
}
