// ============================================================
//  whatsapp.js — Nomor admin, template pesan (bisa diedit admin
//  dari halaman WhatsApp), dan builder link wa.me.
//
//  Template default di bawah. Admin bisa menimpa lewat UI
//  (halaman WhatsApp) — override tersimpan di localStorage.
//  Variabel yang didukung: {nama} {id_pesanan} {detail} {porsi}
//  {tanggal} {waktu} {total} {status} {alasan}
// ============================================================

const STORAGE_KEY   = "dp_admin_whatsapp";
const TPL_KEY       = "dp_wa_templates";

export const DEFAULT_ADMIN_WA = "6281200000000"; // fallback dummy

// ---- Nomor admin ----
export function getAdminWa() {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_ADMIN_WA;
  } catch {
    return DEFAULT_ADMIN_WA;
  }
}

export function setAdminWa(raw) {
  const digits = raw.replace(/[^0-9]/g, "").replace(/^0/, "62");
  try { localStorage.setItem(STORAGE_KEY, digits); } catch { /* ignore */ }
  return digits;
}

export function formatWaDisplay(digits) {
  const d = digits.replace(/[^0-9]/g, "");
  return d ? `+${d}` : "";
}

// ---- Nomor & link ----
export function normalizePhone(phone) {
  return phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
}

export function waLink(phone, message) {
  const p = normalizePhone(phone);
  const text = encodeURIComponent(message || "");
  return `https://wa.me/${p}${text ? `?text=${text}` : ""}`;
}

export function waAdminLink(message) {
  return waLink(getAdminWa(), message);
}

// ============================================================
//  TEMPLATE DEFAULT
// ============================================================
export const DEFAULT_TEMPLATES = {
  contact: {
    name: "Chat bebas ke pelanggan",
    includeQris: false,
    body: "Halo {nama}, saya admin Dapur Pejabat. Ada yang bisa kami bantu terkait pesanan Anda?",
  },
  orderApproved: {
    name: "Pesanan disetujui & instruksi pembayaran",
    includeQris: true,
    body:
`Halo {nama}, permintaan Anda {id_pesanan} telah DISETUJUI.

Detail: {detail}
Porsi: {porsi}
Jadwal: {tanggal} {waktu}
Total: {total}

Pembayaran via transfer bank atau QRIS. Setelah membayar, kirim bukti pembayaran melalui chat ini. Terima kasih.`,
  },
  orderRejected: {
    name: "Pesanan ditolak",
    includeQris: false,
    body:
`Halo {nama}, mohon maaf permintaan Anda {id_pesanan} tidak dapat kami penuhi saat ini.

Alasan: {alasan}

Silakan hubungi kami untuk alternatif.`,
  },
  paymentVerified: {
    name: "Pembayaran terverifikasi",
    includeQris: false,
    body:
`Halo {nama}, pembayaran untuk {id_pesanan} sudah kami VERIFIKASI. Pesanan Anda sedang diproses tim dapur. Terima kasih!`,
  },
  orderReady: {
    name: "Pesanan selesai & segera diantar",
    includeQris: false,
    body:
`Halo {nama}

Kabar gembira! Pesanan Anda {id_pesanan} sudah SELESAI dan akan segera DIANTARKAN.

Detail pesanan:
- {detail}
- {porsi} porsi
- Jadwal: {tanggal} pukul {waktu}

Mohon pastikan ada yang menerima di lokasi. Hubungi kami jika ada pertanyaan.

Terima kasih telah memesan di Dapur Pejabat!`,
  },
  statusUpdate: {
    name: "Perubahan status pesanan",
    includeQris: false,
    body: "Halo {nama}, update pesanan {id_pesanan}: status saat ini \"{status}\". Terima kasih telah memesan di Dapur Pejabat.",
  },
};

