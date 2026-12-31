// ============================================================
//  WhatsAppPage.jsx — M8: Integrasi WhatsApp
//  Admin bisa edit teks template langsung di sini.
//  Perubahan tersimpan ke localStorage dan langsung dipakai
//  semua tombol WA di seluruh aplikasi.
// ============================================================
import React, { useState } from "react";
import {
  MessageCircle, Send, X, Check, Pencil, RotateCcw,
  ExternalLink, Info, QrCode, AlertTriangle,
} from "lucide-react";
import { Card, SectionTitle, Button, Badge, SimBanner } from "./ui";
import { QrisShareActions } from "./QrisShareActions";
import { useAppContext } from "../AppContext";
import { api } from "../api";
import {
  getAdminWa, setAdminWa, formatWaDisplay, waAdminLink,
  getTemplates, saveTemplate, resetTemplate, DEFAULT_TEMPLATES,
  fillTemplate,
} from "../whatsapp";

// Daftar variabel yang tersedia per template
const VARS_INFO = {
  contact:          ["{nama}"],
  orderApproved:    ["{nama}", "{id_pesanan}", "{detail}", "{porsi}", "{tanggal}", "{waktu}", "{total}"],
  orderRejected:    ["{nama}", "{id_pesanan}", "{alasan}"],
  paymentVerified:  ["{nama}", "{id_pesanan}"],
  orderReady:       ["{nama}", "{id_pesanan}", "{detail}", "{porsi}", "{tanggal}", "{waktu}"],
  statusUpdate:     ["{nama}", "{id_pesanan}", "{status}"],
};

const SAMPLE_VARS = {
  nama: "Nadia Putri",
  id_pesanan: "DP-261112-008",
  detail: "Nasi box ayam bakar, sayur, sambal",
  porsi: "35",
  tanggal: "12 Nov 2026",
  waktu: "11:30",
  total: "Rp 1.225.000",
  alasan: "Bahan baku tidak tersedia",
  status: "Diproses dapur",
};

