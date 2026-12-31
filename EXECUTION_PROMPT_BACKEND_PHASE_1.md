# EXECUTION PROMPT — Backend Phase 1: Project Foundation & Database Setup

> Prompt ini menjalankan **Phase 1** dari `sot_backend/docs/implementation_plan.md`.
> Baca wajib sebelum eksekusi: `sot_backend/agent.md`, `sot_backend/docs/prd.md`,
> `sot_backend/docs/API_SPECH.md` (§1-4), `sot_backend/docs/implementation_plan.md` (§Phase 1),
> dan `sot_backend/database/demoData.sql`.

---

## Misi

Bangun fondasi backend Dapur Pejabat POS: inisialisasi project Express.js + MySQL
(`mysql2/promise`, **tanpa ORM**), connection pool, middleware dasar, response envelope,
generator ID, dan endpoint `GET /api/v1/health` — lalu seed database dari `demoData.sql`.

## Aturan Mutlak (dari sot_backend/agent.md)

- **Tanpa ORM.** Hanya `mysql2/promise`.
- **Dilarang string concatenation SQL.** Semua query: `pool.execute(sql, [params])`.
- Layering: `config/` → `middleware/` → `controllers/` → `services/` → `repositories/`.
- Tidak membuat endpoint di luar `API_SPECH.md`.
- Phase gate: setelah Phase 1 selesai → **BERHENTI, tunggu approval user** untuk Phase 2.

## Langkah Eksekusi

### 1. Inspect
- Baca `sot_backend/database/demoData.sql` — pastikan skema & nama kolom dipahami
  (`order_status`, `payment_status`, `scheduled_date`, `scheduled_time` — bukan reserved keywords).
- Pastikan MySQL 8 berjalan lokal. Catat kredensial yang dipakai user.

### 2. Setup Project (`backend/` di root workspace)
```
backend/
├── .env / .env.example
├── package.json   # "type": "module", Node 18+
├── server.js
├── config/        → env.js, db.js
├── middleware/    → errorHandler.js, (logger sederhana)
├── routes/        → index.js, healthRoutes.js
├── controllers/   → healthController.js
└── utils/         → response.js, idGenerator.js, asyncHandler.js
```
Dependencies (alasan masing-masing, tanpa yang berlebihan):
`express` (server), `mysql2` (driver pool), `dotenv` (env), `cors` (frontend dev),
`helmet` (header keamanan), `bcryptjs` (Phase 2, siapkan), `jsonwebtoken` (Phase 2),
`express-rate-limit` (Phase 2), `morgan` (request log).
Scripts: `start` (node), `dev` (`node --watch server.js`).

### 3. Environment
`.env.example`:
```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=dapur_pejabat_pos
JWT_SECRET=change-me-in-production
JWT_EXPIRES=8h
```

### 4. Database Pool (`config/db.js`)
- `mysql2.createPool({ host, port, user, password, database, connectionLimit: 10, waitForConnections: true })`.
- Export `pool` + `async function testConnection()` (`SELECT 1`).

### 5. Seed Database
Jalankan `sot_backend/database/demoData.sql`:
```bash
mysql -u root -p < sot_backend/database/demoData.sql
```
Verifikasi count: `orders=6`, `transactions=7`, `users=4`, `wa_message_templates=6`,
`payment_methods=2`, `bank_accounts=2`, `transaction_categories=4`, `app_settings=4`.

### 6. Middleware Dasar
- `helmet()`, `cors()`, `express.json()`, logger request sederhana.
- `utils/response.js`:
  - `ok(res, status, message, data, meta)` → `{ success:true, message, data, meta }`
  - `fail(res, status, message)` → `{ success:false, message, data:null, meta:null }`
- `utils/idGenerator.js`: `generateOrderId(conn)` / `generateTrxId(conn)` — format
  `DP-YYMMDD-NNN` / `TRX-YYMMDD-NNN`, counter per hari (query `MAX` + prepared).
- `middleware/errorHandler.js`: tangkap semua error → `fail(res, 500, "Terjadi kesalahan pada server")`,
  log detail ke console (tanpa membocorkan SQL).

### 7. Health Check
`GET /api/v1/health` (sesuai `API_SPECH.md` §4):
```json
{ "success": true, "message": "Service healthy",
  "data": { "status": "ok", "database": "connected", "latencyMs": 3, "version": "1.0.0" },
  "meta": null }
```
Bila DB down: `200` dengan `data.status: "degraded"`, `data.database: "down"` (atau `503`).

### 8. Start & Verifikasi
```bash
cd backend && npm install && npm run dev
curl http://localhost:3000/api/v1/health
```

## Checklist Verifikasi (wajib lulus semua)

- [ ] `npm install` bersih tanpa error.
- [ ] `node --check` lulus untuk semua file JS.
- [ ] Server jalan; log startup menampilkan port & status pool.
- [ ] `curl /api/v1/health` → `200`, `database: "connected"`, `latencyMs < 50`.
- [ ] Matikan MySQL → health menunjukkan `database: "down"` (graceful, tidak crash).
- [ ] Seed ter-load; semua count verifikasi sesuai.
- [ ] Tidak ada satu pun query SQL string-concat; tidak ada `SELECT *`.
- [ ] `.env` ada di `.gitignore`.
- [ ] Folder mengikuti struktur `implementation_plan.md` Phase 1.

## Stop Condition

Setelah checklist hijau, laporkan:
1. Daftar file yang dibuat.
2. Hasil verifikasi (output curl health + count seed).
3. Keterbatasan / catatan.
4. Pertanyaan bila ada ambiguitas.

**LALU BERHENTI.** Jangan mulai Phase 2 (Auth) sebelum user menyatakan
"Phase 1 approved — lanjut Phase 2".
