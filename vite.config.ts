import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // While developing locally, forward /api requests to our own machine
    // so the serverless function can be exercised with `vercel dev`.
    // (On Vercel, /api is handled by the platform itself — this proxy is
    // purely a local development convenience.)
    proxy: {
      // ^/api/ anchors the prefix so only real API paths are forwarded
      // (not, say, a page route like /apitest)
      '^/api/': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
