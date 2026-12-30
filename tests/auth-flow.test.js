import test from 'node:test';
import assert from 'node:assert/strict';
import { safeAuthReturn, authReturnFor, authPagePath } from '../apps/shared/auth-flow.js';
test('checkout continuation survives login, signup, refresh and forgot password navigation', () => {
  assert.equal(authReturnFor('/checkout'), '/checkout');
  const login = authPagePath('login', authReturnFor('/checkout'));
  assert.equal(login, '/login?return=%2Fcheckout');
  const signup = authPagePath('signup', authReturnFor(login));
  assert.equal(signup, '/signup?return=%2Fcheckout');
  assert.equal(authReturnFor(signup), '/checkout');
  assert.equal(authReturnFor(authPagePath('forgot-password', authReturnFor(signup))), '/checkout');
  assert.equal(authReturnFor('/login?return=%2Fcart'), '/cart');
});
test('auth continuation rejects external, malformed and unapproved paths', () => {
  for (const value of ['https://example.com', '//example.com', '/admin', '/checkout?redirect=x', 'javascript:alert(1)']) assert.equal(safeAuthReturn(value), '/account');
  assert.equal(authReturnFor('/login?return=https%3A%2F%2Fexample.com'), '/account');
  assert.equal(authPagePath('anything', '/account'), '/login?return=%2Faccount');
});
