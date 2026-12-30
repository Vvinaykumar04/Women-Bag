import test from 'node:test';
import assert from 'node:assert/strict';
import { checkVariants, normalizeVariant, totals } from '../shared/variants.js';
import { hashPassword, verifyPassword } from '../shared/password.js';
import { gallery } from '../services/catalog/repository.js';
import fs from 'node:fs';
const b = {
  sku: 'WOM-001',
  pricePaise: 429900,
  stock: 4,
  imageTile: 0,
  photoSet: 0
};
test('supports all four variation modes and exact combinations', () => {
  assert.equal(checkVariants('none', [b])[0].color, null);
  assert.equal(checkVariants('color', [{
    ...b,
    color: 'Black'
  }])[0].size, null);
  assert.equal(checkVariants('size', [{
    ...b,
    size: 'Small'
  }])[0].color, null);
  assert.equal(checkVariants('both', [{
    ...b,
    color: 'Black',
    size: 'Medium'
  }])[0].size, 'Medium');
  assert.equal(checkVariants('both', [{
    ...b,
    color: 'Black',
    size: 'Small'
  }, {
    ...b,
    sku: 'WOM-002',
    color: 'Black',
    size: 'Medium'
  }]).length, 2);
});
test('rejects wrong option types, duplicate combos, duplicates and invalid prices', () => {
  assert.throws(() => checkVariants('none', [{
    ...b,
    color: 'Black'
  }]));
  assert.throws(() => checkVariants('none', [b, {
    ...b,
    sku: 'X'
  }]));
  assert.throws(() => checkVariants('both', [{
    ...b,
    color: 'Black'
  }]));
  assert.throws(() => checkVariants('both', [{
    ...b,
    color: 'Black',
    size: 'Small'
  }, {
    ...b,
    sku: 'X',
    color: 'Black',
    size: 'Small'
  }]));
  assert.throws(() => normalizeVariant('none', {
    ...b,
    pricePaise: 0
  }));
  assert.throws(() => normalizeVariant('none', {
    ...b,
    stock: -1
  }));
});
test('integer-paise price totals discount and free shipping', () => {
  assert.deepEqual(totals([{
    pricePaise: 409900,
    quantity: 1
  }, {
    pricePaise: 449900,
    quantity: 2
  }], {
    discount_type: 'percent',
    discount_value: 10,
    min_subtotal_paise: 0
  }), {
    subtotalPaise: 1309700,
    discountPaise: 130970,
    shippingPaise: 0,
    totalPaise: 1178730
  });
  assert.equal(totals([{
    pricePaise: 200000,
    quantity: 1
  }], null).shippingPaise, 9900);
});
test('gallery has correct color-specific front, side and material views', () => {
  let imgs = gallery(0, 1);
  assert.equal(imgs[0].asset, '/assets/bags-alternate.png');
  assert.equal(imgs[1].asset, '/assets/bags-alternate-side.png');
  assert.equal(imgs[2].f, .48);
  assert.equal(gallery(5, 0)[0].col, 2);
  assert.equal(gallery(5, 0)[0].row, 1);
  for (let i of imgs) assert(fs.existsSync('public' + i.asset));
});
test('scrypt hashes are salted and verify only correct secret', async () => {
  let a = await hashPassword('ExamplePassword123!'),
    b = await hashPassword('ExamplePassword123!');
  assert.notEqual(a, b);
  assert.equal(await verifyPassword('ExamplePassword123!', a), true);
  assert.equal(await verifyPassword('wrong', a), false);
});
test('schema is non-destructive and contains independent SKU and order snapshots', () => {
  let sql = fs.readFileSync('database/migrations/002_catalog.sql', 'utf8') + fs.readFileSync('database/migrations/003_commerce.sql', 'utf8');
  assert(!/DROP\s+(DATABASE|TABLE)/i.test(sql));
  assert(sql.includes("ENUM('none','color','size','both')"));
  assert(sql.includes('UNIQUE KEY uq_wh_sku_options(product_id,option_key)'));
  assert(sql.includes('unit_price_paise'));
  assert(sql.includes('tracking_token_hash'));
});
