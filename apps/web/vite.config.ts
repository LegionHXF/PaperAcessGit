import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      // 开发时把接口和 WebSocket 转发到本地后端
      '/api': 'http://localhost:8787',
      '/ws': { target: 'ws://localhost:8787', ws: true },
    },
  },
  build: {
    target: 'es2020',
    // 首屏预算见技术方案第 1 节：< 1.5 MB
    chunkSizeWarningLimit: 800,
  },
});
