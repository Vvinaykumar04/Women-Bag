import { validateImageSources, videoSource } from './content.js';
export const DEFAULT_COLORS = [['Black', '#292727'], ['Cognac', '#9c684a'], ['Burgundy', '#783146'], ['Ivory', '#f2e5d4'], ['Chocolate', '#60402f'], ['Olive', '#72754a'], ['Brown', '#805238'], ['Beige', '#d8c4aa'], ['White', '#f5f4ef'], ['Navy', '#253954'], ['Pink', '#df9eae'], ['Red', '#b63a43']];
export const DEFAULT_SIZES = [['Extra Small', ''], ['Small', '22 × 16 × 8 cm'], ['Medium', '30 × 23 × 12 cm'], ['Large', '36 × 28 × 14 cm'], ['Extra Large', '']];
const norm = v => String(v ?? '').trim().toLowerCase();
export const variantKey = (color, size) => JSON.stringify([norm(color), norm(size)]);
export const groupKey = color => color ? 'color:' + norm(color) : 'all';
export const hasColor = m => m === 'color' || m === 'both';
export const hasSize = m => m === 'size' || m === 'both';
export const modeNames = {
  none: 'Standard (No Variations)',
  color: 'Color Only',
  size: 'Size Only',
  both: 'Color & Size'
};
const bad = m => {
  throw Error(m);
};
export function canonicalMatrix(mode, variants, groups, masters, {
  allowEmpty = false
} = {}) {
  if (!Object.keys(modeNames).includes(mode) || !Array.isArray(variants) || variants.length > 100 || !allowEmpty && !variants.length || mode === 'none' && variants.length !== 1) bad('Select between 1 and 100 valid variations. Standard products have one SKU.');
  const cs = masters.colors || [],
    ss = masters.sizes || [],
    seen = new Set(),
    skuNames = new Set();
  const rows = variants.map(raw => {
    if (!raw || typeof raw !== 'object') bad('Invalid variant row');
    const c = hasColor(mode) ? cs.find(x => raw.colorMasterId ? Number(x.id) === Number(raw.colorMasterId) : norm(x.name) === norm(raw.color)) : null;
    const z = hasSize(mode) ? ss.find(x => raw.sizeMasterId ? Number(x.id) === Number(raw.sizeMasterId) : norm(x.name) === norm(raw.size)) : null;
    if (hasColor(mode) && !c || hasSize(mode) && !z) bad('Select colors and sizes from the option master list.');
    const row = {
      ...raw,
      color: c?.name || null,
      hex: c?.hex || null,
      colorMasterId: c?.id || null,
      size: z?.name || null,
      sizeMasterId: z?.id || null,
      dimensions: raw.dimensions || z?.dimensions || null
    };
    const key = variantKey(row.color, row.size),
      sku = norm(row.sku);
    if (!sku || seen.has(key) || skuNames.has(sku)) bad('Each selected combination must have a unique SKU.');
    seen.add(key);
    skuNames.add(sku);
    return row;
  });
  const required = new Set(rows.map(v => groupKey(v.color))),
    imageGroups = new Map();
  if (!Array.isArray(groups) || groups.length > 100) bad('Invalid image groups.');
  for (const g of groups) {
    if (!g || typeof g.key !== 'string' || !required.has(g.key) || imageGroups.has(g.key)) bad('A gallery must belong to one selected color or the common size group.');
    if (g.sources !== undefined) {
      const error = validateImageSources(g.sources);
      if (error) bad(error);
    }
    if (g.video !== undefined && (typeof g.video !== 'string' || g.video && !videoSource(g.video))) bad('Provide a valid product video.');
    imageGroups.set(g.key, g);
  }
  for (const key of required) if (!imageGroups.has(key)) imageGroups.set(key, {
    key
  });
  return {
    rows,
    groups: [...imageGroups.values()]
  };
}
