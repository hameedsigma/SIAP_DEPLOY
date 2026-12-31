// Format ID: DP-YYMMDD-NNN / TRX-YYMMDD-NNN / USR-NNN / MN-NNN
function todayStamp() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
}

export async function generateOrderId(conn) {
  const prefix = `DP-${todayStamp()}-`;
  const [rows] = await conn.execute(
    "SELECT MAX(CAST(SUBSTRING_INDEX(order_id, '-', -1) AS UNSIGNED)) AS max_seq FROM orders WHERE order_id LIKE ?",
    [`${prefix}%`]
  );
  const next = Number(rows?.[0]?.max_seq || 0) + 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}

export async function generateTrxId(conn) {
  const prefix = `TRX-${todayStamp()}-`;
  const [rows] = await conn.execute(
    "SELECT MAX(CAST(SUBSTRING_INDEX(transaction_id, '-', -1) AS UNSIGNED)) AS max_seq FROM transactions WHERE transaction_id LIKE ?",
    [`${prefix}%`]
  );
  const next = Number(rows?.[0]?.max_seq || 0) + 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}

export async function generateUserId(conn) {
  const [rows] = await conn.execute(
    "SELECT MAX(CAST(SUBSTRING_INDEX(user_id, '-', -1) AS UNSIGNED)) AS max_seq FROM users WHERE user_id LIKE 'USR-%'"
  );
  const next = Number(rows?.[0]?.max_seq || 0) + 1;
  return `USR-${String(next).padStart(3, "0")}`;
}

export async function generateMenuId(conn) {
  const [rows] = await conn.execute(
    "SELECT MAX(CAST(SUBSTRING_INDEX(id, '-', -1) AS UNSIGNED)) AS max_seq FROM menu_templates WHERE id LIKE 'MN-%'"
  );
  const next = Number(rows?.[0]?.max_seq || 0) + 1;
  return `MN-${String(next).padStart(3, "0")}`;
}

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_MAP = Object.fromEntries(MONTHS_ID.map((m, i) => [m.toLowerCase(), i + 1]));

export function formatDateId(value) {
  if (!value) return "—";
  if (value instanceof Date) {
    return `${value.getDate()} ${MONTHS_ID[value.getMonth()]} ${value.getFullYear()}`;
  }
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const [y, m, d] = s.slice(0, 10).split("-");
    return `${Number(d)} ${MONTHS_ID[Number(m) - 1] ?? m} ${y}`;
  }
  return s;
}

export function toIsoDate(value) {
  if (!value) {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  if (value instanceof Date) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (m && MONTHS_MAP[m[2].toLowerCase()]) {
    return `${m[3]}-${String(MONTHS_MAP[m[2].toLowerCase()]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
  }
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function toSqlTime(value) {
  const s = String(value || "").trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(s)) return s;
  if (/^\d{2}:\d{2}$/.test(s)) return `${s}:00`;
  return "12:00:00";
}

export function formatTimeShort(value) {
  if (!value) return "—";
  const s = String(value);
  return /^\d{2}:\d{2}/.test(s) ? s.slice(0, 5) : s;
}

export function todayDateId() {
  const d = new Date();
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}
