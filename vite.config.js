import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // @ = src/ — so you can import '@/stores/auth.store' anywhere
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})