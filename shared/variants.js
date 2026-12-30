import { fail, integer, string } from './http.js';
import { validateImageSources } from '../apps/shared/content.js';
import { validateProductDetails } from '../apps/shared/product-details.js';
export const MODES = ['none', 'color', 'size', 'both'];
export function normalizeVariant(mode, v) {
  if (!MODES.includes(mode)) fail(400, 'Choose a valid product variant mode.');
  const needColor = mode === 'color' || mode === 'both',
    needSize = mode === 'size' || mode === 'both';
  let color = v.color == null || v.color === '' ? null : string(v.color, 'color', 80),
    size = v.size == null || v.size === '' ? null : string(v.size, 'size', 80);
  if (!!color !== needColor || !!size !== needSize) fail(400, 'The variant must contain exactly the selected option types.');
  if (color) string(color, 'color', 80);
  if (size) string(size, 'size', 80);
  const price = integer(v.pricePaise, 'price', 1, 1000000000),
    compare = v.comparePricePaise == null || v.comparePricePaise === '' ? null : integer(v.comparePricePaise, 'compare price', price, 1000000000),
    stock = integer(v.stock, 'stock', 0, 1000000);
  const hex = needColor ? v.hex || '#777777' : null;
  if (hex && !/^#[0-9a-f]{6}$/i.test(hex)) fail(400, 'Invalid color hex');
  const imageSources = v.imageSources || [];
  const error = validateImageSources(imageSources);
  if (error || imageSources.some(x => x.length > 2048)) fail(400, error || 'Upload images before saving this variant.');
  let productDetails;
  try {
    productDetails = validateProductDetails(v.productDetails);
  } catch (e) {
    fail(400, e.message);
  }
  return {
    productDetails,
    imageSources,
    sku: string(v.sku, 'SKU', 80),
    color,
    size,
    hex,
    dimensions: v.dimensions ? string(v.dimensions, 'dimensions', 100) : null,
    pricePaise: price,
    comparePricePaise: compare,
    stock,
    active: v.active !== false,
    imageTile: integer(v.imageTile ?? 0, 'image tile', 0, 5),
    photoSet: integer(v.photoSet ?? 0, 'photo set', 0, 1)
  };
}
export function checkVariants(mode, variants) {
  if (!Array.isArray(variants) || !variants.length || variants.length > 100) fail(400, 'Add between 1 and 100 sellable variants.');
  if (mode === 'none' && variants.length !== 1) fail(400, 'A product without variations must have exactly one SKU.');
  let keys = new Set(),
    skus = new Set();
  return variants.map(v => {
    const n = normalizeVariant(mode, v),
      key = [n.color?.toLowerCase() || '', n.size?.toLowerCase() || ''].join('|');
    if (keys.has(key) || skus.has(n.sku.toLowerCase())) fail(400, 'Duplicate color/size combination or SKU.');
    keys.add(key);
    skus.add(n.sku.toLowerCase());
    return n;
  });
}
export function totals(items, coupon) {
  const subtotal = items.reduce((n, i) => n + i.pricePaise * i.quantity, 0);
  if (!Number.isSafeInteger(subtotal) || subtotal > 1000000000) fail(400, 'Order amount exceeds limit.');
  let discount = 0;
  if (coupon && subtotal >= Number(coupon.min_subtotal_paise || 0)) {
    discount = coupon.discount_type === 'percent' ? Math.round(subtotal * Number(coupon.discount_value) / 100) : Number(coupon.discount_value);
    discount = Math.max(0, Math.min(subtotal, discount));
  }
  const shipping = subtotal >= 299900 || subtotal === 0 ? 0 : 9900;
  return {
    subtotalPaise: subtotal,
    discountPaise: discount,
    shippingPaise: shipping,
    totalPaise: subtotal - discount + shipping
  };
}
