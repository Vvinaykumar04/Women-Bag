import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { cfg } from '../../shared/config.js';
const root = fileURLToPath(new URL('./', import.meta.url));
export default defineConfig({
  root,
  publicDir: fileURLToPath(new URL('../../public', import.meta.url)),
  server: {
    host: '127.0.0.1',
    port: Number(process.env.STOREFRONT_PORT || 5173),
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:' + cfg.ports.gateway,
      '/uploads': 'http://127.0.0.1:' + cfg.ports.gateway
    }
  },
  build: {
    outDir: fileURLToPath(new URL('../../dist/storefront', import.meta.url)),
    emptyOutDir: true
  }
});
