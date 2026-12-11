import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' → le site fonctionne aussi dans un sous-dossier (OVH, GitHub Pages…)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 2000 }
});
