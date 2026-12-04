/* TEMPORARY local dev server for the /api function.
   Mimics what `vercel dev` does: serves /api/generate-question on
   port 3001 so Vite's proxy can forward to it. Deleted before commit. */
import handler from '../api/generate-question.ts'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

// load .env
const env = readFileSync(new URL('../.env', import.meta.url), 'utf8')
for (const line of env.split('\n')) {
  const m = line.match(/^([A-Z_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (url.pathname !== '/api/generate-question') {
    res.writeHead(404).end('not found')
    return
  }

  // translate Node req → web Request (what our handler expects)
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = chunks.length ? Buffer.concat(chunks).toString() : undefined

  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v)
  }

  const request = new Request('http://localhost:3001' + url.pathname, {
    method: req.method,
    headers,
    body: req.method === 'POST' ? body : undefined,
  })

  const response = await handler(request)
  const text = await response.text()
  res.writeHead(response.status, { 'Content-Type': 'application/json' })
  res.end(text)
})

server.listen(3001, () => console.log('API dev server on http://localhost:3001'))
