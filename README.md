# Dapur Pejabat POS — Front-end Starter

Prototype front-end Sistem Informasi Point of Sale Dapur Pejabat menggunakan **React + Vite + Tailwind CSS**. Tampilan menggunakan brand kuning-hitam, dummy data, dan navigasi interaktif.

## Jalankan project

Persyaratan: Node.js 18+ dan npm.

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite (umumnya `http://localhost:5173`).

Build produksi:

```bash
npm run build
npm run preview
```

## Isi project

- `src/App.jsx` — layout aplikasi, sidebar, dashboard, daftar permintaan, form pelanggan, detail/evaluasi pesanan, transaksi, histori, staf, data pendukung, laporan, dan WhatsApp.
- `src/data.js` — sumber dummy data pesanan, staf, template harga referensi, dan format Rupiah.
- `docs/SOT.md` — source of truth kebutuhan dan batasan produk.
- `AGENTS.md` — kontrak kerja untuk AI coding agent/developer.
- `prompts/EXECUTION_PROMPT.md` — prompt eksekusi tahap awal.

## Catatan prototype

- Fokus hanya front-end; tidak ada API, database, autentikasi server, WhatsApp gateway, atau ekspor file sungguhan.
- Tombol aksi tertentu menggunakan simulasi/alert dan data lokal React state.
- Login ditampilkan sebagai konteks pengguna admin pada prototype, bukan autentikasi nyata.
- Form pelanggan tersedia sebagai preview di halaman **Permintaan Pesanan**.
- Halaman pelanggan menyediakan template harga referensi dan estimator perkiraan biaya (dummy); hasil estimasi hanya mengisi form permintaan, bukan checkout.
- Seluruh nominal, nama, kontak, transaksi, dan tanggal adalah data dummy.

## Peta navigasi

Dashboard · Permintaan Pesanan · Transaksi POS · Histori Transaksi · Pengguna & Staf · Data Pendukung · Laporan · WhatsApp · Pengaturan Sistem.
