import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProductDetails, productDetailsFor } from '../apps/shared/product-details.js';
const p = {
  category: 'Crossbody Bags',
  material: 'Textured Finish',
  description: 'Default description',
  productDetails: {
    details: {
      Color: 'Navy',
      Size: 'Standard',
      Finish: 'Matte',
      Compartments: 3,
      Waterproof: false,
      Features: ['Zip', 'Lining']
    },
    about: ['Shared detail one', 'Shared detail two']
  }
};
const rows = result => Object.fromEntries(result.rows.map(x => [x.label, x.value]));
test('common details render for standard product and variants inherit only applicable attributes', () => {
  let standard = productDetailsFor(p, {});
  assert.deepEqual(rows(standard), {
    Style: 'Crossbody Bags',
    Finish: 'Matte',
    Color: 'Navy',
    Size: 'Standard',
    Compartments: '3',
    Waterproof: 'No',
    Features: 'Zip, Lining'
  });
  assert.deepEqual(standard.about, p.productDetails.about);
  for (const variation of [{
    color: 'Burgundy'
  }, {
    size: 'Medium'
  }, {
    color: 'Burgundy',
    size: 'Medium'
  }]) {
    let result = productDetailsFor(p, {
        ...variation,
        productDetails: {
          details: {
            Finish: 'Pebbled',
            Weight: '450 g',
            Compartments: null
          },
          about: 'Specific SKU details'
        }
      }),
      r = rows(result);
    assert.equal(r.Color, variation.color || 'Navy');
    assert.equal(r.Size, variation.size || 'Standard');
    assert.equal(r.Finish, 'Pebbled');
    assert.equal(r.Weight, '450 g');
    assert.equal(r.Compartments, undefined);
    assert.equal(result.about, 'Specific SKU details');
  }
});
test('JSON details are validated and arbitrary attribute labels are safe plain values', () => {
  assert.deepEqual(validateProductDetails('{"details":{"New Detail":12},"about":"New copy"}'), {
    details: {
      'New Detail': 12
    },
    about: 'New copy'
  });
  assert.throws(() => validateProductDetails('{"details":{broken}}'), /Invalid JSON/);
  assert.throws(() => validateProductDetails({
    details: {
      Foo: {
        nested: 'value'
      }
    }
  }), /must be text/);
  assert.throws(() => validateProductDetails(JSON.parse('{"details":{"__proto__":"x"}}')), /distinct/);
  assert.throws(() => validateProductDetails({
    details: {
      Finish: 'one',
      finish: 'two'
    }
  }), /distinct/);
  assert.deepEqual(validateProductDetails('{}'), {});
});
