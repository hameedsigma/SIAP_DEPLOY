import { pool } from "../config/db.js";
import { formatDateId, formatTimeShort, toIsoDate, toSqlTime } from "../utils/idGenerator.js";

const ORDER_COLS =
  "order_id, customer_name, customer_phone, request_detail, portions, scheduled_date, scheduled_time, estimate_amount, customer_estimate, order_status, payment_status, channel, kitchen_evaluation, rejection_reason, created_at, updated_at";

function mapOrder(r) {
  return {
    id: r.order_id,
    customer: r.customer_name,
    phone: r.customer_phone,
    request: r.request_detail,
    portions: Number(r.portions),
    date: formatDateId(r.scheduled_date),
    dateIso: toIsoDate(r.scheduled_date),
    time: formatTimeShort(r.scheduled_time),
    estimate: Number(r.estimate_amount),
    customerEstimate: Number(r.customer_estimate || 0),
    status: r.order_status,
    payment: r.payment_status,
    channel: r.channel,
    evaluation: r.kitchen_evaluation || "",
    rejectionReason: r.rejection_reason || "",
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function findAllOrders() {
  const [rows] = await pool.execute(
    `SELECT ${ORDER_COLS} FROM orders ORDER BY created_at DESC, order_id DESC`
  );
  return rows.map(mapOrder);
}

export async function findOrderById(id) {
  const [rows] = await pool.execute(
    `SELECT ${ORDER_COLS} FROM orders WHERE order_id = ?`,
    [id]
  );
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function insertOrder(conn, order) {
  await conn.execute(
    `INSERT INTO orders
      (order_id, customer_name, customer_phone, request_detail, portions, scheduled_date, scheduled_time, estimate_amount, customer_estimate, order_status, payment_status, channel, kitchen_evaluation, rejection_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      order.customer,
      order.phone,
      order.request,
      Math.max(1, Number(order.portions) || 1),
      toIsoDate(order.date),
      toSqlTime(order.time),
      order.estimate,
      order.customerEstimate || 0,
      order.status,
      order.payment,
      order.channel,
      order.evaluation || null,
      order.rejectionReason || null,
    ]
  );
  return findOrderById(order.id);
}

export async function updateOrderById(id, fields) {
  await pool.execute(
    `UPDATE orders
     SET customer_name = ?,
         customer_phone = ?,
         request_detail = ?,
         portions = ?,
         scheduled_date = ?,
         scheduled_time = ?,
         estimate_amount = ?,
         customer_estimate = ?,
         order_status = ?,
         payment_status = ?,
         channel = ?,
         kitchen_evaluation = ?,
         rejection_reason = ?
     WHERE order_id = ?`,
    [
      fields.customer,
      fields.phone,
      fields.request,
      Math.max(1, Number(fields.portions) || 1),
      toIsoDate(fields.date),
      toSqlTime(fields.time),
      fields.estimate,
      fields.customerEstimate || 0,
      fields.status,
      fields.payment,
      fields.channel,
      fields.evaluation || null,
      fields.rejectionReason || null,
      id,
    ]
  );
  return findOrderById(id);
}

export async function deleteOrderById(id) {
  const [result] = await pool.execute("DELETE FROM orders WHERE order_id = ?", [id]);
  return result.affectedRows > 0;
}
