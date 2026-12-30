function defaultVariant(p, sku) {
  return p.variants.find(v => v.id === Number(sku)) || p.variants.find(v => v.stock > 0) || p.variants[0];
}
export { defaultVariant };
