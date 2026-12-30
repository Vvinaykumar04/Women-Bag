import { Field, Notice, Photo, money } from "../../../../shared/ui.jsx";
import React, { useState } from "react";
import { Table } from "../../components/Table.jsx";
function OfferManager({
  prods,
  cats,
  save
}) {
  const [selected, setSelected] = useState([]),
    [percent, setPercent] = useState('10'),
    [query, setQuery] = useState(''),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState('');
  const eligible = prods.filter(p => p.active && cats.some(c => Number(c.id) === Number(p.categoryId) && c.active)).flatMap(p => p.variants.filter(v => v.active).map(v => ({
    ...v,
    product: p
  })));
  const idSet = new Set(eligible.map(v => v.id)),
    ids = selected.filter(id => idSet.has(id)),
    chosen = eligible.filter(v => ids.includes(v.id)),
    discount = Number(percent),
    valid = Number.isInteger(discount) && discount >= 1 && discount <= 90;
  const base = v => Math.max(v.pricePaise, v.comparePricePaise || 0),
    sale = v => Math.max(1, Math.floor(base(v) * (100 - discount) / 100));
  const offers = prods.flatMap(p => p.variants.filter(v => v.comparePricePaise > v.pricePaise).map(v => ({
    ...v,
    product: p
  })));
  const toggle = items => setSelected(old => items.every(id => old.includes(id)) ? old.filter(id => !items.includes(id)) : [...new Set([...old, ...items])]);
  async function submit(mode, skuIds) {
    setBusy(true);
    setErr('');
    try {
      await save('/offers', 'POST', {
        skuIds,
        mode,
        ...(mode === 'apply' ? {
          discountPercent: discount
        } : {})
      });
      if (mode === 'apply') setSelected([]);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <>
    <div className="offer-editor">
      <section className="editor-section">
        <h3>Choose Products For Your Offer</h3>
        <p className="muted">Pick an entire product or expand it to select individual sellable SKUs. Only selected variants will receive this discount.</p>
        <Field
          label="Search Products"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by name or category"
        />
        <div className="row between" style={{
          marginTop: 10
        }}>
          <strong>
            {ids.length} Selected Variants</strong>
          <div className="row">
            <button type="button" className="text-btn" onClick={() => setSelected(eligible.map(v => v.id))}>Select All</button>
            <button type="button" className="text-btn" onClick={() => setSelected([])}>Clear</button>
          </div>
        </div>
        <div className="offer-selector">
          {prods.filter(p => (p.name + ' ' + p.category).toLowerCase().includes(query.toLowerCase())).map(p => {
            const vv = eligible.filter(v => v.productId === p.id),
              selectedCount = vv.filter(v => ids.includes(v.id)).length;
            return <div className="offer-product" key={p.id}>
              <label className="offer-product-summary">
              <input
                type="checkbox"
                checked={vv.length > 0 && selectedCount === vv.length}
                disabled={!vv.length}
                onChange={() => toggle(vv.map(v => v.id))}
              />
              <Photo image={p.variants[0]?.images[0]} />
              <div className="offer-product-name">
                <strong>
                  {p.name}
                </strong>
                <small>
                  {p.category} · {vv.length} eligible variant{vv.length === 1 ? '' : 's'}
                </small>
              </div>
              <span className="offer-product-status">
                {selectedCount}/{vv.length}
              </span>
            </label>
              {vv.length > 0 && <details>
              <summary>Choose Specific Variants</summary>
              {vv.map(v => <label className="offer-sku-row" key={v.id}>
                <input type="checkbox" checked={ids.includes(v.id)} onChange={() => toggle([v.id])} />
                <span>
                  {[v.color, v.size].filter(Boolean).join(' · ') || 'Standard'}
                  <small>
                    {v.sku}
                  </small>
                </span>
                <strong>
                  {money(base(v))}
                </strong>
              </label>)}
            </details>}
            </div>;
          })}
        </div>
      </section>
      <section className="editor-section offer-summary">
            <h3>Offer Details</h3>
            <div className="offer-discount-input">
            <Field
              label="Discount Percentage (%)"
              type="number"
              min="1"
              max="90"
              required
              value={percent}
              onChange={e => setPercent(e.target.value)}
            />
          </div>
            <div className="offer-discount">
            <strong>
            {valid ? discount : 0}% Off</strong>
            <br />
            <small>
            {chosen.length} selected SKUs · shown automatically on the storefront Offers page.</small>
          </div>
            <div className="offer-preview-scroll">
            {chosen.map(v => <div className="offer-preview-row" key={v.id}>
            <span>
              {v.product.name}
              <small>
                {[v.color, v.size].filter(Boolean).join(' · ') || 'Standard'}
              </small>
            </span>
            <span>
              <s>
                {money(base(v))}
              </s>
              <br />
              <strong>
                {valid ? money(sale(v)) : '—'}
              </strong>
            </span>
          </div>)}
          </div>
            <Notice message={err} />
            <button className="btn" disabled={busy || !valid || !chosen.length} onClick={() => submit('apply', ids)}>
            {busy ? 'Saving Offer…' : 'Publish Offer'}
          </button>
            <small className="muted">Discounts are price reductions, not coupon codes. Existing stock is unchanged.</small>
          </section>
    </div>
    <Table
      title="Active Product Offers"
      headers={['Product', 'Variant / SKU', 'Original Price', 'Offer Price', 'Discount', 'Action']}
      records={offers}
      searchText={v => v.product.name + ' ' + v.sku}
      row={v => <>
            <td>
            <div className="row">
            <Photo image={v.images[0]} />
            <strong>
              {v.product.name}
            </strong>
          </div>
          </td>
            <td>
            {[v.color, v.size].filter(Boolean).join(' · ') || 'Standard'}
            <br />
            <small>
            {v.sku}
          </small>
          </td>
            <td>
            {money(v.comparePricePaise)}
          </td>
            <td>
            <strong>
            {money(v.pricePaise)}
          </strong>
          </td>
            <td>
            {Math.round(100 * (v.comparePricePaise - v.pricePaise) / v.comparePricePaise)}%</td>
            <td>
            <button className="btn secondary sm" disabled={busy} onClick={() => submit('remove', [v.id])}>Remove Offer</button>
          </td>
          </>}
    />
  </>;
}
export { OfferManager };
