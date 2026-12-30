import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultContent, normalizeContent } from '../apps/shared/content.js';
test('existing homepage renders Style Notes before Manufacturing Process', () => {
  const legacy = structuredClone(defaultContent);
  legacy.home = legacy.home.filter(x => x.key !== 'journal');
  const updated = normalizeContent(legacy).home;
  assert.equal(updated.findIndex(x => x.key === 'journal') + 1, updated.findIndex(x => x.key === 'craft'));
  assert.deepEqual(updated.filter(x => x.key !== 'journal').map(x => x.key), legacy.home.map(x => x.key));
});
test('administrator may reorder or hide Style Notes independently', () => {
  const draft = structuredClone(defaultContent),
    i = draft.home.findIndex(x => x.key === 'journal');
  let [section] = draft.home.splice(i, 1);
  section.enabled = false;
  section.button = 'Discover Articles';
  draft.home.splice(2, 0, section);
  const updated = normalizeContent(draft).home;
  assert.equal(updated[2].key, 'journal');
  assert.equal(updated[2].enabled, false);
  assert.equal(updated[2].button, 'Discover Articles');
});
