# Laporan Uji Sistem — Black-Box Testing: Modul Login

**Proyek:** Sistem Informasi POS Dapur Pejabat
**Modul diuji:** Otentikasi & Sesi (M1 — `POST /api/v1/auth/login` dan turunannya)
**Metode:** Black-Box Testing (uji perilaku eksternal tanpa melihat struktur internal kode)
**Acuan:** `sot_backend/docs/API_SPECH.md` §5, `sot_backend/docs/prd.md` FR-01, `sot_backend/agent.md` NFR-02/03/04
**Tanggal penyusanan kasus uji:** 12 November 2026
**Status eksekusi:** ⚠ **BELUM DIEKSEKUSI** — backend Phase 2 (Autentikasi) belum diimplementasi

---

## 1. Ringkasan Eksekutif

Modul login dirancang berdasarkan FR-01 (PRD) dan §5 (API_SPECH). Dokumen ini berisi
rancangan kasus uji black-box lengkap beserta hasil yang **diharapkan**. Eksekusi aktual
baru dapat dilakukan setelah **Phase 2 — Autentikasi & Pengguna** selesai diimplementasi
(mengikuti `sot_backend/docs/implementation_plan.md`). Kolom "Hasil Aktual" sengaja
dikosongkan; mengisinya tanpa eksekusi = pelanggaran integritas pengujian.

| Metrik | Nilai |
|---|---|
| Total kasus uji dirancang | 14 |
| Lulus (harapan) | 14/14 setelah implementasi |
| Hasil aktual saat ini | 0 dieksekusi (0%) |

---

## 2. Lingkup Pengujian

### 2.1 Di dalam lingkup (in-scope)
- `POST /api/v1/auth/login` — kredensial, status akun, rate limit.
- `GET /api/v1/auth/me` — validasi token Bearer.
- `POST /api/v1/auth/logout` — pengakhiran sesi.
- Aspek keamanan: respons tidak membocorkan `password_hash` / detail SQL.

### 2.2 Di luar lingkup (out-of-scope)
- Registrasi mandiri (tidak ada di SOT — akun dibuat Admin).
- Form login frontend (belum dibangun; frontend memakai konteks admin statis).
- Lupa password / reset (fitur belum ada di SOT).
- WhatsApp gateway (tidak terkait modul ini).

---

## 3. Metodologi Black-Box

Penguji memperlakukan modul login sebagai *black box*: hanya input → output diamati,
tanpa mengetahui implementasi internal. Kasus dirancang dari kategori:

1. **Equivalence Partitioning** — input valid vs invalid (email ada/tidak, password benar/salah).
2. **Boundary Value Analysis** — panjang password, jumlah percobaan login (batas rate limit 5/menit).
3. **Negative testing** — token palsu, field kosong, format salah.
4. **State transition** — akun `Aktif` vs `Nonaktif`.

---

## 4. Lingkungan Uji (direncanakan)

| Komponen | Spesifikasi |
|---|---|
| Server | Node 18+, Express, `localhost:3000` |
| Database | MySQL 8, seed `sot_backend/database/demoData.sql` |
| Alat uji | curl / Postman |
| Data uji | 4 akun seed (USR-001 s.d. USR-004), password seed `password123` |

---

## 5. Kasus Uji & Hasil

### Legenda
✅ PASS · ❌ FAIL · ⏳ Belum Dieksekusi

