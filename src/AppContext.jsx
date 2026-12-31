// ============================================================
//  AppContext.jsx — State terpusat terhubung ke Backend MySQL
//  - Halaman pelanggan ("/") memakai endpoint publik (tanpa login)
//  - Workspace admin ("/admin") memakai JWT Bearer token
// ============================================================
import React, {
  createContext, useContext, useState, useCallback, useEffect, useRef,
} from "react";
import {
  initialOrders, initialStaff, initialTransactions, menuTemplates,
  bankAccounts as initialBankAccounts,
} from "./data";
import { api, getAuthToken, setAuthToken, clearAuthToken } from "./api";
import { setAdminWa, saveTemplate } from "./whatsapp";

const AppContext = createContext(null);

const LS_ORDERS    = "dp_orders";
const LS_SEQ       = "dp_order_seq";
const LS_MENU      = "dp_menu";
const LS_QRIS      = "dp_qris";
const LS_BANKS     = "dp_banks";
const LS_AUTH_USER = "dp_auth_user";

function loadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}
function loadQris() {
  try { return localStorage.getItem(LS_QRIS) || ""; } catch { return ""; }
}
function saveQris(value) {
  try {
    if (value) localStorage.setItem(LS_QRIS, value);
    else localStorage.removeItem(LS_QRIS);
  } catch { /* ignore */ }
}
function getSeq() {
  try { return Number(localStorage.getItem(LS_SEQ) || 9); } catch { return 9; }
}
function saveSeq(n) {
  try { localStorage.setItem(LS_SEQ, String(n)); } catch { /* ignore */ }
}

