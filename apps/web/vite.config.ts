import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5173,
    // En desarrollo, /api y /media van al Worker local (wrangler dev en :8787)
    proxy: {
      '/api': 'http://localhost:8787',
      '/media': 'http://localhost:8787',
    },
  },
  // ESTA ES LA LÍNEA MÁGICA: Le dice a Vite que busque el .env en la raíz del monorepo
  envDir: path.resolve(__dirname, '../../'),
})