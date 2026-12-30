import { gallerySources, validateImageSources } from "../../../../shared/content.js";
import { groupKey } from "../../../../shared/variant-matrix.js";
import { jsonText } from "./ProductJsonEditor.jsx";
import { readProductDetails, validateProductDetails } from "../../../../shared/product-details.js";
const newVariant = () => ({
  sku: '',
  color: '',
  hex: '#8d6651',
  size: '',
  dimensions: '',
  pricePaise: '',
  comparePricePaise: '',
  stock: 0,
  imageTile: 0,
  photoSet: 0,
  active: true,
  detailsText: '{}'
});
const priceInput = v => v === '' || v === null || v === undefined ? '' : Number(v) / 100;
function initialMatrixProduct(v, cats) {
  if (!v) return {
    name: '',
    description: '',
    detailsText: '{}',
    material: 'Textured premium finish',
    badge: '',
    categoryId: cats[0]?.id || '',
    variantMode: 'none',
    active: true,
    variants: [newVariant()],
    matrixColors: [],
    groupSources: {}
  };
  const rows = v.variantMode === 'none' ? v.variants.slice(0, 1) : v.variants.filter(x => x.active !== false);
  const groupSources = {};
  for (const item of v.variants) {
    const key = groupKey(item.color);
    if (!groupSources[key]) groupSources[key] = {
      imageSources: gallerySources(item.images),
      images: item.images,
      video: item.images?.find(x => x.type === 'video')?.asset || '',
      dirty: false
    };
  }
  return {
    ...v,
    detailsText: jsonText(v.productDetails),
    variants: rows.map(x => ({
      ...x,
      originalStock: x.stock,
      detailsText: jsonText(x.productDetails)
    })),
    matrixColors: [...new Set(rows.map(x => x.color).filter(Boolean))],
    groupSources
  };
}
function matrixPayloadFor(p) {
  if (!p.variants.length && p.variantMode !== 'none' && !p.id) throw Error('Select at least one variation.');
  if (p.variantMode === 'both' && p.matrixColors.some(c => !p.variants.some(v => v.color === c))) throw Error('Select at least one size for each selected color.');
  const keys = [...new Set(p.variants.map(v => groupKey(v.color)))];
  return {
    matrix: true,
    name: p.name,
    categoryId: p.categoryId,
    description: p.description || '',
    material: p.material,
    badge: p.badge,
    active: p.active,
    variantMode: p.variantMode,
    productDetails: validateProductDetails(p.detailsText),
    variants: p.variants.map(x => ({
      id: x.id ?? null,
      sku: x.sku,
      color: x.color || null,
      hex: x.hex || null,
      colorMasterId: x.colorMasterId || null,
      size: x.size || null,
      sizeMasterId: x.sizeMasterId || null,
      dimensions: x.dimensions || null,
      pricePaise: x.pricePaise,
      comparePricePaise: x.comparePricePaise,
      stock: x.stock,
      originalStock: x.originalStock,
      active: x.active !== false,
      productDetails: p.variantMode === 'none' ? readProductDetails(x.productDetails) : validateProductDetails(x.detailsText ?? jsonText(x.productDetails))
    })),
    imageGroups: keys.map(key => {
      const g = p.groupSources[key];
      const result = {
        key
      };
      if (g?.dirty) {
        const error = validateImageSources(g.imageSources);
        if (error) throw Error(error);
        if (!g.imageSources[0]) throw Error('Image 1 is required for each gallery.');
        result.sources = g.imageSources;
      }
      if (!g?.dirty && !g?.images?.some(x => x.type !== 'video')) throw Error('Image 1 is required for each gallery.');
      if (g?.videoDirty) result.video = g.video || '';
      return result;
    })
  };
}
export { initialMatrixProduct, matrixPayloadFor, newVariant, priceInput };
