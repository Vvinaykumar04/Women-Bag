import React from "react";
function Options({
  p,
  v,
  onChange,
  detail = false
}) {
  if (!v) return null;
  let colors = [...new Set(p.variants.map(x => x.color).filter(Boolean))],
    sizes = [...new Set(p.variants.map(x => x.size).filter(Boolean))];
  return <div className={detail ? 'detail-variants' : 'card-variants'}>
    {colors.length > 0 && <>
      <div className="variant-color-label">Color: <strong>
          {v.color}
        </strong>
      </div>
      <div className="swatches variant-swatches" role="group" aria-label="Select color">
        {colors.map(c => {
          let a = p.variants.filter(x => x.color === c),
            next = a.find(x => x.size === v.size && x.stock > 0) || a.find(x => x.stock > 0) || a[0];
          return <button
            key={c}
            type="button"
            className={'variant-swatch ' + (v.color === c ? 'active' : '')}
            style={{
            '--swatch': a[0].hex
          }}
            title={c}
            aria-label={c}
            aria-pressed={v.color === c}
            onClick={() => onChange(next)}
          />;
        })}
      </div>
    </>}
    {sizes.length > 0 && <>
          <div className="variant-size-label">Size: <strong>
          {v.size}
        </strong>
        </div>
          <div className="size-options" role="group" aria-label="Select size">
          {sizes.map(size => {
          let x = p.variants.find(a => a.size === size && a.color === v.color);
          return <button
            key={size}
            className={'size-chip ' + (v.size === size ? 'active' : '')}
            disabled={!x || x.stock < 1}
            aria-pressed={v.size === size}
            onClick={() => onChange(x)}
          >
            {{
              Small: 'S',
              Medium: 'M',
              Large: 'L'
            }[size] || size}
          </button>;
        })}
        </div>
        </>}
    {detail && <div className="variant-dimensions">
          {v.dimensions && <span>
          {v.dimensions}
        </span>}
          <span>SKU: {v.sku}
        </span>
        </div>}
  </div>;
}
export { Options };
