# SOT — Sistem Informasi POS Dapur Pejabat

**Versi:** 0.1.0  
**Status:** Baseline front-end prototype  
**Stack:** React, Vite, Tailwind CSS  
**Tema:** SaaS modern-futuristik, kuning dan hitam

## 1. Tujuan produk

Membangun antarmuka website untuk membantu admin dan staf Dapur Pejabat mengelola permintaan pesanan, evaluasi dapur, persetujuan, pembayaran, pencatatan transaksi, histori, laporan, dan komunikasi pelanggan.

## 2. Prinsip operasional utama

1. Pelanggan **tidak wajib login** dan tidak memiliki akun.
2. Pelanggan menyampaikan kebutuhan melalui formulir permintaan bebas. Halaman publik menyediakan **template harga referensi + estimator perkiraan biaya** supaya pelanggan punya gambaran biaya sebelum mengirim permintaan; ini **bukan katalog pembelian/pemesanan mandiri** — tidak ada checkout pelanggan.
3. Admin menerima permintaan dan berkoordinasi dengan tim dapur untuk mengevaluasi kelayakan, ketersediaan, jumlah, dan jadwal.
4. Hasil evaluasi dapur dicatat oleh admin.
5. Admin menetapkan estimasi harga serta menyetujui atau menolak permintaan.
6. Jika disetujui, admin mengirim total dan instruksi pembayaran melalui WhatsApp.
7. Pelanggan membayar melalui transfer bank atau QRIS dan mengirim bukti pembayaran melalui WhatsApp admin.
8. Admin memverifikasi pembayaran dan memperbarui status pesanan.
9. Transaksi POS digunakan untuk pencatatan pembayaran/transaksi yang membutuhkan pencatatan kasir; bukan katalog pemesanan pelanggan.

## 3. Pengguna dan hak akses

| Peran | Akses utama |
|---|---|
| Admin | Seluruh modul, evaluasi/approval pesanan, staf, data pendukung, laporan, konfigurasi WhatsApp |
| Kasir | Transaksi POS, histori transaksi, melihat detail pesanan sesuai kebutuhan operasional |
| Staf operasional | Melihat detail permintaan dan memberi masukan evaluasi dapur sesuai penugasan |
| Pelanggan | Mengisi form publik dan berkomunikasi dengan admin via WhatsApp; tanpa akun |

Prototype saat ini menampilkan satu konteks admin dummy. Pembatasan akses di atas menjadi kebutuhan implementasi backend berikutnya.

## 4. Modul dan cakupan fitur

### M1 — Otentikasi & Pengguna
- Login username/password, validasi akun, logout, sesi pengguna.
- Hak akses berbasis peran.
- Prototype: konteks admin statis; autentikasi belum terhubung server.

### M2 — Kelola Pengguna / Staf
- Tambah, lihat, ubah, hapus akun.
- Atur peran/hak akses dan status aktif/nonaktif.
- Prototype: daftar staf dummy dan toggle status.

### M3 — Pengaturan Data Pendukung
- Kategori transaksi.
- Metode pembayaran (transfer bank, QRIS).
- Informasi rekening dan QRIS, termasuk unggah/ganti/hapus gambar QRIS dari halaman admin (prototype: tersimpan lokal sebagai data URL).
- Data operasional pendukung yang benar-benar digunakan.
- Template harga referensi untuk estimator pelanggan dikelola admin di modul Data Pendukung: tambah/ubah/hapus item, atur kategori, satuan, harga per satuan, tanda populer, dan status aktif/nonaktif. Prototype: tersimpan lokal di browser dan langsung dipakai estimator; bukan katalog pembelian.

### M4 — Transaksi POS
- Buat nomor transaksi otomatis.
- Input detail dan keterangan transaksi.
- Hitung total, pilih metode pembayaran, simpan, cetak/simpan bukti.
- Prototype: form transaksi simulasi.

### M5 — Histori Transaksi
- Daftar dan detail transaksi.
- Cari nomor transaksi, filter tanggal, status pembayaran, informasi pelanggan.
- Prototype: tabel data dummy.

### M6 — Dashboard & Analitik
- Total pesanan/transaksi/pendapatan.
- Pesanan menunggu persetujuan, diproses, dan selesai.
- Grafik aktivitas dan pendapatan.
- Prototype: angka dan grafik ilustratif/dummy.

### M7 — Laporan & Rekapitulasi
- Laporan harian, mingguan, bulanan.
- Pendapatan, pembayaran, dan rekap pesanan.
- Ekspor PDF/Excel.
- Prototype: kontrol ekspor simulasi; belum menghasilkan berkas.

