import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Response interceptor for error handling
api.interceptors.response.use(
    response => response.data,
    error => {
        const message = error.response?.data?.message || 'Terjadi kesalahan pada server'
        console.error('API Error:', message)
        return Promise.reject(error)
    }
)

/**
 * Get saldo summary (pemasukan, pengeluaran, saldo)
 */
export const getSaldo = async () => {
    return await api.get('/saldo')
}

/**
 * Get all transactions with optional filtering
 * @param {Object} params - Query parameters
 * @param {string} params.jenis - Filter by type (pemasukan/pengeluaran)
 * @param {string} params.sort - Sort order (asc/desc)
 * @param {number} params.limit - Limit results
 */
export const getTransaksi = async (params = {}) => {
    return await api.get('/transaksi', { params })
}

/**
 * Get daily recap
 */
export const getRekapHarian = async () => {
    return await api.get('/rekap-harian')
}

/**
 * Create new transaction
 * @param {Object} data - Transaction data
 * @param {string} data.tanggal - Transaction date (YYYY-MM-DD)
 * @param {string} data.jenis - Type (pemasukan/pengeluaran)
 * @param {string} data.kategori - Category
 * @param {string} data.deskripsi - Description
 * @param {number} data.jumlah - Amount
 */
export const createTransaksi = async (data) => {
    return await api.post('/transaksi', data)
}

/**
 * Delete transaction
 * @param {number} id - Transaction ID
 */
export const deleteTransaksi = async (id) => {
    return await api.delete(`/transaksi/${id}`)
}

export default api
