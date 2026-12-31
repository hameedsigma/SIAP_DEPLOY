import { pool } from "../config/db.js";
import { formatDateId, toIsoDate } from "../utils/idGenerator.js";

const USER_SELECT = `
  SELECT
    u.user_id,
    u.full_name,
    u.email,
    u.phone,
    u.role_id,
    r.role_name,
    u.account_status,
    u.joined_date
  FROM users u
  LEFT JOIN roles r ON r.role_id = u.role_id
`;

function mapUser(r) {
  return {
    id: r.user_id,
    name: r.full_name,
    email: r.email,
    phone: r.phone || "-",
    role: r.role_name || "Kasir",
    status: r.account_status,
    joined: formatDateId(r.joined_date),
  };
}

async function resolveRoleId(conn, roleNameOrId) {
  const [rows] = await conn.execute(
    "SELECT role_id FROM roles WHERE role_id = ? OR LOWER(role_name) = LOWER(?) LIMIT 1",
    [roleNameOrId, roleNameOrId]
  );
  if (rows[0]) return rows[0].role_id;
  return 2; // default Kasir
}

export async function findAllUsers() {
  const [rows] = await pool.execute(`${USER_SELECT} ORDER BY u.user_id ASC`);
  return rows.map(mapUser);
}

export async function findUserById(id) {
  const [rows] = await pool.execute(`${USER_SELECT} WHERE u.user_id = ?`, [id]);
  return rows[0] ? mapUser(rows[0]) : null;
}

export async function findUserAuthByEmail(email) {
  const [rows] = await pool.execute(
    `SELECT u.user_id, u.full_name, u.email, u.phone, u.password_hash, r.role_name, u.account_status, u.joined_date
     FROM users u
     LEFT JOIN roles r ON r.role_id = u.role_id
     WHERE LOWER(u.email) = LOWER(?)
     LIMIT 1`,
    [email]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return { ...mapUser(r), passwordHash: r.password_hash };
}

export async function findUserAuthById(id) {
  const [rows] = await pool.execute(
    `SELECT u.user_id, u.full_name, u.email, u.phone, u.password_hash, r.role_name, u.account_status, u.joined_date
     FROM users u
     LEFT JOIN roles r ON r.role_id = u.role_id
     WHERE u.user_id = ?
     LIMIT 1`,
    [id]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return { ...mapUser(r), passwordHash: r.password_hash };
}

export async function updatePasswordHash(id, passwordHash) {
  const [result] = await pool.execute(
    "UPDATE users SET password_hash = ? WHERE user_id = ?",
    [passwordHash, id]
  );
  return result.affectedRows > 0;
}

export async function insertUser(conn, user) {
  const roleId = await resolveRoleId(conn, user.role);
  await conn.execute(
    `INSERT INTO users (user_id, full_name, email, phone, password_hash, role_id, account_status, joined_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      user.name,
      user.email,
      user.phone === "-" ? null : user.phone,
      user.passwordHash,
      roleId,
      user.status,
      toIsoDate(user.joined),
    ]
  );
  return findUserById(user.id);
}

export async function updateUserById(id, fields) {
  const roleId = await resolveRoleId(pool, fields.role);
  await pool.execute(
    `UPDATE users
     SET full_name = ?, email = ?, phone = ?, role_id = ?, account_status = ?
     WHERE user_id = ?`,
    [fields.name, fields.email, fields.phone === "-" ? null : fields.phone, roleId, fields.status, id]
  );
  return findUserById(id);
}

export async function deleteUserById(id) {
  const [result] = await pool.execute("DELETE FROM users WHERE user_id = ?", [id]);
  return result.affectedRows > 0;
}
