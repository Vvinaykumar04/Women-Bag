
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const gatewayPort = Number(process.env.GATEWAY_PORT || 4300);

export default defineConfig({
  root,

  publicDir: fileURLToPath(
    new URL('../../public', import.meta.url)
  ),

  server: {
    host: '127.0.0.1',
    port: Number(process.env.STOREFRONT_PORT || 5173),
    strictPort: true,

    proxy: {
      '/api': 'http://127.0.0.1:' + gatewayPort,
      '/uploads': 'http://127.0.0.1:' + gatewayPort
    }
  },

  build: {
    outDir: fileURLToPath(
      new URL('../../dist/storefront', import.meta.url)
    ),
    emptyOutDir: true
  }
});
