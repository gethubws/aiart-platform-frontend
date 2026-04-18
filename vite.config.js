import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // 开发时代理 API 请求到后端，避免 CORS
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        // 注意：后端已经有 /api 前缀，所以不需要 rewrite
        // 前端请求 /api/xxx，代理到 http://localhost:8080/api/xxx
      }
    }
  }
})