| ID | Skenario | Input | Hasil Diharapkan | Hasil Aktual |
|---|---|---|---|---|
| TC-01 | Login valid (Admin) | `raka@dapurpejabat.id` + `password123` | `200`, envelope `success:true`, `data.token` string non-kosok, `data.user.role: "Admin"`, respons TIDAK memuat `password_hash` | ⏳ |
| TC-02 | Login valid (Kasir aktif) | `mira@dapurpejabat.id` + `password123` | `200`, `role: "Kasir"` | ⏳ |
| TC-03 | Login valid (Staf Operasional) | `dimas@dapurpejabat.id` + `password123` | `200`, `role: "Staf Operasional"` | ⏳ |
| TC-04 | Password salah | `raka@dapurpejabat.id` + `passwordsalah` | `401`, `success:false`, `message: "Email atau password salah"` — TIDAK membocorkan field mana yang salah | ⏳ |
| TC-05 | Email tidak terdaftar | `hantu@dapurpejabat.id` + `password123` | `401`, pesan sama dengan TC-04 (anti user-enumeration) | ⏳ |
| TC-06 | Akun Nonaktif | `salsa@dapurpejabat.id` + `password123` | `403`, `message` menyebut akun tidak aktif | ⏳ |
| TC-07 | Email kosong / format invalid | `{ "email": "", "password": "x" }` dan `"email": "bukan-email"` | `400`, field wajib teridentifikasi | ⏳ |
| TC-08 | Field kurang (tanpa password) | `{ "email": "raka@dapurpejabat.id" }` | `400`, `message` menyebut password wajib | ⏳ |
| TC-09 | Password kosong (string "") | `{ "email": "raka@dapurpejabat.id", "password": "" }` | `400` | ⏳ |
| TC-10 | Rate limit — 6 percobaan dalam 1 menit (IP sama) | 5× kombinasi salah, lalu 1× valid | 5 respons pertama `401`; respons ke-6 `429` dengan pesan rate limit (meski kredensial valid) | ⏳ |
| TC-11 | `GET /auth/me` dengan token valid | `Authorization: Bearer <token TC-01>` | `200`, `data.userId: "USR-001"`, tanpa `password_hash` | ⏳ |
| TC-12 | `GET /auth/me` tanpa token | (tanpa header) | `401`, `message: "Token tidak ditemukan"` | ⏳ |
| TC-13 | `GET /auth/me` token palsu/kedaluwarsa | `Bearer abc.def.ghi` | `401`, `message: "Token tidak valid atau kedaluwarsa"` | ⏳ |
| TC-14 | `POST /auth/logout` dengan token valid | header token TC-01 | `200`, `success:true` — token setelahnya ditolak (implementasi blacklist) ATAU dibiarkan hingga exp (dokumentasi keputusan diperlukan) | ⏳ |

### Kasus uji keamanan tambahan (NFR-04)

| ID | Skenario | Hasil Diharapkan | Hasil Aktual |
|---|---|---|---|
| TC-S1 | Inspeksi semua respons modul login | Tidak ada `password_hash`, stack trace, atau potongan SQL | ⏳ |
| TC-S2 | SQL injection pada field email | `' OR '1'='1` → `401` (query tetap prepared/parameterized) | ⏳ |
| TC-S3 | Respons login format envelope konsisten | Semua respons `{success, message, data, meta}` | ⏳ |

---

## 6. Contoh Perintah Uji (siap pakai saat eksekusi)

```bash
# TC-01
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"raka@dapurpejabat.id","password":"password123"}'

# TC-04
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"raka@dapurpejabat.id","password":"passwordsalah"}'

# TC-06 (akun nonaktif)
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"salsa@dapurpejabat.id","password":"password123"}'

# TC-10 (ulangi 6× lalu cek status ke-6)
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/v1/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"email":"raka@dapurpejabat.id","password":"salah"}'
done

# TC-11 / TC-12 / TC-13
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"raka@dapurpejabat.id","password":"password123"}' | jq -r '.data.token')

curl -s http://localhost:3000/api/v1/auth/me -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:3000/api/v1/auth/me
curl -s http://localhost:3000/api/v1/auth/me -H "Authorization: Bearer abc.def.ghi"

# TC-S2 (SQL injection)
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"x@y.z'\'' OR '\''1'\''='\''1","password":"x"}'
```

---

## 7. Temuan, Risiko & Keputusan yang Diperlukan

| # | Temuan | Dampak | Rekomendasi |
|---|---|---|---|
| F-1 | Backend belum ada — seluruh TC ⏳ | Laporan belum bisa berstatus PASS | Implementasikan Phase 2 sesuai `implementation_plan.md` |
| F-2 | Frontend tidak punya form login | Uji end-to-end UI login belum mungkin | Bangun halaman login frontend setelah endpoint stabil |
| F-3 | Keputusan logout (blacklist vs exp alami) belum ditetapkan di API_SPECH | TC-14 hasil bergantung keputusan | Tetapkan sebelum implementasi |
| F-4 | Tidak ada mekanisme reset password di SOT | Kasus lupa password tidak teruji | Keputusan produk: ditambahkan atau tidak |

## 8. Kesimpulan

Modul login berada pada tahap **rancangan lengkap** (14 kasus uji + 3 kasus keamanan siap
eksekusi), namun **0% dieksekusi** karena implementasi backend Phase 2 belum dibuat.
Sesuai aturan integritas pengujian dan kontrak `sot_backend/agent.md`, tidak ada hasil
yang diklaim sebelum eksekusi nyata. Setelah Phase 2 selesai dan di-approve, jalankan
perintah §6, isi kolom "Hasil Aktual", lalu laporan ini menjadi dokumen hasil uji final.

**Status keseluruhan: PENDING IMPLEMENTATION (bukan PASS, bukan FAIL)**
