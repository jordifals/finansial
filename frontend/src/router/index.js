import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        component: () => import('@/layouts/MainLayout.vue'),
        children: [
            {
                path: '',
                name: 'dashboard',
                component: () => import('@/pages/DashboardPage.vue'),
                meta: { title: 'Dashboard' }
            },
            {
                path: 'transaksi',
                name: 'transaksi',
                component: () => import('@/pages/TransaksiPage.vue'),
                meta: { title: 'Tambah Transaksi' }
            },
            {
                path: 'riwayat',
                name: 'riwayat',
                component: () => import('@/pages/HistoryPage.vue'),
                meta: { title: 'Riwayat Transaksi' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Update page title
router.beforeEach((to, from, next) => {
    document.title = `${to.meta.title || 'Keuangan'} | 💰 Keuangan Harian`
    next()
})

export default router
