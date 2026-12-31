// ============================================================
//  Dashboard.jsx — M6: Dashboard & Analitik
// ============================================================
import React from "react";
import {
  ShoppingBag, Wallet, Clock3, CheckCircle2, ArrowUpRight,
  MoreHorizontal, ArrowRight, Plus,
} from "lucide-react";
import { Card, SectionTitle, StatCard, StatusBadge, PaymentBadge } from "./ui";
import { rupiah } from "../data";

const money = rupiah;

const BARS = [38, 58, 45, 72, 54, 88, 66, 78, 52, 95, 72, 84];
const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

export default function Dashboard({ orders, setPage }) {
  const waiting = orders.filter(o =>
    ["Menunggu evaluasi", "Menunggu pembayaran"].includes(o.status)
  ).length;
  const completed = orders.filter(o => o.status === "Selesai").length;
  const revenue = orders
    .filter(o => o.payment === "Lunas")
    .reduce((a, o) => a + o.estimate, 0);

  return (
    <>
      <SectionTitle
        eyebrow="OVERVIEW · 12 NOVEMBER 2026"
        title="Dashboard"
        subtitle="Pantau aktivitas pesanan dan transaksi Dapur Pejabat."
        action={
          <button
            onClick={() => setPage("Permintaan Pesanan")}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-yellow-300"
          >
            <Plus size={16} /> Pesanan baru
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total pesanan"
          value={orders.length + 124}
          delta="+12,8%"
          note="vs bulan lalu"
          icon={ShoppingBag}
        />
        <StatCard
          label="Pendapatan tercatat"
          value={money(revenue + 12_450_000)}
          delta="+8,2%"
          note="vs bulan lalu"
          icon={Wallet}
          color="green"
        />
        <StatCard
          label="Menunggu tindakan"
          value={waiting}
          delta="Perlu ditinjau"
          note="pesanan aktif"
          icon={Clock3}
          color="blue"
        />
        <StatCard
          label="Pesanan selesai"
          value={completed + 18}
          delta="+6,4%"
          note="bulan ini"
          icon={CheckCircle2}
          color="violet"
        />
      </div>

      {/* Chart + donut */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        {/* Bar chart */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold">Ringkasan pendapatan</h3>
              <p className="mt-1 text-xs text-zinc-500">Performa transaksi 12 bulan terakhir</p>
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <ArrowUpRight size={12} className="mr-1" />+14,6%
            </span>
          </div>
          <div className="mt-7 flex h-48 items-end gap-1.5 border-b border-zinc-100 pb-2">
            {BARS.map((h, i) => (
              <div key={i} className="group flex flex-1 flex-col items-center gap-2">
                <div
                  className="relative w-full cursor-default rounded-t-md bg-amber-100 transition hover:bg-gold"
                  style={{ height: `${h}%` }}
                >
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t-md bg-gold"
                    style={{ height: `${Math.max(16, h - 22)}%` }}
                  />
                </div>
                <span className="text-[9px] text-zinc-400">{MONTHS[i]}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-5 text-xs text-zinc-500">
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-gold" /> Pendapatan
            </span>
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-amber-100" /> Perbandingan
            </span>
            <span className="ml-auto text-[10px] text-zinc-400">Data dummy · ilustratif</span>
          </div>
        </Card>

        {/* Donut */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold">Status pesanan</h3>
              <p className="mt-1 text-xs text-zinc-500">Distribusi pesanan saat ini</p>
            </div>
            <MoreHorizontal size={19} className="text-zinc-400" />
          </div>
          <div className="my-6 flex items-center justify-center">
            <div
              className="relative grid h-40 w-40 place-items-center rounded-full"
              style={{
                background:
                  "conic-gradient(#f5c542 0 32%, #5b8def 32% 61%, #26a269 61% 82%, #e5e7eb 82% 100%)",
              }}
            >
              <div className="grid h-28 w-28 place-items-center rounded-full bg-white">
                <div className="text-center">
                  <p className="text-3xl font-bold">{orders.length + 42}</p>
                  <p className="text-[10px] text-zinc-400">Total pesanan</p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              ["bg-gold", "Menunggu", "32%"],
              ["bg-blue-500", "Diproses", "29%"],
              ["bg-emerald-500", "Selesai", "21%"],
              ["bg-zinc-200", "Lainnya", "18%"],
            ].map(([dot, label, pct]) => (
              <React.Fragment key={label}>
                <span className="flex items-center gap-2 text-zinc-500">
                  <i className={`h-2 w-2 rounded-full ${dot}`} /> {label}
                </span>
                <b className="text-right">{pct}</b>
              </React.Fragment>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent orders mini-table */}
      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <div>
            <h3 className="font-bold">Pesanan terbaru</h3>
            <p className="mt-1 text-xs text-zinc-500">Aktivitas permintaan yang baru masuk</p>
          </div>
          <button
            onClick={() => setPage("Permintaan Pesanan")}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Lihat semua <ArrowRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-5 py-3 font-semibold">Pelanggan</th>
                <th className="px-5 py-3 font-semibold">Permintaan</th>
                <th className="px-5 py-3 font-semibold">Estimasi</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {orders.slice(0, 4).map(o => (
                <tr key={o.id} className="hover:bg-zinc-50/70">
                  <td className="px-5 py-3 font-semibold text-sm">{o.id}</td>
                  <td className="px-5 py-3">
                    <p className="font-semibold">{o.customer}</p>
                    <p className="text-xs text-zinc-400">{o.phone}</p>
                  </td>
                  <td className="max-w-[200px] px-5 py-3">
                    <p className="truncate text-zinc-600">{o.request}</p>
                    <p className="text-xs text-zinc-400">{o.portions} porsi</p>
                  </td>
                  <td className="px-5 py-3 font-semibold">{money(o.estimate)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
