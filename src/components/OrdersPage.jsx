// ============================================================
//  OrdersPage.jsx — M9: Halaman daftar permintaan (workspace admin)
//  Form pelanggan sekarang di halaman publik terpisah (PublicPage).
// ============================================================
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ChevronDown, Eye, MessageCircle, ExternalLink } from "lucide-react";
import {
  Card, SectionTitle, Badge, StatusBadge, PaymentBadge,
  EmptyState, SimBanner, statusStyles,
} from "./ui";
import { rupiah } from "../data";
import { waLink, waMessages } from "../whatsapp";

const money = rupiah;

function OrderTable({ orders, onSelect }) {
  if (orders.length === 0) {
    return <EmptyState title="Tidak ada pesanan" desc="Coba ubah kata kunci atau filter pencarian." />;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-400">
          <tr>
            <th className="px-5 py-3 font-semibold">ID Pesanan</th>
            <th className="px-5 py-3 font-semibold">Pelanggan</th>
            <th className="px-5 py-3 font-semibold">Permintaan</th>
            <th className="px-5 py-3 font-semibold">Estimasi</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold">Pembayaran</th>
            <th className="px-5 py-3 font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {orders.map(o => {
            const waHref = waLink(o.phone, waMessages.contact(o));
            return (
              <tr key={o.id} className="hover:bg-zinc-50/70">
                <td className="px-5 py-4">
                  <span className="font-semibold text-ink">{o.id}</span>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{o.date} · {o.time}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold">{o.customer}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">{o.phone}</p>
                </td>
                <td className="max-w-[220px] px-5 py-4">
                  <p className="truncate text-zinc-600">{o.request}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">{o.portions} porsi · {o.channel}</p>
                </td>
                <td className="px-5 py-4 font-semibold">
                  {o.estimate > 0 ? money(o.estimate) : <span className="text-zinc-400">—</span>}
                </td>
                <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                <td className="px-5 py-4"><PaymentBadge status={o.payment} /></td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onSelect(o)}
                      className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:bg-zinc-100"
                      title="Lihat detail"
                    >
                      <Eye size={15} />
                    </button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-600 hover:bg-emerald-100"
                      title="Chat via WhatsApp"
                    >
                      <MessageCircle size={15} />
                    </a>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function OrdersPage({ orders, onDetail }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");

  const filtered = orders.filter(o => {
    const q = query.toLowerCase();
    const matchQuery = (o.id + o.customer + o.phone + o.request).toLowerCase().includes(q);
    const matchStatus = statusFilter === "Semua" || o.status === statusFilter;
    return matchQuery && matchStatus;
  });

  const needsAction = orders.filter(o =>
    ["Menunggu evaluasi", "Menunggu pembayaran"].includes(o.status)
  ).length;

  return (
    <>
      <SectionTitle
        eyebrow="ORDER MANAGEMENT · M9"
        title="Permintaan Pesanan"
        subtitle="Evaluasi permintaan pelanggan, tetapkan estimasi, kelola persetujuan dan pembayaran."
        action={
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-yellow-300"
            target="_blank"
          >
            <ExternalLink size={15} /> Buka form pelanggan
          </Link>
        }
      />

      <SimBanner message="Pesanan yang dikirim dari halaman publik akan langsung muncul di tabel ini (state lokal browser)." />

      {/* Filter bar */}
      <Card className="mb-5 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Cari ID, nama, nomor WhatsApp..."
              className="w-full rounded-xl border border-zinc-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-400"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-zinc-200 bg-white py-2.5 pl-3 pr-8 text-sm outline-none focus:border-amber-400"
            >
              <option>Semua</option>
              {Object.keys(statusStyles).map(s => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <div>
            <h3 className="font-bold">Daftar permintaan</h3>
            <p className="mt-0.5 text-xs text-zinc-500">{filtered.length} data ditampilkan</p>
          </div>
          {needsAction > 0 && <Badge tone="yellow">{needsAction} perlu tindakan</Badge>}
        </div>
        <OrderTable orders={filtered} onSelect={onDetail} />
      </Card>
    </>
  );
}
