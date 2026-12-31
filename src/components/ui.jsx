// ============================================================
//  components/ui.jsx — Shared UI primitives
// ============================================================
import React from "react";
import { ClipboardList } from "lucide-react";

export function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-zinc-100 text-zinc-600 ring-zinc-200",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    yellow: "bg-amber-50 text-amber-700 ring-amber-200",
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    red: "bg-rose-50 text-rose-700 ring-rose-200",
    orange: "bg-orange-50 text-orange-700 ring-orange-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${tones[tone] ?? tones.neutral}`}
    >
      {children}
    </span>
  );
}

export function Button({ children, variant = "dark", className = "", ...props }) {
  const styles = {
    yellow: "bg-gold text-ink hover:bg-yellow-300 disabled:opacity-50",
    light: "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-50",
    ghost: "text-zinc-500 hover:bg-zinc-100",
    dark: "bg-ink text-white hover:bg-zinc-700 disabled:opacity-50",
    danger: "bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${styles[variant] ?? styles.dark} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-zinc-200/80 bg-white shadow-soft ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1 text-[10px] font-bold tracking-[.2em] text-amber-600">{eyebrow}</p>
        <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, delta, icon: Icon, color = "yellow", note }) {
  const palette = {
    yellow: "bg-gold-soft text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${palette[color] ?? palette.yellow}`}>
          <Icon size={19} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs">
        <span className="font-semibold text-emerald-600">{delta}</span>
        <span className="text-zinc-400">{note}</span>
      </div>
    </Card>
  );
}

export function EmptyState({ title, desc, icon: Icon }) {
  const Ic = Icon ?? ClipboardList;
  return (
    <div className="py-14 text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-zinc-100 text-zinc-400">
        <Ic />
      </div>
      <p className="font-semibold text-zinc-700">{title}</p>
      {desc && <p className="mt-1 text-sm text-zinc-500">{desc}</p>}
    </div>
  );
}

// Status pesanan
export const statusStyles = {
  "Menunggu evaluasi":   "bg-amber-50 text-amber-700 ring-amber-200",
  "Menunggu pembayaran": "bg-orange-50 text-orange-700 ring-orange-200",
  "Diproses dapur":      "bg-blue-50 text-blue-700 ring-blue-200",
  Selesai:               "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Ditolak:               "bg-rose-50 text-rose-700 ring-rose-200",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${statusStyles[status] ?? "bg-zinc-100 text-zinc-600 ring-zinc-200"}`}
    >
      {status}
    </span>
  );
}

export function PaymentBadge({ status }) {
  const map = {
    Lunas: "green",
    "Menunggu verifikasi": "orange",
    "Belum dibayar": "neutral",
    "Tidak ada": "neutral",
  };
  return <Badge tone={map[status] ?? "neutral"}>{status}</Badge>;
}

export function SimBanner({ message }) {
  return (
    <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <span className="mt-0.5 shrink-0 rounded-full bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold">
        SIMULASI
      </span>
      <p>{message ?? "Halaman ini menggunakan data dummy. Aksi tidak terhubung ke backend."}</p>
    </div>
  );
}
