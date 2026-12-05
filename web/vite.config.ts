/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The Go backend (backend/) serves the API. In dev, proxy /api to it so the
// browser talks to a single origin and no CORS setup is needed.
const API_TARGET = process.env.VITE_API_TARGET ?? 'http://localhost:3000';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
    },
  },
  build: {
    // The lazily loaded 3D viewer chunk (three.js + drei + postprocessing)
    // is ~335 kB gzipped; it never blocks first paint.
    chunkSizeWarningLimit: 1400,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
