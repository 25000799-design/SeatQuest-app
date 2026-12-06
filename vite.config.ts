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
      // ^/api/ anchors the prefix so only real API paths are forwarded.
      // The Java backend (server/) runs on 8080; `vercel dev` (OpenAI
      // serverless function) runs on 3001. Java wins for the routes it
      // owns; everything else (e.g. /api/generate-question) falls through
      // by returning 404 — Vite tries the next proxy target only on
      // errors, so we use the bypass callback below instead.
      '^/api/': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
