-- ============================================================
--  Dapur Pejabat POS — Schema & Seed Database (Normalized)
--  Kompatibel: MariaDB 10.4+ (XAMPP / phpMyAdmin) & MySQL 8+
--  Database: dapur_pejabat_pos
--
--  Untuk database yang sudah ada di phpMyAdmin, gunakan:
--    database/migrate_existing.sql (non-destruktif)
-- ============================================================

CREATE DATABASE IF NOT EXISTS `dapur_pejabat_pos`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `dapur_pejabat_pos`;

CREATE TABLE IF NOT EXISTS `roles` (
  `role_id` TINYINT UNSIGNED NOT NULL,
  `role_name` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NULL,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `uq_roles_name` (`role_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` VARCHAR(20) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(25) NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role_id` TINYINT UNSIGNED NOT NULL,
  `account_status` ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  `joined_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role_id`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `order_id` VARCHAR(20) NOT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(25) NOT NULL,
  `request_detail` TEXT NOT NULL,
  `portions` INT UNSIGNED NOT NULL DEFAULT 1,
  `scheduled_date` DATE NOT NULL,
  `scheduled_time` TIME NOT NULL,
  `estimate_amount` DECIMAL(12,0) NOT NULL DEFAULT 0,
  `customer_estimate` DECIMAL(12,0) NOT NULL DEFAULT 0,
  `order_status` ENUM('Menunggu evaluasi','Menunggu pembayaran','Diproses dapur','Selesai','Ditolak') NOT NULL DEFAULT 'Menunggu evaluasi',
  `payment_status` ENUM('Belum dibayar','Menunggu verifikasi','Lunas','Tidak ada') NOT NULL DEFAULT 'Belum dibayar',
  `channel` VARCHAR(30) NOT NULL DEFAULT 'Form website',
  `kitchen_evaluation` TEXT NULL,
  `rejection_reason` VARCHAR(500) NULL,
  `created_by` VARCHAR(20) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  KEY `idx_orders_phone` (`customer_phone`),
  KEY `idx_orders_date` (`scheduled_date`),
  KEY `idx_orders_status` (`order_status`),
  KEY `idx_orders_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_methods` (
  `method_id` VARCHAR(10) NOT NULL,
  `method_name` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`method_id`),
  UNIQUE KEY `uq_pm_name` (`method_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bank_accounts` (
  `account_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bank_name` VARCHAR(50) NOT NULL,
  `account_number` VARCHAR(30) NOT NULL,
  `account_holder` VARCHAR(100) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`account_id`),
  KEY `idx_bank_name` (`bank_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `transaction_categories` (
  `category_id` VARCHAR(10) NOT NULL,
  `category_name` VARCHAR(80) NOT NULL,
  `description` VARCHAR(255) NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_cat_name` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `transactions` (
  `transaction_id` VARCHAR(20) NOT NULL,
  `order_id` VARCHAR(20) NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `transaction_date` DATE NOT NULL,
  `amount` DECIMAL(12,0) NOT NULL,
  `method_id` VARCHAR(10) NOT NULL,
  `category_id` VARCHAR(10) NOT NULL,
  `payment_status` ENUM('Lunas','Menunggu verifikasi','Belum dibayar') NOT NULL DEFAULT 'Belum dibayar',
  `note` VARCHAR(255) NULL,
  `created_by` VARCHAR(20) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`transaction_id`),
  KEY `idx_trx_order` (`order_id`),
  KEY `idx_trx_date` (`transaction_date`),
  KEY `idx_trx_method` (`method_id`),
  KEY `idx_trx_category` (`category_id`),
  KEY `idx_trx_status` (`payment_status`),
  CONSTRAINT `fk_trx_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_trx_method` FOREIGN KEY (`method_id`) REFERENCES `payment_methods` (`method_id`),
  CONSTRAINT `fk_trx_category` FOREIGN KEY (`category_id`) REFERENCES `transaction_categories` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `wa_message_templates` (
  `template_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `template_key` VARCHAR(40) NOT NULL,
  `template_name` VARCHAR(100) NOT NULL,
  `message_body` TEXT NOT NULL,
  `include_qris` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`template_id`),
  UNIQUE KEY `uq_wa_tpl_key` (`template_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_settings` (
  `setting_key` VARCHAR(50) NOT NULL,
  `setting_value` LONGTEXT NOT NULL,
  `description` VARCHAR(255) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed minimal untuk instalasi baru
INSERT IGNORE INTO `roles` (`role_id`, `role_name`, `description`) VALUES
(1, 'Admin', 'Akses penuh seluruh modul'),
(2, 'Kasir', 'Transaksi POS, histori, detail pesanan'),
(3, 'Staf Operasional', 'Lihat permintaan, input evaluasi dapur');

-- Akun admin awal (password: password123 — WAJIB segera diganti setelah login pertama!)
INSERT IGNORE INTO `users` (`user_id`, `full_name`, `email`, `phone`, `password_hash`, `role_id`, `account_status`, `joined_date`) VALUES
('USR-001', 'Raka Pratama', 'raka@dapurpejabat.id', '0811-0001-0001', '$2a$10$/YXkauCbcNrsaJIHeRCUiuJSewbzODsWrb4k0UC5cH0s5r5/BwouG', 1, 'Aktif', '2026-01-01');

INSERT INTO `bank_accounts` (`bank_name`, `account_number`, `account_holder`, `is_active`)
SELECT * FROM (SELECT 'BCA' AS bank_name, '123 456 7890' AS account_number, 'Dapur Pejabat' AS account_holder, 1 AS is_active) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `bank_accounts` WHERE `bank_name` = 'BCA' AND `account_number` = '123 456 7890');

INSERT IGNORE INTO `payment_methods` (`method_id`, `method_name`, `description`, `is_active`) VALUES
('PM-001', 'Transfer bank', 'Transfer ke rekening BCA Dapur Pejabat', 1),
('PM-002', 'QRIS', 'Scan QRIS dari aplikasi dompet digital', 1);

INSERT IGNORE INTO `transaction_categories` (`category_id`, `category_name`, `description`) VALUES
('CAT-001', 'Pembayaran pesanan', 'Pembayaran dari pesanan yang disetujui'),
('CAT-002', 'Penjualan langsung', 'Transaksi walk-in atau tanpa pesanan'),
('CAT-003', 'DP / Uang muka', 'Uang muka pesanan besar'),
('CAT-004', 'Pelunasan', 'Sisa pelunasan setelah DP');

INSERT IGNORE INTO `menu_templates` (`id`, `category`, `name`, `description`, `price`, `unit`, `popular`, `active`) VALUES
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

INSERT IGNORE INTO `wa_message_templates` (`template_key`, `template_name`, `message_body`, `include_qris`, `is_active`) VALUES
('contact',         'Chat bebas ke pelanggan', 'Halo {nama}, saya admin Dapur Pejabat. Ada yang bisa kami bantu terkait pesanan Anda?', 0, 1),
('orderApproved',   'Pesanan disetujui & instruksi pembayaran', 'Halo {nama}, permintaan Anda {id_pesanan} telah DISETUJUI.\n\nDetail: {detail}\nPorsi: {porsi}\nJadwal: {tanggal} {waktu}\nTotal: {total}\n\nPembayaran via transfer bank atau QRIS. Setelah membayar, kirim bukti pembayaran melalui chat ini. Terima kasih.', 1, 1),
('orderRejected',   'Pesanan ditolak', 'Halo {nama}, mohon maaf permintaan Anda {id_pesanan} tidak dapat kami penuhi saat ini.\n\nAlasan: {alasan}\n\nSilakan hubungi kami untuk alternatif.', 0, 1),
('paymentVerified', 'Pembayaran terverifikasi', 'Halo {nama}, pembayaran untuk {id_pesanan} sudah kami VERIFIKASI. Pesanan Anda sedang diproses tim dapur. Terima kasih!', 0, 1),
('orderReady',      'Pesanan selesai & segera diantar', 'Halo {nama}\n\nKabar gembira! Pesanan Anda {id_pesanan} sudah SELESAI dan akan segera DIANTARKAN.\n\nDetail pesanan:\n- {detail}\n- {porsi} porsi\n- Jadwal: {tanggal} pukul {waktu}\n\nMohon pastikan ada yang menerima di lokasi. Hubungi kami jika ada pertanyaan.\n\nTerima kasih telah memesan di Dapur Pejabat!', 0, 1),
('statusUpdate',    'Perubahan status pesanan', 'Halo {nama}, update pesanan {id_pesanan}: status saat ini "{status}". Terima kasih telah memesan di Dapur Pejabat.', 0, 1);

INSERT IGNORE INTO `app_settings` (`setting_key`, `setting_value`, `description`) VALUES
('business_name',    'Dapur Pejabat',                     'Nama usaha'),
('business_tagline', 'Solusi konsumsi acara profesional', 'Tagline usaha'),
('admin_whatsapp',   '6281200000000',                     'Nomor WhatsApp admin'),
('language',         'id',                                'Bahasa antarmuka'),
('qris_image',       '',                                  'Gambar QRIS pembayaran (data URL base64)');
