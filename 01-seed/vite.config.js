import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
        configure: (proxy, options) => {
          proxy.on('proxyRes', (proxyRes, req, res) => {
            if (proxyRes.statusCode === 307) {
              const redirectUrl = proxyRes.headers.location
              if (redirectUrl) {
                const newPath = redirectUrl.replace('http://localhost:8000', '')
                proxyRes.headers.location = newPath
              }
            }
          })
        }
      }
    }
  }
})
