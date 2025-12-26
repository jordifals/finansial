const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/transaksiController');

// GET /api/saldo - Get total pemasukan, pengeluaran, dan saldo
router.get('/saldo', transaksiController.getSaldo);

// GET /api/transaksi - Get all transactions with filtering & sorting
router.get('/transaksi', transaksiController.getTransaksi);

// GET /api/rekap-harian - Get daily recap
router.get('/rekap-harian', transaksiController.getRekapHarian);

// POST /api/transaksi - Create new transaction
router.post('/transaksi', transaksiController.createTransaksi);

// DELETE /api/transaksi/:id - Delete transaction
router.delete('/transaksi/:id', transaksiController.deleteTransaksi);

module.exports = router;
