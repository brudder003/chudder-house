import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: ['chart.js']
  }
});


