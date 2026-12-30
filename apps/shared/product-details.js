// Flexible product metadata shared by the two React apps and catalog backend.
// Values are rendered as text, never executable HTML.
const reserved = new Set(['__proto__', 'prototype', 'constructor']);
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const fail = message => {
  throw Error(message);
};
const labelKey = s => String(s).trim().toLowerCase();
const scalar = (v, label) => {
  if (v === null) return null;
  if (typeof v === 'string') {
    if (v.length > 600) fail(label + ' exceeds 600 characters.');
    return v.trim();
  }
  if (typeof v === 'number' && Number.isFinite(v) || typeof v === 'boolean') return v;
  fail(label + ' must be text, a number, a boolean, or null.');
};
export function validateProductDetails(input) {
  if (typeof input === 'string') {
    if (!input.trim()) return {};
    if (input.length > 16000) fail('Product details JSON is too large.');
    try {
      input = JSON.parse(input);
    } catch {
      fail('Invalid JSON. Check the quotes, commas and brackets.');
    }
  }
  if (input == null) return {};
  if (!object(input)) fail('Use a JSON object, not an array or plain text.');
  if (Object.keys(input).some(k => !['details', 'about'].includes(k))) fail('Use the two top-level keys "details" and "about". Add custom labels inside "details".');
  const result = {};
  if ('details' in input) {
    if (!object(input.details)) fail('"details" must be an object with label/value pairs.');
    let rows = Object.entries(input.details);
    if (rows.length > 40) fail('Use at most 40 detail rows.');
    const seen = new Set();
    result.details = Object.fromEntries(rows.map(([key, v]) => {
      const label = key.trim(),
        norm = labelKey(label);
      if (!label || label.length > 80 || reserved.has(norm) || seen.has(norm)) fail('Use distinct, non-empty detail labels of up to 80 characters.');
      seen.add(norm);
      if (Array.isArray(v)) {
        if (!v.length || v.length > 20) fail(label + ' must contain 1–20 values.');
        return [label, v.map(x => {
          if (x === null) fail(label + ' list values cannot be null.');
          return scalar(x, label);
        })];
      }
      return [label, scalar(v, label)];
    }));
  }
  if ('about' in input) {
    const value = input.about;
    if (typeof value === 'string') {
      if (value.length > 3000) fail('About text is limited to 3000 characters.');
      result.about = value.trim();
    } else if (Array.isArray(value)) {
      if (value.length > 15 || value.some(x => typeof x !== 'string' || !x.trim() || x.length > 500)) fail('About bullets must contain up to 15 non-empty text items of 500 characters each.');
      result.about = value.map(x => x.trim());
    } else if (value === null) result.about = null;else fail('"about" must be text, a list of text bullets, or null.');
  }
  if (JSON.stringify(result).length > 16000) fail('Product details JSON is too large.');
  return result;
}
export function readProductDetails(raw) {
  try {
    return validateProductDetails(raw);
  } catch {
    return {};
  }
}
export function formatDetailValue(value) {
  return Array.isArray(value) ? value.map(formatDetailValue).join(', ') : typeof value === 'boolean' ? value ? 'Yes' : 'No' : String(value ?? '');
}
export function productDetailsFor(product, variant) {
  const rows = new Map();
  const put = (label, value) => {
    const key = labelKey(label);
    if (value === null || value === undefined || value === '') rows.delete(key);else {
      const prev = rows.get(key);
      rows.set(key, {
        label: prev?.label || label,
        value: formatDetailValue(value)
      });
    }
  };
  put('Style', product?.category);
  put('Color', variant?.color);
  put('Size', variant?.size);
  put('Dimensions', variant?.dimensions);
  put('Finish', product?.material);
  const shared = readProductDetails(product?.productDetails),
    own = readProductDetails(variant?.productDetails);
  for (const layer of [shared, own]) for (const [k, v] of Object.entries(layer.details || {})) put(k, v);
  // Real selectable options remain authoritative. For a standard product, JSON may provide descriptive color or size.
  if (product?.category) put('Style', product.category);
  if (variant?.color) put('Color', variant.color);
  if (variant?.size) put('Size', variant.size);
  const about = 'about' in own ? own.about : 'about' in shared ? shared.about : product?.description || '';
  return {
    rows: [...rows.values()],
    about
  };
}
export const sampleProductDetails = {
  details: {
    Material: 'Vegan leather',
    Finish: 'Matte textured finish',
    Capacity: '5 L',
    Compartments: 3,
    Closure: 'Zip',
    Care: 'Wipe with a dry cloth'
  },
  about: ['Thoughtfully arranged compartments.', 'Designed for everyday use.']
};
export const sampleVariantDetails = {
  details: {
    Dimensions: '30 × 23 × 12 cm',
    Finish: 'Pebbled finish',
    Weight: '450 g'
  },
  about: 'This variation has a pebbled finish and a lightweight construction.'
};
