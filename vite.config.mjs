import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dev only: mimic Vercel — unknown extensionless paths get public/404.html + 404
// instead of Vite's SPA fallback to index.html
const notFoundPlugin = () => ({
  name: 'dev-404',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = (req.url || '').split('?')[0].split('#')[0];
      const last = path.split('/').pop() || '';
      const isPageRoute = !last.includes('.');
      const isInternal = path.startsWith('/@') || path.startsWith('/api')
        || path.startsWith('/node_modules') || path.startsWith('/src');
      if (req.method === 'GET' && !req.headers.upgrade && path !== '/' && isPageRoute && !isInternal) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(readFileSync(new URL('./public/404.html', import.meta.url), 'utf8'));
        return;
      }
      next();
    });
  }
});

export default defineConfig({
  plugins: [react(), tailwindcss(), notFoundPlugin()],
  build: { outDir: 'dist' },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' }
  }
});
