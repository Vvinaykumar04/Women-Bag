import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { cfg } from '../../shared/config.js';
const root = fileURLToPath(new URL('./', import.meta.url));
export default defineConfig({
  root,
  base: '/admin/',
  publicDir: fileURLToPath(new URL('../../public', import.meta.url)),
  server: {
    host: '127.0.0.1',
    port: Number(process.env.ADMIN_WEB_PORT || 5174),
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:' + cfg.ports.gateway,
      '/uploads': 'http://127.0.0.1:' + cfg.ports.gateway,
      '/assets': 'http://127.0.0.1:' + Number(process.env.STOREFRONT_PORT || 5173)
    }
  },
  build: {
    outDir: fileURLToPath(new URL('../../dist/admin', import.meta.url)),
    emptyOutDir: true
  }
});
