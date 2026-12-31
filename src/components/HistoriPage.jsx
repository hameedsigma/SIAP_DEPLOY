// ============================================================
//  HistoriPage.jsx — M5: Histori Transaksi
// ============================================================
import React, { useState } from "react";
import { Search, Download, Eye, ChevronDown, X } from "lucide-react";
import { Card, SectionTitle, Button, Badge, SimBanner, EmptyState } from "./ui";
import { rupiah } from "../data";

const money = rupiah;

function PayBadge({ status }) {
  const map = { Lunas: "green", "Menunggu verifikasi": "orange", "Belum dibayar": "neutral" };
  return <Badge tone={map[status] ?? "neutral"}>{status}</Badge>;
}

function TrxDetailModal({ trx, onClose }) {
  if (!trx) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-amber-600">DETAIL TRANSAKSI</p>
            <h3 className="mt-0.5 text-lg font-bold">{trx.id}</h3>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-zinc-100"><X /></button>
        </div>
        <div className="mt-5 space-y-3 text-sm">
          {[
            ["Pelanggan", trx.customer],
            ["Tanggal", trx.date],
            ["Total", money(trx.amount)],
            ["Metode", trx.method],
            ["Kategori", trx.category],
            ["ID Pesanan terkait", trx.orderId],
            ["Catatan", trx.note || "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <span className="text-zinc-500">{k}</span>
              <b className="text-right">{v}</b>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <span className="text-zinc-500">Status</span>
            <PayBadge status={trx.status} />
          </div>
        </div>
        <Button className="mt-5 w-full" variant="light" onClick={onClose}>Tutup</Button>
      </div>
    </div>
  );
}

export default function HistoriPage({ transactions }) {
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [selected, setSelected] = useState(null);

  const filtered = transactions.filter(t => {
    const q = (t.id + t.customer + t.orderId).toLowerCase().includes(query.toLowerCase());
    const s = statusFilter === "Semua" || t.status === statusFilter;
    return q && s;
  });

  const total = filtered.reduce((sum, t) => (t.status === "Lunas" ? sum + t.amount : sum), 0);

  return (
    <>
      <SectionTitle
        eyebrow="TRANSACTION RECORDS · M5"
        title="Histori Transaksi"
        subtitle="Telusuri catatan transaksi, filter berdasarkan tanggal, status, atau pelanggan."
      />
      <SimBanner message="Data histori adalah dummy dan tidak mencerminkan transaksi nyata." />

      {/* Filter */}
      <Card className="mb-5 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Cari no. transaksi, pelanggan..."
              className="w-full rounded-xl border border-zinc-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-400"
            />
          </div>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="rounded-xl border border-zinc-200 px-3 py-2.5 text-sm outline-none"
            title="Dari tanggal"
          />
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="rounded-xl border border-zinc-200 px-3 py-2.5 text-sm outline-none"
            title="Sampai tanggal"
          />
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-zinc-200 bg-white py-2.5 pl-3 pr-8 text-sm outline-none"
            >
              <option>Semua</option>
              <option>Lunas</option>
              <option>Menunggu verifikasi</option>
            </select>
            <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          </div>
          <Button
            variant="light"
            onClick={() => alert("Simulasi: file ekspor akan diunduh (belum tersedia di prototype).")}
          >
            <Download size={14} /> Ekspor
          </Button>
        </div>
      </Card>

      {/* Summary strip */}
      <div className="mb-5 flex flex-wrap gap-4">
        <Card className="flex-1 min-w-[180px] p-4">
          <p className="text-xs text-zinc-500">Total transaksi ditampilkan</p>
          <p className="mt-1 text-2xl font-bold">{filtered.length}</p>
        </Card>
        <Card className="flex-1 min-w-[180px] p-4">
          <p className="text-xs text-zinc-500">Total nominal lunas</p>
          <p className="mt-1 text-2xl font-bold">{money(total)}</p>
        </Card>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h3 className="font-bold">Riwayat transaksi</h3>
          <p className="mt-0.5 text-xs text-zinc-500">{filtered.length} transaksi · data dummy</p>
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="Tidak ada transaksi" desc="Coba ubah filter pencarian." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">No. Transaksi</th>
                  <th className="px-5 py-3 font-semibold">Pelanggan</th>
                  <th className="px-5 py-3 font-semibold">Tanggal</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Metode</th>
                  <th className="px-5 py-3 font-semibold">Kategori</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-4 font-semibold">{t.id}</td>
                    <td className="px-5 py-4">{t.customer}</td>
                    <td className="px-5 py-4 text-zinc-500">{t.date}</td>
                    <td className="px-5 py-4 font-semibold">{money(t.amount)}</td>
                    <td className="px-5 py-4 text-zinc-600">{t.method}</td>
                    <td className="px-5 py-4 text-zinc-600">{t.category}</td>
                    <td className="px-5 py-4">
                      <PayBadge status={t.status} />
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelected(t)}
                        className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:bg-zinc-100"
                        title="Detail"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selected && <TrxDetailModal trx={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
