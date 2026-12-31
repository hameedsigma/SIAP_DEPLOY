// ============================================================
//  data.js — Sumber dummy data terpusat
//  PROTOTYPE: Semua data di sini adalah contoh/dummy.
//  Tidak ada data nyata, API, atau koneksi backend.
// ============================================================

export const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

// ---- Pesanan / Permintaan ----
export const initialOrders = [
  {
    id: "DP-261112-008",
    customer: "Nadia Putri",
    phone: "0812-3456-7890",
    request: "Nasi box ayam bakar, sayur, sambal untuk rapat dinas",
    portions: 35,
    date: "12 Nov 2026",
    time: "11:30",
    estimate: 1225000,
    status: "Menunggu evaluasi",
    payment: "Belum dibayar",
    channel: "Form website",
    evaluation: "",
    rejectionReason: "",
  },
  {
    id: "DP-261112-007",
    customer: "Rizal Maulana",
    phone: "0813-2244-5511",
    request: "Snack box rapat (isi 3 macam) dengan minuman teh manis",
    portions: 50,
    date: "12 Nov 2026",
    time: "14:00",
    estimate: 950000,
    status: "Menunggu pembayaran",
    payment: "Menunggu verifikasi",
    channel: "WhatsApp",
    evaluation: "Bahan tersedia. Tim dapur siap melayani sesuai jadwal.",
    rejectionReason: "",
  },
  {
    id: "DP-261112-006",
    customer: "Siti Rahma",
    phone: "0857-1199-2200",
    request: "Prasmanan sederhana untuk acara syukuran keluarga, nasi, lauk 4 macam, minuman",
    portions: 80,
    date: "13 Nov 2026",
    time: "10:00",
    estimate: 4800000,
    status: "Diproses dapur",
    payment: "Lunas",
    channel: "Form website",
    evaluation: "Bahan dikonfirmasi tersedia. Jadwal dapur sudah dialokasikan.",
    rejectionReason: "",
  },
  {
    id: "DP-261112-005",
    customer: "Andi Saputra",
    phone: "0812-9087-1122",
    request: "Kopi, teh, dan gorengan untuk pertemuan komunitas",
    portions: 25,
    date: "11 Nov 2026",
    time: "15:30",
    estimate: 625000,
    status: "Selesai",
    payment: "Lunas",
    channel: "WhatsApp",
    evaluation: "Semua item sesuai permintaan. Pengiriman tepat waktu.",
    rejectionReason: "",
  },
  {
    id: "DP-261112-004",
    customer: "Dewi Anggraini",
    phone: "0821-7788-3322",
    request: "Nasi kotak ikan fillet dengan lontong dan sayur lodeh",
    portions: 20,
    date: "11 Nov 2026",
    time: "12:00",
    estimate: 700000,
    status: "Ditolak",
    payment: "Tidak ada",
    channel: "Form website",
    evaluation: "Stok ikan fillet tidak mencukupi pada tanggal diminta.",
    rejectionReason: "Bahan baku tidak tersedia sesuai tanggal permintaan.",
  },
  {
    id: "DP-261111-003",
    customer: "Bagas Wicaksono",
    phone: "0819-5566-7733",
    request: "Makan siang box untuk pelatihan internal 2 hari berturut-turut",
    portions: 60,
    date: "14 Nov 2026",
    time: "12:00",
    estimate: 3600000,
    status: "Menunggu evaluasi",
    payment: "Belum dibayar",
    channel: "Form website",
    evaluation: "",
    rejectionReason: "",
  },
];

// ---- Staf / Pengguna ----
export const initialStaff = [
  { id: "USR-001", name: "Raka Pratama", email: "raka@dapurpejabat.id", phone: "0811-0001-0001", role: "Admin", status: "Aktif", joined: "1 Jan 2026" },
  { id: "USR-002", name: "Mira Lestari", email: "mira@dapurpejabat.id", phone: "0811-0002-0002", role: "Kasir", status: "Aktif", joined: "15 Mar 2026" },
  { id: "USR-003", name: "Dimas Saputra", email: "dimas@dapurpejabat.id", phone: "0811-0003-0003", role: "Staf Operasional", status: "Aktif", joined: "2 Jun 2026" },
  { id: "USR-004", name: "Salsa Putri", email: "salsa@dapurpejabat.id", phone: "0811-0004-0004", role: "Kasir", status: "Nonaktif", joined: "10 Agu 2026" },
];

