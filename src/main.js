import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from '@/routers/index.js'
import App from './App.vue'
import '@/assets/style.css'

const app = createApp(App)

// Pinia — global state (token, user, wallet)
app.use(createPinia())

// Vue Router — page navigation with guards
app.use(router)

app.mount('#app')