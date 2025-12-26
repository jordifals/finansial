import { createApp } from 'vue'
import { Quasar, Notify, Dialog } from 'quasar'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// Import Quasar css
import '@quasar/extras/material-icons/material-icons.css'
import 'quasar/src/css/index.sass'

// Import Element Plus css
import 'element-plus/dist/index.css'

// Import our styles
import './assets/main.css'

import App from './App.vue'
import router from './router'

const app = createApp(App)

// Register Element Plus icons
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

app.use(router)
app.use(Quasar, {
    plugins: { Notify, Dialog },
    config: {
        brand: {
            primary: '#0ea5e9',
            secondary: '#d946ef',
            accent: '#9333ea',
            dark: '#1d1d1d',
            positive: '#22c55e',
            negative: '#ef4444',
            info: '#3b82f6',
            warning: '#f59e0b'
        }
    }
})
app.use(ElementPlus)

app.mount('#app')
