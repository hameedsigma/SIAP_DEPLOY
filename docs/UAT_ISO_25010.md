# Kuesioner UAT — Sistem Informasi POS Dapur Pejabat (ISO/IEC 25010)

**Proyek:** Sistem Informasi Point of Sale (POS) Dapur Pejabat  
**Standar Evaluasi:** ISO/IEC 25010  
**Indikator Dipilih (3 × 5 pernyataan = 15 pernyataan):**
1. Functional Suitability (*Kesesuaian Fungsional*)
2. Usability (*Kebergunaan / Kemudahan Penggunaan*)
3. Security (*Keamanan*)

---

## Deskripsi Google Form

- **Judul:** Kuesioner UAT Sistem Informasi POS Dapur Pejabat (ISO/IEC 25010)
- **Deskripsi:** Kuesioner ini bertujuan mengevaluasi kelayakan dan kemudahan penggunaan sistem Dapur Pejabat POS berdasarkan standar ISO/IEC 25010. Seluruh jawaban digunakan untuk keperluan pengujian sistem.
- **Skala Penilaian (Linear Scale 1–5):**
  - `1` = Sangat Tidak Setuju (STS)
  - `2` = Tidak Setuju (TS)
  - `3` = Netral (N)
  - `4` = Setuju (S)
  - `5` = Sangat Setuju (SS)

---

## Bagian 1 — Identitas Responden

1. **Nama / Inisial** *(Jawaban singkat — Wajib)*
2. **Peran saat menguji sistem** *(Pilihan ganda — Wajib)*
   - Pelanggan (halaman `/`)
   - Admin (halaman `/admin`)
   - Kasir
   - Staf Operasional
3. **Perangkat yang digunakan** *(Pilihan ganda — Wajib)*
   - Laptop / PC Desktop
   - Smartphone / Tablet
4. **Tanggal pengujian** *(Tanggal — Wajib)*

---

## Bagian 2 — Functional Suitability (Kesesuaian Fungsional)

*Skala 1 (Sangat Tidak Setuju) s.d. 5 (Sangat Setuju) — Wajib*

- **FS1.** Pelanggan dapat mengisi dan mengirim formulir permintaan pesanan beserta estimator perkiraan biaya tanpa harus login atau membuat akun.
- **FS2.** Pesanan yang dikirim dari halaman pelanggan masuk ke halaman Permintaan Pesanan admin dan tersimpan dengan benar di database.
- **FS3.** Admin dapat mencatat evaluasi dapur, menetapkan estimasi harga, menyetujui/menolak pesanan, serta memperbarui status pesanan dan pembayaran.
- **FS4.** Admin dapat menambah, mengubah, mengaktifkan/menonaktifkan, dan menghapus data pendukung seperti template harga, nomor rekening bank, dan gambar QRIS.
- **FS5.** Fitur pencatatan transaksi POS, histori transaksi, laporan rekapitulasi, dan template pesan WhatsApp (beserta preview/lampiran gambar QRIS) berfungsi sesuai alur bisnis.

---

## Bagian 3 — Usability (Kebergunaan / Kemudahan Penggunaan)

*Skala 1 (Sangat Tidak Setuju) s.d. 5 (Sangat Setuju) — Wajib*

- **US1.** Tampilan antarmuka halaman pelanggan dan admin terlihat rapi, jelas, dan mudah dipahami sejak pertama kali digunakan.
- **US2.** Navigasi menu sidebar, tombol aksi, dan perpindahan antar modul pada halaman admin mudah ditemukan dan konsisten.
- **US3.** Label formulir, badge status pesanan/pembayaran, serta format harga Rupiah mudah dibaca dan tidak membingungkan.
- **US4.** Pesan notifikasi/umpan balik (seperti berhasil simpan, gagal login, atau data wajib belum diisi) jelas dan membantu pengguna.
- **US5.** Tampilan website tetap nyaman digunakan (responsif) baik di layar laptop/komputer maupun smartphone.

---

## Bagian 4 — Security (Keamanan)

*Skala 1 (Sangat Tidak Setuju) s.d. 5 (Sangat Setuju) — Wajib*

- **SC1.** Halaman admin (`/admin`) mewajibkan login (email dan password), sedangkan halaman pelanggan (`/`) tetap dapat diakses langsung tanpa login.
- **SC2.** Pengguna yang belum login atau menggunakan token tidak valid tidak dapat mengakses data maupun mengubah pengaturan melalui API admin.
- **SC3.** Pembatasan hak akses berdasarkan peran berjalan dengan baik (contoh: hanya Admin yang dapat mengelola akun pengguna/staf, nomor rekening, dan pengaturan sistem).
- **SC4.** Akun yang berstatus Nonaktif ditolak saat mencoba login dan sistem tidak membocorkan informasi sensitif (seperti `password_hash` atau detail kesalahan database).
- **SC5.** Sistem menyediakan fitur Ubah password dan Logout yang berfungsi dengan baik untuk menjaga keamanan akun admin/staf.

---

## Bagian 5 — Masukan & Saran

1. **Apakah ada kendala/bug yang ditemukan saat menguji sistem?** *(Paragraf — Opsional)*
2. **Saran perbaikan untuk pengembangan selanjutnya?** *(Paragraf — Opsional)*

---

## Rumus Perhitungan & Interpretasi Skor UAT

Misalkan terdapat $N$ responden (skor maksimal per responden = $15 \times 5 = 75$):

$$\text{Persentase Kelayakan} = \frac{\text{Total Skor Diperoleh}}{N \times 15 \times 5} \times 100\%$$

