import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
test('gateway and commerce reject guest order submissions before touching MySQL', async () => {
  const base = 18000 + Math.floor(Math.random() * 1000),
    key = randomBytes(32).toString('hex'),
    env = {
      ...process.env,
      INTERNAL_SERVICE_KEY: key,
      DB_NAME: 'women_test',
      GATEWAY_PORT: String(base),
      COMMERCE_PORT: String(base + 1)
    },
    children = [];
  try {
    for (const n of ['gateway', 'commerce']) children.push(spawn(process.execPath, ['services/' + n + '/index.js'], {
      env,
      stdio: 'ignore'
    }));
    for (const port of [base, base + 1]) {
      let ready = false;
      for (let i = 0; i < 40; i++) {
        try {
          const res = await fetch('http://127.0.0.1:' + port + '/health');
          if (res.ok) {
            ready = true;
            break;
          }
        } catch {}
        await new Promise(r => setTimeout(r, 100));
      }
      assert(ready, 'Service health unavailable');
    }
    let r = await fetch('http://127.0.0.1:' + base + '/api/store/checkout', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: '{}'
    });
    assert.equal(r.status, 401);
    assert.match(await r.text(), /log in/i);
    r = await fetch('http://127.0.0.1:' + (base + 1) + '/checkout', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-service-key': key,
        'x-owner': 'g:' + 'a'.repeat(64)
      },
      body: '{}'
    });
    assert.equal(r.status, 401);
    assert.match(await r.text(), /log in/i);
  } finally {
    children.forEach(c => c.kill());
  }
});
