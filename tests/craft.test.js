import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultContent, normalizeContent } from '../apps/shared/content.js';
test('existing homepage gains four manufacturing images after Style Notes', () => {
  const old = structuredClone(defaultContent);
  old.home = old.home.filter(s => s.key !== 'craft');
  const next = normalizeContent(old),
    i = next.home.findIndex(s => s.key === 'journal');
  assert.equal(next.home[i + 1].key, 'craft');
  assert.equal(next.home[i + 1].craftImages.length, 4);
  assert.deepEqual(next.home.filter(s => s.key !== 'craft').map(s => s.key), old.home.map(s => s.key));
});
test('craft section preserves edited title, body, captions, image links and visibility safely', () => {
  const draft = structuredClone(defaultContent),
    craft = draft.home.find(s => s.key === 'craft');
  craft.title = 'Our process';
  craft.subtitle = 'Artisan made';
  craft.body = 'Paragraph one.\n\nParagraph two.';
  craft.enabled = false;
  craft.craftImages[0] = {
    image: 'https://example.com/craft.webp',
    caption: 'Material selection',
    alt: 'Material swatches'
  };
  craft.craftImages[1].image = 'javascript:alert(1)';
  const out = normalizeContent(draft).home.find(s => s.key === 'craft');
  assert.equal(out.title, 'Our process');
  assert.equal(out.subtitle, 'Artisan made');
  assert.equal(out.body, craft.body);
  assert.equal(out.enabled, false);
  assert.deepEqual(out.craftImages[0], craft.craftImages[0]);
  assert.equal(out.craftImages[1].image, '/assets/craft-cutting.webp');
});
