/* ============================================================
   apiBase — the root URL for every backend call.

   - Locally: '' (relative paths) → Vite forwards /api to the
     Java backend on localhost:8080. Same-machine, no config.
   - Deployed: set VITE_API_BASE to a public tunnel URL that
     forwards to the machine running the Java backend, e.g.
     VITE_API_BASE=https://my-tunnel.example.trycloudflare.com
     (must include https:// and NO trailing slash).
   ============================================================ */
const RAW_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.trim() ?? ''

export const API_BASE = RAW_BASE.replace(/\/+$/, '')

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`
}
