// ============================================================
//  LaporanPage.jsx — M7: Laporan & Rekapitulasi
//  Dihitung dari data transaksi faktual (state lokal).
// ============================================================
import React, { useMemo, useState } from "react";
import { Download, ReceiptText, Wallet, CircleDollarSign, ChevronDown, Info } from "lucide-react";
import { Card, SectionTitle, Button, StatCard, SimBanner, EmptyState, Badge } from "./ui";
import { rupiah, transactionCategories } from "../data";

const money = rupiah;

const PERIODS = {
  Harian: 1,
  Mingguan: 7,
  Bulanan: 30,
};

// parse "12 Nov 2026" → Date
function parseDate(str) {
  const [d, m, y] = str.split(" ");
  const months = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5, Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11 };
  return new Date(Number(y), months[m] ?? 0, Number(d));
}

export default function LaporanPage({ transactions }) {
  const [period, setPeriod] = useState("Bulanan");
  const [exported, setExported] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  const stats = useMemo(() => {
    const now = new Date(2026, 10, 12); // tanggal dummy "hari ini" prototype
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - PERIODS[period]);

    const inPeriod = transactions.filter(t => {
      const d = parseDate(t.date);
      const matchCat = categoryFilter === "Semua" || t.category === categoryFilter;
      return d >= cutoff && matchCat;
    });

    const lunas = inPeriod.filter(t => t.status === "Lunas");
    const totalLunas = lunas.reduce((a, t) => a + t.amount, 0);
    const totalAll = inPeriod.reduce((a, t) => a + t.amount, 0);
    const avg = lunas.length > 0 ? Math.round(totalLunas / lunas.length) : 0;

    // rekap per kategori
    const byCategory = transactionCategories.map(cat => {
      const rows = inPeriod.filter(t => t.category === cat.name);
      const sum = rows.filter(r => r.status === "Lunas").reduce((a, r) => a + r.amount, 0);
      return { name: cat.name, count: rows.length, sum };
    });

    // tren per metode
    const byMethod = {};
    inPeriod.forEach(t => {
      byMethod[t.method] = (byMethod[t.method] || 0) + (t.status === "Lunas" ? t.amount : 0);
    });

    return { inPeriod, lunas, totalLunas, totalAll, avg, byCategory, byMethod, count: inPeriod.length };
  }, [transactions, period, categoryFilter]);

  const handleExport = fmt => {
    setExported(fmt);
    setTimeout(() => setExported(""), 2500);
  };

  const methodTotal = Object.values(stats.byMethod).reduce((a, b) => a + b, 0);

  return (
    <>
      <SectionTitle
        eyebrow="REPORTING CENTER · M7"
        title="Laporan & Rekapitulasi"
        subtitle="Dihitung dari data transaksi lokal (state React) sesuai periode dan kategori terpilih."
      />
      <SimBanner message="Angka di bawah dihitung dari data transaksi dummy di state lokal. Ekspor PDF/Excel masih simulasi." />

      {/* KPI */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label={`Transaksi ${period.toLowerCase()}`}
          value={String(stats.count)}
          delta={`${stats.lunas.length} lunas`}
          note="dari data lokal"
          icon={ReceiptText}
        />
        <StatCard
          label={`Pendapatan ${period.toLowerCase()} (lunas)`}
          value={money(stats.totalLunas)}
          delta={`${money(stats.totalAll)} total nominal`}
          note="dari data lokal"
          icon={Wallet}
          color="green"
        />
        <StatCard
          label="Rata-rata transaksi lunas"
          value={money(stats.avg)}
          delta={stats.lunas.length + " transaksi"}
          note="dari data lokal"
          icon={CircleDollarSign}
          color="blue"
        />
      </div>

      <Card className="mt-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">Rekapitulasi laporan</h3>
            <p className="mt-0.5 text-xs text-zinc-500">Pilih periode dan kategori transaksi.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <select
                value={period}
                onChange={e => setPeriod(e.target.value)}
                className="appearance-none rounded-xl border border-zinc-200 bg-white px-3 py-2.5 pr-8 text-sm outline-none"
              >
                <option>Harian</option>
                <option>Mingguan</option>
                <option>Bulanan</option>
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            </div>
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="appearance-none rounded-xl border border-zinc-200 bg-white px-3 py-2.5 pr-8 text-sm outline-none"
              >
                <option>Semua</option>
                {transactionCategories.map(c => <option key={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            </div>
            <Button variant="light" onClick={() => handleExport("PDF")}>
              <Download size={15} /> PDF
            </Button>
            <Button variant="yellow" onClick={() => handleExport("Excel")}>
              <Download size={15} /> Excel
            </Button>
          </div>
        </div>

        {exported && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Simulasi: laporan {period} kategori "{categoryFilter}" format {exported} akan diekspor — tidak ada berkas dihasilkan di prototype.
          </div>
        )}

        {/* Info sumber data */}
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 px-4 py-3 text-xs text-blue-800">
          <Info size={14} className="mt-0.5 shrink-0" />
          <p>
            Dihitung dari <b>{stats.count}</b> transaksi pada periode {period.toLowerCase()}
            {categoryFilter !== "Semua" && <> kategori <b>{categoryFilter}</b></>}.
            Transaksi baru dari POS otomatis masuk ke perhitungan.
          </p>
        </div>

        {/* Rekap per kategori */}
        <div className="mt-6 overflow-x-auto">
          <h4 className="mb-3 text-sm font-bold">Rekap per kategori</h4>
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Jumlah transaksi</th>
                <th className="px-4 py-3 font-semibold">Pendapatan (lunas)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {stats.byCategory.map(r => (
                <tr key={r.name} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3 font-semibold">{r.name}</td>
                  <td className="px-4 py-3">{r.count}</td>
                  <td className="px-4 py-3 font-semibold">{r.sum > 0 ? money(r.sum) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Rekap per metode */}
        <div className="mt-6">
          <h4 className="mb-3 text-sm font-bold">Pendapatan per metode pembayaran (lunas)</h4>
          {methodTotal === 0 ? (
            <EmptyState title="Belum ada pendapatan lunas" desc="Belum ada transaksi lunas pada filter ini." />
          ) : (
            <div className="space-y-4">
              {Object.entries(stats.byMethod).map(([method, amount]) => {
                const pct = methodTotal > 0 ? Math.round((amount / methodTotal) * 100) : 0;
                return (
                  <div key={method}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-600">{method}</span>
                      <b>{money(amount)} · {pct}%</b>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-zinc-100">
                      <div className="h-2 rounded-full bg-gold" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail transaksi periode ini */}
        <div className="mt-8">
          <h4 className="mb-3 text-sm font-bold">Transaksi dalam periode ({stats.count})</h4>
          {stats.inPeriod.length === 0 ? (
            <EmptyState title="Tidak ada transaksi" desc="Ubah periode atau kategori untuk melihat data." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-zinc-100">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">No.</th>
                    <th className="px-4 py-3 font-semibold">Pelanggan</th>
                    <th className="px-4 py-3 font-semibold">Kategori</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {stats.inPeriod.map(t => (
                    <tr key={t.id} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3 font-semibold">{t.id}</td>
                      <td className="px-4 py-3">{t.customer}</td>
                      <td className="px-4 py-3 text-zinc-500">{t.category}</td>
                      <td className="px-4 py-3 font-semibold">{money(t.amount)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={t.status === "Lunas" ? "green" : "orange"}>{t.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </>
  );
}