function TemplateEditor({ tplKey, tpl, qrisImage, onSave, onReset, onClose }) {
  const [body, setBody] = useState(tpl.body);
  const [includeQris, setIncludeQris] = useState(Boolean(tpl.includeQris));
  const isDirty = body !== tpl.body || includeQris !== Boolean(tpl.includeQris);
  const preview = fillTemplate(body, SAMPLE_VARS);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-amber-600">EDIT TEMPLATE</p>
            <h3 className="mt-0.5 font-bold">{tpl.name}</h3>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-zinc-100"><X /></button>
        </div>

        <div className="grid flex-1 gap-0 overflow-y-auto md:grid-cols-2">
          {/* Editor */}
          <div className="border-b border-zinc-100 p-5 md:border-b-0 md:border-r">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-600">Teks pesan</label>
              <button
                onClick={() => {
                  setBody(DEFAULT_TEMPLATES[tplKey].body);
                  setIncludeQris(Boolean(DEFAULT_TEMPLATES[tplKey].includeQris));
                }}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-700"
              >
                <RotateCcw size={11} /> Reset ke default
              </button>
            </div>
            <textarea
              value={body}
              onChange={e => setBody(e.target.value)}
              rows="11"
              className="w-full resize-none rounded-xl border border-zinc-200 p-3 font-mono text-xs leading-5 outline-none focus:border-amber-400"
            />
            <div className="mt-3">
              <p className="mb-1.5 text-[11px] font-semibold text-zinc-500">Variabel tersedia:</p>
              <div className="flex flex-wrap gap-1.5">
                {(VARS_INFO[tplKey] || []).map(v => (
                  <button
                    key={v}
                    onClick={() => setBody(b => b + v)}
                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[11px] text-zinc-600 hover:border-amber-300 hover:bg-amber-50"
                    title={`Sisipkan ${v}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[10px] text-zinc-400">Klik variabel untuk menyisipkannya ke teks.</p>
            </div>

            {/* Opsi lampiran gambar QRIS */}
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-violet-200 bg-violet-50/60 p-3 transition hover:bg-violet-50">
              <input
                type="checkbox"
                checked={includeQris}
                onChange={e => setIncludeQris(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-violet-600"
              />
              <div className="text-xs">
                <p className="flex items-center gap-1.5 font-bold text-violet-800">
                  <QrCode size={13} /> Sertakan gambar QRIS di template ini
                </p>
                <p className="mt-0.5 text-[11px] text-violet-700/80">
                  Menampilkan foto QRIS dari Data Pendukung pada preview template & tombol WA instruksi pembayaran.
                </p>
              </div>
            </label>
          </div>

          {/* Preview */}
          <div className="bg-zinc-50 p-5">
            <p className="mb-2 text-xs font-bold text-zinc-600">Preview pesan WhatsApp (data contoh)</p>
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
              {includeQris && (
                qrisImage ? (
                  <div className="border-b border-zinc-100 bg-violet-50/40 p-3">
                    <img
                      src={qrisImage}
                      alt="Preview QRIS Dapur Pejabat"
                      className="mx-auto max-h-48 w-auto rounded-xl bg-white object-contain p-1.5 ring-1 ring-violet-200"
                    />
                  </div>
                ) : (
                  <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-800">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                    <p>
                      Belum ada gambar QRIS. Unggah gambar terlebih dahulu di menu <b>Data Pendukung</b> agar foto QRIS tampil di sini.
                    </p>
                  </div>
                )
              )}
              <div className="min-h-[120px] whitespace-pre-wrap p-4 text-sm leading-6 text-zinc-700">
                {preview}
              </div>
            </div>

            {includeQris && qrisImage && (
              <div className="mt-3 rounded-xl border border-violet-200 bg-white p-3">
                <p className="mb-2 text-[11px] font-semibold text-violet-700">
                  Bantu lampirkan foto QRIS ke chat WA:
                </p>
                <QrisShareActions qrisImage={qrisImage} />
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
              <Info size={13} className="mt-0.5 shrink-0" />
              <p>
                {includeQris ? (
                  <>
                    Link <code className="rounded bg-blue-100 px-1">wa.me</code> hanya bisa mengisi <b>teks</b> (tidak bisa melampirkan file gambar otomatis). Klik <b>Salin gambar</b> lalu tempel (Ctrl+V) di chat WA, atau gunakan <b>Unduh QRIS</b>. Pengiriman foto otomatis membutuhkan backend + WhatsApp gateway.
                  </>
                ) : (
                  <>Variabel <code className="rounded bg-blue-100 px-1">{"{nama}"}</code> dsb. akan diisi data pelanggan saat tombol WA ditekan.</>
                )}
              </p>
            </div>
            <a
              href={waAdminLink(preview)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              <Send size={14} /> Coba buka WhatsApp
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-zinc-100 px-6 py-4">
          <button
            onClick={() => {
              onReset(tplKey);
              setBody(DEFAULT_TEMPLATES[tplKey].body);
              setIncludeQris(Boolean(DEFAULT_TEMPLATES[tplKey].includeQris));
            }}
            className="inline-flex items-center gap-1.5 text-sm text-rose-500 hover:text-rose-700"
          >
            <RotateCcw size={14} /> Kembalikan ke default
          </button>
          <div className="flex gap-3">
            <Button variant="light" onClick={onClose}>Batal</Button>
            <Button
              variant="yellow"
              onClick={() => { onSave(tplKey, body, includeQris); onClose(); }}
              disabled={!isDirty}
            >
              <Check size={15} /> Simpan perubahan
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppPage() {
  const { qrisImage, apiConnected, saveAppSetting } = useAppContext();
  const [templates, setTemplates] = useState(() => getTemplates());
  const [editing, setEditing] = useState(null); // key template yang sedang diedit
  const [adminNumber, setAdminNumber] = useState(formatWaDisplay(getAdminWa()));
  const [editingNum, setEditingNum] = useState(false);
  const [inputNum, setInputNum] = useState(adminNumber);
  const [numSaved, setNumSaved] = useState(false);

  // Reload templates setelah save (supaya isCustom badge terupdate)
  const refresh = () => setTemplates(getTemplates());

  const handleSaveTemplate = async (key, body, includeQris) => {
    saveTemplate(key, body, includeQris);
    refresh();
    if (apiConnected) {
      try {
        await api.updateWaTemplate(key, { body, includeQris: Boolean(includeQris) });
      } catch (err) {
        alert(`Gagal menyimpan template ke database: ${err.message}`);
      }
    }
  };

  const handleResetTemplate = async (key) => {
    resetTemplate(key);
    refresh();
    if (apiConnected) {
      const def = DEFAULT_TEMPLATES[key];
      try {
        await api.updateWaTemplate(key, { body: def.body, includeQris: Boolean(def.includeQris) });
      } catch (err) {
        alert(`Gagal mereset template di database: ${err.message}`);
      }
    }
  };

  const saveNumber = async () => {
    const digits = setAdminWa(inputNum);
    setAdminNumber(formatWaDisplay(digits));
    setEditingNum(false);
    if (apiConnected) {
      try {
        await saveAppSetting("admin_whatsapp", digits);
      } catch (err) {
        alert(`Gagal menyimpan nomor WA ke database: ${err.message}`);
      }
    }
    setNumSaved(true);
    setTimeout(() => setNumSaved(false), 2000);
  };

  return (
    <>
      <SectionTitle
        eyebrow="COMMUNICATION CHANNEL · M8"
        title="Integrasi WhatsApp"
        subtitle="Atur nomor admin dan edit teks template pesan yang dikirim ke pelanggan."
      />
      <SimBanner message="Tombol WA membuka WhatsApp dengan pesan terisi — bukan auto-send. Gateway akan dikonfigurasi di tahap backend." />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        {/* Nomor admin */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600"><MessageCircle /></div>
            <div>
              <h3 className="font-bold">Nomor WhatsApp admin</h3>
              <p className="text-xs text-zinc-500">Digunakan di semua link WA · tersimpan di browser</p>
            </div>
          </div>

          {editingNum ? (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-zinc-600">
                Nomor WhatsApp (format 08xx atau +628xx)
                <input
                  value={inputNum}
                  onChange={e => setInputNum(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-bold outline-none focus:border-amber-400"
                  autoFocus
                />
              </label>
              <div className="flex gap-2">
                <Button variant="yellow" onClick={saveNumber}>Simpan</Button>
                <Button variant="light" onClick={() => { setEditingNum(false); setInputNum(adminNumber); }}>Batal</Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-3">
                <p className="text-xl font-bold tracking-wide">{adminNumber || "Belum diatur"}</p>
                <button onClick={() => { setEditingNum(true); setInputNum(adminNumber); }}
                  className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:bg-zinc-100">
                  <Pencil size={14} />
                </button>
              </div>
              {numSaved && (
                <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600">
                  <Check size={12} /> Tersimpan di localStorage.
                </p>
              )}
              <div className="mt-4 space-y-2">
                <a href={waAdminLink("Halo Dapur Pejabat, saya ingin bertanya tentang layanan.")}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600">
                  <MessageCircle size={15} /> Buka WhatsApp admin
                </a>
                <a href="/" target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50">
                  <ExternalLink size={14} /> Lihat form pelanggan publik
                </a>
              </div>
            </div>
          )}
        </Card>

        {/* Status gateway */}
        <Card className="p-6">
          <h3 className="font-bold mb-4">Status gateway</h3>
          <div className="space-y-3">
            {[
              ["Link wa.me", "Aktif · membuka WhatsApp", "green"],
              ["Template pesan", "Dapat diedit · tersimpan di browser", "green"],
              ["Koneksi WhatsApp API", "Belum terhubung", "neutral"],
              ["Auto-send / webhook", "Belum dikonfigurasi", "neutral"],
            ].map(([k, v, tone]) => (
              <div key={k} className="flex items-center justify-between rounded-xl border border-zinc-100 p-3 text-sm">
                <span className="text-zinc-600">{k}</span>
                <Badge tone={tone}>{v}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Template editor */}
      <Card className="mt-5 p-6">
        <div className="mb-5">
          <h3 className="font-bold">Template pesan</h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Klik <b>Edit</b> untuk mengubah teks. Perubahan langsung dipakai semua tombol WA di seluruh aplikasi.
          </p>
        </div>

        <div className="space-y-3">
          {Object.entries(templates).map(([key, tpl]) => (
            <div key={key} className="rounded-xl border border-zinc-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                {tpl.includeQris && qrisImage && (
                  <img
                    src={qrisImage}
                    alt="QRIS"
                    className="h-12 w-12 shrink-0 rounded-lg border border-violet-200 bg-white object-contain p-0.5"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">{tpl.name}</p>
                    {tpl.includeQris && (
                      <Badge tone="violet">
                        <QrCode size={11} className="mr-1" /> + QRIS
                      </Badge>
                    )}
                    {tpl.isCustom
                      ? <Badge tone="yellow">Sudah diedit</Badge>
                      : <Badge tone="neutral">Default</Badge>
                    }
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400 line-clamp-2 whitespace-pre-line">
                    {tpl.body.split("\n").slice(0, 2).join(" · ")}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => setEditing(key)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  {tpl.isCustom && (
                    <button
                      onClick={() => handleResetTemplate(key)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-50"
                    >
                      <RotateCcw size={12} /> Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[10px] text-zinc-400">
          Template tersimpan di localStorage browser ini. Pindah browser atau incognito = kembali ke default.
          Penyimpanan ke server akan tersedia di tahap backend.
        </p>
      </Card>

      {/* Modal editor */}
      {editing && (
        <TemplateEditor
          tplKey={editing}
          tpl={templates[editing]}
          qrisImage={qrisImage}
          onSave={handleSaveTemplate}
          onReset={handleResetTemplate}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
