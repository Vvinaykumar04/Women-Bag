import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
export const HEX_32 = /^[a-f0-9]{64}$/i;
export function exactOrigin(value) {
  try {
    const u = new URL(value);
    return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password && u.pathname === '/' && !u.search && !u.hash && value === u.origin ? u.origin : null;
  } catch {
    return null;
  }
}
export function configuredOrigins(env = process.env) {
  const prod = env.APP_ENV === 'production',
    origins = new Set();
  const publicOrigin = exactOrigin(env.PUBLIC_SITE_URL || '');
  if (publicOrigin) origins.add(publicOrigin);
  if (!prod) for (const host of ['localhost', '127.0.0.1']) for (const port of [env.GATEWAY_PORT || 4300, env.STOREFRONT_PORT || 5173, env.ADMIN_WEB_PORT || 5174]) origins.add('http://' + host + ':' + Number(port));
  return origins;
}
export function mutationOriginAllowed({
  origin,
  fetchSite,
  production,
  origins
}) {
  if (fetchSite === 'cross-site') return false;
  if (origin === undefined || origin === null || origin === '') return !production;
  const parsed = exactOrigin(origin);
  return !!parsed && origins.has(parsed);
}
export const csrfToken = (key, area, binding) => createHmac('sha256', key).update('women:csrf:v1:' + area + ':' + binding).digest('hex');
export function csrfMatches(key, area, binding, provided) {
  if (!HEX_32.test(String(binding)) || !HEX_32.test(String(provided))) return false;
  return timingSafeEqual(Buffer.from(csrfToken(key, area, binding), 'hex'), Buffer.from(provided, 'hex'));
}
export function ensureGuest(req, res, cookies, opts) {
  let guest = cookies.wh_guest;
  if (!HEX_32.test(String(guest))) {
    guest = randomBytes(32).toString('hex');
    res.cookie('wh_guest', guest, {
      ...opts,
      maxAge: 30 * 86400000
    });
  }
  return guest;
}
export function enforceProductionConfig(env = process.env) {
  if (env.APP_ENV !== 'production') return;
  const origin = exactOrigin(env.PUBLIC_SITE_URL || '');
  if (!origin || !origin.startsWith('https://') || /^https:\/\/(localhost|127\.0\.0\.1)(?::|$)/i.test(origin)) throw Error('Production requires PUBLIC_SITE_URL set to the exact public HTTPS origin.');
  if (env.COOKIE_SECURE !== 'true') throw Error('Production requires COOKIE_SECURE=true.');
  if (!HEX_32.test(env.INTERNAL_SERVICE_KEY || '')) throw Error('Production requires a random 32-byte hex INTERNAL_SERVICE_KEY.');
  if (!HEX_32.test(env.ADMIN_MFA_ENCRYPTION_KEY || '') || env.ADMIN_MFA_ENCRYPTION_KEY === env.INTERNAL_SERVICE_KEY) throw Error('Production requires a separate random 32-byte hex ADMIN_MFA_ENCRYPTION_KEY.');
  if (!env.DB_USER || ['root', 'admin', 'mysql'].includes(env.DB_USER.toLowerCase()) || !env.DB_PASSWORD || env.DB_PASSWORD.length < 16) throw Error('Production requires a dedicated least-privilege DB user and a strong database password.');
  if (!['127.0.0.1', 'localhost', '::1'].includes(env.DB_HOST || '127.0.0.1') && (env.DB_TLS !== 'true' || !env.DB_TLS_CA_FILE)) throw Error('Remote production MySQL requires verified TLS and a CA certificate file.');
  if (env.PAYMENT_MODE !== 'cod_only') throw Error('Production requires PAYMENT_MODE=cod_only until a real payment provider is integrated.');
}
export function productionHeaders(res) {
  res.set('Strict-Transport-Security', 'max-age=31536000');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.set('Content-Security-Policy', ["default-src 'self'", "script-src 'self' https://www.googletagmanager.com", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: https:", "media-src 'self' data: https:", "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'", "upgrade-insecure-requests"].join('; '));
}
