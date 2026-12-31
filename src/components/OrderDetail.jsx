// ============================================================
//  OrderDetail.jsx — M9: Panel detail + evaluasi admin (slide-over)
// ============================================================
import React, { useState } from "react";
import {
  X, CheckCircle2, XCircle, MessageCircle, ChevronDown, Send, Truck, Calculator, QrCode,
} from "lucide-react";
import { Button, StatusBadge, PaymentBadge, SimBanner, statusStyles } from "./ui";
import { QrisShareActions } from "./QrisShareActions";
import { rupiah } from "../data";
import { waLink, waMessages, getTemplates } from "../whatsapp";
import { useAppContext } from "../AppContext";

const money = rupiah;

const PAYMENT_STATUSES = ["Belum dibayar", "Menunggu verifikasi", "Lunas", "Tidak ada"];

export default function OrderDetail({ order, onClose, onUpdate }) {
  const { qrisImage } = useAppContext();
  const [status, setStatus] = useState(order.status);
  const [payment, setPayment] = useState(order.payment);
  const [price, setPrice] = useState(order.estimate);
  const [evaluation, setEvaluation] = useState(order.evaluation || "");
  const [rejectionReason, setRejectionReason] = useState(order.rejectionReason || "");
  const [saved, setSaved] = useState(false);
  const [waQrisHint, setWaQrisHint] = useState(false);
  // Setelah klik Selesai, tampilkan tombol notif WA
  const [showDeliveryNotif, setShowDeliveryNotif] = useState(
    order.status === "Selesai"
  );
  const includeQrisInPayWa = Boolean(getTemplates().orderApproved?.includeQris);

  const buildUpdated = (overrides = {}) => ({
    ...order,
    status,
    payment,
    estimate: Number(price),
    evaluation,
    rejectionReason,
    ...overrides,
  });

  const flash = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const handleSave = () => {
    onUpdate(buildUpdated());
    flash();
  };

  const handleApprove = () => {
    const overrides = { status: "Menunggu pembayaran", payment: "Belum dibayar" };
    setStatus(overrides.status);
    setPayment(overrides.payment);
    onUpdate(buildUpdated(overrides));
    if (includeQrisInPayWa && qrisImage) setWaQrisHint(true);
    flash();
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      alert("Isi alasan penolakan sebelum menolak permintaan.");
      return;
    }
    const overrides = { status: "Ditolak", payment: "Tidak ada" };
    setStatus(overrides.status);
    setPayment(overrides.payment);
    onUpdate(buildUpdated(overrides));
    flash();
  };

  const handleVerifyPayment = () => {
    const overrides = { status: "Diproses dapur", payment: "Lunas" };
    setStatus(overrides.status);
    setPayment(overrides.payment);
    onUpdate(buildUpdated(overrides));
    flash();
  };

  // Klik Selesai → update status + tampilkan tombol notif WA
  const handleComplete = () => {
    const overrides = { status: "Selesai" };
    setStatus("Selesai");
    onUpdate(buildUpdated(overrides));
    setShowDeliveryNotif(true);
    flash();
  };

  // WA links
  const waContact       = waLink(order.phone, waMessages.contact(order));
  const waPayInstr      = waLink(order.phone, waMessages.paymentInstruction({ ...order, estimate: Number(price) }, money));
  const waRejection     = waLink(order.phone, waMessages.rejection({ ...order, rejectionReason }));
  const waVerified      = waLink(order.phone, waMessages.paymentVerified(order));
  const waOrderReady    = waLink(order.phone, waMessages.orderReady(order));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-100 bg-white px-6 py-4">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-amber-600">ORDER DETAIL</p>
            <h3 className="mt-0.5 text-xl font-bold">{order.id}</h3>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-zinc-100">
            <X />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <SimBanner message="Link WhatsApp membuka aplikasi WA dengan pesan terisi — bukan auto-send." />

          {/* Info pelanggan */}
          <div className="rounded-2xl bg-zinc-50 p-4">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <p className="font-bold text-lg">{order.customer}</p>
                <p className="mt-0.5 text-sm text-zinc-500">{order.phone}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={status} />
                <PaymentBadge status={payment} />
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-zinc-700">{order.request}</p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div><p className="text-zinc-400">Porsi</p><b>{order.portions} porsi</b></div>
              <div><p className="text-zinc-400">Tanggal</p><b>{order.date}</b></div>
              <div><p className="text-zinc-400">Waktu</p><b>{order.time}</b></div>
            </div>
            <div className="mt-4">
              <a href={waContact} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
                <MessageCircle size={13} /> Hubungi pelanggan via WhatsApp
              </a>
            </div>
          </div>

          {/* Evaluasi dapur */}
          <div>
            <label className="text-xs font-bold text-zinc-600">Catatan evaluasi tim dapur</label>
            <textarea value={evaluation} onChange={e => setEvaluation(e.target.value)} rows="3"
              placeholder="Catat hasil evaluasi ketersediaan bahan, kapasitas dapur, dan catatan tim..."
              className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none focus:border-amber-400" />
          </div>

          {/* Estimasi harga */}
          <div>
            <label className="text-xs font-bold text-zinc-600">Estimasi harga (Rp)</label>
            <input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)}
              className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none focus:border-amber-400" />
            {Number(price) > 0 && <p className="mt-1 text-xs text-zinc-500">= {money(Number(price))}</p>}
            {Number(order.customerEstimate) > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <Calculator size={14} className="shrink-0" />
                <span>
                  Perkiraan dari pelanggan (template harga): <b>{money(Number(order.customerEstimate))}</b>
                </span>
                <button
                  type="button"
                  onClick={() => setPrice(Number(order.customerEstimate))}
                  className="font-bold underline decoration-amber-400 underline-offset-2 hover:text-amber-900"
                >
                  Pakai angka ini sebagai estimasi
                </button>
              </div>
            )}
          </div>

          {/* ── AKSI: Menunggu evaluasi ── */}
          {status === "Menunggu evaluasi" && (
            <div className="rounded-xl border border-zinc-100 p-4 space-y-3">
              <p className="text-xs font-bold text-zinc-700">Keputusan evaluasi</p>
              <div className="flex flex-wrap gap-3">
                <a href={waPayInstr} target="_blank" rel="noopener noreferrer"
                  onClick={handleApprove}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-yellow-300">
                  <CheckCircle2 size={15} /> Setujui & kirim instruksi bayar
                </a>
                <Button variant="danger" className="flex-1" onClick={handleReject}>
                  <XCircle size={15} /> Tolak
                </Button>
              </div>
              {Number(price) === 0 && (
                <p className="text-[11px] text-amber-700">⚠ Isi estimasi harga sebelum menyetujui.</p>
              )}
            </div>
          )}

          {/* ── AKSI: Menunggu pembayaran ── */}
          {status === "Menunggu pembayaran" && (
            <div className="space-y-3">
              <a
                href={waPayInstr}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => includeQrisInPayWa && qrisImage && setWaQrisHint(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-yellow-300"
              >
                <Send size={15} /> Kirim ulang instruksi pembayaran via WA
              </a>
            </div>
          )}

          {/* ── Lampiran QRIS untuk pesan WA instruksi pembayaran ── */}
          {(status === "Menunggu evaluasi" || status === "Menunggu pembayaran") && includeQrisInPayWa && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3.5">
              <div className="flex items-start gap-3">
                {qrisImage ? (
                  <img
                    src={qrisImage}
                    alt="QRIS Dapur Pejabat"
                    className="h-20 w-20 shrink-0 rounded-xl bg-white object-contain p-1 ring-1 ring-violet-200"
                  />
                ) : (
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-white text-violet-400 ring-1 ring-violet-200">
                    <QrCode size={26} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-violet-800">
                    Lampiran gambar QRIS untuk chat WA
                  </p>
                  {qrisImage ? (
                    <>
                      <p className="mt-0.5 text-[11px] leading-4 text-violet-700/80">
                        Link <code className="rounded bg-violet-100 px-1">wa.me</code> hanya mengisi teks. Salin lalu tempel (Ctrl+V) atau unduh agar pelanggan menerima foto QRIS.
                      </p>
                      <QrisShareActions qrisImage={qrisImage} className="mt-2.5" />
                    </>
                  ) : (
                    <p className="mt-0.5 text-[11px] leading-4 text-amber-700">
                      Belum ada gambar QRIS. Unggah di menu <b>Data Pendukung</b> agar bisa disalin/dilampirkan saat mengirim pesan WA.
                    </p>
                  )}
                </div>
              </div>
              {waQrisHint && qrisImage && (
                <p className="mt-2.5 rounded-lg bg-white px-3 py-2 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                  Chat WA dibuka dengan teks terisi — jangan lupa salin / lampirkan foto QRIS di chat pelanggan.
                </p>
              )}
            </div>
          )}
          {status === "Menunggu pembayaran" && payment === "Menunggu verifikasi" && (
            <a href={waVerified} target="_blank" rel="noopener noreferrer"
              onClick={handleVerifyPayment}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600">
              <CheckCircle2 size={15} /> Verifikasi pembayaran & beri tahu pelanggan
            </a>
          )}

          {/* ── AKSI: Diproses dapur → tombol Selesai ── */}
          {status === "Diproses dapur" && (
            <Button variant="dark" className="w-full" onClick={handleComplete}>
              <CheckCircle2 size={15} /> Tandai Selesai
            </Button>
          )}

          {/* ── NOTIFIKASI PENGANTARAN — muncul setelah Selesai diklik ── */}
          {(status === "Selesai" && showDeliveryNotif) && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Truck size={16} className="text-emerald-600" />
                <p className="text-sm font-bold text-emerald-800">Pesanan selesai — beritahu pelanggan</p>
              </div>
              <p className="text-xs text-emerald-700">
                Kirim notifikasi WhatsApp ke <b>{order.customer}</b> bahwa pesanan sudah selesai
                dan akan segera diantarkan.
              </p>
              <a
                href={waOrderReady}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                <Truck size={15} /> Kirim notifikasi pengantaran via WhatsApp
              </a>
              <button
                onClick={() => setShowDeliveryNotif(false)}
                className="w-full text-center text-xs text-zinc-400 hover:text-zinc-600"
              >
                Tutup pengingat ini
              </button>
            </div>
          )}

          {/* ── AKSI: Ditolak ── */}
          {status === "Ditolak" && (
            <>
              <div>
                <label className="text-xs font-bold text-zinc-600">Alasan penolakan</label>
                <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} rows="2"
                  placeholder="Jelaskan alasan penolakan..."
                  className="mt-2 w-full rounded-xl border border-rose-200 p-3 text-sm outline-none focus:border-rose-400" />
              </div>
              <a href={waRejection} target="_blank" rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100">
                <MessageCircle size={15} /> Kirim notifikasi penolakan via WA
              </a>
            </>
          )}

          {/* Status manual */}
          <div>
            <label className="text-xs font-bold text-zinc-600">Update status manual</label>
            <div className="relative mt-2">
              <select value={status} onChange={e => { setStatus(e.target.value); setShowDeliveryNotif(false); }}
                className="w-full appearance-none rounded-xl border border-zinc-200 bg-white p-3 pr-8 text-sm outline-none focus:border-amber-400">
                {Object.keys(statusStyles).map(s => <option key={s}>{s}</option>)}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>

          {/* Status pembayaran */}
          <div className="rounded-xl border border-dashed border-zinc-200 p-4 space-y-3">
            <p className="text-xs font-bold text-zinc-700">Status pembayaran</p>
            <div className="relative">
              <select value={payment} onChange={e => setPayment(e.target.value)}
                className="w-full appearance-none rounded-xl border border-zinc-200 bg-white p-3 pr-8 text-sm outline-none focus:border-amber-400">
                {PAYMENT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            </div>
            <p className="text-xs text-zinc-400">
              Bukti transfer / QRIS diterima via WhatsApp admin — upload file tidak tersedia di prototype.
            </p>
            {qrisImage && (
              <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3">
                <p className="text-[11px] font-semibold text-violet-700">
                  QRIS pembayaran — tunjukkan / lampirkan saat instruksi bayar
                </p>
                <img
                  src={qrisImage}
                  alt="QRIS Dapur Pejabat"
                  className="mt-2 h-36 w-36 rounded-xl bg-white object-contain ring-1 ring-violet-200"
                />
                <QrisShareActions qrisImage={qrisImage} className="mt-2.5" />
                <p className="mt-1.5 text-[10px] text-zinc-400">
                  Gambar diambil dari Data Pendukung (tersimpan lokal).
                </p>
              </div>
            )}
          </div>

          {/* Simpan */}
          <Button variant="dark" className="w-full" onClick={handleSave}>
            {saved
              ? <><CheckCircle2 size={15} className="text-emerald-400" /> Tersimpan</>
              : "Simpan perubahan"}
          </Button>
        </div>
      </div>
    </div>
  );
}
