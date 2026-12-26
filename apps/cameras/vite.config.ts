import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/cameras/',
  build: {
    outDir: '../../public/cameras',
    emptyOutDir: true,
    // MapLibre alone is about 1 MB; the page is nothing without it, so there is no point splitting it.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    port: 5176,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/shared': 'http://127.0.0.1:3000',
    },
  },
});