// Legacy export agar tidak break kalau ada yang masih import `staff`
export const staff = initialStaff;

// ---- Transaksi (histori) ----
export const initialTransactions = [
  { id: "TRX-261112-009", orderId: "DP-261112-005", customer: "Andi Saputra", date: "12 Nov 2026", amount: 625000, method: "Transfer bank", category: "Pembayaran pesanan", status: "Lunas", note: "Lunas via BCA" },
  { id: "TRX-261112-008", orderId: "DP-261112-006", customer: "Siti Rahma", date: "12 Nov 2026", amount: 4800000, method: "QRIS", category: "Pembayaran pesanan", status: "Lunas", note: "Konfirmasi WA jam 09.14" },
  { id: "TRX-261111-007", orderId: "-", customer: "Penjualan langsung", date: "11 Nov 2026", amount: 325000, method: "QRIS", category: "Penjualan langsung", status: "Lunas", note: "Walk-in pelanggan" },
  { id: "TRX-261111-006", orderId: "DP-261112-007", customer: "Rizal Maulana", date: "11 Nov 2026", amount: 950000, method: "Transfer bank", category: "Pembayaran pesanan", status: "Menunggu verifikasi", note: "Bukti diterima via WA" },
  { id: "TRX-261110-005", orderId: "-", customer: "Penjualan langsung", date: "10 Nov 2026", amount: 150000, method: "QRIS", category: "Penjualan langsung", status: "Lunas", note: "" },
  { id: "TRX-261109-004", orderId: "-", customer: "Penjualan langsung", date: "9 Nov 2026", amount: 475000, method: "Transfer bank", category: "Penjualan langsung", status: "Lunas", note: "" },
  { id: "TRX-261108-003", orderId: "-", customer: "Penjualan langsung", date: "8 Nov 2026", amount: 2100000, method: "Transfer bank", category: "DP / Uang muka", status: "Lunas", note: "DP pesanan bulan depan" },
];

// ---- Template harga (referensi estimasi untuk pelanggan) ----
// PROTOTYPE: harga dummy. Pelanggan memakai ini sebagai gambaran
// perkiraan biaya; harga final tetap ditetapkan admin setelah evaluasi dapur.
// Admin dapat mengubah data ini lewat modul Data Pendukung (tersimpan lokal).
export const menuCategories = [
  "Nasi Box",
  "Snack Box",
  "Prasmanan",
  "Minuman & Tambahan",
];

export const menuUnits = ["porsi", "box", "botol", "pcs"];

export const menuTemplates = [
  { id: "MN-001", category: "Nasi Box", name: "Nasi Box Ayam Bakar", desc: "Nasi, ayam bakar, sayur urap, sambal, kerupuk", price: 35000, unit: "porsi", popular: true, active: true },
  { id: "MN-002", category: "Nasi Box", name: "Nasi Box Rendang", desc: "Nasi, rendang sapi, sayur lodeh, sambal ijo", price: 38000, unit: "porsi", popular: false, active: true },
  { id: "MN-003", category: "Nasi Box", name: "Nasi Box Ikan Fillet", desc: "Nasi, ikan fillet crispy, sayur, saus tartar", price: 42000, unit: "porsi", popular: false, active: true },
  { id: "MN-004", category: "Snack Box", name: "Snack Box Gurih (isi 3)", desc: "Tiga pilihan snack gurih dalam kemasan box", price: 18000, unit: "box", popular: true, active: true },
  { id: "MN-005", category: "Snack Box", name: "Snack Box Manis (isi 3)", desc: "Kue kering dan mini dessert dalam kemasan box", price: 15000, unit: "box", popular: false, active: true },
  { id: "MN-006", category: "Prasmanan", name: "Prasmanan Sederhana", desc: "Nasi, lauk 3 macam, sayur, sambal — cocok acara keluarga", price: 45000, unit: "porsi", popular: false, active: true },
  { id: "MN-007", category: "Prasmanan", name: "Prasmanan Lengkap", desc: "Nasi, lauk 5 macam, sayur, buah potong, kerupuk", price: 58000, unit: "porsi", popular: true, active: true },
  { id: "MN-008", category: "Minuman & Tambahan", name: "Kopi / Teh", desc: "Kopi atau teh, tersedia panas / dingin", price: 10000, unit: "porsi", popular: false, active: true },
  { id: "MN-009", category: "Minuman & Tambahan", name: "Air Mineral Botol", desc: "Air mineral kemasan 600 ml", price: 5000, unit: "botol", popular: false, active: true },
  { id: "MN-010", category: "Minuman & Tambahan", name: "Gorengan Campur", desc: "Gorengan hangat, pilihan isi campur", price: 3000, unit: "pcs", popular: false, active: true },
];

