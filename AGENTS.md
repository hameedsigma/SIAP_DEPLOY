# AGENTS.md — Kontrak Kerja Proyek

## Identitas proyek
Nama: Sistem Informasi Point of Sale (POS) Dapur Pejabat  
Tahap: Front-end prototype  
Stack wajib: React + Vite + Tailwind CSS  
Bahasa UI: Indonesia  
Tema: SaaS modern-futuristik, kuning dan hitam

## Source of truth
1. `docs/SOT.md` adalah acuan utama kebutuhan.
2. Jika instruksi lain bertentangan dengan SOT, jangan mengubah alur bisnis diam-diam. Ajukan pertanyaan atau usulkan revisi SOT.
3. Pertahankan sembilan modul dan batasan tahap front-end.

## Aturan bisnis yang tidak boleh dilanggar
- Pelanggan tidak perlu akun/login.
- Pelanggan mengirim kebutuhan lewat form bebas, dibantu template harga referensi dan estimator perkiraan; bukan katalog pembelian/pemesanan mandiri.
- Admin mengoordinasikan evaluasi dengan tim dapur.
- Admin mencatat hasil evaluasi, menetapkan estimasi, lalu approve/reject.
- Pembayaran melalui transfer bank atau QRIS.
- Bukti pembayaran dikirim pelanggan melalui WhatsApp admin.
- Admin memverifikasi dan memperbarui status.
- Jangan menambahkan tahap persetujuan pelanggan sebagai workflow wajib.
- Jangan mengubah POS menjadi aplikasi pemesanan menu mandiri.

## Batas teknis
- Kerjakan front-end saja sampai ada instruksi eksplisit untuk backend.
- Gunakan React function components dan hooks.
- Gunakan Tailwind CSS untuk styling; hindari framework UI tambahan.
- Gunakan data dummy terpusat di `src/data.js` selama tahap prototype.
- Jangan menambahkan database, API, auth provider, payment gateway, atau WhatsApp gateway.
- Jangan menyimpan rahasia/API key di repository.
- Hindari dependency baru kecuali ada alasan kuat dan jelaskan manfaatnya.

## Kualitas implementasi
- Komponen kecil, nama jelas, dan struktur mudah dirawat.
- Tampilan responsif, aksesibel, konsisten, dan menggunakan Bahasa Indonesia.
- Berikan empty state, feedback aksi, label form, dan status yang mudah dibaca.
- Jangan menampilkan data pribadi nyata; gunakan data dummy.
- Jangan membuat tombol seolah berfungsi jika belum ada aksi; tandai simulasi dengan jelas.
- Jangan mengarang fitur di luar SOT.
- Pertahankan brand kuning-hitam dan hirarki visual yang sudah ditetapkan.

## Alur kerja agent
1. Baca `docs/SOT.md` dan file terkait sebelum mengubah kode.
2. Nyatakan ringkasan perubahan dan file yang akan disentuh.
3. Implementasikan hanya scope yang diminta.
4. Jalankan `npm run build`.
5. Periksa error, responsive layout, dan alur utama.
6. Laporkan fitur yang selesai, pengujian, keterbatasan, dan keputusan yang membutuhkan konfirmasi.

## Definition of done
- Tidak ada error build.
- Alur form pelanggan → permintaan admin → evaluasi → keputusan admin → pembayaran/status dapat dipahami dari UI.
- Semua sembilan modul terwakili.
- Tidak ada katalog/pemesanan menu mandiri; template harga pelanggan selalu berlabel perkiraan dan tanpa checkout.
- Tidak ada klaim integrasi backend yang belum dibuat.
- Dokumentasi SOT diperbarui bila keputusan produk berubah.
