import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultContent, normalizeContent, bannerDestination } from '../apps/shared/content.js';
test('legacy homepage adds promotional banners directly after categories without touching existing order', () => {
  const old = structuredClone(defaultContent);
  old.home = old.home.filter(s => s.key !== 'banners');
  const next = normalizeContent(old);
  const index = next.home.findIndex(s => s.key === 'categories');
  assert.equal(next.home[index + 1].key, 'banners');
  assert.equal(next.home[index + 1].banners.length, 4);
  assert.deepEqual(next.home.filter(s => s.key !== 'banners').map(s => s.key), old.home.map(s => s.key));
});
test('banner content can be changed, hidden, reordered or removed and unsafe links are rejected', () => {
  const draft = structuredClone(defaultContent),
    grid = draft.home.find(s => s.key === 'banners');
  grid.banners.reverse();
  grid.banners[0].title = 'Spring Collection';
  grid.banners[0].image = 'https://example.com/banner.webp';
  grid.banners[0].destination = '/products?category=offers';
  grid.banners[1].enabled = false;
  grid.banners[1].destination = 'javascript:alert(1)';
  grid.banners.pop();
  const next = normalizeContent(draft).home.find(s => s.key === 'banners');
  assert.equal(next.banners.length, 3);
  assert.equal(next.banners[0].title, 'Spring Collection');
  assert.equal(next.banners[0].destination, '/products?category=offers');
  assert.equal(next.banners[0].image, 'https://example.com/banner.webp');
  assert.equal(next.banners[1].enabled, false);
  assert.equal(next.banners[1].destination, '/products');
  assert.equal(bannerDestination('//malicious.example/'), ' /products'.trim());
  grid.banners = [];
  assert.deepEqual(normalizeContent(draft).home.find(s => s.key === 'banners').banners, []);
});
