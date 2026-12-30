import { configuredOrigins, mutationOriginAllowed, csrfToken, csrfMatches, ensureGuest, productionHeaders, HEX_32 } from '../../shared/security.js';
import { publicSeo, installSeoRoutes } from './seo-route.js';
import express from 'express';
import { randomBytes, createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cfg } from '../../shared/config.js';
import { appFor, finish, call, fail, sha } from '../../shared/http.js';
const app = appFor('gateway', {
    internal: false
  }),
  cookieOpts = {
    httpOnly: true,
    sameSite: 'lax',
    secure: cfg.secureCookie,
    path: '/'
  };
const cookies = req => Object.fromEntries(String(req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(a => a.length === 2));
const trustedOrigins = configuredOrigins();
if (cfg.production) {
  app.set('trust proxy', 'loopback');
  app.use((req, res, next) => {
    productionHeaders(res);
    next();
  });
}
const apiArea = req => req.path.startsWith('/admin/') || req.path === '/admin' ? 'admin' : 'store';
const sessionBinding = (jar, area) => {
  const token = area === 'admin' ? jar.wh_admin_session : jar.wh_session;
  return HEX_32.test(String(token)) ? token : jar.wh_guest;
};
app.get('/api/:area/csrf', (req, res) => {
  const area = req.params.area;
  if (!['store', 'admin'].includes(area)) fail(404, 'Endpoint not found');
  if (req.headers['sec-fetch-site'] === 'cross-site' || req.headers.origin && !trustedOrigins.has(req.headers.origin)) fail(403, 'Origin not allowed');
  const jar = cookies(req);
  jar.wh_guest = ensureGuest(req, res, jar, cookieOpts);
  res.json({
    token: csrfToken(cfg.key, area, sessionBinding(jar, area))
  });
});
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!mutationOriginAllowed({
    origin,
    fetchSite: req.headers['sec-fetch-site'],
    production: cfg.production,
    origins: trustedOrigins
  })) fail(403, 'Origin not allowed');
  // Local integration scripts may omit Origin; real browser writes and all production writes require CSRF.
  if (cfg.production || origin) {
    const area = apiArea(req),
      binding = sessionBinding(cookies(req), area);
    if (!csrfMatches(cfg.key, area, binding, req.headers['x-csrf-token'])) fail(403, 'CSRF token invalid or missing');
  }
  next();
});
async function context(req, res, area = 'store') {
  const jar = cookies(req);
  let guest = ensureGuest(req, res, jar, cookieOpts);
  let token = area === 'admin' ? jar.wh_admin_session : jar.wh_session;
  let user = token ? (await call('identity', '/session', {
    method: 'POST',
    body: {
      token
    }
  })).user : null;
  if (user && user.role !== (area === 'admin' ? 'admin' : 'customer')) user = null;
  return {
    guest: 'g:' + sha(guest),
    owner: user ? 'u:' + user.id : 'g:' + sha(guest),
    user,
    token
  };
}
// Store admin uploads in a persistent project folder, independent of build output.
const mediaDir = fileURLToPath(new URL('../../uploads/', import.meta.url));
app.post('/api/admin/media', async (req, res) => {
  const c = await context(req, res, 'admin');
  if (c.user?.role !== 'admin') fail(403, 'Admin login required');
  const image = req.body?.image;
  if (typeof image !== 'string' || image.length > 160000) fail(400, 'Image is too large');
  const m = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!m) fail(400, 'Choose a valid raster image');
  const buf = Buffer.from(m[2], 'base64'),
    kind = m[1];
  const valid = kind === 'webp' ? buf.length >= 20 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP' : kind === 'png' ? buf.length >= 24 && buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) : buf.length >= 4 && buf[0] === 255 && buf[1] === 216 && buf.at(-2) === 255 && buf.at(-1) === 217;
  if (!valid) fail(400, 'Invalid image file');
  const name = createHash('sha256').update(buf).digest('hex') + '.' + kind;
  await mkdir(mediaDir, {
    recursive: true
  });
  try {
    await writeFile(path.join(mediaDir, name), buf, {
      flag: 'wx'
    });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
  res.status(201).json({
    asset: '/uploads/' + name
  });
});
app.post('/api/admin/video', async (req, res, next) => {
  const c = await context(req, res, 'admin');
  if (c.user?.role !== 'admin') fail(403, 'Admin login required');
  next();
}, express.raw({
  type: ['video/mp4', 'video/webm'],
  limit: '20mb'
}), async (req, res) => {
  const buf = req.body,
    kind = req.is('video/mp4') ? 'mp4' : req.is('video/webm') ? 'webm' : '';
  if (!Buffer.isBuffer(buf) || buf.length < 16 || !kind || !(kind === 'mp4' ? buf.toString('ascii', 4, 8) === 'ftyp' : buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])))) fail(400, 'Choose a valid MP4 or WebM video');
  const name = createHash('sha256').update(buf).digest('hex') + '.' + kind;
  await mkdir(mediaDir, {
    recursive: true
  });
  try {
    await writeFile(path.join(mediaDir, name), buf, {
      flag: 'wx'
    });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
  res.status(201).json({
    asset: '/uploads/' + name
  });
});
app.use('/uploads', express.static(mediaDir, {
  index: false,
  dotfiles: 'deny',
  fallthrough: true,
  maxAge: '1y',
  immutable: true
}));
app.use('/uploads', (req, res) => res.status(404).end());
const attempts = new Map(),
  ipAttempts = new Map(),
  accountAttempts = new Map();
