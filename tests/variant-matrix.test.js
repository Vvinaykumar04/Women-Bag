import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalMatrix, variantKey, groupKey } from '../apps/shared/variant-matrix.js';
const masters = {
  colors: [{
    id: 1,
    name: 'Black',
    hex: '#000000'
  }, {
    id: 2,
    name: 'Tan',
    hex: '#a4714b'
  }],
  sizes: [{
    id: 1,
    name: 'Small',
    dimensions: '20 cm'
  }, {
    id: 2,
    name: 'Large'
  }]
};
test('canonical selection generates exact independent options and gallery scopes', () => {
  let m = canonicalMatrix('both', [{
    sku: 'B-S',
    colorMasterId: 1,
    sizeMasterId: 1
  }, {
    sku: 'B-L',
    colorMasterId: 1,
    sizeMasterId: 2
  }, {
    sku: 'T-L',
    colorMasterId: 2,
    sizeMasterId: 2
  }], [{
    key: groupKey('Black'),
    sources: ['https://example.test/black.png']
  }, {
    key: groupKey('Tan'),
    sources: ['https://example.test/tan.png']
  }], masters);
  assert.equal(m.rows.length, 3);
  assert.equal(m.groups.length, 2);
  assert.equal(m.rows[0].dimensions, '20 cm');
  assert.equal(variantKey(m.rows[2].color, m.rows[2].size), variantKey('Tan', 'Large'));
  assert.equal(canonicalMatrix('size', [{
    sku: 'S',
    sizeMasterId: 1
  }, {
    sku: 'L',
    sizeMasterId: 2
  }], [], masters).groups.length, 1);
  assert.equal(canonicalMatrix('color', [{
    sku: 'B',
    colorMasterId: 1
  }, {
    sku: 'T',
    colorMasterId: 2
  }], [], masters).groups.length, 2);
  assert.equal(canonicalMatrix('none', [{
    sku: 'STD'
  }], [], masters).groups[0].key, 'all');
  assert.throws(() => canonicalMatrix('both', [{
    sku: 'A',
    colorMasterId: 1,
    sizeMasterId: 9
  }], [], masters), /master list/);
  assert.throws(() => canonicalMatrix('size', [{
    sku: 'A',
    sizeMasterId: 1
  }, {
    sku: 'B',
    sizeMasterId: 1
  }], [], masters), /unique SKU/);
  assert.throws(() => canonicalMatrix('color', [{
    sku: 'A',
    colorMasterId: 1
  }], [{
    key: 'color:tan',
    sources: []
  }], masters), /gallery/);
});
import { directGallery, validateImageSources, mergeGalleryMedia, gallerySources, videoSource } from '../apps/shared/content.js';
test('six image slots plus optional video, preserve video and images independently', () => {
  const sources = Array.from({
      length: 6
    }, (_, i) => 'https://example.test/image' + i + '.webp'),
    url = 'https://example.test/video.mp4';
  assert.equal(validateImageSources(sources), '');
  assert.ok(validateImageSources([...sources, sources[0]]));
  assert.ok(validateImageSources(['', sources[1]]));
  const images = directGallery(sources);
  assert.equal(images.length, 6);
  assert.deepEqual(gallerySources(images), sources);
  const media = mergeGalleryMedia(images, {
    video: url
  });
  assert.equal(media.length, 7);
  assert.equal(media[6].type, 'video');
  assert.equal(mergeGalleryMedia(media, {
    sources: [sources[0]]
  }).at(-1).asset, url);
  assert.equal(mergeGalleryMedia(media, {
    video: ''
  }).length, 6);
  assert.equal(videoSource('javascript:alert(1)'), '');
  assert.throws(() => canonicalMatrix('none', [{
    sku: 'STD'
  }], [{
    key: 'all',
    sources: [sources[0]],
    video: 'javascript:alert(1)'
  }], masters), /valid product video/);
});