// Normalisasi format override localStorage (kompatibel string lama & objek baru)
function normalizeOverride(raw, def) {
  if (typeof raw === "string") {
    return { body: raw, includeQris: Boolean(def.includeQris) };
  }
  if (raw && typeof raw === "object") {
    return {
      body: typeof raw.body === "string" ? raw.body : def.body,
      includeQris:
        typeof raw.includeQris === "boolean"
          ? raw.includeQris
          : Boolean(def.includeQris),
    };
  }
  return { body: def.body, includeQris: Boolean(def.includeQris) };
}

// ---- Baca/tulis template (default + override localStorage) ----
export function getTemplates() {
  let overrides = {};
  try {
    overrides = JSON.parse(localStorage.getItem(TPL_KEY) || "{}");
  } catch { /* ignore */ }

  const merged = {};
  for (const [key, def] of Object.entries(DEFAULT_TEMPLATES)) {
    const hasOverride = Object.prototype.hasOwnProperty.call(overrides, key);
    const norm = hasOverride
      ? normalizeOverride(overrides[key], def)
      : { body: def.body, includeQris: Boolean(def.includeQris) };
    const isCustom =
      norm.body !== def.body || norm.includeQris !== Boolean(def.includeQris);
    merged[key] = {
      ...def,
      body: norm.body,
      includeQris: norm.includeQris,
      isCustom,
    };
  }
  return merged;
}

export function saveTemplate(key, body, includeQris) {
  const def = DEFAULT_TEMPLATES[key];
  if (!def) return;
  const merged = getTemplates();
  const nextBody = typeof body === "string" ? body : merged[key].body;
  const nextQris =
    typeof includeQris === "boolean" ? includeQris : merged[key].includeQris;

  const overrides = {};
  for (const [k, t] of Object.entries(merged)) {
    if (k !== key && t.isCustom) {
      overrides[k] = { body: t.body, includeQris: t.includeQris };
    }
  }
  if (nextBody !== def.body || nextQris !== Boolean(def.includeQris)) {
    overrides[key] = { body: nextBody, includeQris: nextQris };
  }
  try { localStorage.setItem(TPL_KEY, JSON.stringify(overrides)); } catch { /* ignore */ }
}

export function resetTemplate(key) {
  const def = DEFAULT_TEMPLATES[key];
  if (!def) return;
  saveTemplate(key, def.body, Boolean(def.includeQris));
}

// ---- Isi variabel {nama} dsb ----
export function fillTemplate(body, vars) {
  return body.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}

// ============================================================
//  Pesan jadi (dipakai tombol di OrderDetail & OrdersPage)
// ============================================================
export const waMessages = {
  // Chat bebas ke pelanggan
  contact: (o) => {
    const t = getTemplates();
    return fillTemplate(t.contact.body, { nama: o.customer });
  },

  // Pesanan disetujui + instruksi pembayaran
  paymentInstruction: (o, rupiahFn) => {
    const t = getTemplates();
    return fillTemplate(t.orderApproved.body, {
      nama: o.customer,
      id_pesanan: o.id,
      detail: o.request,
      porsi: o.portions,
      tanggal: o.date,
      waktu: o.time,
      total: rupiahFn(o.estimate),
    });
  },

  // Pesanan ditolak
  rejection: (o) => {
    const t = getTemplates();
    return fillTemplate(t.orderRejected.body, {
      nama: o.customer,
      id_pesanan: o.id,
      alasan: o.rejectionReason || "-",
    });
  },

  // Pembayaran terverifikasi
  paymentVerified: (o) => {
    const t = getTemplates();
    return fillTemplate(t.paymentVerified.body, {
      nama: o.customer,
      id_pesanan: o.id,
    });
  },

  // Pesanan selesai & akan diantar
  orderReady: (o) => {
    const t = getTemplates();
    return fillTemplate(t.orderReady.body, {
      nama: o.customer,
      id_pesanan: o.id,
      detail: o.request,
      porsi: o.portions,
      tanggal: o.date,
      waktu: o.time,
    });
  },

  // Update status umum
  statusUpdate: (o) => {
    const t = getTemplates();
    return fillTemplate(t.statusUpdate.body, {
      nama: o.customer,
      id_pesanan: o.id,
      status: o.status,
    });
  },
};
