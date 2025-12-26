<template>
  <q-page class="p-4 md:p-8">
    <!-- Page Header -->
    <div class="mb-8 fade-in">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg">
          <span class="text-2xl">📋</span>
        </div>
        <div>
          <h1 class="text-2xl md:text-3xl font-bold text-white">Riwayat Transaksi</h1>
          <p class="text-slate-400 text-sm">Semua catatan keuangan Anda</p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="glass-card p-4 mb-6 fade-in" style="animation-delay: 0.1s">
      <div class="flex flex-wrap gap-4 items-center">
        <div class="flex items-center gap-3">
          <span class="text-sm text-slate-400">Filter:</span>
          <div class="filter-tabs">
            <button 
              :class="['filter-tab', filter.jenis === '' ? 'active' : '']"
              @click="filter.jenis = ''; loadTransactions()"
            >Semua</button>
            <button 
              :class="['filter-tab income', filter.jenis === 'pemasukan' ? 'active' : '']"
              @click="filter.jenis = 'pemasukan'; loadTransactions()"
            >Pemasukan</button>
            <button 
              :class="['filter-tab expense', filter.jenis === 'pengeluaran' ? 'active' : '']"
              @click="filter.jenis = 'pengeluaran'; loadTransactions()"
            >Pengeluaran</button>
          </div>
        </div>

        <div class="flex items-center gap-3 ml-auto">
          <span class="text-sm text-slate-400">Urutan:</span>
          <q-select
            v-model="filter.sort"
            :options="[
              { label: 'Terbaru', value: 'desc' },
              { label: 'Terlama', value: 'asc' }
            ]"
            emit-value
            map-options
            filled
            dense
            dark
            class="sort-select"
            @update:model-value="loadTransactions"
          />
        </div>

        <q-btn 
          flat 
          dense 
          icon="refresh" 
          class="text-slate-400 hover:text-sky-400"
          :loading="loading"
          @click="loadTransactions"
        />
      </div>
    </div>

    <!-- Transaction Table -->
    <div class="glass-card p-5 md:p-6 fade-in" style="animation-delay: 0.2s">
      <div v-if="loading" class="flex justify-center py-16">
        <q-spinner-dots color="primary" size="50px" />
      </div>

      <div v-else-if="transactions.length === 0" class="text-center py-16">
        <div class="w-20 h-20 rounded-full bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
          <q-icon name="receipt_long" class="text-slate-500 text-4xl" />
        </div>
        <p class="text-slate-400 text-lg mb-1">Belum ada transaksi</p>
        <p class="text-slate-500 text-sm">Mulai catat keuangan Anda sekarang!</p>
        <q-btn 
          label="Tambah Transaksi" 
          icon="add" 
          color="primary" 
          class="mt-4"
          to="/transaksi"
        />
      </div>

      <div v-else>
        <!-- Transaction List -->
        <div class="transaction-list">
          <div 
            v-for="tx in transactions" 
            :key="tx.id"
            class="transaction-row"
          >
            <div class="flex items-center gap-4 flex-1 min-w-0">
              <!-- Icon -->
              <div 
                :class="[
                  'tx-icon',
                  tx.jenis === 'pemasukan' ? 'tx-income' : 'tx-expense'
                ]"
              >
                <q-icon :name="tx.jenis === 'pemasukan' ? 'south_west' : 'north_east'" />
              </div>

              <!-- Details -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="font-medium text-white">{{ tx.kategori }}</span>
                  <span 
                    :class="[
                      'tx-badge',
                      tx.jenis === 'pemasukan' ? 'badge-income' : 'badge-expense'
                    ]"
                  >
                    {{ tx.jenis === 'pemasukan' ? 'Masuk' : 'Keluar' }}
                  </span>
                </div>
                <div class="text-sm text-slate-500 truncate">
                  {{ tx.deskripsi || 'Tidak ada deskripsi' }}
                </div>
              </div>
            </div>

            <!-- Amount & Date -->
            <div class="text-right flex-shrink-0">
              <div 
                :class="[
                  'text-lg font-bold',
                  tx.jenis === 'pemasukan' ? 'text-green-400' : 'text-red-400'
                ]"
              >
                {{ tx.jenis === 'pemasukan' ? '+' : '-' }}{{ formatCurrency(tx.jumlah) }}
              </div>
              <div class="text-xs text-slate-500">{{ formatDate(tx.tanggal) }}</div>
            </div>

            <!-- Delete Button -->
            <q-btn
              flat
              round
              dense
              icon="delete_outline"
              class="text-slate-500 hover:text-red-400 ml-2"
              @click="confirmDelete(tx)"
            />
          </div>
        </div>

        <!-- Summary Footer -->
        <div class="summary-footer">
          <span class="text-slate-500">{{ transactions.length }} transaksi</span>
          <div class="flex items-center gap-4">
            <span>
              <span class="text-slate-500">Masuk:</span>
              <span class="text-green-400 font-medium ml-1">{{ formatCurrency(totalPemasukan) }}</span>
            </span>
            <span>
              <span class="text-slate-500">Keluar:</span>
              <span class="text-red-400 font-medium ml-1">{{ formatCurrency(totalPengeluaran) }}</span>
            </span>
            <span>
              <span class="text-slate-500">Selisih:</span>
              <span class="gradient-text font-bold ml-1">{{ formatCurrency(totalPemasukan - totalPengeluaran) }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { getTransaksi, deleteTransaksi } from '@/services/api'

const $q = useQuasar()
const loading = ref(true)
const transactions = ref([])
const filter = ref({
  jenis: '',
  sort: 'desc'
})

const totalPemasukan = computed(() => {
  return transactions.value
    .filter(t => t.jenis === 'pemasukan')
    .reduce((sum, t) => sum + t.jumlah, 0)
})

const totalPengeluaran = computed(() => {
  return transactions.value
    .filter(t => t.jenis === 'pengeluaran')
    .reduce((sum, t) => sum + t.jumlah, 0)
})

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

const loadTransactions = async () => {
  loading.value = true
  try {
    const params = {
      sort: filter.value.sort,
      limit: 100
    }
    if (filter.value.jenis) {
      params.jenis = filter.value.jenis
    }
    
    const res = await getTransaksi(params)
    if (res.success) {
      transactions.value = res.data
    }
  } catch (error) {
    console.error('Failed to load transactions:', error)
    $q.notify({
      type: 'negative',
      message: 'Gagal memuat data transaksi',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

const confirmDelete = (row) => {
  if (!row.id) {
    $q.notify({
      type: 'warning',
      message: 'ID Transaksi tidak ditemukan',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Hapus Transaksi',
    message: `Yakin ingin menghapus transaksi "${row.kategori}" sebesar ${formatCurrency(row.jumlah)}?`,
    cancel: true,
    persistent: true,
    dark: true,
    ok: {
      label: 'Hapus',
      color: 'negative',
      flat: true
    },
    cancel: {
      label: 'Batal',
      color: 'grey',
      flat: true
    }
  }).onOk(async () => {
    try {
      const res = await deleteTransaksi(row.id)
      if (res.success) {
        $q.notify({
          type: 'positive',
          message: 'Transaksi berhasil dihapus',
          position: 'top-right'
        })
        loadTransactions()
      }
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: `Gagal menghapus: ${error.response?.data?.message || error.message}`,
        position: 'top'
      })
    }
  })
}

onMounted(loadTransactions)
</script>

<style scoped>
/* Filter Tabs */
.filter-tabs {
  display: flex;
  gap: 0.25rem;
  background: rgba(15, 23, 42, 0.5);
  padding: 0.25rem;
  border-radius: 0.5rem;
}

.filter-tab {
  padding: 0.5rem 1rem;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 0.375rem;
  color: #64748b;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-tab:hover {
  color: #94a3b8;
}

.filter-tab.active {
  background: rgba(14, 165, 233, 0.2);
  color: #38bdf8;
}

.filter-tab.income.active {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.filter-tab.expense.active {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

/* Sort Select */
:deep(.sort-select) {
  min-width: 120px;
}

:deep(.sort-select .q-field__control) {
  background: rgba(15, 23, 42, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.5rem !important;
}

/* Transaction List */
.transaction-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.transaction-row {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 0.75rem;
  background: rgba(15, 23, 42, 0.4);
  transition: all 0.2s ease;
}

.transaction-row:hover {
  background: rgba(14, 165, 233, 0.08);
}

.tx-icon {
  width: 44px;
  height: 44px;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.125rem;
}

.tx-income {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.tx-expense {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.tx-badge {
  font-size: 0.625rem;
  font-weight: 600;
  padding: 0.125rem 0.5rem;
  border-radius: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge-income {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.badge-expense {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

/* Summary Footer */
.summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .filter-tabs {
    flex-wrap: wrap;
  }
  
  .summary-footer {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .summary-footer > div {
    flex-wrap: wrap;
  }
}
</style>
