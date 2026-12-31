// ============================================================
//  AdminApp.jsx — Shell workspace admin (sidebar + state router)
// ============================================================
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, ClipboardList, ReceiptText, History, Users,
  SlidersHorizontal, FileBarChart, MessageCircle, Settings,
  Bell, ChevronDown, Menu as MenuIcon, X, ChefHat, Sparkles, LogOut,
} from "lucide-react";

import { useAppContext } from "./AppContext";
import AdminLoginPage from "./components/AdminLoginPage";
import Dashboard from "./components/Dashboard";
import OrdersPage from "./components/OrdersPage";
import OrderDetail from "./components/OrderDetail";
import PosPage from "./components/PosPage";
import HistoriPage from "./components/HistoriPage";
import StaffPage from "./components/StaffPage";
import SupportDataPage from "./components/SupportDataPage";
import LaporanPage from "./components/LaporanPage";
import WhatsAppPage from "./components/WhatsAppPage";
import SettingsPage from "./components/SettingsPage";

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      ["Dashboard", LayoutDashboard],
      ["Permintaan Pesanan", ClipboardList],
      ["Transaksi POS", ReceiptText],
      ["Histori Transaksi", History],
    ],
  },
  {
    label: "MANAJEMEN",
    items: [
      ["Pengguna & Staf", Users],
      ["Data Pendukung", SlidersHorizontal],
      ["Laporan", FileBarChart],
    ],
  },
  {
    label: "PENGATURAN",
    items: [
      ["WhatsApp", MessageCircle],
      ["Pengaturan Sistem", Settings],
    ],
  },
];

const CURRENT_DATE = "Kamis, 12 November 2026";

