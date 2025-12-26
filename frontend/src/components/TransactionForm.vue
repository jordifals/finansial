<template>
  <div class="transaction-form">
    <!-- Type Selector -->
    <div class="type-selector mb-6" v-if="!compact">
      <button 
        type="button"
        :class="['type-btn', form.jenis === 'pemasukan' ? 'type-btn-income active' : '']"
        @click="form.jenis = 'pemasukan'"
      >
        <q-icon name="south_west" />
        <span>Pemasukan</span>
      </button>
      <button
        type="button"
        :class="['type-btn', form.jenis === 'pengeluaran' ? 'type-btn-expense active' : '']"
        @click="form.jenis = 'pengeluaran'"
      >
        <q-icon name="north_east" />
        <span>Pengeluaran</span>
      </button>
    </div>

    <!-- Form Grid -->
    <div :class="compact ? 'compact-form' : 'full-form'">
      <!-- Jenis (compact only) -->
      <div class="form-group" v-if="compact">
        <label>Jenis</label>
        <div class="type-toggle">
          <button
            type="button"
            :class="['toggle-btn', form.jenis === 'pemasukan' ? 'toggle-income' : '']"
            @click="form.jenis = 'pemasukan'"
          >+</button>
          <button
            type="button"
            :class="['toggle-btn', form.jenis === 'pengeluaran' ? 'toggle-expense' : '']"
            @click="form.jenis = 'pengeluaran'"
          >−</button>
        </div>
      </div>

      <!-- Tanggal -->
      <div class="form-group">
        <label>Tanggal</label>
        <q-input
          v-model="form.tanggal"
          type="date"
          filled
          dense
          dark
          class="custom-input"
          :error="!!errors.tanggal"
          :error-message="errors.tanggal"
        />
      </div>

      <!-- Kategori -->
      <div class="form-group">
        <label>Kategori</label>
        <q-select
          v-model="form.kategori"
          :options="activeCategories"
          filled
          dense
          dark
          use-input
          input-debounce="0"
          new-value-mode="add"
          class="custom-input"
          placeholder="Pilih atau ketik baru"
          :error="!!errors.kategori"
          :error-message="errors.kategori"
          @filter="filterCategories"
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-slate-400 text-sm">
                Ketik untuk membuat kategori baru
              </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>

      <!-- Jumlah -->
      <div class="form-group">
        <label>Jumlah (Rp)</label>
        <q-input
          v-model="form.jumlah"
          type="number"
          filled
          dense
          dark
          class="custom-input"
          placeholder="0"
          :error="!!errors.jumlah"
          :error-message="errors.jumlah"
        >
          <template v-slot:prepend>
            <span class="text-slate-400 text-sm">Rp</span>
          </template>
        </q-input>
      </div>

      <!-- Deskripsi -->
      <div class="form-group" :class="compact ? '' : 'col-span-full'">
        <label>Deskripsi <span class="text-slate-500">(opsional)</span></label>
        <q-input
          v-model="form.deskripsi"
          :type="compact ? 'text' : 'textarea'"
          filled
          dense
          dark
          class="custom-input"
          placeholder="Catatan tambahan..."
          :rows="compact ? 1 : 2"
        />
      </div>

      <!-- Submit Button -->
      <div class="form-group" :class="compact ? '' : 'col-span-full pt-2'">
        <q-btn
          :loading="submitting"
          :label="compact ? 'Tambah' : 'Simpan Transaksi'"
          :icon="compact ? 'add' : 'save'"
          :class="[
            'submit-btn w-full',
            form.jenis === 'pemasukan' ? 'submit-income' : 'submit-expense'
          ]"
          @click="handleSubmit"
        />
      </div>
    </div>

    <!-- Quick Amount Buttons (non-compact) -->
    <div v-if="!compact" class="quick-amounts mt-4">
      <span class="text-xs text-slate-500 mr-2">Cepat:</span>
      <button 
        v-for="amount in quickAmounts" 
        :key="amount"
        type="button"
        class="quick-btn"
        @click="form.jumlah = amount"
      >
        {{ formatQuickAmount(amount) }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { createTransaksi } from '@/services/api'

const props = defineProps({
  compact: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['success'])

const submitting = ref(false)
const form = reactive({
  tanggal: new Date().toISOString().split('T')[0],
  jenis: 'pengeluaran',
  kategori: '',
  deskripsi: '',
  jumlah: ''
})

const errors = reactive({
  tanggal: '',
  kategori: '',
  jumlah: ''
})

const categoriesIncome = ['Gaji', 'Bonus', 'Freelance', 'Investasi', 'Penjualan', 'Hadiah', 'Lainnya']
const categoriesExpense = ['Makan & Minum', 'Transport', 'Belanja', 'Tagihan', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Lainnya']

const activeCategories = ref([])

const quickAmounts = [10000, 25000, 50000, 100000, 250000, 500000]

// Filter categories based on type
watch(() => form.jenis, (newJenis) => {
  activeCategories.value = newJenis === 'pemasukan' ? categoriesIncome : categoriesExpense
  if (!activeCategories.value.includes(form.kategori)) {
    form.kategori = ''
  }
}, { immediate: true })

// Clear errors when form changes
watch(form, () => {
  Object.keys(errors).forEach(key => {
    errors[key] = ''
  })
}, { deep: true })

const filterCategories = (val, update) => {
  const needle = val.toLowerCase()
  const source = form.jenis === 'pemasukan' ? categoriesIncome : categoriesExpense
  update(() => {
    activeCategories.value = source.filter(v => v.toLowerCase().includes(needle))
  })
}

const formatQuickAmount = (amount) => {
  if (amount >= 1000000) return `${amount / 1000000}jt`
  if (amount >= 1000) return `${amount / 1000}rb`
  return amount
}

const validate = () => {
  let valid = true
  
  if (!form.tanggal) {
    errors.tanggal = 'Wajib diisi'
    valid = false
  }
  
  if (!form.kategori || form.kategori.trim() === '') {
    errors.kategori = 'Wajib diisi'
    valid = false
  }
  
  if (!form.jumlah || parseFloat(form.jumlah) <= 0) {
    errors.jumlah = 'Harus lebih dari 0'
    valid = false
  }
  
  return valid
}

const handleSubmit = async () => {
  if (!validate()) return
  
  submitting.value = true
  try {
    const res = await createTransaksi({
      tanggal: form.tanggal,
      jenis: form.jenis,
      kategori: form.kategori.trim(),
      deskripsi: form.deskripsi?.trim() || '',
      jumlah: parseFloat(form.jumlah)
    })
    
    if (res.success) {
      emit('success', res.data)
      resetForm()
    }
  } catch (error) {
    console.error('Failed to create transaction:', error)
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  form.tanggal = new Date().toISOString().split('T')[0]
  form.kategori = ''
  form.deskripsi = ''
  form.jumlah = ''
}
</script>

<style scoped>
/* Type Selector */
.type-selector {
  display: flex;
  gap: 0.75rem;
}

.type-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 0.9375rem;
  border: 2px solid transparent;
  background: rgba(30, 41, 59, 0.5);
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s ease;
}

.type-btn:hover {
  background: rgba(30, 41, 59, 0.8);
}

.type-btn-income.active {
  background: rgba(34, 197, 94, 0.15);
  border-color: rgba(34, 197, 94, 0.5);
  color: #22c55e;
}

.type-btn-expense.active {
  background: rgba(239, 68, 68, 0.15);
  border-color: rgba(239, 68, 68, 0.5);
  color: #ef4444;
}

/* Type Toggle (compact) */
.type-toggle {
  display: flex;
  gap: 0.5rem;
}

.toggle-btn {
  width: 40px;
  height: 40px;
  border-radius: 0.5rem;
  font-size: 1.25rem;
  font-weight: 600;
  background: rgba(30, 41, 59, 0.5);
  color: #64748b;
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-income {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
  border-color: rgba(34, 197, 94, 0.3);
}

.toggle-expense {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.3);
}

/* Form Layouts */
.full-form {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
}

.compact-form {
  display: grid;
  grid-template-columns: auto 1fr 1fr 1fr 1fr auto;
  gap: 0.75rem;
  align-items: end;
}

@media (max-width: 1024px) {
  .compact-form {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 640px) {
  .full-form {
    grid-template-columns: 1fr;
  }
  
  .compact-form {
    grid-template-columns: 1fr 1fr;
  }
}

/* Form Group */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #94a3b8;
}

.col-span-full {
  grid-column: 1 / -1;
}

/* Custom Input Overrides */
:deep(.custom-input .q-field__control) {
  background: rgba(15, 23, 42, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.625rem !important;
}

:deep(.custom-input .q-field__control:hover) {
  border-color: rgba(14, 165, 233, 0.3);
}

:deep(.custom-input.q-field--focused .q-field__control) {
  border-color: #0ea5e9 !important;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
}

:deep(.custom-input .q-field__native),
:deep(.custom-input .q-field__input) {
  color: #f8fafc !important;
}

:deep(.custom-input .q-field__native::placeholder),
:deep(.custom-input .q-field__input::placeholder) {
  color: #64748b !important;
}

/* Submit Button */
.submit-btn {
  height: 44px;
  border-radius: 0.625rem !important;
  font-weight: 600 !important;
  text-transform: none !important;
  letter-spacing: 0 !important;
}

.submit-income {
  background: linear-gradient(135deg, #22c55e, #16a34a) !important;
}

.submit-expense {
  background: linear-gradient(135deg, #ef4444, #dc2626) !important;
}

/* Quick Amounts */
.quick-amounts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.quick-btn {
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 0.375rem;
  background: rgba(30, 41, 59, 0.5);
  color: #94a3b8;
  border: 1px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: all 0.2s ease;
}

.quick-btn:hover {
  background: rgba(14, 165, 233, 0.15);
  color: #38bdf8;
  border-color: rgba(14, 165, 233, 0.3);
}
</style>