// ---- Data pendukung ----
export const paymentMethods = [
  { id: "PM-001", name: "Transfer bank", description: "Transfer ke rekening BCA Dapur Pejabat", active: true },
  { id: "PM-002", name: "QRIS", description: "Scan QRIS dari aplikasi dompet digital", active: true },
];

export const bankAccounts = [
  { bank: "BCA", accountNumber: "123 456 7890", accountName: "Dapur Pejabat", active: true },
  { bank: "Mandiri", accountNumber: "098 765 4321", accountName: "Dapur Pejabat", active: false },
];

export const transactionCategories = [
  { id: "CAT-001", name: "Pembayaran pesanan", description: "Pembayaran dari pesanan yang disetujui" },
  { id: "CAT-002", name: "Penjualan langsung", description: "Transaksi walk-in atau tanpa pesanan" },
  { id: "CAT-003", name: "DP / Uang muka", description: "Uang muka pesanan besar" },
  { id: "CAT-004", name: "Pelunasan", description: "Sisa pelunasan setelah DP" },
];

// ---- WhatsApp templates ----
export const waTemplates = [
  { id: "TPL-001", name: "Permintaan diterima", active: true, body: "Halo {nama}, terima kasih telah menghubungi Dapur Pejabat. Permintaan Anda ({id_pesanan}) sudah kami terima dan sedang dievaluasi tim dapur. Kami akan segera menghubungi kembali." },
  { id: "TPL-002", name: "Pesanan disetujui & estimasi", active: true, body: "Halo {nama}, kabar baik! Permintaan Anda ({id_pesanan}) sudah dievaluasi dan *disetujui*. Estimasi biaya: *{estimasi}*. Detail pembayaran menyusul." },
  { id: "TPL-003", name: "Instruksi pembayaran", active: true, body: "Halo {nama}, silakan melakukan pembayaran sebesar *{total}* ke:\n• BCA: 123 456 7890 a.n. Dapur Pejabat\n• QRIS tersedia di toko\nSetelah transfer, kirim bukti pembayaran ke WhatsApp ini." },
  { id: "TPL-004", name: "Pembayaran terverifikasi", active: true, body: "Halo {nama}, pembayaran Anda sudah kami verifikasi ✅. Pesanan ({id_pesanan}) sedang diproses tim dapur. Terima kasih!" },
  { id: "TPL-005", name: "Pesanan selesai & segera diantar", active: true, body: "Halo {nama} 👋\n\nKabar gembira! Pesanan Anda *{id_pesanan}* sudah SELESAI dan akan segera DIANTARKAN.\n\n📦 Detail pesanan:\n• {detail}\n• {porsi} porsi\n• Jadwal: {tanggal} pukul {waktu}\n\nMohon pastikan ada yang menerima di lokasi. Hubungi kami jika ada pertanyaan.\n\nTerima kasih telah memesan di Dapur Pejabat! 🙏" },
  { id: "TPL-006", name: "Pesanan ditolak", active: false, body: "Halo {nama}, mohon maaf permintaan Anda ({id_pesanan}) tidak dapat kami penuhi saat ini. Alasan: {alasan}. Silakan hubungi kami untuk alternatif." },
];
