import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'offline-sample',
      configureServer(server) {
        if (!process.env.USE_GATEWAY)
          server.middlewares.use('/api/', (req, res) => {
            res.setHeader('Content-Type', 'application/json')
            if (!req.url?.endsWith('/session')) res.statusCode = 503
            res.end(JSON.stringify({ configured: false, connected: false, writesEnabled: false }))
          })
      },
    },
  ],
  server: {
    port: 5173,
    strictPort: true,
    proxy: process.env.USE_GATEWAY ? { '/api': 'http://127.0.0.1:4100' } : undefined,
  },
  test: { include: ['**/*.test.ts'], exclude: ['node_modules/**', 'dist/**'], maxWorkers: 3 },
})
