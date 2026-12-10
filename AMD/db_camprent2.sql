-- phpMyAdmin SQL Dump
-- Database: `db_camprent` (v3 - Kolom catatan pada detail_penyewaan)
-- Tema: Sistem Penyewaan Alat Camping & Outdoor

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+07:00";

CREATE DATABASE IF NOT EXISTS `db_camprent`
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE `db_camprent`;

DROP TABLE IF EXISTS `pembayaran`;
DROP TABLE IF EXISTS `detail_penyewaan`;
DROP TABLE IF EXISTS `penyewaan`;
DROP TABLE IF EXISTS `alat_camping`;
DROP TABLE IF EXISTS `pelanggan`;

-- 1. Master Data: Pelanggan
CREATE TABLE `pelanggan` (
  `id_pelanggan` INT(11) NOT NULL AUTO_INCREMENT,
  `nama_lengkap` VARCHAR(100) NOT NULL,
  `no_telepon` VARCHAR(15) NOT NULL,
  `no_identitas` VARCHAR(30) NOT NULL,
  `alamat` TEXT DEFAULT NULL,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pelanggan`),
  UNIQUE KEY `uk_no_identitas` (`no_identitas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Master Data: Alat Camping
CREATE TABLE `alat_camping` (
  `id_alat` INT(11) NOT NULL AUTO_INCREMENT,
  `kode_alat` VARCHAR(20) NOT NULL,
  `nama_alat` VARCHAR(100) NOT NULL,
  `kategori` ENUM('Tenda','Tas & Carrier','Alat Masak','Penerangan','Sleeping Gear') NOT NULL,
  `harga_sewa_per_hari` DECIMAL(10,2) NOT NULL,
  `stok` INT(11) NOT NULL DEFAULT 0,
  `kondisi` ENUM('Baik','Perlu Perawatan','Rusak') NOT NULL DEFAULT 'Baik',
  PRIMARY KEY (`id_alat`),
  UNIQUE KEY `uk_kode_alat` (`kode_alat`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Master Transaksi: Penyewaan
CREATE TABLE `penyewaan` (
  `id_sewa` INT(11) NOT NULL AUTO_INCREMENT,
  `id_pelanggan` INT(11) NOT NULL,
  `tanggal_sewa` DATE NOT NULL,
  `tanggal_kembali_rencana` DATE NOT NULL,
  `tanggal_kembali_aktual` DATE DEFAULT NULL,
  `total_biaya` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `status_sewa` ENUM('Booking','Disewa','Selesai','Terlambat') NOT NULL DEFAULT 'Disewa',
  PRIMARY KEY (`id_sewa`),
  KEY `idx_penyewaan_pelanggan` (`id_pelanggan`),
  CONSTRAINT `fk_penyewaan_pelanggan`
    FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Detail Transaksi: Detail Penyewaan
CREATE TABLE `detail_penyewaan` (
  `id_detail` INT(11) NOT NULL AUTO_INCREMENT,
  `id_sewa` INT(11) NOT NULL,
  `id_alat` INT(11) NOT NULL,
  `jumlah` INT(11) NOT NULL DEFAULT 1,
  `subtotal` DECIMAL(12,2) NOT NULL,
  `catatan` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id_detail`),
  KEY `idx_detail_sewa` (`id_sewa`),
  KEY `idx_detail_alat` (`id_alat`),
  CONSTRAINT `fk_detail_sewa`
    FOREIGN KEY (`id_sewa`) REFERENCES `penyewaan` (`id_sewa`)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT `fk_detail_alat`
    FOREIGN KEY (`id_alat`) REFERENCES `alat_camping` (`id_alat`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Detail Transaksi: Pembayaran
CREATE TABLE `pembayaran` (
  `id_bayar` INT(11) NOT NULL AUTO_INCREMENT,
  `id_sewa` INT(11) NOT NULL,
  `tanggal_bayar` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `jenis_bayar` ENUM('DP','Pelunasan','Denda') NOT NULL,
  `metode_bayar` ENUM('Tunai','Transfer','QRIS') NOT NULL,
  `jumlah_bayar` DECIMAL(12,2) NOT NULL,
  `status_bayar` ENUM('Lunas','Menunggu') NOT NULL DEFAULT 'Lunas',
  PRIMARY KEY (`id_bayar`),
  KEY `idx_pembayaran_sewa` (`id_sewa`),
  CONSTRAINT `fk_pembayaran_sewa`
    FOREIGN KEY (`id_sewa`) REFERENCES `penyewaan` (`id_sewa`)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dummy Data
INSERT INTO `pelanggan` (`id_pelanggan`, `nama_lengkap`, `no_telepon`, `no_identitas`, `alamat`) VALUES
(1, 'Raka Pratama', '081234567890', '3202011504990001', 'Jl. Surya Kencana No. 14, Sukabumi'),
(2, 'Nadia Putri Lestari', '085798765432', '3202025208010004', 'Perum Bumi Asri Blok C2, Cisaat'),
(3, 'Dimas Saputra', '082111223344', '3202031011980002', 'Jl. Pelabuhan II Km. 5, Lembursitu');

INSERT INTO `alat_camping` (`id_alat`, `kode_alat`, `nama_alat`, `kategori`, `harga_sewa_per_hari`, `stok`, `kondisi`) VALUES
(1, 'TND-01', 'Tenda Dome Kapasitas 4 Orang Double Layer', 'Tenda', 45000.00, 8, 'Baik'),
(2, 'CRR-01', 'Carrier Eiger 60L + Raincover', 'Tas & Carrier', 35000.00, 6, 'Baik'),
(3, 'MSK-01', 'Kompor Portable Windproof + Nesting', 'Alat Masak', 20000.00, 12, 'Baik'),
(4, 'SLP-01', 'Sleeping Bag Polar Bulu Angsa', 'Sleeping Gear', 15000.00, 15, 'Baik'),
(5, 'LMP-01', 'Headlamp LED Rechargeable', 'Penerangan', 10000.00, 20, 'Baik');

INSERT INTO `penyewaan` (`id_sewa`, `id_pelanggan`, `tanggal_sewa`, `tanggal_kembali_rencana`, `tanggal_kembali_aktual`, `total_biaya`, `status_sewa`) VALUES
(1, 1, '2026-12-05', '2026-12-07', '2026-12-07', 270000.00, 'Selesai'),
(2, 2, '2026-12-09', '2026-12-11', NULL, 150000.00, 'Disewa');

INSERT INTO `detail_penyewaan` (`id_detail`, `id_sewa`, `id_alat`, `jumlah`, `subtotal`, `catatan`) VALUES
(1, 1, 1, 1, 90000.00, 'Pasak lengkap 12 pcs + frame cadangan'),
(2, 1, 2, 2, 140000.00, 'Termasuk raincover warna hitam'),
(3, 1, 3, 1, 40000.00, 'Tanpa tabung gas kaleng'),
(4, 2, 1, 1, 90000.00, 'Dicek mulus sebelum berangkat ke Situ Gunung'),
(5, 2, 4, 2, 60000.00, 'Sudah dicuci bersih');

INSERT INTO `pembayaran` (`id_bayar`, `id_sewa`, `tanggal_bayar`, `jenis_bayar`, `metode_bayar`, `jumlah_bayar`, `status_bayar`) VALUES
(1, 1, '2026-12-05 08:30:00', 'Pelunasan', 'QRIS', 270000.00, 'Lunas'),
(2, 2, '2026-12-09 09:15:00', 'DP', 'Transfer', 75000.00, 'Lunas');

COMMIT;