| Rentang Persentase | Kategori |
|---|---|
| 81% – 100% | Sangat Baik / Sangat Layak |
| 61% – 80% | Baik / Layak |
| 41% – 60% | Cukup Layak |
| 21% – 40% | Kurang Layak |
| 0% – 20% | Tidak Layak |

---

## Google Apps Script (Auto-buat Google Form)

Buka [script.google.com](https://script.google.com) → **Project baru** → tempel kode di bawah → klik **Run** → izinkan akses → link Google Form muncul di **Execution log**.

```javascript
function buatFormUAT() {
  const form = FormApp.create('Kuesioner UAT — Dapur Pejabat POS (ISO/IEC 25010)');
  form.setDescription(
    'Kuesioner User Acceptance Testing (UAT) untuk mengevaluasi Sistem Informasi POS Dapur Pejabat ' +
    'berdasarkan standar ISO/IEC 25010.\n\nSkala: 1 = Sangat Tidak Setuju | 2 = Tidak Setuju | ' +
    '3 = Netral | 4 = Setuju | 5 = Sangat Setuju'
  );

  // Bagian 1: Identitas
  form.addPageBreakItem().setTitle('Bagian 1 — Identitas Responden');
  form.addTextItem().setTitle('Nama / Inisial').setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Peran saat menguji sistem')
    .setChoiceValues(['Pelanggan (halaman /)', 'Admin (halaman /admin)', 'Kasir', 'Staf Operasional'])
    .setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Perangkat yang digunakan')
    .setChoiceValues(['Laptop / PC Desktop', 'Smartphone / Tablet'])
    .setRequired(true);
  form.addDateItem().setTitle('Tanggal pengujian').setRequired(true);

  const sections = [
    {
      title: 'Bagian 2 — Functional Suitability (Kesesuaian Fungsional)',
      items: [
        'FS1. Pelanggan dapat mengisi dan mengirim formulir permintaan pesanan beserta estimator perkiraan biaya tanpa harus login atau membuat akun.',
        'FS2. Pesanan yang dikirim dari halaman pelanggan masuk ke halaman Permintaan Pesanan admin dan tersimpan dengan benar di database.',
        'FS3. Admin dapat mencatat evaluasi dapur, menetapkan estimasi harga, menyetujui/menolak pesanan, serta memperbarui status pesanan dan pembayaran.',
        'FS4. Admin dapat menambah, mengubah, mengaktifkan/menonaktifkan, dan menghapus data pendukung seperti template harga, nomor rekening bank, dan gambar QRIS.',
        'FS5. Fitur pencatatan transaksi POS, histori transaksi, laporan rekapitulasi, dan template pesan WhatsApp (beserta preview/lampiran gambar QRIS) berfungsi sesuai alur bisnis.'
      ]
    },
    {
      title: 'Bagian 3 — Usability (Kemudahan Penggunaan)',
      items: [
        'US1. Tampilan antarmuka halaman pelanggan dan admin terlihat rapi, jelas, dan mudah dipahami sejak pertama kali digunakan.',
        'US2. Navigasi menu sidebar, tombol aksi, dan perpindahan antar modul pada halaman admin mudah ditemukan dan konsisten.',
        'US3. Label formulir, badge status pesanan/pembayaran, serta format harga Rupiah mudah dibaca dan tidak membingungkan.',
        'US4. Pesan notifikasi/umpan balik (seperti berhasil simpan, gagal login, atau data wajib belum diisi) jelas dan membantu pengguna.',
        'US5. Tampilan website tetap nyaman digunakan (responsif) baik di layar laptop/komputer maupun smartphone.'
      ]
    },
    {
      title: 'Bagian 4 — Security (Keamanan)',
      items: [
        'SC1. Halaman admin (/admin) mewajibkan login (email dan password), sedangkan halaman pelanggan (/) tetap dapat diakses langsung tanpa login.',
        'SC2. Pengguna yang belum login atau menggunakan token tidak valid tidak dapat mengakses data maupun mengubah pengaturan melalui API admin.',
        'SC3. Pembatasan hak akses berdasarkan peran berjalan dengan baik (hanya Admin yang dapat mengelola akun pengguna/staf, nomor rekening, dan pengaturan sistem).',
        'SC4. Akun yang berstatus Nonaktif ditolak saat mencoba login dan sistem tidak membocorkan informasi sensitif (seperti password_hash atau detail error database).',
        'SC5. Sistem menyediakan fitur Ubah password dan Logout yang berfungsi dengan baik untuk menjaga keamanan akun admin/staf.'
      ]
    }
  ];

  sections.forEach(sec => {
    form.addPageBreakItem().setTitle(sec.title);
    sec.items.forEach(q => {
      form.addScaleItem()
        .setTitle(q)
        .setBounds(1, 5)
        .setLabels('Sangat Tidak Setuju', 'Sangat Setuju')
        .setRequired(true);
    });
  });

  // Bagian 5: Masukan terbuka
  form.addPageBreakItem().setTitle('Bagian 5 — Masukan & Saran');
  form.addParagraphTextItem().setTitle('Apakah ada kendala/bug yang ditemukan saat menguji sistem?').setRequired(false);
  form.addParagraphTextItem().setTitle('Saran perbaikan untuk pengembangan selanjutnya?').setRequired(false);

  Logger.log('Link Edit Form: ' + form.getEditUrl());
  Logger.log('Link Isi Responden: ' + form.getPublishedUrl());
}
```
