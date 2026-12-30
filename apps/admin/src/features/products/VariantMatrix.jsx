import { adminApi } from '../../../../shared/services/adminApi.js';
import { MatrixGallery } from "./MatrixGallery.jsx";
import { MatrixMasterAdd } from "./MatrixMasterAdd.jsx";
import { Notice } from "../../../../shared/ui.jsx";
import React, { useEffect, useRef, useState } from "react";
import { VariantFields } from "./VariantFields.jsx";
import { groupKey, hasColor, hasSize, variantKey } from "../../../../shared/variant-matrix.js";
import { jsonText } from "./ProductJsonEditor.jsx";
import { modeLabels } from "./variantConfig.js";
import { newVariant } from "./variantForm.js";
import { readProductDetails } from "../../../../shared/product-details.js";
function VariantMatrix({
  p,
  setP,
  original,
  cats
}) {
  const [masters, setMasters] = useState(null),
    [err, setErr] = useState('');
  const cache = useRef(new Map((original?.variants || []).map(v => [variantKey(v.color, v.size), {
    ...v,
    originalStock: v.stock,
    detailsText: jsonText(v.productDetails)
  }])));
  const suffix = useRef(Math.random().toString(36).slice(2, 7).toUpperCase());
  useEffect(() => {
    adminApi.optionMasters().then(setMasters).catch(e => setErr(e.message));
  }, []);
  const mode = p.variantMode,
    withColor = hasColor(mode),
    withSize = hasSize(mode),
    selected = p.variants || [],
    colors = p.matrixColors || [];
  function make(c, z) {
    const key = variantKey(c?.name, z?.name),
      cached = cache.current.get(key);
    if (cached) return {
      ...cached,
      active: true,
      colorMasterId: c?.id || null,
      sizeMasterId: z?.id || null
    };
    const code = String(p.name || 'PRODUCT').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'PRODUCT';
    return {
      ...newVariant(),
      color: c?.name || null,
      hex: c?.hex || null,
      colorMasterId: c?.id || null,
      size: z?.name || null,
      sizeMasterId: z?.id || null,
      dimensions: z?.dimensions || '',
      sku: 'WH-' + code + '-' + (c ? 'C' + c.id : 'N') + '-' + (z ? 'S' + z.id : 'STD') + '-' + suffix.current
    };
  }
  function toggleColor(c) {
    setP(old => {
      let has = old.matrixColors.includes(c.name);
      if (has) {
        for (const x of old.variants.filter(v => v.color === c.name)) cache.current.set(variantKey(x.color, x.size), x);
        return {
          ...old,
          matrixColors: old.matrixColors.filter(n => n !== c.name),
          variants: old.variants.filter(v => v.color !== c.name)
        };
      }
      if (mode === 'color' && old.variants.length >= 100) return old;
      return {
        ...old,
        matrixColors: [...old.matrixColors, c.name],
        variants: mode === 'color' ? [...old.variants, make(c, null)] : old.variants
      };
    });
  }
  function toggleSize(c, z) {
    const key = variantKey(c?.name, z.name);
    setP(old => {
      let found = old.variants.find(v => variantKey(v.color, v.size) === key);
      if (found) {
        cache.current.set(key, found);
        return {
          ...old,
          variants: old.variants.filter(v => variantKey(v.color, v.size) !== key)
        };
      }
      if (old.variants.length >= 100) return old;
      return {
        ...old,
        variants: [...old.variants, make(c, z)]
      };
    });
  }
  function changeMode(next) {
    if (original) return;
    cache.current.clear();
    setP(old => ({
      ...old,
      variantMode: next,
      variants: next === 'none' ? [{
        ...newVariant(),
        sku: 'WH-' + (String(old.name || 'PRODUCT').toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 30) || 'PRODUCT') + '-STD-' + suffix.current
      }] : [],
      matrixColors: [],
      groupSources: {}
    }));
  }
  const product = {
    ...p,
    productDetails: readProductDetails(p.detailsText),
    category: cats.find(c => Number(c.id) === Number(p.categoryId))?.name || p.category || ''
  };
  function gallery(c) {
    const key = groupKey(c?.name),
      label = c ? c.name + ' Images' : 'Shared Product Images',
      rep = (original?.variants || []).find(v => groupKey(v.color) === key);
    return <MatrixGallery
      key={key}
      label={label}
      group={p.groupSources[key]}
      representative={rep}
      onChange={g => setP(old => ({
      ...old,
      groupSources: {
        ...old.groupSources,
        [key]: g
      }
    }))}
    />;
  }
  function sizeList(c) {
    return <div className="matrix-size-list" role="group" aria-label={c ? c.name + ' sizes' : 'Select sizes'}>
      {masters.sizes.map(z => {
        const checked = selected.some(v => variantKey(v.color, v.size) === variantKey(c?.name, z.name));
        return <label key={z.id} className={'matrix-option ' + (checked ? 'selected' : '')}>
          <input
            type="checkbox"
            checked={checked}
            disabled={!checked && selected.length >= 100}
            onChange={() => toggleSize(c, z)}
          />
          <span>
          {z.name}
          {z.dimensions && <small>
          {z.dimensions}
        </small>}
        </span>
        </label>;
      })}
    </div>;
  }
  return <div className="variant-matrix">
    <div className="variation-mode-options">
      {Object.entries(modeLabels).map(([k, l]) => <label className={mode === k ? 'active' : ''} key={k}>
        <input
          type="radio"
          checked={mode === k}
          disabled={!!original}
          onChange={() => changeMode(k)}
        />
        <strong>
          {l}
        </strong>
      </label>)}
    </div>
    <p className="muted">
      {original ? 'Variation type stays fixed to protect existing SKU IDs. Select or remove combinations below; deselected SKUs become inactive.' : 'Select options below. Every selected combination automatically becomes one sellable SKU.'}
    </p>
{mode === 'none' && gallery(null)}
{mode !== 'none' && !masters && <div className="matrix-loading">
      <Notice message={err} />
      {!err && <p>Loading color and size master lists…</p>}
    </div>}
{masters && withColor && <section className="matrix-selector">
      <div className="row between">
        <h4>Select Colors</h4>
        <MatrixMasterAdd type="color" masters={masters} onMasters={setMasters} />
      </div>
      <div className="matrix-color-list" role="group" aria-label="Select colors">
        {masters.colors.map(c => {
          const checked = colors.includes(c.name);
          return <label key={c.id} className={'matrix-option ' + (checked ? 'selected' : '')}>
            <input
              type="checkbox"
              checked={checked}
              disabled={!checked && mode === 'color' && selected.length >= 100}
              onChange={() => toggleColor(c)}
            />
            <span className="matrix-swatch" style={{
              background: c.hex
            }} />
            <strong>
              {c.name}
            </strong>
          </label>;
        })}
      </div>
      {withSize && <MatrixMasterAdd type="size" masters={masters} onMasters={setMasters} />}
{colors.map(name => {
        const c = masters.colors.find(x => x.name === name);
        if (!c) return null;
        return <div className="matrix-color-group" key={c.id}>
          <div className="row between">
          <h4>
            <span className="matrix-swatch" style={{
                background: c.hex
              }} /> {c.name}
          </h4>
          <small>
                {selected.filter(v => v.color === c.name).length} SKU(s)</small>
        </div>
          {withSize && <>
                <p className="muted">Select every size available in {c.name}.</p>
                {sizeList(c)}
              </>}
          {gallery(c)}
        </div>;
      })}
    </section>}
{masters && mode === 'size' && <section className="matrix-selector">
      <div className="row between">
        <h4>Select Sizes</h4>
        <MatrixMasterAdd type="size" masters={masters} onMasters={setMasters} />
      </div>
      {sizeList(null)}
      {gallery(null)}
    </section>}
<div className="matrix-generated-head">
      <div>
        <h3>
          {selected.length} Generated SKU{selected.length === 1 ? '' : 's'}
        </h3>
        <p>Set price, stock and optional JSON details for each combination. Images are managed once above.</p>
      </div>
      <span>
        {selected.length}/100</span>
    </div>
    {!selected.length && <div className="matrix-empty">Choose options to generate variants.</div>}
    {selected.map((v, i) => <div className="editor-variant-card matrix-sku-card" key={variantKey(v.color, v.size)}>
      <div className="row between">
        <div className="row">
          <span className="matrix-swatch" style={{
            background: v.hex || '#eee'
          }} />
          <strong>
            {[v.color, v.size].filter(Boolean).join(' / ') || 'Standard Product'}
          </strong>
        </div>
        <small>
            {v.id ? 'Existing SKU' : 'New SKU'}
          </small>
      </div>
      <VariantFields
        v={v}
        product={product}
        mode={mode}
        matrix
        showGallery={false}
        onChange={next => setP(old => ({
        ...old,
        variants: old.variants.map((x, j) => j === i ? next : x)
      }))}
      />
    </div>)}
  </div>;
}
export { VariantMatrix };
