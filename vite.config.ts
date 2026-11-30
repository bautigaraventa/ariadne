/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the static build works from any host path (GitHub Pages, Netlify, a USB stick).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'jsdom', globals: true },
});
