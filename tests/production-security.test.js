import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { spawn } from 'node:child_process';
import { configuredOrigins, mutationOriginAllowed, enforceProductionConfig, csrfToken, csrfMatches } from '../shared/security.js';
import { toBase32, fromBase32, totpAtStep, verifiedTotpStep, encryptTotp, decryptTotp } from '../shared/totp.js';
import { hashPassword, verifyPassword, isLegacyPasswordHash } from '../shared/password.js';
const origin = 'https://women.example';
const key = randomBytes(32).toString('hex'),
  mfaKey = randomBytes(32).toString('hex');
const prodEnv = {
  APP_ENV: 'production',
  PUBLIC_SITE_URL: origin,
  COOKIE_SECURE: 'true',
  INTERNAL_SERVICE_KEY: key,
  ADMIN_MFA_ENCRYPTION_KEY: mfaKey,
  DB_USER: 'women_app',
  DB_PASSWORD: randomBytes(24).toString('hex'),
  PAYMENT_MODE: 'cod_only'
};
test('production refuses insecure origin, cookies, default DB, missing MFA key and simulated payment configuration', () => {
  assert.doesNotThrow(() => enforceProductionConfig(prodEnv));
  for (const patch of [{
    PUBLIC_SITE_URL: 'http://women.example'
  }, {
    PUBLIC_SITE_URL: 'https://localhost:4300'
  }, {
    COOKIE_SECURE: 'false'
  }, {
    DB_USER: 'root'
  }, {
    DB_PASSWORD: ''
  }, {
    ADMIN_MFA_ENCRYPTION_KEY: key
  }, {
    ADMIN_MFA_ENCRYPTION_KEY: ''
  }, {
    PAYMENT_MODE: 'sandbox'
  }, {
    DB_HOST: 'db.example',
    DB_TLS: 'false'
  }]) assert.throws(() => enforceProductionConfig({
    ...prodEnv,
    ...patch
  }));
});
test('production allows exactly the configured origin; local development allows only configured loopback ports', () => {
  const origins = configuredOrigins(prodEnv);
  assert.deepEqual([...origins], [origin]);
  for (const o of ['https://evil.example', 'https://women.example.evil.example', 'https://women.example:444', 'http://women.example', 'null', 'https://user@women.example', 'https://women.example/path', 'http://localhost:4300', undefined]) assert.equal(mutationOriginAllowed({
    origin: o,
    production: true,
    origins
  }), false);
  assert(mutationOriginAllowed({
    origin,
    production: true,
    origins
  }));
  assert(!mutationOriginAllowed({
    origin,
    production: true,
    origins,
    fetchSite: 'cross-site'
  }));
  const local = configuredOrigins({
    APP_ENV: 'local',
    GATEWAY_PORT: 4300,
    STOREFRONT_PORT: 5173,
    ADMIN_WEB_PORT: 5174
  });
  assert(local.has('http://localhost:5173'));
  assert(!local.has('http://localhost:9999'));
});
test('CSRF challenge is signed, area-bound and session-bound', () => {
  const session = randomBytes(32).toString('hex'),
    another = randomBytes(32).toString('hex'),
    token = csrfToken(key, 'store', session);
  assert(csrfMatches(key, 'store', session, token));
  assert(!csrfMatches(key, 'admin', session, token));
  assert(!csrfMatches(key, 'store', another, token));
  assert(!csrfMatches(key, 'store', session, '0'.repeat(64)));
  assert(!csrfMatches(key, 'store', session, undefined));
});
test('RFC 6238 TOTP vector, authenticated encryption and user binding', () => {
  const seed = Buffer.from('12345678901234567890'),
    secret = toBase32(seed);
  assert.deepEqual(fromBase32(secret), seed);
  assert.equal(totpAtStep(secret, 1, 8), '94287082');
  assert.equal(verifiedTotpStep(secret, '287082', 59000), 1);
  assert.equal(verifiedTotpStep(secret, '000000', 59000), null);
  const encrypted = encryptTotp(secret, mfaKey, 4);
  assert.notEqual(encrypted, secret);
  assert.equal(decryptTotp(encrypted, mfaKey, 4), secret);
  assert.throws(() => decryptTotp(encrypted, mfaKey, 5));
  assert.throws(() => decryptTotp(encrypted, key, 4));
  assert.throws(() => decryptTotp(encrypted.slice(0, -2) + (encrypted.endsWith('00') ? '01' : '00'), mfaKey, 4));
});
test('new password hashes use stronger scrypt and legacy hashes remain verifiable', async () => {
  const pass = 'Test-Only-long-password-123!',
    salt = randomBytes(16).toString('hex'),
    legacy = 'scrypt$' + salt + '$' + scryptSync(pass, salt, 64).toString('hex');
  assert(isLegacyPasswordHash(legacy));
  assert(await verifyPassword(pass, legacy));
  const next = await hashPassword(pass, 12);
  assert.match(next, /^scrypt\$32768\$8\$3\$/);
  assert(await verifyPassword(pass, next));
  assert.equal(await verifyPassword('incorrect', next), false);
  assert(!isLegacyPasswordHash(next));
  assert.equal(await verifyPassword(pass, 'scrypt$garbage$garbage'), false);
});
test('real production gateway blocks cross-site, missing CSRF and guest orders without database access', async () => {
  const port = 19200 + Math.floor(Math.random() * 700),
    env = {
      ...process.env,
      ...prodEnv,
      GATEWAY_PORT: String(port),
      DB_NAME: 'women_test'
    };
  const child = spawn(process.execPath, ['services/gateway/index.js'], {
    env,
    stdio: 'ignore'
  });
  const url = 'http://127.0.0.1:' + port;
  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      try {
        if ((await fetch(url + '/health')).ok) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise(r => setTimeout(r, 100));
    }
    assert(ready, 'Gateway not ready');
    const call = (headers = {}) => fetch(url + '/api/store/checkout', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...headers
      },
      body: '{}'
    });
    for (const h of [{}, {
      Origin: 'https://evil.example'
    }, {
      Origin: 'null'
    }, {
      Origin: 'http://localhost:4300'
    }]) {
      const r = await call(h);
      assert.equal(r.status, 403);
      assert.match(await r.text(), /Origin not allowed/);
    }
    let r = await fetch(url + '/api/store/csrf', {
      headers: {
        Origin: origin
      }
    });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('cache-control'), 'no-store');
    const cookie = r.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Secure/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    assert.match(r.headers.get('strict-transport-security'), /max-age/);
    const token = (await r.json()).token,
      pair = cookie.split(';')[0];
    r = await call({
      Origin: origin,
      Cookie: pair
    });
    assert.equal(r.status, 403);
    assert.match(await r.text(), /CSRF/);
    r = await call({
      Origin: origin,
      Cookie: pair,
      'X-CSRF-Token': token
    });
    assert.equal(r.status, 401);
    assert.match(await r.text(), /log in/i);
    r = await fetch(url + '/api/admin/products', {
      method: 'POST',
      headers: {
        Origin: origin,
        Cookie: pair,
        'X-CSRF-Token': token,
        'Content-Type': 'application/json'
      },
      body: '{}'
    });
    assert.equal(r.status, 403);
    assert.match(await r.text(), /CSRF/);
    r = await fetch(url + '/api/store/checkout-capabilities');
    assert.deepEqual((await r.json()).methods, ['cod']);
  } finally {
    child.kill();
  }
});
