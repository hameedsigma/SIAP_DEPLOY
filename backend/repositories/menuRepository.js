import { pool } from "../config/db.js";

const MENU_COLS =
  "id, category, name, description, price, unit, popular, active, created_at, updated_at";

function mapMenu(r) {
  return {
    id: r.id,
    category: r.category,
    name: r.name,
    desc: r.description || "",
    price: Number(r.price),
    unit: r.unit,
    popular: Boolean(r.popular),
    active: Boolean(r.active),
  };
}

export async function findAllMenuTemplates() {
  const [rows] = await pool.execute(
    `SELECT ${MENU_COLS} FROM menu_templates ORDER BY id ASC`
  );
  return rows.map(mapMenu);
}

export async function findMenuById(id) {
  const [rows] = await pool.execute(
    `SELECT ${MENU_COLS} FROM menu_templates WHERE id = ?`,
    [id]
  );
  return rows[0] ? mapMenu(rows[0]) : null;
}

export async function insertMenu(conn, item) {
  await conn.execute(
    `INSERT INTO menu_templates (id, category, name, description, price, unit, popular, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.category,
      item.name,
      item.desc,
      item.price,
      item.unit,
      item.popular ? 1 : 0,
      item.active ? 1 : 0,
    ]
  );
  return findMenuById(item.id);
}

export async function updateMenuById(id, item) {
  await pool.execute(
    `UPDATE menu_templates
     SET category = ?, name = ?, description = ?, price = ?, unit = ?, popular = ?, active = ?
     WHERE id = ?`,
    [
      item.category,
      item.name,
      item.desc,
      item.price,
      item.unit,
      item.popular ? 1 : 0,
      item.active ? 1 : 0,
      id,
    ]
  );
  return findMenuById(id);
}

export async function deleteMenuById(id) {
  const [result] = await pool.execute(
    "DELETE FROM menu_templates WHERE id = ?",
    [id]
  );
  return result.affectedRows > 0;
}
