import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/family/constellation/',
  build: {
    outDir: '../../public/family/constellation',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
  server: {
    port: 5180,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/shared': 'http://127.0.0.1:3000',
      '/family': 'http://127.0.0.1:3000',
    },
  },
});