export default function AdminApp() {
  const {
    orders, updateOrder, staffList, setStaffList, transactions, addTransaction,
    authUser, authReady, logout,
  } = useAppContext();

  const [page, setPage] = useState("Dashboard");
  const [selected, setSelected] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const prevCountRef = useRef(orders.length);

  // Deteksi pesanan baru yang masuk dari tab pelanggan
  useEffect(() => {
    if (orders.length > prevCountRef.current) {
      setNewOrderAlert(true);
      setTimeout(() => setNewOrderAlert(false), 5000);
    }
    prevCountRef.current = orders.length;
  }, [orders.length]);

  if (!authReady) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f6f3]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-gold" />
          <p className="text-xs font-semibold text-zinc-500">Memeriksa sesi admin...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <AdminLoginPage />;
  }

  const firstName = (authUser.name || "Admin").split(" ")[0];
  const initials = (authUser.name || "AD")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const pendingCount = orders.filter(o => o.status === "Menunggu evaluasi").length;

  const renderPage = () => {
    switch (page) {
      case "Dashboard":
        return <Dashboard orders={orders} setPage={setPage} />;
      case "Permintaan Pesanan":
        return <OrdersPage orders={orders} onDetail={o => setSelected(o)} />;
      case "Transaksi POS":
        return <PosPage orders={orders} onCreateTransaction={addTransaction} />;
      case "Histori Transaksi":
        return <HistoriPage transactions={transactions} />;
      case "Pengguna & Staf":
        return <StaffPage staff={staffList} setStaff={setStaffList} />;
      case "Data Pendukung":
        return <SupportDataPage />;
      case "Laporan":
        return <LaporanPage transactions={transactions} />;
      case "WhatsApp":
        return <WhatsAppPage />;
      case "Pengaturan Sistem":
        return <SettingsPage />;
      default:
        return <Dashboard orders={orders} setPage={setPage} />;
    }
  };

  const sidebarInner = (
    <aside className="flex h-full flex-col bg-ink text-white">
      <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold text-ink">
          <ChefHat size={22} />
        </div>
        <div>
          <p className="text-sm font-extrabold tracking-wide">DAPUR PEJABAT</p>
          <p className="text-[9px] tracking-[.22em] text-zinc-500">POS WORKSPACE</p>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-5">
        {navGroups.map(group => (
          <div key={group.label} className="mb-6">
            <p className="mb-2 px-3 text-[9px] font-bold tracking-[.2em] text-zinc-600">
              {group.label}
            </p>
            {group.items
              .filter(([label]) => label !== "Pengguna & Staf" || authUser.role === "Admin")
              .map(([label, Icon]) => (
              <button
                key={label}
                onClick={() => { setPage(label); setMobileOpen(false); }}
                className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition ${
                  page === label
                    ? "bg-gold font-bold text-ink shadow-lg shadow-amber-900/10"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} className="shrink-0" />
                <span className="truncate">{label}</span>
                {label === "Permintaan Pesanan" && pendingCount > 0 && (
                  <span className={`ml-auto rounded-md px-1.5 py-0.5 text-[10px] ${
                    page === label ? "bg-ink/10 text-ink" : "bg-gold text-ink"
                  }`}>
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-gold" />
            <span className="text-xs font-semibold">Workspace Pro</span>
          </div>
          <p className="mt-2 text-[10px] leading-4 text-zinc-500">
            Kelola pesanan dan operasional dalam satu tempat.
          </p>
          <div className="mt-3 h-1 rounded-full bg-white/10">
            <div className="h-1 w-2/3 rounded-full bg-gold" />
          </div>
        </div>
        <div className="mt-3 border-t border-white/5 pt-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-500 hover:text-white"
          >
            ← Form pelanggan publik
          </Link>
          <button
            className="flex w-full items-center gap-3 px-3 py-2 text-xs text-zinc-500 hover:text-white"
            onClick={logout}
          >
            <LogOut size={15} /> Keluar dari sistem
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f6f6f3]">
      {/* Desktop sidebar */}
      <div className="fixed inset-y-0 left-0 z-30 hidden w-[250px] lg:block">{sidebarInner}</div>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-[280px]">{sidebarInner}</div>
        </div>
      )}

      <main className="min-h-screen lg:ml-[250px]">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-zinc-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 hover:bg-zinc-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
            >
              <MenuIcon />
            </button>
            <div>
              <p className="text-xs font-semibold text-zinc-800">Selamat datang, {firstName}</p>
              <p className="mt-0.5 text-[10px] text-zinc-400">{CURRENT_DATE}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button className="relative rounded-xl p-2 text-zinc-500 hover:bg-zinc-100" aria-label="Notifikasi">
              <Bell size={18} />
              {pendingCount > 0 && (
                <i className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500 ring-2 ring-white" />
              )}
            </button>
            <div className="hidden h-8 w-px bg-zinc-200 sm:block" />
            <div className="relative">
              <button
                onClick={() => setProfileOpen(v => !v)}
                className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-zinc-50"
              >
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-xs font-bold text-gold">
                  {initials}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-bold">{authUser.name}</p>
                  <p className="text-[10px] text-zinc-400">{authUser.role}</p>
                </div>
                <ChevronDown size={14} className="text-zinc-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-12 w-48 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl">
                  <button
                    onClick={() => { setPage("Pengaturan Sistem"); setProfileOpen(false); }}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-50"
                  >
                    Pengaturan akun
                  </button>
                  <button
                    onClick={() => { setProfileOpen(false); logout(); }}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                  >
                    Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="mx-auto max-w-[1500px] p-5 md:p-8">
          {/* Alert pesanan baru dari form pelanggan */}
          {newOrderAlert && (
            <button
              onClick={() => { setPage("Permintaan Pesanan"); setNewOrderAlert(false); }}
              className="mb-5 flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-sm text-emerald-800 hover:bg-emerald-100"
            >
              <span className="font-semibold">
                Pesanan baru masuk dari form pelanggan — klik untuk melihat daftar permintaan.
              </span>
              <ClipboardList size={18} className="shrink-0 text-emerald-600" />
            </button>
          )}
          {renderPage()}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-5 text-[10px] text-zinc-400">
            <span>© 2026 Dapur Pejabat POS · Front-end prototype</span>
            <span>React · Vite · Tailwind CSS</span>
          </footer>
        </div>
      </main>

      {/* Order detail slide-over */}
      {selected && (
        <OrderDetail
          order={selected}
          onClose={() => setSelected(null)}
          onUpdate={updated => {
            updateOrder(updated);
            setSelected(updated);
          }}
        />
      )}
    </div>
  );
}
