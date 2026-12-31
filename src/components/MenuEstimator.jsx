// ============================================================
//  MenuEstimator.jsx — Template harga referensi + estimator
//  Memberi pelanggan gambaran perkiraan biaya sebelum mengirim
//  permintaan. Harga final tetap ditetapkan admin setelah
//  evaluasi dapur (bukan pemesanan menu mandiri).
// ============================================================
import React, { useMemo, useState } from "react";
import {
  Calculator, Minus, Plus, Trash2, Info, Utensils, Cookie, Salad, CupSoda,
  Sparkles, CheckCircle2,
} from "lucide-react";
import { Card, Button } from "./ui";
import { menuCategories, rupiah } from "../data";

const CAT_ICONS = {
  "Nasi Box": Utensils,
  "Snack Box": Cookie,
  "Prasmanan": Salad,
  "Minuman & Tambahan": CupSoda,
};

function QtyStepper({ qty, onChange }) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Kurangi jumlah"
        onClick={() => onChange(Math.max(0, qty - 1))}
        disabled={qty === 0}
        className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
      >
        <Minus size={14} />
      </button>
      <input
        aria-label="Jumlah"
        inputMode="numeric"
        value={qty}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ""));
          onChange(Number.isNaN(n) ? 0 : Math.min(9999, n));
        }}
        className="w-12 rounded-lg border border-zinc-200 py-1.5 text-center text-sm font-bold text-ink outline-none focus:border-amber-400"
      />
      <button
        type="button"
        aria-label="Tambah jumlah"
        onClick={() => onChange(qty + 1)}
        className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white hover:bg-zinc-700"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

export default function MenuEstimator({ items = [], qtyMap, onSetQty, onApply }) {
  const [activeCat, setActiveCat] = useState("Semua");

  const available = useMemo(
    () => items.filter((m) => m.active !== false),
    [items]
  );

  const selected = useMemo(
    () =>
      available
        .filter((m) => (qtyMap[m.id] || 0) > 0)
        .map((m) => ({ ...m, qty: qtyMap[m.id] })),
    [available, qtyMap]
  );

  const totalCost = selected.reduce((s, i) => s + i.price * i.qty, 0);
  const totalUnits = selected.reduce((s, i) => s + i.qty, 0);

  const visible =
    activeCat === "Semua"
      ? available
      : available.filter((m) => m.category === activeCat);

  return (
    <Card className="overflow-hidden" id="template-harga">
      {/* Header */}
      <div className="border-b border-zinc-100 bg-white px-6 py-4 sm:px-8">
        <p className="text-[10px] font-bold tracking-[.2em] text-amber-600">TEMPLATE HARGA</p>
        <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-ink">
          <Calculator size={20} className="text-amber-500" /> Gambaran biaya sebelum memesan
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Pilih perkiraan kebutuhan di bawah untuk melihat total perkiraan biaya, lalu terapkan
          ke form permintaan. Harga final ditetapkan admin setelah evaluasi dapur.
        </p>
      </div>

      <div className="p-6 sm:p-8">
        {/* Filter kategori */}
        <div className="flex flex-wrap gap-2">
          {["Semua", ...menuCategories].map((cat) => {
            const Icon = cat === "Semua" ? Sparkles : CAT_ICONS[cat];
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition ${
                  active
                    ? "bg-ink text-white ring-ink"
                    : "bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <Icon size={13} /> {cat}
              </button>
            );
          })}
        </div>

        {/* Kartu menu */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.length === 0 && (
            <div className="sm:col-span-2 xl:col-span-3 rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
              Belum ada item template harga yang aktif. Admin dapat menambahkannya
              lewat workspace admin pada modul Data Pendukung.
            </div>
          )}
          {visible.map((item) => {
            const qty = qtyMap[item.id] || 0;
            const Icon = CAT_ICONS[item.category] ?? Calculator;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition ${
                  qty > 0
                    ? "border-amber-300 bg-amber-50/60"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-600">
                    <Icon size={17} />
                  </div>
                  {item.popular && (
                    <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[9px] font-bold tracking-wide text-amber-700">
                      POPULER
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm font-bold text-ink">{item.name}</p>
                <p className="mt-1 text-xs leading-5 text-zinc-500">{item.desc}</p>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <p className="text-sm font-extrabold text-ink">
                    {rupiah(item.price)}
                    <span className="block text-[10px] font-medium text-zinc-400">
                      per {item.unit} · harga perkiraan
                    </span>
                  </p>
                  <QtyStepper qty={qty} onChange={(n) => onSetQty(item.id, n)} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Panel ringkasan estimasi */}
        <div className="mt-6 rounded-2xl bg-ink p-5 text-white sm:p-6">
          <p className="text-[10px] font-bold tracking-[.2em] text-gold">ESTIMASI PESANAN ANDA</p>

          {selected.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/20 p-6 text-center">
              <Calculator size={22} className="mx-auto text-zinc-500" />
              <p className="mt-2 text-sm font-semibold">Belum ada item dipilih</p>
              <p className="mt-1 text-xs text-zinc-400">
                Tambahkan jumlah pada menu di atas — total perkiraan muncul di sini secara otomatis.
              </p>
            </div>
          ) : (
            <>
              <ul className="mt-4 space-y-2.5">
                {selected.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{item.name}</p>
                      <p className="text-[11px] text-zinc-400">
                        {item.qty} {item.unit} × {rupiah(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <b className="whitespace-nowrap">{rupiah(item.price * item.qty)}</b>
                      <button
                        type="button"
                        aria-label={`Hapus ${item.name}`}
                        onClick={() => onSetQty(item.id, 0)}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-1.5 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Jumlah item terpilih</span>
                  <span>{selected.length} jenis</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Total unit / porsi</span>
                  <span>{totalUnits}</span>
                </div>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-xs text-zinc-400">Perkiraan total biaya</span>
                  <b className="text-2xl tracking-tight text-gold">{rupiah(totalCost)}</b>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Button variant="yellow" className="flex-1" onClick={() => onApply()}>
                  <CheckCircle2 size={16} /> Terapkan ke form permintaan
                </Button>
                <Button
                  variant="light"
                  className="flex-1 !bg-transparent !text-white ring-1 ring-white/25 hover:!bg-white/10"
                  onClick={() => selected.forEach((i) => onSetQty(i.id, 0))}
                >
                  <Trash2 size={15} /> Kosongkan pilihan
                </Button>
              </div>
            </>
          )}

          <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-zinc-400">
            <Info size={13} className="mt-0.5 shrink-0 text-gold" />
            Angka di atas adalah perkiraan dari template harga prototype. Harga final, ketersediaan,
            dan jadwal ditetapkan admin setelah evaluasi tim dapur — Anda tidak membayar apa pun di halaman ini.
          </p>
        </div>
      </div>
    </Card>
  );
}
