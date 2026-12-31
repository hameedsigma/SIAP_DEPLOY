# Prompt Execution — Tahap Awal Front-end

Kamu bertindak sebagai senior system analyst, React front-end engineer, dan UI/UX engineer. Bangun dan rapikan prototype **Sistem Informasi POS Dapur Pejabat** berdasarkan repository ini.

## Wajib dibaca
- `AGENTS.md`
- `docs/SOT.md`
- `README.md`

## Misi
Selesaikan fondasi front-end React + Vite + Tailwind CSS dengan tema SaaS modern-futuristik kuning-hitam. Gunakan dummy data. Jangan mengerjakan backend atau fitur di luar SOT.

## Prioritas eksekusi
1. Audit struktur project dan cocokkan dengan SOT.
2. Pastikan aplikasi dapat dijalankan dengan `npm install` lalu `npm run dev`.
3. Pastikan seluruh sembilan modul terwakili dalam navigasi dan UI.
4. Prioritaskan alur Permintaan & Persetujuan Pesanan:
   - pelanggan membuka form tanpa login;
   - pelanggan mengisi identitas, WhatsApp, kebutuhan bebas, jumlah porsi, tanggal, dan waktu;
   - admin melihat permintaan;
   - admin mencatat evaluasi dapur;
   - admin menetapkan estimasi;
   - admin menyetujui atau menolak;
   - jika disetujui, admin mengirim instruksi pembayaran melalui WhatsApp;
   - admin memverifikasi pembayaran dan memperbarui status.
5. Pastikan Transaksi POS, Histori, Dashboard, Laporan, Pengguna/Staf, Data Pendukung, dan WhatsApp memiliki tampilan yang relevan.
6. Rapikan responsive behavior untuk desktop, tablet, dan mobile.
7. Berikan feedback pada aksi UI; jika masih simulasi, beri label yang jujur.
8. Jalankan `npm run build` dan perbaiki error.

## Batasan keras
- Jangan membuat katalog menu makanan/minuman untuk pelanggan.
- Jangan menambahkan login pelanggan atau approval pelanggan.
- Jangan membuat backend, database, API, payment gateway, upload bukti transfer, atau WhatsApp gateway.
- Jangan mengubah proses bisnis tanpa meminta persetujuan.
- Jangan mengganti stack teknologi.

## Output yang diminta
- Kode yang dapat dijalankan.
- Ringkasan halaman dan interaksi yang dibuat.
- Daftar file yang diubah.
- Hasil verifikasi build.
- Daftar keterbatasan dummy/prototype.
- Pertanyaan keputusan produk jika ada ambiguitas; jangan menebak.

Mulai dengan audit singkat, lalu implementasikan prioritas secara berurutan.
