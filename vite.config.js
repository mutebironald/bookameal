import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development the Flask API runs on :5001 (macOS uses :5000 for AirPlay); proxy /api so no CORS setup is needed.
    proxy: { '/api': process.env.API_PROXY_TARGET || 'http://localhost:5001' }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
    coverage: { include: ['src/**/*.{js,jsx}'], exclude: ['src/main.jsx', 'src/test/**'] }
  }
});
