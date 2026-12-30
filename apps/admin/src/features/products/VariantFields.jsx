import { Field } from "../../../../shared/ui.jsx";
import { ProductJsonEditor, jsonText } from "./ProductJsonEditor.jsx";
import React from "react";
import { VariantGalleryEditor } from "./VariantGalleryEditor.jsx";
import { priceInput } from "./variantForm.js";
function VariantFields({
  v,
  onChange,
  mode,
  includeOptions = true,
  product = null,
  matrix = false,
  showGallery = true
}) {
  let update = (k, val) => onChange({
    ...v,
    [k]: val
  });
  return <div className="fields variant-fields">
    {matrix ? <Field
      label="SKU"
      required
      readOnly={!!v.id}
      value={v.sku}
      onChange={e => update('sku', e.target.value)}
    /> : includeOptions && <>
      <Field
        label="SKU"
        required
        value={v.sku}
        onChange={e => update('sku', e.target.value)}
      />
      {(mode === 'color' || mode === 'both') && <>
        <Field
          label="Color Name"
          required
          value={v.color}
          onChange={e => update('color', e.target.value)}
        />
        <Field label="Color Swatch">
          <input type="color" value={v.hex || '#8d6651'} onChange={e => update('hex', e.target.value)} />
        </Field>
      </>}
      {(mode === 'size' || mode === 'both') && <>
        <Field
          label="Size Name"
          required
          value={v.size}
          onChange={e => update('size', e.target.value)}
        />
        <Field label="Dimensions" value={v.dimensions} onChange={e => update('dimensions', e.target.value)} />
      </>}
    </>}
    {showGallery && <VariantGalleryEditor v={v} onChange={onChange} />}
    <Field
      label="Price (₹)"
      type="number"
      min=".01"
      step=".01"
      required
      value={priceInput(v.pricePaise)}
      onChange={e => update('pricePaise', e.target.value === '' ? '' : Math.round(Number(e.target.value) * 100))}
    />
    <Field
      label="Compare Price (₹)"
      type="number"
      min="0"
      step=".01"
      value={priceInput(v.comparePricePaise)}
      onChange={e => update('comparePricePaise', e.target.value === '' ? '' : Math.round(Number(e.target.value) * 100))}
    />
    <Field
      label="Stock Quantity"
      type="number"
      min="0"
      required
      value={v.stock}
      onChange={e => update('stock', Number(e.target.value))}
    />
    <label className="auth-check">
      <input type="checkbox" checked={v.active !== false} onChange={e => update('active', e.target.checked)} /> Sellable / Active</label>
    {mode !== 'none' && (matrix ? <details className="matrix-json">
      <summary>Variant Details Override (JSON)</summary>
      <ProductJsonEditor
        variant
        label="Variant Details Override"
        value={v.detailsText ?? jsonText(v.productDetails)}
        onChange={text => update('detailsText', text)}
        product={product}
        sku={v}
      />
    </details> : <ProductJsonEditor
      variant
      label="Variant Details Override"
      value={v.detailsText ?? jsonText(v.productDetails)}
      onChange={text => update('detailsText', text)}
      product={product}
      sku={v}
    />)}
  </div>;
}
export { VariantFields };
