import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    proxy: { '/api': 'http://localhost:3002' },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react':   ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion':  ['framer-motion'],
          'vendor-table':   ['@tanstack/react-table'],
          'vendor-charts':  ['recharts'],
          'vendor-palette': ['cmdk'],
          'vendor-panels':  ['react-resizable-panels'],
        },
      },
    },
  },
});