const MONTHS_ID = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function formatDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "—";
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS_ID[Number(m) - 1] ?? m} ${y}`;
}

export function AppProvider({ children }) {
  const [orders, _setOrders] = useState(() => loadJson(LS_ORDERS) ?? initialOrders);
  const [staffList, _setStaffList] = useState(initialStaff);
  const [transactions, _setTransactions] = useState(initialTransactions);
  const [menuItems, _setMenuItems] = useState(() => loadJson(LS_MENU) ?? menuTemplates);
  const [bankAccounts, _setBankAccounts] = useState(
    () => loadJson(LS_BANKS) ?? initialBankAccounts.map((b, i) => ({ id: i + 1, ...b }))
  );
  const [qrisImage, _setQrisImage] = useState(() => loadQris());
  const [settings, setSettings] = useState({
    business_name: "Dapur Pejabat",
    business_tagline: "Solusi konsumsi acara profesional",
    admin_whatsapp: "6281200000000",
  });
  const [apiConnected, setApiConnected] = useState(false);

  // State autentikasi (khusus /admin)
  const [authUser, setAuthUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const apiRef = useRef(false);
  apiRef.current = apiConnected;
  const authRef = useRef(null);
  authRef.current = authUser;
  const staffRef = useRef(staffList);
  staffRef.current = staffList;
  const menuRef = useRef(menuItems);
  menuRef.current = menuItems;

  // Muat seluruh data terproteksi setelah admin/staf login
  const loadAdminData = useCallback(async () => {
    const [ord, trx, mnu, set, banks, waTpls] = await Promise.all([
      api.getOrders(),
      api.getTransactions(),
      api.getMenuTemplates(),
      api.getSettings(),
      api.getBankAccounts(),
      api.getWaTemplates().catch(() => null),
    ]);
    setApiConnected(true);
    if (Array.isArray(ord)) { _setOrders(ord); saveJson(LS_ORDERS, ord); }
    if (Array.isArray(trx)) _setTransactions(trx);
    if (Array.isArray(mnu)) { _setMenuItems(mnu); saveJson(LS_MENU, mnu); }
    if (Array.isArray(banks)) { _setBankAccounts(banks); saveJson(LS_BANKS, banks); }
    if (set && typeof set === "object") {
      setSettings((prev) => ({ ...prev, ...set }));
      if (typeof set.admin_whatsapp === "string" && set.admin_whatsapp) {
        setAdminWa(set.admin_whatsapp);
      }
      if (typeof set.qris_image === "string") {
        _setQrisImage(set.qris_image);
        saveQris(set.qris_image);
      }
    }
    if (Array.isArray(waTpls)) {
      for (const tpl of waTpls) {
        saveTemplate(tpl.key, tpl.body, Boolean(tpl.includeQris));
      }
    }
    // Users hanya bisa diakses peran Admin
    api.getUsers()
      .then((usr) => { if (Array.isArray(usr)) _setStaffList(usr); })
      .catch(() => { /* Kasir / Staf tidak punya akses list user */ });
  }, []);

  // Init: muat data publik (tanpa login) + cek sesi token bila ada
  useEffect(() => {
    let active = true;
    (async () => {
      // 1. Data publik untuk halaman pelanggan "/"
      try {
        const [pubCfg, pubMenu] = await Promise.all([
          api.getPublicConfig(),
          api.getMenuTemplates({ skipAuth: true }),
        ]);
        if (!active) return;
        setApiConnected(true);
        if (pubCfg) {
          setSettings((prev) => ({
            ...prev,
            business_name: pubCfg.businessName || prev.business_name,
            business_tagline: pubCfg.businessTagline || prev.business_tagline,
            admin_whatsapp: pubCfg.adminWhatsapp || prev.admin_whatsapp,
          }));
          if (pubCfg.adminWhatsapp) setAdminWa(pubCfg.adminWhatsapp);
        }
        if (Array.isArray(pubMenu) && !getAuthToken()) {
          _setMenuItems(pubMenu);
          saveJson(LS_MENU, pubMenu);
        }
      } catch {
        if (!active) return;
        setApiConnected(false);
      }

      // 2. Cek apakah sudah ada sesi login admin tersimpan
      const token = getAuthToken();
      if (token) {
        try {
          const data = await api.me();
          if (!active) return;
          setAuthUser(data.user);
          saveJson(LS_AUTH_USER, data.user);
          await loadAdminData();
        } catch {
          clearAuthToken();
          try { localStorage.removeItem(LS_AUTH_USER); } catch { /* ignore */ }
          if (active) setAuthUser(null);
        }
      }
      if (active) setAuthReady(true);
    })();
    return () => { active = false; };
  }, [loadAdminData]);

  // Dengarkan event 401 dari api.js
  useEffect(() => {
    const onUnauth = () => {
      setAuthUser(null);
      try { localStorage.removeItem(LS_AUTH_USER); } catch { /* ignore */ }
    };
    window.addEventListener("dp:unauthorized", onUnauth);
    return () => window.removeEventListener("dp:unauthorized", onUnauth);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password);
    setAuthToken(data.token);
    setAuthUser(data.user);
    saveJson(LS_AUTH_USER, data.user);
    await loadAdminData();
    return data.user;
  }, [loadAdminData]);

  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) await api.logout();
    } catch { /* ignore */ }
    clearAuthToken();
    setAuthUser(null);
    try { localStorage.removeItem(LS_AUTH_USER); } catch { /* ignore */ }
  }, []);

  const setOrders = useCallback((updater) => {
    _setOrders((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveJson(LS_ORDERS, next);
      return next;
    });
  }, []);

  const setStaffList = useCallback((updater) => {
    const prev = staffRef.current;
    const next = typeof updater === "function" ? updater(prev) : updater;
    _setStaffList(next);

    if (!apiRef.current || !authRef.current) return;
    const prevMap = new Map(prev.map((u) => [u.id, u]));
    const nextMap = new Map(next.map((u) => [u.id, u]));

    for (const item of prev) {
      if (!nextMap.has(item.id)) {
        api.deleteUser(item.id).catch((err) => console.warn("[API] deleteUser gagal:", err.message));
      }
    }
    for (const item of next) {
      const old = prevMap.get(item.id);
      if (!old) {
        api.createUser(item)
          .then((saved) => {
            if (saved) _setStaffList((cur) => cur.map((u) => (u.id === item.id ? saved : u)));
          })
          .catch((err) => console.warn("[API] createUser gagal:", err.message));
      } else if (JSON.stringify(old) !== JSON.stringify(item)) {
        api.updateUser(item.id, item).catch((err) => console.warn("[API] updateUser gagal:", err.message));
      }
    }
  }, []);

  const setMenuItems = useCallback((updater) => {
    const prev = menuRef.current;
    const next = typeof updater === "function" ? updater(prev) : updater;
    _setMenuItems(next);
    saveJson(LS_MENU, next);

    if (!apiRef.current || !authRef.current) return;
    const prevMap = new Map(prev.map((m) => [m.id, m]));
    const nextMap = new Map(next.map((m) => [m.id, m]));

    for (const item of prev) {
      if (!nextMap.has(item.id)) {
        api.deleteMenuTemplate(item.id).catch((err) => console.warn("[API] deleteMenu gagal:", err.message));
      }
    }
    for (const item of next) {
      const old = prevMap.get(item.id);
      if (!old) {
        api.createMenuTemplate(item)
          .then((saved) => {
            if (saved) {
              _setMenuItems((cur) => {
                const replaced = cur.map((m) => (m.id === item.id ? saved : m));
                saveJson(LS_MENU, replaced);
                return replaced;
              });
            }
          })
          .catch((err) => console.warn("[API] createMenu gagal:", err.message));
      } else if (JSON.stringify(old) !== JSON.stringify(item)) {
        api.updateMenuTemplate(item.id, item).catch((err) => console.warn("[API] updateMenu gagal:", err.message));
      }
    }
  }, []);

  const addBankAccount = useCallback(async (payload) => {
    if (apiRef.current && authRef.current) {
      const created = await api.createBankAccount(payload);
      _setBankAccounts((prev) => {
        const next = [...prev, created];
        saveJson(LS_BANKS, next);
        return next;
      });
      return created;
    }
    const created = { id: Date.now(), ...payload, active: payload.active !== false };
    _setBankAccounts((prev) => {
      const next = [...prev, created];
      saveJson(LS_BANKS, next);
      return next;
    });
    return created;
  }, []);

  const updateBankAccount = useCallback(async (id, payload) => {
    if (apiRef.current && authRef.current) {
      const updated = await api.updateBankAccount(id, payload);
      _setBankAccounts((prev) => {
        const next = prev.map((b) => (b.id === id ? updated : b));
        saveJson(LS_BANKS, next);
        return next;
      });
      return updated;
    }
    let updated = null;
    _setBankAccounts((prev) => {
      const next = prev.map((b) => {
        if (b.id !== id) return b;
        updated = { ...b, ...payload };
        return updated;
      });
      saveJson(LS_BANKS, next);
      return next;
    });
    return updated;
  }, []);

  const deleteBankAccount = useCallback(async (id) => {
    if (apiRef.current && authRef.current) {
      await api.deleteBankAccount(id);
    }
    _setBankAccounts((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveJson(LS_BANKS, next);
      return next;
    });
  }, []);

  const saveAppSetting = useCallback(async (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (key === "admin_whatsapp") setAdminWa(value);
    if (apiRef.current && authRef.current) {
      await api.saveSetting(key, value);
    }
  }, []);

  const setQrisImage = useCallback((value) => {
    _setQrisImage(value);
    saveQris(value);
    if (apiRef.current && authRef.current) {
      api.saveSetting("qris_image", value || "").catch((err) =>
        console.warn("[API] saveSetting qris_image gagal:", err.message)
      );
    }
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === LS_QRIS) _setQrisImage(e.newValue || "");
      if (e.key === LS_MENU && e.newValue) {
        try { _setMenuItems(JSON.parse(e.newValue)); } catch { /* ignore */ }
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  // Publik: pelanggan bisa mengirim pesanan tanpa login
  const addOrder = useCallback(async (entry) => {
    if (apiRef.current) {
      try {
        const created = await api.createOrder(entry);
        setOrders((prev) => [created, ...prev]);
        return created.id;
      } catch (err) {
        console.warn("[API] createOrder gagal, fallback lokal:", err.message);
      }
    }
    const seq = getSeq() + 1;
    saveSeq(seq);
    const id = `DP-261112-${String(seq).padStart(3, "0")}`;
    const newOrder = {
      id,
      customer: entry.customer,
      phone: entry.phone,
      request: entry.request,
      portions: Number(entry.portions) || 0,
      date: entry.date ? formatDate(entry.date) : "—",
      time: entry.time || "—",
      estimate: 0,
      customerEstimate: Number(entry.customerEstimate) || 0,
      status: "Menunggu evaluasi",
      payment: "Belum dibayar",
      channel: "Form website",
      evaluation: "",
      rejectionReason: "",
    };
    setOrders((prev) => [newOrder, ...prev]);
    return id;
  }, [setOrders]);

  const updateOrder = useCallback((updated) => {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    if (apiRef.current && authRef.current) {
      api.updateOrder(updated.id, updated).catch((err) =>
        console.warn("[API] updateOrder gagal:", err.message)
      );
    }
  }, [setOrders]);

  const addTransaction = useCallback((trx) => {
    if (apiRef.current && authRef.current) {
      api.createTransaction(trx)
        .then((created) => {
          _setTransactions((prev) => [created, ...prev]);
          if (created.orderId && created.orderId !== "-") {
            api.getOrders()
              .then((ord) => {
                if (Array.isArray(ord)) { _setOrders(ord); saveJson(LS_ORDERS, ord); }
              })
              .catch(() => {});
          }
        })
        .catch((err) => console.warn("[API] createTransaction gagal:", err.message));
      return;
    }
    _setTransactions((prev) => [trx, ...prev]);
    if (trx.orderId !== "-") {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === trx.orderId
            ? {
                ...o,
                payment: trx.status === "Lunas" ? "Lunas" : "Menunggu verifikasi",
                status: trx.status === "Lunas" ? "Diproses dapur" : o.status,
              }
            : o
        )
      );
    }
  }, [setOrders]);

  return (
    <AppContext.Provider
      value={{
        orders,
        setOrders,
        staffList,
        setStaffList,
        transactions,
        setTransactions: _setTransactions,
        addOrder,
        updateOrder,
        addTransaction,
        menuItems,
        setMenuItems,
        bankAccounts,
        addBankAccount,
        updateBankAccount,
        deleteBankAccount,
        settings,
        saveAppSetting,
        qrisImage,
        setQrisImage,
        apiConnected,
        authUser,
        authReady,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
}
