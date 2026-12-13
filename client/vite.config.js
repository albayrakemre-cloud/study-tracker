import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Development only. In production nginx does this job.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});