### M8 — Integrasi & Notifikasi WhatsApp
- Tombol kontak admin.
- Informasi pesanan, total pembayaran, dan perubahan status.
- Bukti pembayaran diterima melalui WhatsApp admin.
- Template pesan dapat diatur admin (tersimpan lokal), termasuk opsi menyertakan gambar QRIS (default aktif pada template instruksi pembayaran) untuk preview dan tombol bantu salin/unduh gambar. Catatan teknis: link `wa.me` hanya mendukung teks; pengiriman foto QRIS secara otomatis membutuhkan backend & WhatsApp gateway pada tahap berikutnya.
- Prototype: tampilan kanal dan template; gateway belum terhubung.

### M9 — Permintaan & Persetujuan Pesanan
- Form publik tanpa login.
- Identitas, WhatsApp, detail kebutuhan bebas, jumlah porsi, tanggal dan waktu.
- Template harga referensi + estimator perkiraan biaya di halaman publik: pelanggan menambah jumlah per item, melihat total perkiraan, lalu menerapkannya ke isi form sebagai teks permintaan dan jumlah porsi. Estimator membaca data template harga terbaru yang dikelola admin di Data Pendukung; item nonaktif tidak ditampilkan. Perkiraan pelanggan ikut tersimpan sebagai referensi admin.
- Catatan evaluasi tim dapur.
- Validasi ketersediaan, estimasi harga final, approve/reject oleh admin.
- Pembaruan status pesanan.
- Prototype: form publik, estimator harga dummy, tabel, panel detail, edit status/estimasi.

## 5. Alur pesanan

`Form pelanggan → Permintaan masuk → Evaluasi tim dapur → Admin menetapkan estimasi → Disetujui / Ditolak → (jika disetujui) Instruksi pembayaran → Bukti via WhatsApp → Verifikasi admin → Diproses dapur → Selesai (notifikasi WA pengantaran ke pelanggan)`

Tidak ada tahap persetujuan pelanggan atas hasil evaluasi sebagai status workflow tersendiri. Komunikasi konfirmasi dan pembayaran dilakukan melalui admin.

## 6. Status pesanan yang disarankan

| Status | Makna |
|---|---|
| Menunggu evaluasi | Permintaan baru, menunggu hasil penilaian dapur |
| Menunggu pembayaran | Disetujui admin, estimasi/instruksi pembayaran telah dikirim |
| Diproses dapur | Pembayaran diverifikasi dan pesanan dikerjakan |
| Selesai | Pesanan selesai dimasak; admin mengirim notifikasi WA pengantaran ke pelanggan |
| Ditolak | Permintaan tidak dapat dipenuhi |

Status pembayaran dipisahkan dari status pesanan: `Belum dibayar`, `Menunggu verifikasi`, `Lunas`, `Tidak ada`.

## 7. Halaman prototype

- Dashboard admin.
- Permintaan Pesanan + form publik.
- Detail permintaan/evaluasi.
- Transaksi POS.
- Histori Transaksi.
- Pengguna & Staf.
- Data Pendukung.
- Laporan.
- WhatsApp.
- Pengaturan Sistem.

## 8. Arah UI/UX

- Brand utama: kuning `#F5C542`, hitam `#101114`, latar netral terang.
- Sidebar gelap, area kerja terang, kartu rounded, border halus, whitespace lega.
- Dashboard berisi KPI, grafik, status pesanan, dan aktivitas terbaru.
- Tabel mendukung pencarian/filter dan detail melalui panel samping.
- Form pelanggan ringkas, jelas, mobile-friendly, tanpa login.
- Estimator harga publik menonjolkan total perkiraan, bisa dihapus per item, dan selalu mencantumkan penanda bahwa harga final ditetapkan admin.
- Status memakai badge yang konsisten dan mudah dipindai.

## 9. Batasan tahap ini

**Termasuk:** front-end React/Vite/Tailwind, navigasi, komponen UI, dummy data, state lokal, simulasi form dan aksi.

**Tidak termasuk:** backend/API, database, autentikasi sesungguhnya, integrasi WhatsApp gateway, upload bukti pembayaran, payment gateway, kalkulasi biaya dapur otomatis, ekspor PDF/Excel nyata, deployment, dan pemesanan menu mandiri/checkout oleh pelanggan.

## 10. Kriteria penerimaan front-end awal

- `npm install` dan `npm run dev` dapat dijalankan.
- `npm run build` berhasil.
- Navigasi sembilan modul dan halaman pendukung dapat dibuka.
- Form publik tidak meminta login.
- Form permintaan menyertakan template harga referensi dan estimator perkiraan biaya yang jelas berlabel perkiraan; tidak ada checkout/pembayaran di sisi pelanggan.
- Admin dapat membuka detail, mengubah estimasi, catatan evaluasi, dan status secara lokal.
- Admin dapat menambah, mengubah, menghapus, serta mengaktifkan/menonaktifkan item template harga; perubahan langsung tercermin di estimator pelanggan (tersimpan lokal).
- Admin dapat mengunggah gambar QRIS; gambar tampil di Data Pendukung dan panel detail pesanan (tersimpan lokal).
- Layout responsif untuk desktop dan layar kecil.
- Data dummy diberi penanda yang jelas dan tidak diklaim sebagai data nyata.
