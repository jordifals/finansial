const { pool } = require('../config/database');

/**
 * Get saldo summary (total pemasukan, pengeluaran, saldo)
 */
const getSaldo = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT 
        COALESCE(SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE 0 END), 0) as total_pemasukan,
        COALESCE(SUM(CASE WHEN jenis = 'pengeluaran' THEN jumlah ELSE 0 END), 0) as total_pengeluaran,
        COALESCE(SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE -jumlah END), 0) as saldo
      FROM transaksi_keuangan
    `);

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error getting saldo:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil data saldo',
            error: error.message
        });
    }
};

/**
 * Get all transactions with optional filtering and sorting
 */
const getTransaksi = async (req, res) => {
    try {
        const { jenis, sort = 'desc', limit = 100 } = req.query;

        let query = 'SELECT * FROM transaksi_keuangan';
        const params = [];

        // Filter by jenis if provided
        if (jenis && ['pemasukan', 'pengeluaran'].includes(jenis)) {
            query += ' WHERE jenis = ?';
            params.push(jenis);
        }

        // Sort by tanggal
        const sortOrder = sort.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
        query += ` ORDER BY tanggal ${sortOrder}, created_at ${sortOrder}`;

        // Limit results
        query += ' LIMIT ?';
        params.push(parseInt(limit));

        const [rows] = await pool.query(query, params);

        res.json({
            success: true,
            data: rows,
            count: rows.length
        });
    } catch (error) {
        console.error('Error getting transaksi:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil data transaksi',
            error: error.message
        });
    }
};

/**
 * Get daily recap (rekap harian)
 */
const getRekapHarian = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT 
        tanggal,
        SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE 0 END) as pemasukan,
        SUM(CASE WHEN jenis = 'pengeluaran' THEN jumlah ELSE 0 END) as pengeluaran,
        SUM(CASE WHEN jenis = 'pemasukan' THEN jumlah ELSE -jumlah END) as selisih,
        COUNT(*) as jumlah_transaksi
      FROM transaksi_keuangan
      GROUP BY tanggal
      ORDER BY tanggal DESC
      LIMIT 30
    `);

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error getting rekap harian:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil rekap harian',
            error: error.message
        });
    }
};

/**
 * Create new transaction with validation
 */
const createTransaksi = async (req, res) => {
    try {
        const { tanggal, jenis, kategori, deskripsi, jumlah } = req.body;

        // Validation
        const errors = [];

        if (!tanggal) {
            errors.push('Tanggal wajib diisi');
        }

        if (!jenis || !['pemasukan', 'pengeluaran'].includes(jenis)) {
            errors.push('Jenis harus pemasukan atau pengeluaran');
        }

        if (!kategori || kategori.trim() === '') {
            errors.push('Kategori wajib diisi');
        }

        if (!jumlah || isNaN(jumlah) || parseFloat(jumlah) <= 0) {
            errors.push('Jumlah harus berupa angka positif');
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validasi gagal',
                errors
            });
        }

        // Generate unique ID for Doris (since auto-increment is not reliable across all Doris versions/configs)
        const id = Date.now() + Math.floor(Math.random() * 1000);
        console.log(`[BACKEND] Creating transaction with ID: ${id}`);

        // Insert to database
        await pool.query(
            `INSERT INTO transaksi_keuangan (id, tanggal, jenis, kategori, deskripsi, jumlah, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [id, tanggal, jenis, kategori.trim(), deskripsi?.trim() || '', parseFloat(jumlah)]
        );

        res.status(201).json({
            success: true,
            message: 'Transaksi berhasil ditambahkan',
            data: {
                id,
                tanggal,
                jenis,
                kategori: kategori.trim(),
                deskripsi: deskripsi?.trim() || '',
                jumlah: parseFloat(jumlah)
            }
        });
    } catch (error) {
        console.error('Error creating transaksi:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menambahkan transaksi',
            error: error.message
        });
    }
};

/**
 * Delete transaction by ID
 */
const deleteTransaksi = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`[BACKEND] Attempting to delete transaction with ID: ${id}`);

        // Gunakan casting eksplisit karena Doris kadang rewel dengan tipe data via prepared statement
        const [result] = await pool.query(
            'DELETE FROM transaksi_keuangan WHERE id = CAST(? AS BIGINT)',
            [id.toString()]
        );

        console.log('[BACKEND] Delete result:', result);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: `Transaksi dengan ID ${id} tidak ditemukan`
            });
        }

        res.json({
            success: true,
            message: 'Transaksi berhasil dihapus'
        });
    } catch (error) {
        console.error('Error deleting transaksi:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus transaksi',
            error: error.message
        });
    }
};

module.exports = {
    getSaldo,
    getTransaksi,
    getRekapHarian,
    createTransaksi,
    deleteTransaksi
};
