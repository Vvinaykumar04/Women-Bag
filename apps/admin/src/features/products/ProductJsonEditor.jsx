import { Icon, Notice } from "../../../../shared/ui.jsx";
import React from "react";
import { productDetailsFor, readProductDetails, sampleProductDetails, sampleVariantDetails, validateProductDetails } from "../../../../shared/product-details.js";
const jsonText = v => JSON.stringify(readProductDetails(v), null, 2);
function ProductJsonEditor({
  label,
  value,
  onChange,
  variant = false,
  product = null,
  sku = null
}) {
  let parsed = null,
    error = '';
  try {
    parsed = validateProductDetails(value ?? '{}');
  } catch (e) {
    error = e.message;
  }
  const example = variant ? sampleVariantDetails : sampleProductDetails;
  let preview = parsed ? variant ? productDetailsFor(product || {}, {
    ...(sku || {}),
    productDetails: parsed
  }) : productDetailsFor({
    ...product,
    productDetails: parsed
  }, sku || {}) : null;
  return <div className="product-json-editor">
    <div className="row between json-editor-head">
      <div>
        <strong>
          {label}
        </strong>
        <p className="muted">
          {variant ? 'Optional. Only entered keys override the shared product details; use null to remove an inherited row.' : 'Add any number of custom specifications and an About This Item description. All variants inherit these details.'}
        </p>
      </div>
      <div className="row json-editor-actions">
        <button className="btn secondary sm" type="button" onClick={() => onChange(JSON.stringify(example, null, 2))}>Insert Example</button>
        <button
          className="btn secondary sm"
          type="button"
          disabled={!!error}
          onClick={() => onChange(JSON.stringify(parsed, null, 2))}
        >Format JSON</button>
      </div>
    </div>
    <div className="product-json-layout">
      <label className="field">JSON Content<textarea
          className="json-input"
          spellCheck="false"
          aria-label={label + ' JSON'}
          value={value ?? '{}'}
          onChange={e => onChange(e.target.value)}
          rows={11}
          placeholder='{"details": {"Closure": "Zip"}, "about": "Product description"}'
        />
      </label>
      <div className="json-preview">
        <strong>Customer Preview</strong>
        {error ? <Notice message={error} /> : <>
          <span className="json-valid">
            <Icon name="check" /> Valid JSON</span>
          {preview.rows.length > 0 ? <dl>
            {preview.rows.map(r => <React.Fragment key={r.label}>
              <dt>
                {r.label}
              </dt>
              <dd>
                {r.value}
              </dd>
            </React.Fragment>)}
          </dl> : <small>No extra details entered.</small>}
          {preview.about && <div className="json-about">
            <strong>About This Item</strong>
            {Array.isArray(preview.about) ? <ul>
              {preview.about.map((a, i) => <li key={i}>
                {a}
              </li>)}
            </ul> : <p>
              {preview.about}
            </p>}
          </div>}
        </>}
      </div>
    </div>
    <small>Format: {"{\"details\": {\"Label\": \"Value\"}, \"about\": \"Text or bullet list\"}"} · Actual selected category, color and size are shown automatically.</small>
  </div>;
}
export { ProductJsonEditor, jsonText };
