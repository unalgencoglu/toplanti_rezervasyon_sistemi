import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // /api ile başlayan istekler Express sunucusuna yönlendirilir (CORS sorunu olmaz)
    proxy: {
      '/api': 'http://localhost:4500',
    },
  },
})