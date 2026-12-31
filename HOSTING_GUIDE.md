# Panduan Hosting — Dapur Pejabat POS

Proyek ini terdiri dari 3 bagian:
1. **Frontend (React + Vite)** — folder root (`dist/`)
   - Halaman pelanggan (`/`): **publik, tanpa login**.
   - Halaman admin (`/admin`): **wajib login (JWT)**.
2. **Backend (Express.js + mysql2)** — folder `backend/`
3. **Database (MySQL / MariaDB)** — file `database/schema_and_seed.sql`

## 1. Setup Database (MySQL / phpMyAdmin)
- Buat database `dapur_pejabat_pos` di hosting (cPanel / Railway / Aiven / VPS).
- Import `database/schema_and_seed.sql` lewat phpMyAdmin atau CLI.
- *(Jika sudah punya database lama di lokal)* jalankan `database/migrate_existing.sql` (tidak menghapus data).
- **Penting:** setelah login pertama dengan akun awal (`raka@dapurpejabat.id` / `password123`), segera ganti password di menu **Pengaturan Sistem → Ubah password**.

## 2. Deploy Backend (`backend/`)
Cocok untuk Railway, Render, Fly.io, atau VPS (Node.js 18+).

Environment variables yang wajib diset di server backend:
```env
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://domain-frontend-kamu.com
DB_HOST=...
DB_PORT=3306
DB_USER=...
DB_PASSWORD=...
DB_NAME=dapur_pejabat_pos
JWT_SECRET=<string-acak-panjang-minimal-32-karakter>
JWT_EXPIRES=8h
```
Build/start command:
- Install: `npm install`
- Start: `npm start`
- Cek health: `GET https://api-domain-kamu.com/api/v1/health`

## 3. Deploy Frontend (root project)
Cocok untuk Vercel, Netlify, Cloudflare Pages, atau static hosting / Nginx.

1. Set environment variable:
   ```env
   VITE_API_URL=https://api-domain-kamu.com/api/v1
   ```
2. Build command: `npm run build`
3. Output directory: `dist`
4. Pastikan SPA rewrite diaktifkan agar `/admin` tidak 404 saat di-refresh:
   - **Vercel:** otomatis (atau `vercel.json` rewrite `/(.*) -> /index.html`).
   - **Netlify:** file `public/_redirects` berisi `/* /index.html 200`.

## 4. Ringkasan Akses Endpoint
- **Publik (tanpa login):**
  - `GET /api/v1/health`
  - `GET /api/v1/public/config`
  - `GET /api/v1/menu-templates` *(hanya item aktif)*
  - `POST /api/v1/orders` *(form pelanggan)*
  - `POST /api/v1/auth/login` *(rate-limit 10/menit/IP)*
- **Wajib JWT login:** seluruh endpoint admin (`/orders` read/update/delete, `/transactions`, `/users`, `/bank-accounts`, `/menu-templates` write, `/wa-templates`, `/settings`, `/support-data`).
