import { pool } from "../config/db.js";
import { formatDateId, toIsoDate } from "../utils/idGenerator.js";

const TRX_SELECT = `
  SELECT
    t.transaction_id,
    t.order_id,
    t.customer_name,
    t.transaction_date,
    t.amount,
    t.method_id,
    pm.method_name,
    t.category_id,
    tc.category_name,
    t.payment_status,
    t.note,
    t.created_at
  FROM transactions t
  LEFT JOIN payment_methods pm ON pm.method_id = t.method_id
  LEFT JOIN transaction_categories tc ON tc.category_id = t.category_id
`;

function mapTrx(r) {
  return {
    id: r.transaction_id,
    orderId: r.order_id || "-",
    customer: r.customer_name,
    date: formatDateId(r.transaction_date),
    amount: Number(r.amount),
    method: r.method_name || r.method_id,
    category: r.category_name || r.category_id,
    status: r.payment_status,
    note: r.note || "",
    createdAt: r.created_at,
  };
}

export async function findAllTransactions() {
  const [rows] = await pool.execute(
    `${TRX_SELECT} ORDER BY t.transaction_date DESC, t.created_at DESC, t.transaction_id DESC`
  );
  return rows.map(mapTrx);
}

export async function findTransactionById(conn, id) {
  const [rows] = await conn.execute(
    `${TRX_SELECT} WHERE t.transaction_id = ?`,
    [id]
  );
  return rows[0] ? mapTrx(rows[0]) : null;
}

async function resolveMethodId(conn, methodOrId) {
  const [rows] = await conn.execute(
    "SELECT method_id FROM payment_methods WHERE method_id = ? OR LOWER(method_name) = LOWER(?) LIMIT 1",
    [methodOrId, methodOrId]
  );
  if (rows[0]) return rows[0].method_id;
  const [fallback] = await conn.execute("SELECT method_id FROM payment_methods ORDER BY method_id ASC LIMIT 1");
  return fallback[0]?.method_id || "PM-001";
}

async function resolveCategoryId(conn, categoryOrId) {
  const [rows] = await conn.execute(
    "SELECT category_id FROM transaction_categories WHERE category_id = ? OR LOWER(category_name) = LOWER(?) LIMIT 1",
    [categoryOrId, categoryOrId]
  );
  if (rows[0]) return rows[0].category_id;
  const [fallback] = await conn.execute("SELECT category_id FROM transaction_categories ORDER BY category_id ASC LIMIT 1");
  return fallback[0]?.category_id || "CAT-001";
}

export async function insertTransaction(conn, trx) {
  const orderId = trx.orderId && trx.orderId !== "-" ? trx.orderId : null;
  const methodId = await resolveMethodId(conn, trx.method);
  const categoryId = await resolveCategoryId(conn, trx.category);

  await conn.execute(
    `INSERT INTO transactions
      (transaction_id, order_id, customer_name, transaction_date, amount, method_id, category_id, payment_status, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      trx.id,
      orderId,
      trx.customer,
      toIsoDate(trx.date),
      trx.amount,
      methodId,
      categoryId,
      trx.status,
      trx.note || null,
    ]
  );

  if (orderId) {
    if (trx.status === "Lunas") {
      await conn.execute(
        "UPDATE orders SET payment_status = ?, order_status = ? WHERE order_id = ?",
        ["Lunas", "Diproses dapur", orderId]
      );
    } else {
      await conn.execute(
        "UPDATE orders SET payment_status = ? WHERE order_id = ?",
        ["Menunggu verifikasi", orderId]
      );
    }
  }
  return findTransactionById(conn, trx.id);
}
