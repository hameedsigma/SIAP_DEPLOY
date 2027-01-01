// ============================================================
//  api.js — Client HTTP untuk Dapur Pejabat POS Backend
//  Mendukung JWT Bearer token untuk halaman /admin;
//  endpoint publik (pelanggan) tetap bekerja tanpa token.
// ============================================================

export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.origin
    ? `${window.location.origin}/api/v1`
    : "http://localhost:3000/api/v1");

const TOKEN_KEY = "dp_auth_token";

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export function clearAuthToken() {
  setAuthToken("");
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const payload = await res.json().catch(() => null);

  if (res.status === 401 && !options.skipAuth && path !== "/auth/login") {
    clearAuthToken();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("dp:unauthorized"));
    }
  }

  if (!res.ok || payload?.success === false) {
    const err = new Error(payload?.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return payload?.data;
}

export const api = {
  health: () => request("/health", { skipAuth: true }),
  getPublicConfig: () => request("/public/config", { skipAuth: true }),

  // Auth (hanya admin/kasir/staf)
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    }),
  me: () => request("/auth/me"),
  logout: () => request("/auth/logout", { method: "POST" }),
  changePassword: (currentPassword, newPassword) =>
    request("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Orders (POST publik untuk form pelanggan; lainnya terproteksi)
  getOrders: () => request("/orders"),
  createOrder: (body) =>
    request("/orders", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify(body),
    }),
  updateOrder: (id, body) =>
    request(`/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteOrder: (id) =>
    request(`/orders/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Transactions
  getTransactions: () => request("/transactions"),
  createTransaction: (body) =>
    request("/transactions", { method: "POST", body: JSON.stringify(body) }),

  // Users / Staff
  getUsers: () => request("/users"),
  createUser: (body) =>
    request("/users", { method: "POST", body: JSON.stringify(body) }),
  updateUser: (id, body) =>
    request(`/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteUser: (id) =>
    request(`/users/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Menu Templates (GET publik untuk estimator pelanggan)
  getMenuTemplates: (opts = {}) => request("/menu-templates", opts),
  createMenuTemplate: (body) =>
    request("/menu-templates", { method: "POST", body: JSON.stringify(body) }),
  updateMenuTemplate: (id, body) =>
    request(`/menu-templates/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteMenuTemplate: (id) =>
    request(`/menu-templates/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // Support Data, Bank Accounts, WA Templates & Settings
  getSupportData: () => request("/support-data"),
  getBankAccounts: () => request("/bank-accounts"),
  createBankAccount: (body) =>
    request("/bank-accounts", { method: "POST", body: JSON.stringify(body) }),
  updateBankAccount: (id, body) =>
    request(`/bank-accounts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteBankAccount: (id) =>
    request(`/bank-accounts/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getWaTemplates: () => request("/wa-templates"),
  updateWaTemplate: (key, body) =>
    request(`/wa-templates/${encodeURIComponent(key)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  getSettings: () => request("/settings"),
  saveSetting: (key, value) =>
    request(`/settings/${encodeURIComponent(key)}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    }),
};
