import express from 'express';
import { timingSafeEqual, createHash } from 'node:crypto';
import { cfg, requireConfig } from './config.js';
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const fail = (status, message) => {
  throw new AppError(status, message);
};
export const sha = s => createHash('sha256').update(String(s)).digest('hex');
export function equal(a, b) {
  const x = Buffer.from(String(a || '')),
    y = Buffer.from(String(b || ''));
  return x.length === y.length && timingSafeEqual(x, y);
}
export function appFor(name, {
  internal = true
} = {}) {
  requireConfig();
  const a = express();
  a.disable('x-powered-by');
  const contentPath = name === 'gateway' ? '/api/admin/content' : ['admin', 'catalog'].includes(name) ? '/content' : null;
  const contentJson = express.json({
      limit: '2mb'
    }),
    standardJson = express.json({
      limit: '512kb'
    });
  a.use((req, res, next) => contentPath && req.method === 'PUT' && req.path === contentPath || ['gateway', 'admin', 'catalog'].includes(name) && ['POST', 'PATCH'].includes(req.method) && /^\/(?:api\/admin\/)?products(?:\/\d+)?$/.test(req.path) ? contentJson(req, res, next) : standardJson(req, res, next));
  a.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'no-store');
    next();
  });
  a.get('/health', (req, res) => res.json({
    service: name,
    status: 'ok'
  }));
  if (internal) a.use((req, res, next) => {
    if (!equal(req.headers['x-service-key'], cfg.key)) return res.status(401).json({
      error: 'Internal access only'
    });
    next();
  });
  return a;
}
export function finish(app, name, port) {
  // Handle unknown routes
  app.use((req, res) => {
    res.status(404).json({
      error: 'Endpoint not found'
    });
  });

  // Central error handler
  app.use((err, req, res, next) => {
    let status = err.status || 500;
    let message = status < 500
      ? err.message
      : 'Service error';

    if (err.code === 'ER_DUP_ENTRY') {
      status = 409;
      message = 'That record already exists.';
    }

    // Log actual database/service error in Render
    if (status >= 500) {
      console.error(`[${name}] Database/Service Error:`, {
        code: err.code,
        message: err.sqlMessage || err.message,
        sqlState: err.sqlState
      });
    }

    res.status(status).json({
      error: message
    });
  });

  const host = name === 'gateway' ? '0.0.0.0' : '127.0.0.1';

  app.listen(port, host, () => {
    console.log(`${name} listening on ${host}:${port}`);
  });
}
export async function call(service, path, {
  method = 'GET',
  body,
  headers = {}
} = {}) {
  const res = await fetch('http://127.0.0.1:' + cfg.ports[service] + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-service-key': cfg.key,
      ...headers
    },
    ...(body !== undefined ? {
      body: JSON.stringify(body)
    } : {}),
    signal: AbortSignal.timeout(12000)
  }).catch(() => fail(503, 'Service unavailable: ' + service));
  const val = await res.json().catch(() => ({
    error: 'Invalid service response'
  }));
  if (!res.ok) fail(res.status, val.error || 'Request failed');
  return val;
}
export const positive = (n, label = 'ID') => {
  if (!Number.isSafeInteger(Number(n)) || Number(n) < 1) fail(400, 'Invalid ' + label);
  return Number(n);
};
export const integer = (n, label, min = 0, max = 1000000000) => {
  if (!Number.isSafeInteger(Number(n)) || Number(n) < min || Number(n) > max) fail(400, 'Invalid ' + label);
  return Number(n);
};
export function string(s, label, max = 180, min = 1) {
  if (typeof s !== 'string' || s.trim().length < min || s.trim().length > max) fail(400, 'Invalid ' + label);
  return s.trim();
}
export const mail = s => {
  s = string(s, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) fail(400, 'Enter a valid email address.');
  return s;
};
export const slug = s => string(s, 'name', 160).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
