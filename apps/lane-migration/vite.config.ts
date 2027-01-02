import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/family/migration/',
  build: {
    outDir: '../../public/family/migration',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
  },
  server: {
    port: 5179,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/shared': 'http://127.0.0.1:3000',
      '/family': 'http://127.0.0.1:3000',
    },
  },
});
