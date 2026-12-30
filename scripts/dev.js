import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cfg, requireConfig } from '../shared/config.js';
requireConfig();
const root = fileURLToPath(new URL('../', import.meta.url)),
  children = [],
  prod = process.argv.includes('--production');
let stopping = false;
function launch(name, args) {
  const p = spawn(process.execPath, args, {
    cwd: root,
    stdio: ['inherit', 'pipe', 'pipe'],
    env: {
      ...process.env
    },
    windowsHide: true
  });
  children.push(p);
  p.stdout.on('data', d => process.stdout.write('[' + name + '] ' + d));
  p.stderr.on('data', d => process.stderr.write('[' + name + '] ' + d));
  p.on('exit', code => {
    if (!stopping) {
      console.error(name + ' stopped (' + code + ')');
      shutdown(code || 1);
    }
  });
}
function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const p of children) p.kill();
  setTimeout(() => process.exit(code), 300).unref();
}
for (const service of ['identity', 'catalog', 'commerce', 'admin', 'gateway']) launch(service, ['services/' + service + '/index.js']);
if (!prod) {
  launch('storefront', ['node_modules/vite/bin/vite.js', '--config', 'apps/storefront/vite.config.js']);
  launch('admin-ui', ['node_modules/vite/bin/vite.js', '--config', 'apps/admin/vite.config.js']);
}
process.on('SIGINT', () => shutdown());
process.on('SIGTERM', () => shutdown());
console.log(prod ? 'Storefront: http://localhost:' + cfg.ports.gateway + ' | Admin: http://localhost:' + cfg.ports.gateway + '/admin/login' : 'Storefront: http://localhost:' + (process.env.STOREFRONT_PORT || 5173) + ' | Admin: http://localhost:' + (process.env.ADMIN_WEB_PORT || 5174) + '/admin/login');
