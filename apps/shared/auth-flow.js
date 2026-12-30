// Only fixed same-site return paths are accepted; no open redirects.
export const safeAuthReturn = value => ['/checkout', '/cart', '/orders', '/account'].includes(value) ? value : '/account';
export function authReturnFor(route) {
  const [pathname, query = ''] = String(route || '/').split('?');
  if (['/login', '/signup', '/forgot-password'].includes(pathname)) return safeAuthReturn(new URLSearchParams(query).get('return'));
  return safeAuthReturn(pathname);
}
export function authPagePath(mode, returnTo) {
  const page = ['login', 'signup', 'forgot-password'].includes(mode) ? mode : 'login';
  return '/' + page + '?return=' + encodeURIComponent(safeAuthReturn(returnTo));
}
