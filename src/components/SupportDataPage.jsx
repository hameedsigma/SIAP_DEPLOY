// ============================================================
//  SupportDataPage.jsx — M3: Data Pendukung
//  Termasuk pengelolaan template harga untuk estimator pelanggan.
// ============================================================
import React, { useMemo, useState } from "react";
import {
  CreditCard, Building2, Tag, Banknote, QrCode, Plus, Copy, Check,
  Calculator, Pencil, Trash2, Star, Search,
} from "lucide-react";
import { Card, SectionTitle, Button, Badge, SimBanner, EmptyState } from "./ui";
import {
  paymentMethods, transactionCategories,
  menuCategories, menuUnits, rupiah,
} from "../data";
import { useAppContext } from "../AppContext";

function CopyRow({ value }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 p-1.5 text-zinc-400 hover:bg-zinc-100"
      title="Salin"
    >
      {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
    </button>
  );
}

// ── Form edit item template harga (dipakai untuk tambah & ubah) ──
const emptyDraft = () => ({
  id: `MN-${Date.now()}`,
  category: menuCategories[0],
  name: "",
  desc: "",
  price: "",
  unit: menuUnits[0],
  popular: false,
  active: true,
});

function MenuPriceEditor({ draft, onChange, onCancel }) {
  const price = Number(draft.price) || 0;
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-zinc-600 sm:col-span-2">
          Nama item *
          <input
            autoFocus
            value={draft.name}
            onChange={(e) => onChange({ ...draft, name: e.target.value })}
            placeholder="Contoh: Nasi Box Ayam Bakar"
            className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400"
          />
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Kategori
          <select
            value={draft.category}
            onChange={(e) => onChange({ ...draft, category: e.target.value })}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400"
          >
            {menuCategories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Satuan
          <select
            value={draft.unit}
            onChange={(e) => onChange({ ...draft, unit: e.target.value })}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400"
          >
            {menuUnits.map((u) => <option key={u}>{u}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Harga per satuan (Rp) *
          <input
            type="number"
            min="0"
            value={draft.price}
            onChange={(e) => onChange({ ...draft, price: e.target.value })}
            placeholder="Contoh: 35000"
            className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400"
          />
          {price > 0 && (
            <span className="mt-1 block text-[11px] font-medium text-zinc-500">
              = {rupiah(price)} per {draft.unit}
            </span>
          )}
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Tampilkan sebagai populer
          <select
            value={draft.popular ? "Ya" : "Tidak"}
            onChange={(e) => onChange({ ...draft, popular: e.target.value === "Ya" })}
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400"
          >
            <option>Tidak</option>
            <option>Ya</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-zinc-600 sm:col-span-2">
          Deskripsi singkat
          <textarea
            rows="2"
            value={draft.desc}
            onChange={(e) => onChange({ ...draft, desc: e.target.value })}
            placeholder="Isi paket / komposisi singkat yang terlihat oleh pelanggan"
            className="mt-2 w-full resize-none rounded-xl border border-zinc-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400"
          />
        </label>
      </div>
      <div className="mt-3 flex gap-2">
        <Button variant="yellow" type="button" onClick={() => onChange({ ...draft, __save: true })}>
          Simpan item
        </Button>
        <Button variant="light" type="button" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </div>
  );
}

// ── Kartu Rekening Bank: tambah / ubah / aktifkan / hapus ──
const emptyBankDraft = () => ({
  bank: "",
  accountNumber: "",
  accountName: "",
  active: true,
});

function BankAccountEditor({ draft, onChange, onSave, onCancel, saving }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-zinc-600">
          Nama bank *
          <input
            autoFocus
            required
            maxLength={50}
            value={draft.bank}
            onChange={(e) => onChange({ ...draft, bank: e.target.value })}
            placeholder="Contoh: BCA, BRI, Mandiri"
            className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-blue-400"
          />
        </label>
        <label className="text-xs font-semibold text-zinc-600">
          Nomor rekening *
          <input
            required
            maxLength={30}
            value={draft.accountNumber}
            onChange={(e) => onChange({ ...draft, accountNumber: e.target.value })}
            placeholder="Contoh: 123 456 7890"
            className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-normal tracking-wider outline-none focus:border-blue-400"
          />
        </label>
        <label className="text-xs font-semibold text-zinc-600 sm:col-span-2">
          Atas nama (pemilik rekening) *
          <input
            required
            maxLength={100}
            value={draft.accountName}
            onChange={(e) => onChange({ ...draft, accountName: e.target.value })}
            placeholder="Contoh: Dapur Pejabat"
            className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-blue-400"
          />
        </label>
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
        <input
          type="checkbox"
          checked={draft.active}
          onChange={(e) => onChange({ ...draft, active: e.target.checked })}
          className="h-4 w-4 accent-emerald-600"
        />
        Rekening aktif (tampil sebagai tujuan transfer)
      </label>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="yellow" type="submit" disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan rekening"}
        </Button>
        <Button variant="light" type="button" onClick={onCancel} disabled={saving}>
          Batal
        </Button>
      </div>
    </form>
  );
}

function BankAccountsCard() {
  const {
    bankAccounts, addBankAccount, updateBankAccount, deleteBankAccount, apiConnected,
  } = useAppContext();
  const [editingId, setEditingId] = useState(null); // number | "new" | null
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState("");

  const showFlash = (msg) => {
    setFlash(msg);
    setTimeout(() => setFlash(""), 2400);
  };

  const startAdd = () => {
    setEditingId("new");
    setDraft(emptyBankDraft());
  };

  const startEdit = (acc) => {
    setEditingId(acc.id);
    setDraft({
      bank: acc.bank,
      accountNumber: acc.accountNumber,
      accountName: acc.accountName,
      active: Boolean(acc.active),
    });
  };

  const cancel = () => {
    setEditingId(null);
    setDraft(null);
  };

  const handleSave = async () => {
    const clean = {
      bank: (draft.bank || "").trim(),
      accountNumber: (draft.accountNumber || "").trim(),
      accountName: (draft.accountName || "").trim(),
      active: Boolean(draft.active),
    };
    if (!clean.bank || !clean.accountNumber || !clean.accountName) {
      alert("Nama bank, nomor rekening, dan atas nama wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      if (editingId === "new") {
        await addBankAccount(clean);
        showFlash(apiConnected ? "Rekening ditambahkan ke database" : "Rekening ditambahkan (lokal)");
      } else {
        await updateBankAccount(editingId, clean);
        showFlash(apiConnected ? "Rekening diperbarui di database" : "Rekening diperbarui (lokal)");
      }
      cancel();
    } catch (err) {
      alert(`Gagal menyimpan rekening: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (acc) => {
    try {
      await updateBankAccount(acc.id, { active: !acc.active });
      showFlash(apiConnected ? "Status diperbarui di database" : "Status diperbarui (lokal)");
    } catch (err) {
      alert(`Gagal mengubah status: ${err.message}`);
    }
  };

  const handleDelete = async (acc) => {
    if (!window.confirm(`Hapus rekening ${acc.bank} (${acc.accountNumber})?`)) return;
    try {
      await deleteBankAccount(acc.id);
      if (editingId === acc.id) cancel();
      showFlash(apiConnected ? "Rekening dihapus dari database" : "Rekening dihapus (lokal)");
    } catch (err) {
      alert(`Gagal menghapus rekening: ${err.message}`);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700"><Building2 /></div>
          <div>
            <h3 className="font-bold">Rekening bank</h3>
            <p className="text-xs text-zinc-500">Kelola informasi tujuan transfer</p>
          </div>
        </div>
        <Button variant="dark" type="button" onClick={startAdd} disabled={editingId === "new"}>
          <Plus size={15} /> Tambah
        </Button>
      </div>

      {flash && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <Check size={12} /> {flash}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {editingId === "new" && draft && (
          <BankAccountEditor
            draft={draft}
            onChange={setDraft}
            onSave={handleSave}
            onCancel={cancel}
            saving={saving}
          />
        )}

        {bankAccounts.length === 0 && editingId !== "new" && (
          <EmptyState
            title="Belum ada rekening bank"
            desc="Klik Tambah untuk menambahkan nomor rekening tujuan transfer."
            icon={Building2}
          />
        )}

        {bankAccounts.map((a) =>
          editingId === a.id && draft ? (
            <BankAccountEditor
              key={a.id}
              draft={draft}
              onChange={setDraft}
              onSave={handleSave}
              onCancel={cancel}
              saving={saving}
            />
          ) : (
            <div
              key={a.id}
              className={`rounded-xl border p-4 transition ${
                a.active
                  ? "border-zinc-100 bg-zinc-50"
                  : "border-zinc-100 bg-zinc-50/60 opacity-65"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    BANK {a.bank.toUpperCase()}
                  </p>
                  <p className="mt-1 text-lg font-bold tracking-wider text-ink">
                    {a.accountNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">a.n. {a.accountName}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <CopyRow value={a.accountNumber} />
                  <button
                    type="button"
                    onClick={() => startEdit(a)}
                    title="Ubah rekening"
                    className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:bg-zinc-100"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(a)}
                    title="Hapus rekening"
                    className="rounded-lg border border-rose-100 p-1.5 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Badge tone={a.active ? "green" : "neutral"}>
                  {a.active ? "Aktif" : "Nonaktif"}
                </Badge>
                <button
                  type="button"
                  onClick={() => toggleActive(a)}
                  title={a.active ? "Nonaktifkan rekening" : "Aktifkan rekening"}
                  className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                    a.active ? "bg-emerald-500" : "bg-zinc-300"
                  }`}
                  aria-pressed={Boolean(a.active)}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                      a.active ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>
          )
        )}
      </div>

      <p className="mt-3 text-[10px] leading-4 text-zinc-400">
        {apiConnected
          ? "Perubahan rekening langsung tersimpan ke database MySQL (phpMyAdmin)."
          : "Backend belum terhubung — perubahan sementara tersimpan di browser."}
      </p>
    </Card>
  );
}

// ── Kartu QRIS: unggah / ganti / hapus gambar ──
function QrisCard() {
  const { qrisImage, setQrisImage } = useAppContext();
  const inputRef = React.useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // agar file yang sama bisa dipilih ulang
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Pilih berkas gambar (PNG, JPG, atau WEBP) untuk QRIS.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 2 MB agar tetap ringan disimpan di browser.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setQrisImage(String(reader.result));
    reader.onerror = () => alert("Gagal membaca berkas. Coba gambar lain.");
    reader.readAsDataURL(file);
  };

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-violet-50 p-3 text-violet-700"><QrCode /></div>
        <div>
          <h3 className="font-bold">QRIS</h3>
          <p className="text-xs text-zinc-500">Kode QR pembayaran digital</p>
        </div>
        {qrisImage && <Badge tone="green">Gambar tersimpan</Badge>}
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      <div className="mt-5">
        {qrisImage ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-center">
            <img
              src={qrisImage}
              alt="Gambar QRIS Dapur Pejabat"
              className="mx-auto h-56 w-56 rounded-xl bg-white object-contain ring-1 ring-zinc-200"
            />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button variant="dark" onClick={() => inputRef.current?.click()}>
                Ganti gambar
              </Button>
              <Button
                variant="light"
                onClick={() => {
                  if (window.confirm("Hapus gambar QRIS yang tersimpan?")) setQrisImage("");
                }}
              >
                <Trash2 size={15} /> Hapus gambar
              </Button>
            </div>
            <p className="mt-3 text-[10px] leading-4 text-zinc-400">
              Gambar tersimpan lokal di browser, tampil di panel detail pesanan, dan dapat
              disertakan pada preview/lampiran template pesan WhatsApp.
            </p>
          </div>
        ) : (
          <div className="grid place-items-center rounded-xl border border-dashed border-zinc-300 p-8 text-center">
            <div className="grid h-28 w-28 place-items-center rounded-xl bg-zinc-100 text-zinc-400">
              <QrCode size={40} />
            </div>
            <p className="mt-3 text-xs text-zinc-500">
              Belum ada gambar QRIS — unggah PNG/JPG maksimal 2 MB.
            </p>
            <Button variant="yellow" className="mt-3" onClick={() => inputRef.current?.click()}>
              <Plus size={15} /> Unggah gambar QRIS
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

// ── Panel kelola template harga ──
function MenuPricePanel() {
  const { menuItems, setMenuItems } = useAppContext();
  const [editingId, setEditingId] = useState(null); // id item | "new" | null
  const [draft, setDraft] = useState(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [query, setQuery] = useState("");

  const flash = () => {
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2200);
  };

  const startAdd = () => {
    setEditingId("new");
    setDraft(emptyDraft());
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft({ ...item, price: String(item.price ?? "") });
  };

  const commitDraft = () => {
    const name = (draft.name || "").trim();
    const price = Number(draft.price) || 0;
    if (!name) {
      alert("Nama item wajib diisi.");
      return;
    }
    if (price <= 0) {
      alert("Harga per satuan harus lebih dari 0.");
      return;
    }
    const clean = {
      id: draft.id,
      category: draft.category,
      name,
      desc: (draft.desc || "").trim(),
      price,
      unit: draft.unit,
      popular: Boolean(draft.popular),
      active: draft.active !== false,
    };
    if (editingId === "new") {
      setMenuItems((prev) => [clean, ...prev]);
    } else {
      setMenuItems((prev) => prev.map((m) => (m.id === clean.id ? clean : m)));
    }
    setEditingId(null);
    setDraft(null);
    flash();
  };

  // Editor menandai __save saat tombol Simpan diklik
  const handleDraftChange = (next) => {
    if (next.__save) {
      const { __save, ...rest } = next;
      setDraft(rest);
      setTimeout(commitDraft, 0);
      return;
    }
    setDraft(next);
  };

  const toggleActive = (item) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, active: !m.active } : m))
    );
    flash();
  };

  const togglePopular = (item) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, popular: !m.popular } : m))
    );
    flash();
  };

  const removeItem = (item) => {
    if (!window.confirm(`Hapus item "${item.name}" dari template harga?`)) return;
    setMenuItems((prev) => prev.filter((m) => m.id !== item.id));
    flash();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.category || "").toLowerCase().includes(q)
    );
  }, [menuItems, query]);

  const activeCount = menuItems.filter((m) => m.active !== false).length;

  return (
    <Card className="p-5 md:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700"><Calculator /></div>
          <div>
            <h3 className="font-bold">Template harga pelanggan</h3>
            <p className="text-xs text-zinc-500">
              Harga referensi untuk estimator di halaman pelanggan — selalu berlabel perkiraan.
            </p>
          </div>
        </div>
        <Button variant="dark" onClick={startAdd}>
          <Plus size={15} /> Tambah item
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama / kategori item..."
            className="w-64 rounded-xl border border-zinc-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-400"
          />
        </div>
        <span><b className="text-ink">{activeCount}</b> aktif · <b className="text-ink">{menuItems.length}</b> total item</span>
        {savedFlash && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Check size={12} /> Perubahan tersimpan (lokal)
          </span>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {editingId === "new" && draft && (
          <MenuPriceEditor draft={draft} onChange={handleDraftChange} onCancel={() => { setEditingId(null); setDraft(null); }} />
        )}

        {filtered.length === 0 && editingId !== "new" && (
          <EmptyState
            title="Belum ada item template harga"
            desc="Tambahkan item pertama agar estimator pelanggan punya referensi harga."
            icon={Calculator}
          />
        )}

        {filtered.map((item) =>
          editingId === item.id && draft ? (
            <MenuPriceEditor
              key={item.id}
              draft={draft}
              onChange={handleDraftChange}
              onCancel={() => { setEditingId(null); setDraft(null); }}
            />
          ) : (
            <div
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                item.active === false ? "border-zinc-100 bg-zinc-50 opacity-60" : "border-zinc-100"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                  <Badge tone="yellow">{item.category}</Badge>
                  {item.popular && <Badge tone="orange">Populer</Badge>}
                  {item.active === false && <Badge tone="neutral">Nonaktif</Badge>}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">{item.desc}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-ink">{rupiah(item.price)}</p>
                <p className="text-[10px] text-zinc-400">per {item.unit} · perkiraan</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => togglePopular(item)}
                  title={item.popular ? "Hapus tanda populer" : "Tandai populer"}
                  className={`rounded-lg p-2 ${item.popular ? "bg-amber-100 text-amber-700" : "text-zinc-400 hover:bg-zinc-100"}`}
                >
                  <Star size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(item)}
                  title={item.active === false ? "Aktifkan di estimator pelanggan" : "Sembunyikan dari estimator pelanggan"}
                  className={`relative h-5 w-9 shrink-0 rounded-full transition ${item.active === false ? "bg-zinc-300" : "bg-emerald-500"}`}
                  aria-pressed={item.active !== false}
                >
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${item.active === false ? "left-0.5" : "left-[18px]"}`} />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  title="Ubah item"
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  title="Hapus item"
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          )
        )}
      </div>

      <p className="mt-4 text-[10px] leading-4 text-zinc-400">
        Perubahan tersimpan di browser (localStorage) dan langsung dipakai estimator di halaman
        pelanggan pada tab yang sama maupun tab lain. Estimator tetap menampilkan harga sebagai
        perkiraan; harga final pesanan ditetapkan admin per permintaan.
      </p>
    </Card>
  );
}