function consumeAttempt(map, key, limit, now = Date.now()) {
  const windowMs = 600000;
  let x = map.get(key);
  if (!x || now - x.at > windowMs) x = {
    at: now,
    count: 0
  };
  if (!map.has(key) && map.size >= 10000) {
    for (const [k, v] of map) if (now - v.at > windowMs) map.delete(k);
    if (map.size >= 10000) fail(429, 'Authentication temporarily busy. Try again later.');
  }
  if (++x.count > limit) fail(429, 'Too many authentication attempts. Try again later.');
  map.set(key, x);
}
function loginLimit(req) {
  const ip = req.ip,
    email = String(req.body?.email || '').trim().toLowerCase().slice(0, 254);
  consumeAttempt(ipAttempts, ip, 30);
  consumeAttempt(attempts, ip + '|' + email, 10);
  if (email) consumeAttempt(accountAttempts, email, 15);
}
app.post('/api/:area/auth/:action', async (req, res) => {
  const {
    area,
    action
  } = req.params;
  if (!['store', 'admin'].includes(area) || !['login', 'signup', 'logout'].includes(action) || area === 'admin' && action === 'signup') fail(404, 'Endpoint not found');
  if (action === 'logout') {
    let c = await context(req, res, area);
    if (c.token) await call('identity', '/logout', {
      method: 'POST',
      body: {
        token: c.token
      }
    });
    res.clearCookie(area === 'admin' ? 'wh_admin_session' : 'wh_session', {
      ...cookieOpts,
      path: area === 'admin' ? '/api/admin' : '/'
    });
    if (area === 'store' && c.user) res.cookie('wh_guest', randomBytes(32).toString('hex'), {
      ...cookieOpts,
      maxAge: 30 * 86400000
    });
    return res.json({
      ok: true
    });
  }
  loginLimit(req);
  let c = await context(req, res, area);
  let r = await call('identity', '/' + action, {
    method: 'POST',
    body: {
      ...req.body,
      admin: area === 'admin'
    }
  });
  if (area === 'store' && r.user.role === 'customer') {
    await call('commerce', '/merge', {
      method: 'POST',
      body: {
        guest: c.guest,
        user: 'u:' + r.user.id
      }
    });
    res.cookie('wh_guest', randomBytes(32).toString('hex'), {
      ...cookieOpts,
      maxAge: 30 * 86400000
    });
  }
  if (c.token) await call('identity', '/logout', {
    method: 'POST',
    body: {
      token: c.token
    }
  });
  res.cookie(area === 'admin' ? 'wh_admin_session' : 'wh_session', r.token, {
    ...cookieOpts,
    path: area === 'admin' ? '/api/admin' : '/',
    ...(req.body.remember && (!cfg.production || r.user.role === 'customer') ? {
      maxAge: r.days * 86400000
    } : {})
  });
  res.json({
    user: r.user
  });
});
app.get('/api/:area/auth/me', async (req, res) => {
  let c = await context(req, res, req.params.area);
  if (req.params.area === 'admin' && c.user?.role !== 'admin') return res.json({
    user: null
  });
  res.json({
    user: c.user
  });
});
const contactAttempts = new Map();
app.post('/api/store/contact', async (req, res) => {
  const key = req.ip,
    now = Date.now();
  let item = contactAttempts.get(key);
  if (!item || now - item.at > 600000) item = {
    at: now,
    count: 0
  };
  if (++item.count > 5) fail(429, 'Too many contact messages. Try again later.');
  contactAttempts.set(key, item);
  if (contactAttempts.size > 10000) for (const [k, v] of contactAttempts) if (now - v.at > 600000) contactAttempts.delete(k);
  res.status(201).json(await call('catalog', '/contact', {
    method: 'POST',
    body: req.body
  }));
});
app.get('/api/store/seo', async (req, res) => res.json(await publicSeo()));
app.get('/api/store/checkout-capabilities', (_req, res) => res.json({
  methods: !cfg.production && cfg.paymentMode === 'sandbox' ? ['cod', 'upi', 'card', 'netbanking'] : ['cod'],
  sandbox: !cfg.production && cfg.paymentMode === 'sandbox'
}));
app.get('/api/store/content', async (req, res) => res.json(await call('catalog', '/content')));
app.get('/api/store/catalog/:entity', async (req, res) => {
  if (!['products', 'categories'].includes(req.params.entity)) fail(404, 'Not found');
  res.json(await call('catalog', '/' + req.params.entity));
});
app.use('/api/store', async (req, res) => {
  const p = req.path,
    m = req.method;
  if (!/^\/(cart|wishlist)(\/\d+)?$/.test(p) && !/^\/(quote|checkout|orders|track)$/.test(p)) fail(404, 'Store endpoint not found');
  let c = await context(req, res);
  if ((p === '/checkout' && m === 'POST' || p === '/orders') && c.user?.role !== 'customer') fail(401, 'Please log in to complete checkout. Your bag is saved.');
  res.json(await call('commerce', p, {
    method: m,
    headers: {
      'x-owner': c.owner
    },
    body: m === 'GET' ? undefined : req.body
  }));
});
app.use('/api/admin', async (req, res) => {
  let c = await context(req, res, 'admin');
  if (c.user?.role !== 'admin') fail(403, 'Admin login required');
  res.json(await call('admin', req.path, {
    method: req.method,
    headers: {
      'x-role': 'admin'
    },
    body: req.method === 'GET' ? undefined : req.body
  }));
});
const root = fileURLToPath(new URL('../../', import.meta.url)),
  store = path.join(root, 'dist', 'storefront'),
  admin = path.join(root, 'dist', 'admin');
if (fs.existsSync(path.join(admin, 'index.html'))) {
  app.use('/admin', (req, res, next) => {
    res.set('X-Robots-Tag', 'noindex,nofollow');
    next();
  }, express.static(admin));
  app.get(/^\/admin(?:\/.*)?$/, (req, res) => res.sendFile(path.join(admin, 'index.html')));
}
if (fs.existsSync(path.join(store, 'index.html'))) {
  installSeoRoutes(app, root, store, express);
}
finish(app, 'gateway', cfg.ports.gateway);
