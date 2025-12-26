-- ============================================
-- Apache Doris Database Schema
-- Aplikasi Pencatatan Keuangan Harian
-- ============================================

-- Create database
CREATE DATABASE IF NOT EXISTS keuangan;
USE keuangan;

-- ============================================
-- Create table: transaksi_keuangan
-- ============================================
-- Apache Doris menggunakan model data yang sedikit berbeda dari MySQL tradisional
-- Disini menggunakan Duplicate Key Model untuk menyimpan semua transaksi

CREATE TABLE IF NOT EXISTS transaksi_keuangan (
    id BIGINT NOT NULL COMMENT 'ID transaksi',
    tanggal DATE NOT NULL COMMENT 'Tanggal transaksi',
    jenis VARCHAR(20) NOT NULL COMMENT 'Jenis: pemasukan/pengeluaran',
    kategori VARCHAR(100) NOT NULL COMMENT 'Kategori transaksi',
    deskripsi VARCHAR(500) DEFAULT '' COMMENT 'Deskripsi opsional',
    jumlah DOUBLE NOT NULL COMMENT 'Jumlah uang',
    created_at DATETIME NOT NULL COMMENT 'Waktu pembuatan record'
)
UNIQUE KEY(id)
DISTRIBUTED BY HASH(id) BUCKETS 1
PROPERTIES (
    "replication_num" = "1"
);

-- ============================================
-- Catatan: Untuk auto increment ID di Apache Doris
-- Gunakan sequence atau generate ID di aplikasi
-- ============================================

-- ============================================
-- Query untuk mendapatkan total pemasukan
-- ============================================
SELECT 
    SUM(jumlah) as total_pemasukan 
FROM transaksi_keuangan 
WHERE jenis = 'pemasukan';

-- ============================================
-- Query untuk mendapatkan total pengeluaran
-- ============================================
SELECT 
    SUM(jumlah) as total_pengeluaran 
FROM transaksi_keuangan 
WHERE jenis = 'pengeluaran';

-- ============================================
-- Query untuk mendapatkan saldo (pemasukan - pengeluaran)
-- ============================================
SELECT 
    COALESCE(SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE 0 END), 0) as total_pemasukan,
    COALESCE(SUM(CASE WHEN jenis = 'pengeluaran' THEN jumlah ELSE 0 END), 0) as total_pengeluaran,
    COALESCE(SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE -jumlah END), 0) as saldo
FROM transaksi_keuangan;

-- ============================================
-- Query untuk rekap transaksi per hari
-- ============================================
SELECT 
    tanggal,
    SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE 0 END) as pemasukan,
    SUM(CASE WHEN jenis = 'pengeluaran' THEN jumlah ELSE 0 END) as pengeluaran,
    SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE -jumlah END) as selisih,
    COUNT(*) as jumlah_transaksi
FROM transaksi_keuangan
GROUP BY tanggal
ORDER BY tanggal DESC;

-- ============================================
-- Sample data untuk testing
-- ============================================
INSERT INTO transaksi_keuangan (id, tanggal, jenis, kategori, deskripsi, jumlah, created_at) VALUES
(1, '2025-12-26', 'pemasukan', 'Gaji', 'Gaji bulanan Desember', 5000000, NOW()),
(2, '2025-12-26', 'pengeluaran', 'Makan', 'Makan siang', 50000, NOW()),
(3, '2025-12-25', 'pengeluaran', 'Transport', 'Bensin motor', 100000, NOW()),
(4, '2025-12-25', 'pemasukan', 'Freelance', 'Project website', 1500000, NOW()),
(5, '2025-12-24', 'pengeluaran', 'Belanja', 'Belanja bulanan', 750000, NOW());
