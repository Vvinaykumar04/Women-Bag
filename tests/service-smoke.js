import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
const base = 14000 + Math.floor(Math.random() * 2000),
  names = ['gateway', 'identity', 'catalog', 'commerce', 'admin'],
  env = {
    ...process.env,
    INTERNAL_SERVICE_KEY: randomBytes(32).toString('hex'),
    DB_NAME: 'women_test',
    ...Object.fromEntries(names.map((n, i) => [n.toUpperCase() + '_PORT', String(base + i)]))
  },
  children = [];
try {
  for (let n of names) {
    children.push(spawn(process.execPath, ['services/' + n + '/index.js'], {
      env,
      stdio: ['ignore', 'pipe', 'pipe']
    }));
  }
  for (let i = 0; i < names.length; i++) {
    let ok = false;
    for (let j = 0; j < 40; j++) {
      try {
        let r = await fetch('http://127.0.0.1:' + (base + i) + '/health');
        if (r.ok) {
          ok = true;
          break;
        }
      } catch {}
      await new Promise(r => setTimeout(r, 150));
    }
    assert(ok, names[i] + ' unavailable');
  }
  for (let [p, c] of [['/admin/login', 200], ['/admin/theme.css', 200], ['/', 200], ['/login', 200], ['/signup', 200], ['/product/the-atelier-tote', 200], ['/api/admin/products', 403], ['/api/admin/auth/me', 200]]) {
    let r = await fetch('http://127.0.0.1:' + base + p);
    assert.equal(r.status, c, p);
  }
  assert.equal((await fetch('http://127.0.0.1:' + (base + 2) + '/products')).status, 401);
  assert.equal((await fetch('http://127.0.0.1:' + (base + 4) + '/dashboard', {
    headers: {
      'x-service-key': env.INTERNAL_SERVICE_KEY,
      'x-role': 'customer'
    }
  })).status, 403);
  console.log('PASS: 5 independent services, admin/customer routes, static assets, admin role and internal service key protection. No database writes.');
} finally {
  for (let c of children) c.kill();
}
