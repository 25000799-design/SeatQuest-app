import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In local development, forward /api requests to the Java backend
    // (server/) which runs on port 8080. The deployed frontend instead
    // calls the backend directly via VITE_API_BASE (see src/lib/apiBase.ts).
    proxy: {
      '^/api/': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
