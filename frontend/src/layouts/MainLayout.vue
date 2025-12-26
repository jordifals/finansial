<template>
  <q-layout view="lHh Lpr lFf">
    <!-- Header -->
    <q-header class="header-glass">
      <q-toolbar class="px-4">
        <q-btn
          flat
          dense
          round
          icon="menu"
          class="lg:hidden text-white"
          @click="toggleLeftDrawer"
        />
        
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-purple-600 flex items-center justify-center">
            <span class="text-lg">💰</span>
          </div>
          <div class="hidden sm:block">
            <span class="font-bold text-white">Keuangan</span>
            <span class="font-bold gradient-text">Harian</span>
          </div>
        </div>
        
        <q-space />
        
        <div class="text-right hidden sm:block">
          <div class="text-xs text-slate-400">{{ currentDate }}</div>
        </div>
      </q-toolbar>
    </q-header>

    <!-- Sidebar Navigation -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="260"
      :breakpoint="1024"
      class="sidebar"
    >
      <!-- Logo Section -->
      <div class="p-5 border-b border-white/5">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-purple-600 flex items-center justify-center shadow-lg">
            <span class="text-xl">💰</span>
          </div>
          <div>
            <div class="font-bold text-white">Keuangan <span class="gradient-text">Harian</span></div>
            <div class="text-[10px] text-slate-500 uppercase tracking-wider">Personal Finance</div>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <div class="p-3">
        <div class="text-[10px] text-slate-500 uppercase tracking-wider px-3 mb-2">Menu</div>
        <nav class="space-y-1">
          <router-link
            v-for="link in menuLinks"
            :key="link.to"
            :to="link.to"
            class="nav-item"
            :class="{ 'nav-active': $route.path === link.to }"
          >
            <div class="nav-icon" :style="{ background: link.color }">
              <q-icon :name="link.icon" class="text-white text-sm" />
            </div>
            <span>{{ link.label }}</span>
          </router-link>
        </nav>
      </div>

      <!-- Footer -->
      <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5">
        <div class="glass-mini p-3 rounded-xl">
          <div class="text-xs text-slate-400 mb-1">Single User App</div>
          <div class="text-[10px] text-slate-500">v1.0.0 • Vue + Quasar</div>
        </div>
      </div>
    </q-drawer>

    <!-- Main Content -->
    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const leftDrawerOpen = ref(false)

const menuLinks = [
  { 
    label: 'Dashboard', 
    icon: 'dashboard', 
    to: '/',
    color: 'linear-gradient(135deg, #0ea5e9, #6366f1)'
  },
  { 
    label: 'Tambah Transaksi', 
    icon: 'add_circle', 
    to: '/transaksi',
    color: 'linear-gradient(135deg, #22c55e, #14b8a6)'
  },
  { 
    label: 'Riwayat', 
    icon: 'history', 
    to: '/riwayat',
    color: 'linear-gradient(135deg, #a855f7, #ec4899)'
  }
]

const currentDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})

const toggleLeftDrawer = () => {
  leftDrawerOpen.value = !leftDrawerOpen.value
}
</script>

<style scoped>
/* Header */
.header-glass {
  background: rgba(15, 23, 42, 0.8) !important;
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

/* Sidebar */
.sidebar {
  background: linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%) !important;
  border-right: 1px solid rgba(255, 255, 255, 0.05) !important;
}

/* Navigation Items */
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  color: #94a3b8;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
}

.nav-active {
  background: rgba(14, 165, 233, 0.15) !important;
  color: #38bdf8 !important;
}

.nav-active .nav-icon {
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
}

.nav-icon {
  width: 32px;
  height: 32px;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Glass Mini */
.glass-mini {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

/* Page Transition */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>
