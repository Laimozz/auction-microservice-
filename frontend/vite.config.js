import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      // Proxy API → Gateway (tránh CORS khi dev)
      '/api': {
        target: 'http://localhost:18080',
        changeOrigin: true,
      },
      // Proxy WebSocket SockJS → bid-service (khi dev)
      '/ws': {
        target: 'http://localhost:18086',
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
