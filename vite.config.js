import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Après le build : liste tous les fichiers de dist/ dans sw.js (mise en cache dès l'installation)
// et donne au cache une version = empreinte du contenu (chaque mise en ligne remplace l'ancien cache).
function precache() {
  return {
    name: 'precache',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve('dist'), swFile = path.join(dist, 'sw.js');
      if (!fs.existsSync(swFile)) return;
      const fichiers = [], h = crypto.createHash('sha1');
      const parcourir = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) return parcourir(p);
        const rel = path.relative(dist, p).split(path.sep).join('/');
        if (rel === 'sw.js' || rel.endsWith('.map')) return;
        fichiers.push('./' + rel); h.update(rel).update(fs.readFileSync(p));
      });
      parcourir(dist);
      fichiers.sort();
      const sw = fs.readFileSync(swFile, 'utf8')
        .replace("const VERSION = 'comptoir-dev';", `const VERSION = 'comptoir-${h.digest('hex').slice(0, 10)}';`)
        .replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify(['./', ...fichiers])};`);
      fs.writeFileSync(swFile, sw);
      console.log(`sw.js : ${fichiers.length} fichiers mis en cache à l'installation`);
    }
  };
}

// base: './' → le site fonctionne aussi dans un sous-dossier (OVH, GitHub Pages…)
export default defineConfig({
  plugins: [react(), precache()],
  base: './',
  build: { chunkSizeWarningLimit: 2000, rollupOptions: { output: { manualChunks: { three: ['three'] } } } },
  port: 3001
});
