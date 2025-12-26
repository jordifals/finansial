<template>
  <q-page class="p-4 md:p-8">
    <!-- Page Header -->
    <div class="mb-8 fade-in">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-purple-600 flex items-center justify-center shadow-lg">
          <span class="text-2xl">📊</span>
        </div>
        <div>
          <h1 class="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
          <p class="text-slate-400 text-sm">Ringkasan keuangan Anda hari ini</p>
        </div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
      <!-- Pemasukan Card -->
      <div class="summary-card card-income fade-in" style="animation-delay: 0.1s">
        <div class="card-icon bg-green-500/20">
          <q-icon name="south_west" class="text-green-400 text-xl" />
        </div>
        <div class="card-content">
          <span class="card-label">Total Pemasukan</span>
          <span class="card-value text-green-400">{{ formatCurrency(saldo.total_pemasukan) }}</span>
        </div>
        <div class="card-decoration bg-green-500/10"></div>
      </div>

      <!-- Pengeluaran Card -->
      <div class="summary-card card-expense fade-in" style="animation-delay: 0.2s">
        <div class="card-icon bg-red-500/20">
          <q-icon name="north_east" class="text-red-400 text-xl" />
        </div>
        <div class="card-content">
          <span class="card-label">Total Pengeluaran</span>
          <span class="card-value text-red-400">{{ formatCurrency(saldo.total_pengeluaran) }}</span>
        </div>
        <div class="card-decoration bg-red-500/10"></div>
      </div>

      <!-- Saldo Card -->
      <div class="summary-card card-balance sm:col-span-2 lg:col-span-1 fade-in" style="animation-delay: 0.3s">
        <div class="card-icon bg-gradient-to-br from-sky-500/20 to-purple-500/20">
          <q-icon name="account_balance_wallet" class="text-sky-400 text-xl" />
        </div>
        <div class="card-content">
          <span class="card-label">Saldo Akhir</span>
          <span class="card-value gradient-text">{{ formatCurrency(saldo.saldo) }}</span>
        </div>
        <div class="card-decoration bg-gradient-to-r from-sky-500/10 to-purple-500/10"></div>
      </div>
    </div>

    <!-- Quick Add Section -->
    <div class="glass-card p-5 md:p-6 mb-8 fade-in" style="animation-delay: 0.4s">
      <div class="flex items-center gap-3 mb-5">
        <div class="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center">
          <q-icon name="add" class="text-sky-400 text-lg" />
        </div>
        <div>
          <h2 class="text-lg font-semibold text-white">Transaksi Cepat</h2>
          <p class="text-xs text-slate-500">Tambah pemasukan atau pengeluaran baru</p>
        </div>
      </div>
      <TransactionForm @success="handleTransactionSuccess" compact />
    </div>

    <!-- Daily Recap -->
    <div class="glass-card p-5 md:p-6 fade-in" style="animation-delay: 0.5s">
      <div class="flex items-center justify-between mb-5">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <q-icon name="calendar_month" class="text-purple-400 text-lg" />
          </div>
          <div>
            <h2 class="text-lg font-semibold text-white">Rekap Harian</h2>
            <p class="text-xs text-slate-500">Ringkasan transaksi per tanggal</p>
          </div>
        </div>
        <q-btn 
          flat 
          dense 
          icon="refresh" 
          class="text-slate-400 hover:text-sky-400"
          :loading="loading"
          @click="loadData"
        />
      </div>
      
      <div v-if="loading" class="flex justify-center py-12">
        <q-spinner-dots color="primary" size="40px" />
      </div>

      <div v-else-if="rekapHarian.length === 0" class="text-center py-12">
        <div class="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
          <q-icon name="receipt_long" class="text-slate-500 text-3xl" />
        </div>
        <p class="text-slate-400">Belum ada transaksi</p>
        <p class="text-slate-500 text-sm">Mulai catat keuangan Anda sekarang!</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="recap-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th class="text-right">Pemasukan</th>
              <th class="text-right">Pengeluaran</th>
              <th class="text-right">Selisih</th>
              <th class="text-center">Transaksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rekapHarian" :key="row.tanggal">
              <td>
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center">
                    <span class="text-xs">{{ getDayOfWeek(row.tanggal) }}</span>
                  </div>
                  <span>{{ formatDate(row.tanggal) }}</span>
                </div>
              </td>
              <td class="text-right text-green-400 font-medium">
                +{{ formatCurrency(row.pemasukan) }}
              </td>
              <td class="text-right text-red-400 font-medium">
                -{{ formatCurrency(row.pengeluaran) }}
              </td>
              <td class="text-right font-semibold" :class="row.selisih >= 0 ? 'text-green-400' : 'text-red-400'">
                {{ formatCurrency(row.selisih) }}
              </td>
              <td class="text-center">
                <span class="px-2 py-1 rounded-full bg-slate-700/50 text-xs text-slate-300">
                  {{ row.jumlah_transaksi }}x
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { getSaldo, getRekapHarian } from '@/services/api'
import TransactionForm from '@/components/TransactionForm.vue'

const $q = useQuasar()
const loading = ref(true)
const saldo = ref({
  total_pemasukan: 0,
  total_pengeluaran: 0,
  saldo: 0
})
const rekapHarian = ref([])

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value || 0)
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const getDayOfWeek = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', { weekday: 'short' }).substring(0, 2)
}

const loadData = async () => {
  loading.value = true
  try {
    const [saldoRes, rekapRes] = await Promise.all([
      getSaldo(),
      getRekapHarian()
    ])
    
    if (saldoRes.success) {
      saldo.value = saldoRes.data
    }
    
    if (rekapRes.success) {
      rekapHarian.value = rekapRes.data
    }
  } catch (error) {
    console.error('Failed to load data:', error)
  } finally {
    loading.value = false
  }
}

const handleTransactionSuccess = () => {
  $q.notify({
    type: 'positive',
    message: 'Transaksi berhasil ditambahkan!',
    position: 'top-right',
    timeout: 2500,
    actions: [{ icon: 'close', color: 'white' }]
  })
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
/* Summary Cards */
.summary-card {
  position: relative;
  overflow: hidden;
  padding: 1.25rem;
  border-radius: 1rem;
  background: rgba(30, 41, 59, 0.6);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.card-label {
  font-size: 0.75rem;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.card-value {
  font-size: 1.5rem;
  font-weight: 700;
}

.card-decoration {
  position: absolute;
  top: 0;
  right: 0;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  transform: translate(30%, -30%);
}

.card-income {
  border-color: rgba(34, 197, 94, 0.2);
}

.card-expense {
  border-color: rgba(239, 68, 68, 0.2);
}

.card-balance {
  border-color: rgba(14, 165, 233, 0.2);
}

/* Recap Table */
.recap-table {
  width: 100%;
  border-collapse: collapse;
}

.recap-table th {
  padding: 0.75rem 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  text-align: left;
}

.recap-table td {
  padding: 0.875rem 1rem;
  font-size: 0.875rem;
  color: #e2e8f0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.recap-table tbody tr {
  transition: background-color 0.2s ease;
}

.recap-table tbody tr:hover {
  background-color: rgba(14, 165, 233, 0.05);
}

@media (max-width: 640px) {
  .card-value {
    font-size: 1.25rem;
  }
  
  .recap-table th,
  .recap-table td {
    padding: 0.625rem 0.5rem;
    font-size: 0.75rem;
  }
}
</style>
