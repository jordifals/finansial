<template>
  <q-page class="p-4 md:p-8">
    <!-- Page Header -->
    <div class="mb-8 fade-in">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
          <span class="text-2xl">✏️</span>
        </div>
        <div>
          <h1 class="text-2xl md:text-3xl font-bold text-white">Tambah Transaksi</h1>
          <p class="text-slate-400 text-sm">Catat pemasukan atau pengeluaran baru</p>
        </div>
      </div>
    </div>

    <!-- Main Form Card -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Form Section -->
      <div class="lg:col-span-2">
        <div class="glass-card p-6 md:p-8 fade-in" style="animation-delay: 0.1s">
          <TransactionForm @success="handleSuccess" />
        </div>
      </div>

      <!-- Side Panel - Recent & Tips -->
      <div class="space-y-6">
        <!-- Recent Transactions -->
        <div class="glass-card p-5 fade-in" style="animation-delay: 0.2s">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <q-icon name="history" class="text-purple-400" />
            </div>
            <h3 class="text-base font-semibold text-white">Transaksi Terakhir</h3>
          </div>

          <div v-if="loading" class="flex justify-center py-6">
            <q-spinner-dots color="primary" size="30px" />
          </div>

          <div v-else-if="recentTransactions.length === 0" class="text-center py-6 text-slate-500 text-sm">
            Belum ada transaksi
          </div>

          <div v-else class="space-y-2">
            <div
              v-for="tx in recentTransactions"
              :key="tx.id"
              class="transaction-item"
            >
              <div class="flex items-center gap-3">
                <div
                  :class="[
                    'w-8 h-8 rounded-lg flex items-center justify-center text-sm',
                    tx.jenis === 'pemasukan' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  ]"
                >
                  {{ tx.jenis === 'pemasukan' ? '↓' : '↑' }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-medium text-white truncate">{{ tx.kategori }}</div>
                  <div class="text-xs text-slate-500">{{ formatDate(tx.tanggal) }}</div>
                </div>
                <div
                  :class="[
                    'text-sm font-semibold',
                    tx.jenis === 'pemasukan' ? 'text-green-400' : 'text-red-400'
                  ]"
                >
                  {{ tx.jenis === 'pemasukan' ? '+' : '-' }}{{ formatShortCurrency(tx.jumlah) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tips Card -->
        <div class="glass-card p-5 fade-in" style="animation-delay: 0.3s">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <q-icon name="tips_and_updates" class="text-amber-400" />
            </div>
            <h3 class="text-base font-semibold text-white">Tips Keuangan</h3>
          </div>
          <div class="space-y-3">
            <div class="tip-item">
              <span class="tip-bullet bg-sky-500"></span>
              <span>Catat setiap pengeluaran sekecil apapun</span>
            </div>
            <div class="tip-item">
              <span class="tip-bullet bg-green-500"></span>
              <span>Sisihkan minimal 20% dari pemasukan</span>
            </div>
            <div class="tip-item">
              <span class="tip-bullet bg-purple-500"></span>
              <span>Review keuangan setiap minggu</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { getTransaksi } from '@/services/api'
import TransactionForm from '@/components/TransactionForm.vue'

const $q = useQuasar()
const loading = ref(true)
const recentTransactions = ref([])

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short'
  })
}

const formatShortCurrency = (value) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}jt`
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}rb`
  }
  return value.toString()
}

const loadTransactions = async () => {
  loading.value = true
  try {
    const res = await getTransaksi({ limit: 5 })
    if (res.success) {
      recentTransactions.value = res.data
    }
  } catch (error) {
    console.error('Failed to load transactions:', error)
  } finally {
    loading.value = false
  }
}

const handleSuccess = () => {
  $q.notify({
    type: 'positive',
    message: 'Transaksi berhasil ditambahkan! ✨',
    position: 'top-right',
    timeout: 2500,
    actions: [{ icon: 'close', color: 'white' }]
  })
  loadTransactions()
}

onMounted(loadTransactions)
</script>

<style scoped>
.transaction-item {
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: rgba(15, 23, 42, 0.5);
  transition: all 0.2s ease;
}

.transaction-item:hover {
  background: rgba(14, 165, 233, 0.1);
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  font-size: 0.8125rem;
  color: #94a3b8;
  line-height: 1.4;
}

.tip-bullet {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
}
</style>
