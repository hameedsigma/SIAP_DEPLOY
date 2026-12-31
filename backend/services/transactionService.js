import { pool } from "../config/db.js";
import * as repo from "../repositories/transactionRepository.js";
import { findOrderById } from "../repositories/orderRepository.js";
import { generateTrxId, todayDateId } from "../utils/idGenerator.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function listTransactions() {
  return repo.findAllTransactions();
}

export async function createTransaction(payload) {
  const amount = Number(payload.amount) || 0;
  if (amount <= 0) {
    throw httpError(400, "Total pembayaran harus lebih dari 0.");
  }

  const orderId = payload.orderId && payload.orderId !== "-" ? String(payload.orderId).trim() : null;
  if (orderId) {
    const order = await findOrderById(orderId);
    if (!order) throw httpError(404, `Pesanan ${orderId} tidak ditemukan.`);
  }

  const method = String(payload.method || "Transfer bank").trim();
  const status = payload.status || (method === "QRIS" ? "Lunas" : "Menunggu verifikasi");

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const id = await generateTrxId(conn);
    const created = await repo.insertTransaction(conn, {
      id,
      orderId: orderId || "-",
      customer: String(payload.customer || "Penjualan langsung").trim(),
      date: payload.date || todayDateId(),
      amount,
      method,
      category: String(payload.category || "Pembayaran pesanan").trim(),
      status,
      note: String(payload.note || "").trim(),
    });
    await conn.commit();
    return created;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
