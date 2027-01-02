import test from 'node:test';
import assert from 'node:assert/strict';
import { storeApi } from '../apps/shared/services/storeApi.js';
import { adminApi } from '../apps/shared/services/adminApi.js';

// Verify the central clients preserve the gateway path, HTTP method, body,
// same-origin credentials and separate store/admin CSRF scope.
test('frontend API clients keep existing gateway routes and mutation contracts', async () => {
  const previous = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({
      url,
      options
    });
    return new Response(JSON.stringify(url.endsWith('/csrf') ? {
      token: 'test-csrf'
    } : {
      ok: true
    }), {
      status: 200
    });
  };
  try {
    await storeApi.products();
    await storeApi.cartItem(21, {
      method: 'PUT',
      body: {
        quantity: 2
      }
    });
    await adminApi.resource('/products/7', {
      method: 'PATCH',
      body: {
        active: false
      }
    });
    await adminApi.seoRecord('product/7', {
      method: 'PUT',
      body: {
        title: 'Test'
      }
    });
    assert.deepEqual(calls.map(c => c.url), ['/api/store/catalog/products', '/api/store/csrf', '/api/store/cart/21', '/api/admin/csrf', '/api/admin/products/7', '/api/admin/csrf', '/api/admin/seo/product/7']);
    assert.equal(calls[2].options.method, 'PUT');
    assert.equal(calls[2].options.credentials, 'same-origin');
    assert.equal(calls[2].options.headers['X-CSRF-Token'], 'test-csrf');
    assert.deepEqual(JSON.parse(calls[2].options.body), {
      quantity: 2
    });
    assert.equal(calls[4].options.method, 'PATCH');
    assert.deepEqual(JSON.parse(calls[4].options.body), {
      active: false
    });
  } finally {
    globalThis.fetch = previous;
  }
});

test('silent requests never trigger the page loader', async () => {
  const { getLoading } = await import('../apps/shared/services/api.js');
  const original = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => [] });
  try {
    const silent = storeApi.products({ silent: true });
    assert.equal(getLoading(), false);
    await silent;
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ token: 'test-csrf' }) });
    const action = storeApi.cartItem(1, { method: 'PUT', body: { quantity: 1 } });
    assert.equal(getLoading(), false);
    await action;
    const normal = storeApi.products();
    assert.equal(getLoading(), true);
    await normal;
    assert.equal(getLoading(), false);
  } finally {
    globalThis.fetch = original;
  }
});
