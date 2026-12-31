-- ============================================================
--  Migrasi non-destruktif untuk database dapur_pejabat_pos
--  yang sudah ada di phpMyAdmin (XAMPP MariaDB 10.4+).
--  Aman dijalankan ulang — tidak menghapus data yang ada.
-- ============================================================

USE `dapur_pejabat_pos`;

-- 1. Kolom estimasi pelanggan di tabel orders
ALTER TABLE `orders`
  ADD COLUMN IF NOT EXISTS `customer_estimate` DECIMAL(12,0) NOT NULL DEFAULT 0 AFTER `estimate_amount`;

-- 2. Kolom opsi gambar QRIS di template pesan WA
ALTER TABLE `wa_message_templates`
  ADD COLUMN IF NOT EXISTS `include_qris` TINYINT(1) NOT NULL DEFAULT 0 AFTER `message_body`;

UPDATE `wa_message_templates`
SET `include_qris` = 1
WHERE `template_key` = 'orderApproved' AND `include_qris` = 0;

-- 3. Ubah app_settings.setting_value menjadi LONGTEXT agar gambar QRIS base64 muat
ALTER TABLE `app_settings`
  MODIFY COLUMN `setting_value` LONGTEXT NOT NULL;

INSERT IGNORE INTO `app_settings` (`setting_key`, `setting_value`, `description`)
VALUES ('qris_image', '', 'Gambar QRIS pembayaran (data URL base64)');

-- 4. Pastikan tabel menu_templates ada dan terisi data demo
CREATE TABLE IF NOT EXISTS `menu_templates` (
  `id` VARCHAR(30) NOT NULL,
  `category` VARCHAR(60) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `description` TEXT NULL,
  `price` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `unit` VARCHAR(30) NOT NULL DEFAULT 'porsi',
  `popular` TINYINT(1) NOT NULL DEFAULT 0,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_menu_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `menu_templates`
(`id`, `category`, `name`, `description`, `price`, `unit`, `popular`, `active`) VALUES
('MN-001', 'Nasi Box',           'Nasi Box Ayam Bakar',     'Nasi, ayam bakar, sayur urap, sambal, kerupuk',              35000, 'porsi', 1, 1),
('MN-002', 'Nasi Box',           'Nasi Box Rendang',        'Nasi, rendang sapi, sayur lodeh, sambal ijo',                38000, 'porsi', 0, 1),
('MN-003', 'Nasi Box',           'Nasi Box Ikan Fillet',    'Nasi, ikan fillet crispy, sayur, saus tartar',               42000, 'porsi', 0, 1),
('MN-004', 'Snack Box',          'Snack Box Gurih (isi 3)', 'Tiga pilihan snack gurih dalam kemasan box',                 18000, 'box',   1, 1),
('MN-005', 'Snack Box',          'Snack Box Manis (isi 3)', 'Kue kering dan mini dessert dalam kemasan box',              15000, 'box',   0, 1),
('MN-006', 'Prasmanan',          'Prasmanan Sederhana',     'Nasi, lauk 3 macam, sayur, sambal — cocok acara keluarga',   45000, 'porsi', 0, 1),
('MN-007', 'Prasmanan',          'Prasmanan Lengkap',       'Nasi, lauk 5 macam, sayur, buah potong, kerupuk',            58000, 'porsi', 1, 1),
('MN-008', 'Minuman & Tambahan', 'Kopi / Teh',              'Kopi atau teh, tersedia panas / dingin',                     10000, 'porsi', 0, 1),
('MN-009', 'Minuman & Tambahan', 'Air Mineral Botol',       'Air mineral kemasan 600 ml',                                  5000, 'botol', 0, 1),
('MN-010', 'Minuman & Tambahan', 'Gorengan Campur',         'Gorengan hangat, pilihan isi campur',                         3000, 'pcs',   0, 1);
