import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/blacklight-studio/',
  build: {
    outDir: '../../public/blacklight-studio',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5178,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/shared': 'http://127.0.0.1:3000',
    },
  },
});
