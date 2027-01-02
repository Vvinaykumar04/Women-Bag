async function csrfHeaders(path, contentType = 'application/json') {
  const area = path.startsWith('/admin/') ? 'admin' : 'store';
  const r = await fetch('/api/' + area + '/csrf', {
      credentials: 'same-origin',
      cache: 'no-store'
    }),
    j = await r.json().catch(() => ({}));
  if (!r.ok || typeof j.token !== 'string') throw Object.assign(Error('Could not establish a secure request session. Please refresh.'), {
    status: r.status
  });
  return {
    'Content-Type': contentType,
    'X-CSRF-Token': j.token
  };
}
const transport = async (path, {
  method = 'GET',
  body,
  signal
} = {}) => {
  const mutate = !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
  for (let attempt = 0; attempt < 2; attempt++) {
    const headers = mutate ? await csrfHeaders(path) : {
      'Content-Type': 'application/json'
    };
    let r = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers,
      ...(body !== undefined ? {
        body: JSON.stringify(body)
      } : {}),
      signal
    });
    let j = await r.json().catch(() => ({
      error: 'Invalid API response'
    }));
    if (mutate && attempt === 0 && r.status === 403 && j.error === 'CSRF token invalid or missing') continue;
    if (!r.ok) throw Object.assign(Error(j.error || 'Request failed'), {
      status: r.status
    });
    return j;
  }
};
let requests = 0;
const loadingListeners = new Set();
const loadingSubscribe = fn => {
    loadingListeners.add(fn);
    return () => loadingListeners.delete(fn);
  },
  getLoading = () => requests > 0;
const notifyLoading = () => {
  for (const fn of loadingListeners) fn();
};
// The page loader is only for page data that has not arrived yet. Silent requests
// and storefront actions (bag, wishlist, forms) show progress on their own controls.
async function api(path, { silent = false, ...options } = {}) {
  const storeAction = path.startsWith('/store/') && (options.method || 'GET').toUpperCase() !== 'GET';
  if (silent || storeAction) return transport(path, options);
  ++requests;
  notifyLoading();
  try {
    return await transport(path, options);
  } finally {
    requests = Math.max(0, requests - 1);
    notifyLoading();
  }
}
export { api, csrfHeaders, getLoading, loadingSubscribe };
