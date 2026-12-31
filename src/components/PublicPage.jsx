// ============================================================
//  PublicPage.jsx — Halaman publik pelanggan (tanpa login)
//  Route: "/" — form permintaan + kontak WhatsApp admin
// ============================================================
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChefHat, ShieldCheck, MessageCircle, ClipboardCheck, ArrowRight,
  CheckCircle2, Send, Clock3, Sparkles, Calculator,
} from "lucide-react";
import { Card, Button } from "./ui";
import { waAdminLink, formatWaDisplay, getAdminWa } from "../whatsapp";
import { useAppContext } from "../AppContext";
import { rupiah } from "../data";
import MenuEstimator from "./MenuEstimator";

function StatusTracker() {
  const steps = [
    ["Kirim permintaan", "Anda isi form di bawah"],
    ["Evaluasi dapur", "Tim kami cek kelayakan & jadwal"],
    ["Estimasi & persetujuan", "Admin kirim total via WhatsApp"],
    ["Pembayaran", "Transfer bank / QRIS, kirim bukti via WhatsApp"],
    ["Diproses & selesai", "Pesanan dikerjakan tim dapur"],
  ];
  return (
    <ol className="space-y-5">
      {steps.map(([title, desc], i) => (
        <li key={title} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold text-xs font-bold text-ink">
              {i + 1}
            </div>
            {i < steps.length - 1 && <div className="mt-1 w-px flex-1 bg-white/10" />}
          </div>
          <div className="pb-2">
            <p className="text-sm font-semibold text-white">{title}</p>
            <p className="mt-0.5 text-xs leading-5 text-zinc-400">{desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function OrderFormSection({ prefill }) {
  const { addOrder } = useAppContext();
  const [sent, setSent] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  // Field yang bisa diisi otomatis dari hasil estimator harga
  const [request, setRequest] = useState("");
  const [portions, setPortions] = useState("");
  const [estimate, setEstimate] = useState(0);

  useEffect(() => {
    if (!prefill) return;
    setRequest(prefill.request);
    setPortions(prefill.portions);
    setEstimate(prefill.estimate);
  }, [prefill]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const entry = Object.fromEntries(new FormData(e.target).entries());
    const id = await addOrder(entry);
    setOrderNumber(id);
    setSent(true);
  };

  return (
    <Card className="overflow-hidden" id="form-pesanan">
      <div className="border-b border-zinc-100 bg-white px-6 py-4 sm:px-8">
        <p className="text-[10px] font-bold tracking-[.2em] text-amber-600">FORM PERMINTAAN</p>
        <h2 className="mt-1 text-xl font-bold text-ink">Ajukan kebutuhan Anda</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Isi form di bawah — tanpa perlu membuat akun. Admin akan menghubungi Anda melalui WhatsApp.
        </p>
      </div>
      <div className="p-6 sm:p-8">
        {sent ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="mb-4 rounded-2xl bg-emerald-50 p-4 text-emerald-600">
              <CheckCircle2 size={30} />
            </div>
            <h4 className="text-xl font-bold">Permintaan terkirim!</h4>
            <p className="mt-2 max-w-md text-sm text-zinc-500">
              Nomor permintaan Anda: <b className="text-ink">{orderNumber}</b>. Simpan nomor ini
              untuk menanyakan status. Admin akan menghubungi Anda melalui WhatsApp setelah evaluasi tim dapur.
            </p>
            <p className="mt-1 text-[10px] text-zinc-400">
              Prototype: data tersimpan lokal di browser (tidak ada server).
            </p>
            <a
              href={waAdminLink(
                `Halo Dapur Pejabat, saya baru mengirim permintaan ${orderNumber}. Mohon info evaluasinya. Terima kasih.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              <MessageCircle size={16} /> Hubungi admin via WhatsApp
            </a>
            <Button className="mt-3" variant="light" onClick={() => setSent(false)}>
              Kirim permintaan lain
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-zinc-600">
              Nama lengkap *
              <input required name="customer" placeholder="Nama pemesan"
                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm font-normal outline-none focus:border-amber-400" />
            </label>
            <label className="text-xs font-semibold text-zinc-600">
              Nomor WhatsApp *
              <input required name="phone" placeholder="08xxxxxxxxxx" pattern="[0-9+\-\s]{9,}"
                title="Masukkan nomor WhatsApp yang valid"
                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm font-normal outline-none focus:border-amber-400" />
            </label>
            <label className="text-xs font-semibold text-zinc-600">
              Tanggal dibutuhkan *
              <input required type="date" name="date"
                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm font-normal outline-none focus:border-amber-400" />
            </label>
            <label className="text-xs font-semibold text-zinc-600">
              Waktu penyajian *
              <input required type="time" name="time"
                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm font-normal outline-none focus:border-amber-400" />
            </label>
            <label className="text-xs font-semibold text-zinc-600 sm:col-span-2">
              Jumlah porsi *
              <input required type="number" min="1" name="portions" placeholder="Contoh: 50"
                value={portions} onChange={(e) => setPortions(e.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm font-normal outline-none focus:border-amber-400" />
            </label>
            <label className="text-xs font-semibold text-zinc-600 sm:col-span-2">
              Detail kebutuhan *
              <textarea required name="request" rows="6" value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="Ceritakan jenis makanan, konsep acara, anggaran, atau kebutuhan khusus... Anda juga bisa memakai template harga di bawah untuk mengisi kolom ini secara otomatis."
                className="mt-2 w-full resize-none rounded-xl border border-zinc-200 px-3 py-3 text-sm font-normal outline-none focus:border-amber-400" />
            </label>
            <input type="hidden" name="customerEstimate" value={estimate} />
            {estimate > 0 && (
              <p className="sm:col-span-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">
                <Calculator size={14} className="mt-0.5 shrink-0" />
                Perkiraan total dari template harga: <b>{rupiah(estimate)}</b> — silakan sesuaikan
                detail di atas. Harga final ditetapkan admin setelah evaluasi dapur.
              </p>
            )}
            <div className="sm:col-span-2">
              <Button variant="yellow" className="w-full" type="submit">
                Kirim permintaan <ArrowRight size={16} />
              </Button>
              <p className="mt-2 text-center text-[10px] text-zinc-400">
                Dengan mengirim formulir, Anda setuju dihubungi admin untuk tindak lanjut.
              </p>
            </div>
          </form>
        )}
      </div>
    </Card>
  );
}

export default function PublicPage() {
  const { menuItems, settings } = useAppContext();
  const adminWa = settings?.admin_whatsapp || getAdminWa();

  // ── State estimator template harga ──
  const [qtyMap, setQtyMap] = useState({});
  const [prefill, setPrefill] = useState(null);

  const setQty = (id, qty) =>
    setQtyMap((prev) => ({ ...prev, [id]: Math.max(0, qty) }));

  const selected = useMemo(
    () =>
      menuItems
        .filter((m) => m.active !== false && (qtyMap[m.id] || 0) > 0)
        .map((m) => ({ ...m, qty: qtyMap[m.id] })),
    [menuItems, qtyMap]
  );

  const totalCost = selected.reduce((s, i) => s + i.price * i.qty, 0);
  const totalUnits = selected.reduce((s, i) => s + i.qty, 0);

  const handleApplyEstimate = () => {
    if (selected.length === 0) return;
    const lines = selected
      .map((i) => `- ${i.name} — ${i.qty} ${i.unit} (${rupiah(i.price * i.qty)})`)
      .join("\n");
    setPrefill({
      nonce: Date.now(),
      estimate: totalCost,
      portions: String(totalUnits),
      request:
        `Estimasi kebutuhan (dari template harga website):\n${lines}\n\n` +
        `Perkiraan total saya: ${rupiah(totalCost)}.\n` +
        `Catatan tambahan (konsep acara, kebutuhan khusus, dll.): `,
    });
    document.getElementById("form-pesanan")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#f6f6f3]">
      {/* Header */}
      <header className="border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gold text-ink">
              <ChefHat size={22} />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-wide">DAPUR PEJABAT</p>
              <p className="text-[9px] tracking-[.22em] text-zinc-400">LAYANAN KATERING</p>
            </div>
          </div>
          <a
            href={waAdminLink("Halo Dapur Pejabat, saya ingin bertanya tentang layanan katering.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
          >
            <MessageCircle size={16} />
            <span className="hidden sm:inline">Chat Admin</span>
            <span className="sm:hidden">Chat</span>
          </a>
        </div>
      </header>

      {/* Hero + form */}
      <main className="mx-auto max-w-6xl px-5 py-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left: hero + alur */}
          <div>
            <div className="rounded-2xl bg-ink p-7 text-white md:p-8">
              <div className="mb-6 inline-flex rounded-xl bg-gold p-3 text-ink">
                <ChefHat size={24} />
              </div>
              <h1 className="text-2xl font-bold leading-snug md:text-3xl">
                Punya kebutuhan konsumsi untuk acara?
              </h1>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Ceritakan kebutuhan Anda — kami evaluasi bersama tim dapur, kirim estimasi
                via WhatsApp, dan proses setelah pembayaran terkonfirmasi.
              </p>
              <div className="mt-6 space-y-3 text-xs text-zinc-300">
                <p className="flex items-center gap-2">
                  <ShieldCheck size={15} className="text-gold" /> Tanpa akun, tanpa ribet
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 size={15} className="text-gold" /> Estimasi setelah evaluasi dapur
                </p>
                <p className="flex items-center gap-2">
                  <Sparkles size={15} className="text-gold" /> Pembayaran transfer / QRIS
                </p>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="mb-4 text-[10px] font-bold tracking-[.2em] text-gold">ALUR PESANAN</p>
                <StatusTracker />
              </div>
            </div>

            <Card className="mt-5 p-5">
              <p className="text-xs font-bold text-zinc-600">KONTAK ADMIN WHATSAPP</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-lg font-bold tracking-wide">{formatWaDisplay(adminWa)}</p>
                <a
                  href={waAdminLink("Halo Dapur Pejabat, saya ingin bertanya tentang layanan katering.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  <Send size={13} /> Mulai chat
                </a>
              </div>
              <p className="mt-2 text-[10px] text-zinc-400">
                Nomor diambil dari pengaturan admin (tersimpan di browser). Bukti pembayaran dikirim melalui chat ini.
              </p>
            </Card>

            <Link
              to="/admin"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-ink"
            >
              <ClipboardCheck size={14} /> Masuk workspace admin →
            </Link>
          </div>

          {/* Right: form */}
          <OrderFormSection prefill={prefill} />
        </div>

        {/* Template harga + estimator (lebar penuh, di bawah hero & form) */}
        <div className="mt-10">
          <MenuEstimator
            items={menuItems}
            qtyMap={qtyMap}
            onSetQty={setQty}
            onApply={handleApplyEstimate}
          />
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-5 text-[10px] text-zinc-400">
          <span>© 2026 Dapur Pejabat · Front-end prototype</span>
          <span>Form pelanggan · tanpa login · harga template bersifat perkiraan</span>
        </footer>
      </main>
    </div>
  );
}
