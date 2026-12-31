import { pool } from "../config/db.js";
import * as repo from "../repositories/orderRepository.js";
import { generateOrderId, formatDateId } from "../utils/idGenerator.js";

const VALID_STATUSES = [
  "Menunggu evaluasi",
  "Menunggu pembayaran",
  "Diproses dapur",
  "Selesai",
  "Ditolak",
];
const VALID_PAYMENTS = [
  "Belum dibayar",
  "Menunggu verifikasi",
  "Lunas",
  "Tidak ada",
];

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function listOrders() {
  return repo.findAllOrders();
}

export async function getOrder(id) {
  const order = await repo.findOrderById(id);
  if (!order) throw httpError(404, "Pesanan tidak ditemukan.");
  return order;
}

export async function createOrder(payload) {
  const customer = String(payload.customer || "").trim();
  const phone = String(payload.phone || "").trim();
  const request = String(payload.request || "").trim();

  if (!customer || !phone || !request) {
    throw httpError(400, "Nama pelanggan, nomor WhatsApp, dan detail kebutuhan wajib diisi.");
  }

  const conn = await pool.getConnection();
  try {
    const id = await generateOrderId(conn);
    const created = await repo.insertOrder(conn, {
      id,
      customer,
      phone,
      request,
      portions: Math.max(0, Number(payload.portions) || 0),
      date: formatDateId(payload.date),
      time: String(payload.time || "—").trim() || "—",
      estimate: Math.max(0, Number(payload.estimate) || 0),
      customerEstimate: Math.max(0, Number(payload.customerEstimate) || 0),
      status: "Menunggu evaluasi",
      payment: "Belum dibayar",
      channel: String(payload.channel || "Form website").trim() || "Form website",
      evaluation: "",
      rejectionReason: "",
    });
    return created;
  } finally {
    conn.release();
  }
}

export async function updateOrder(id, payload) {
  const existing = await repo.findOrderById(id);
  if (!existing) throw httpError(404, "Pesanan tidak ditemukan.");

  const status = payload.status ?? existing.status;
  const payment = payload.payment ?? existing.payment;
  if (!VALID_STATUSES.includes(status)) {
    throw httpError(400, "Status pesanan tidak valid.");
  }
  if (!VALID_PAYMENTS.includes(payment)) {
    throw httpError(400, "Status pembayaran tidak valid.");
  }

  return repo.updateOrderById(id, {
    customer: payload.customer !== undefined ? String(payload.customer).trim() : existing.customer,
    phone: payload.phone !== undefined ? String(payload.phone).trim() : existing.phone,
    request: payload.request !== undefined ? String(payload.request).trim() : existing.request,
    portions: payload.portions !== undefined ? Math.max(0, Number(payload.portions) || 0) : existing.portions,
    date: payload.date !== undefined ? formatDateId(payload.date) : existing.date,
    time: payload.time !== undefined ? String(payload.time || "—") : existing.time,
    estimate: payload.estimate !== undefined ? Math.max(0, Number(payload.estimate) || 0) : existing.estimate,
    customerEstimate:
      payload.customerEstimate !== undefined
        ? Math.max(0, Number(payload.customerEstimate) || 0)
        : existing.customerEstimate,
    status,
    payment,
    channel: payload.channel !== undefined ? String(payload.channel) : existing.channel,
    evaluation: payload.evaluation !== undefined ? String(payload.evaluation) : existing.evaluation,
    rejectionReason:
      payload.rejectionReason !== undefined ? String(payload.rejectionReason) : existing.rejectionReason,
  });
}

export async function removeOrder(id) {
  const deleted = await repo.deleteOrderById(id);
  if (!deleted) throw httpError(404, "Pesanan tidak ditemukan.");
  return { id, deleted: true };
}
