import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const BACKEND = 'http://localhost:8000'
const proxyPaths = [
  '/heal',
  '/pipeline',
  '/pipelines',
  '/kb',
  '/findings',
  '/rl',
  '/demo',
  '/health',
]
const proxy = Object.fromEntries(
  proxyPaths.map(p => [p, { target: BACKEND, changeOrigin: true, ws: false }])
)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
})
