// ============================================================
//  PosPage.jsx — M4: Transaksi POS
// ============================================================
import React, { useState } from "react";
import {
  Building2, Smartphone, ReceiptText, CheckCircle2, Search, Printer, ChevronDown,
} from "lucide-react";
import { Card, SectionTitle, Button, Badge, SimBanner, StatusBadge } from "./ui";
import { paymentMethods, transactionCategories, rupiah } from "../data";

const money = rupiah;

export default function PosPage({ orders, onCreateTransaction }) {
  const [saved, setSaved] = useState(false);
  const [trxNo, setTrxNo] = useState("TRX-261112-010");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Pembayaran pesanan");
  const [method, setMethod] = useState("Transfer bank");
  const [note, setNote] = useState("");
  const [linkToOrder, setLinkToOrder] = useState("");
  const [search, setSearch] = useState("");

  // Pesanan yang layak dicatat transaksinya (disetujui/selesai)
  const eligibleOrders = orders.filter(o =>
    ["Menunggu pembayaran", "Diproses dapur", "Selesai"].includes(o.status)
  );
  const filteredOrders = eligibleOrders.filter(o =>
    (o.id + o.customer).toLowerCase().includes(search.toLowerCase())
  );
  const linkedOrder = eligibleOrders.find(o => o.id === linkToOrder);
  const effectiveAmount = linkToOrder && linkedOrder ? linkedOrder.estimate : amount;

  const handleSave = () => {
    if (!effectiveAmount || Number(effectiveAmount) <= 0) {
      alert("Isi total pembayaran terlebih dahulu.");
      return;
    }
    onCreateTransaction?.({
      id: trxNo,
      orderId: linkToOrder || "-",
      customer: linkedOrder?.customer ?? "Penjualan langsung",
      date: "12 Nov 2026",
      amount: Number(effectiveAmount),
      method,
      category,
      status: method === "QRIS" ? "Lunas" : "Menunggu verifikasi",
      note,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    // Reset
    setAmount("");
    setNote("");
    setLinkToOrder("");
    setTrxNo(prev => {
      const seq = Number(prev.split("-").pop()) + 1;
      return `TRX-261112-${String(seq).padStart(3, "0")}`;
    });
  };

  return (
    <>
      <SectionTitle
        eyebrow="CASHIER WORKSPACE · M4"
        title="Transaksi POS"
        subtitle="Catat pembayaran pesanan yang sudah disetujui atau penjualan langsung."
      />
      <SimBanner message="Transaksi yang dibuat hanya tersimpan di state lokal (dummy). Tidak ada backend atau pencatatan keuangan nyata." />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Form input */}
        <Card className="p-6">
          <h3 className="font-bold">Input transaksi</h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Pencatatan pembayaran untuk pesanan disetujui atau penjualan langsung.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-zinc-600">
              Nomor transaksi (otomatis)
              <input
                readOnly
                value={trxNo}
                className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm"
              />
            </label>

            <label className="text-xs font-semibold text-zinc-600">
              Kategori transaksi
              <div className="relative mt-2">
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-zinc-200 bg-white p-3 pr-8 text-sm outline-none focus:border-amber-400"
                >
                  {transactionCategories.map(c => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              </div>
            </label>

            {/* Link to approved order */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-zinc-600">Tautkan ke pesanan (opsional)</p>
              <div className="relative mt-2">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Cari ID pesanan atau nama pelanggan disetujui..."
                  className="w-full rounded-xl border border-zinc-200 py-3 pl-9 pr-3 text-sm outline-none focus:border-amber-400"
                />
              </div>
              {filteredOrders.length > 0 && (
                <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-zinc-100 bg-zinc-50/50 p-2">
                  {filteredOrders.map(o => (
                    <button
                      key={o.id}
                      onClick={() => {
                        setLinkToOrder(linkToOrder === o.id ? "" : o.id);
                      }}
                      className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 text-left text-xs transition ${
                        linkToOrder === o.id
                          ? "border-amber-300 bg-amber-50"
                          : "border-transparent bg-white hover:border-zinc-200"
                      }`}
                    >
                      <span>
                        <b>{o.id}</b> · {o.customer} · {money(o.estimate)}
                      </span>
                      <StatusBadge status={o.status} />
                    </button>
                  ))}
                </div>
              )}
              {linkToOrder && linkedOrder && (
                <p className="mt-2 text-xs text-emerald-700">
                  Terhubung ke {linkedOrder.id} — total otomatis {money(linkedOrder.estimate)}.
                </p>
              )}
            </div>

            <label className="text-xs font-semibold text-zinc-600 sm:col-span-2">
              Keterangan
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                rows="3"
                placeholder="Catatan transaksi (mis. bukti transfer diterima via WhatsApp)..."
                className="mt-2 w-full resize-none rounded-xl border border-zinc-200 p-3 text-sm outline-none focus:border-amber-400"
              />
            </label>

            <label className="text-xs font-semibold text-zinc-600">
              Total pembayaran (Rp)
              <input
                type="number"
                min="0"
                value={effectiveAmount}
                onChange={e => setAmount(e.target.value)}
                disabled={!!linkToOrder}
                placeholder="0"
                className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none focus:border-amber-400 disabled:bg-zinc-50 disabled:text-zinc-500"
              />
            </label>

            <label className="text-xs font-semibold text-zinc-600">
              Metode pembayaran
              <div className="relative mt-2">
                <select
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-zinc-200 bg-white p-3 pr-8 text-sm outline-none focus:border-amber-400"
                >
                  {paymentMethods.map(m => (
                    <option key={m.id}>{m.name}</option>
                  ))}
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              </div>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="yellow" onClick={handleSave}>
              {saved ? (
                <><CheckCircle2 size={16} className="text-emerald-600" /> Transaksi dicatat</>
              ) : (
                <><ReceiptText size={16} /> Simpan transaksi</>
              )}
            </Button>
            <Button
              variant="light"
              onClick={() => alert("Simulasi: struk transaksi akan dicetak (fitur cetak belum tersedia di prototype).")}
            >
              <Printer size={15} /> Cetak struk
            </Button>
          </div>
          <p className="mt-2 text-[10px] text-zinc-400">
            Struk hanya ditampilkan sebagai simulasi — belum ada output PDF/cetak nyata.
          </p>
        </Card>

        {/* Summary side panel */}
        <div className="space-y-5">
          <Card className="p-6">
            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="text-xs text-zinc-400">TOTAL HARI INI · DUMMY</p>
              <p className="mt-2 text-3xl font-bold">{money(6_450_000)}</p>
              <p className="mt-2 text-xs text-emerald-400">+8,4% dari kemarin</p>
            </div>
            <div className="mt-5 space-y-4">
              <p className="font-bold text-sm">Metode pembayaran</p>
              {[
                [Building2, "Transfer bank", "64%", "bg-gold"],
                [Smartphone, "QRIS", "36%", "bg-zinc-800"],
              ].map(([Icon, label, pct, bar]) => (
                <div key={label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-zinc-500">
                      <Icon size={16} /> {label}
                    </span>
                    <b>{pct}</b>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-zinc-100">
                    <div className={`h-2 rounded-full ${bar}`} style={{ width: pct }} />
                  </div>
                </div>
              ))}
              <p className="pt-1 text-[10px] text-zinc-400">Persentase dummy, tidak dihitung dari data.</p>
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="font-bold text-sm">Kategori transaksi aktif</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {transactionCategories.map(c => (
                <Badge key={c.id}>{c.name}</Badge>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