export default function SupportDataPage() {
  return (
    <>
      <SectionTitle
        eyebrow="SYSTEM CONFIGURATION · M3"
        title="Data Pendukung"
        subtitle="Kelola template harga pelanggan, kategori transaksi, metode pembayaran, dan informasi rekening."
      />
      <SimBanner message="Pengaturan di halaman ini tersimpan lokal di browser (prototype). Template harga langsung dipakai estimator pelanggan." />

      <div className="grid gap-5 md:grid-cols-2">
        {/* Template harga pelanggan */}
        <MenuPricePanel />
        {/* Metode pembayaran */}
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700"><CreditCard /></div>
            <div>
              <h3 className="font-bold">Metode pembayaran</h3>
              <p className="text-xs text-zinc-500">Pilihan pembayaran yang tersedia</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {paymentMethods.map(m => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-zinc-100 p-3 text-sm">
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-xs text-zinc-400">{m.description}</p>
                </div>
                <Badge tone="green">Aktif</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Rekening bank */}
        <BankAccountsCard />

        {/* QRIS */}
        <QrisCard />

        {/* Kategori transaksi */}
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Tag /></div>
            <div>
              <h3 className="font-bold">Kategori transaksi</h3>
              <p className="text-xs text-zinc-500">Untuk pencatatan POS dan laporan</p>
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            {transactionCategories.map(c => (
              <div key={c.id} className="rounded-xl border border-zinc-100 p-3 text-sm">
                <p className="font-semibold">{c.name}</p>
                <p className="text-xs text-zinc-400">{c.description}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Data operasional */}
        <Card className="p-5 md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-rose-50 p-3 text-rose-700"><Banknote /></div>
            <div>
              <h3 className="font-bold">Data operasional pendukung</h3>
              <p className="text-xs text-zinc-500">Satuan, jenis layanan, dan parameter operasional</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Per porsi", "Prasmanan", "Nasi box", "Snack box", "Minuman", "Layanan pengantaran"].map(x => (
              <Badge key={x}>{x}</Badge>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-zinc-400">
            Satuan dan jenis layanan pada kartu ini kini tercermin pada pengelolaan
            template harga di atas — keduanya hanya data pendukung operasional, bukan katalog pembelian.
          </p>
        </Card>
      </div>
    </>
  );
}
