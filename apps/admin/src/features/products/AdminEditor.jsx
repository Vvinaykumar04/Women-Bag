import { CmsImageField } from "../../components/CmsImageField.jsx";
import { Field, Notice, Photo, cap, money } from "../../../../shared/ui.jsx";
import { ProductJsonEditor, jsonText } from "./ProductJsonEditor.jsx";
import React, { useState } from "react";
import { Status } from "../../components/Status.jsx";
import { VariantFields } from "./VariantFields.jsx";
import { VariantMatrix } from "./VariantMatrix.jsx";
import { gallerySources } from "../../../../shared/content.js";
import { initialMatrixProduct, matrixPayloadFor, newVariant, priceInput } from "./variantForm.js";
import { modeLabels } from "./variantConfig.js";
import { validateProductDetails } from "../../../../shared/product-details.js";
function AdminEditor({
  editing,
  prods,
  cats,
  orders,
  save,
  close,
  fullPage = false,
  openInventory
}) {
  let {
    type,
    value: v
  } = editing;
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const [p, setP] = useState(() => type === 'product' ? initialMatrixProduct(v, cats) : type === 'variant' ? {
    ...v,
    imageSources: gallerySources(v.images),
    detailsText: jsonText(v.productDetails)
  } : type === 'category' ? v ? {
    ...v
  } : {
    name: '',
    imageTile: 0,
    active: true
  } : type === 'coupon' ? v ? {
    ...v
  } : {
    code: '',
    discount_type: 'percent',
    discount_value: 10,
    min_subtotal_paise: 0,
    active: true
  } : type === 'variant-add' ? {
    productId: v?.id || '',
    variant: newVariant()
  } : type === 'order' ? {
    status: v.status
  } : {});
  const u = (k, val) => setP(old => ({
    ...old,
    [k]: val
  }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (type === 'product') {
        const payload = matrixPayloadFor(p);
        await save('/products' + (v ? '/' + v.id : ''), v ? 'PATCH' : 'POST', payload);
      }
      if (type === 'variant') await save('/variants/' + v.id, 'PATCH', {
        pricePaise: p.pricePaise,
        comparePricePaise: p.comparePricePaise === '' ? null : p.comparePricePaise,
        stock: p.stock,
        active: p.active,
        productDetails: validateProductDetails(p.detailsText)
      });
      if (type === 'variant-add') {
        const {
          detailsText,
          ...data
        } = p.variant;
        await save('/products/' + p.productId + '/variants', 'POST', {
          ...data,
          productDetails: validateProductDetails(detailsText)
        });
      }
      if (type === 'category') await save('/categories' + (v ? '/' + v.id : ''), v ? 'PATCH' : 'POST', p);
      if (type === 'coupon') await save('/coupons' + (v ? '/' + v.id : ''), v ? 'PATCH' : 'POST', p);
      if (type === 'order') await save('/orders/' + v.id, 'PATCH', {
        status: p.status
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  let title = type === 'product' ? v ? 'Edit Product' : 'Add New Product' : type === 'variant' ? 'Edit Product Variant' : type === 'variant-add' ? 'Add Product Variant' : type === 'category' ? v ? 'Edit Category' : 'Add Category' : type === 'coupon' ? v ? 'Edit Coupon' : 'Create Coupon' : type === 'order' ? 'Order ' + v.reference : 'Customer Profile';
  const selected = prods.find(x => x.id === Number(p.productId));
  const editorForm = <form className="editor-form" onSubmit={submit}>
 {type === 'product' && <>
      <div className="editor-section">
        <h3>Product Information</h3>
        <div className="fields">
          <Field
            label="Product Name"
            required
            value={p.name}
            onChange={e => u('name', e.target.value)}
          />
          <Field label="Category">
            <select required value={p.categoryId} onChange={e => u('categoryId', Number(e.target.value))}>
              {cats.map(c => <option key={c.id} value={c.id}>
                {c.name}
              </option>)}
            </select>
          </Field>
          <Field
            label="Material"
            required
            value={p.material}
            onChange={e => u('material', e.target.value)}
          />
          <Field label="Badge" value={p.badge || ''} onChange={e => u('badge', e.target.value)} />
          <Field label="Default Description (Optional)">
            <textarea value={p.description || ''} onChange={e => u('description', e.target.value)} />
          </Field>
          <label className="auth-check">
            <input type="checkbox" checked={p.active !== false} onChange={e => u('active', e.target.checked)} /> Active Product</label>
        </div>
      </div>
      <div className="editor-section">
        <h3>Product Details</h3>
        <ProductJsonEditor
          label="Common Product Details"
          value={p.detailsText}
          onChange={v => u('detailsText', v)}
          product={{
          ...p,
          category: cats.find(c => Number(c.id) === Number(p.categoryId))?.name || ''
        }}
        />
      </div>
      <div className="editor-section">
          <h3>Product Variation Type</h3>
          <VariantMatrix
            p={p}
            setP={setP}
            original={v}
            cats={cats}
          />
        </div>
    </>}
 {type === 'variant' && <>
      <div className="row variant-modal-head">
        <Photo image={v.images[0]} />
        <div>
          <h3>
            {v.productName}
          </h3>
          <small>
            {v.sku} · {[v.color, v.size].filter(Boolean).join(' · ') || 'Standard'}
          </small>
        </div>
      </div>
      <VariantFields
        v={p}
        onChange={setP}
        mode={v.variantMode || v.product?.variantMode}
        product={prods.find(x => Number(x.id) === Number(v.productId)) || v.product}
        includeOptions={false}
        showGallery={false}
      />
      <p className="muted">Edit shared color or product gallery from Edit Product.</p>
    </>}
 {type === 'variant-add' && <>
      <Field label="Choose Product">
        <select
          required
          value={p.productId}
          onChange={e => setP({
          productId: Number(e.target.value),
          variant: newVariant()
        })}
        >
          <option value="">Select Product</option>
          {prods.filter(x => x.variantMode !== 'none').map(x => <option key={x.id} value={x.id}>
            {x.name} · {modeLabels[x.variantMode]}
          </option>)}
        </select>
      </Field>
      {selected && selected.variantMode !== 'none' && <VariantFields
        v={p.variant}
        product={selected}
        mode={selected.variantMode}
        onChange={x => u('variant', x)}
      />}
    </>}
 {type === 'category' && <>
      <Field
        label="Category Name"
        required
        value={p.name}
        onChange={e => u('name', e.target.value)}
      />
      <CmsImageField label="Category Image" value={p.imageAsset || ''} onChange={value => u('imageAsset', value)} />
      <label className="auth-check">
        <input type="checkbox" checked={!!p.active} onChange={e => u('active', e.target.checked)} /> Active</label>
    </>}
 {type === 'coupon' && <>
      <Field
        label="Coupon Code"
        required
        value={p.code}
        onChange={e => u('code', e.target.value.toUpperCase())}
      />
      <Field label="Discount Type">
        <select
          value={p.discount_type}
          onChange={e => setP({
          ...p,
          discount_type: e.target.value,
          discount_value: e.target.value === 'percent' ? 10 : 10000
        })}
        >
          <option value="percent">Percentage</option>
          <option value="fixed">Fixed Amount</option>
        </select>
      </Field>
      <Field
        label={p.discount_type === 'percent' ? 'Percentage (%)' : 'Discount (₹)'}
        type="number"
        required
        min="1"
        max={p.discount_type === 'percent' ? 100 : 10000000}
        value={p.discount_type === 'percent' ? p.discount_value : priceInput(p.discount_value)}
        onChange={e => u('discount_value', Math.round(Number(e.target.value) * (p.discount_type === 'fixed' ? 100 : 1)))}
      />
      <Field
        label="Minimum Cart (₹)"
        type="number"
        min="0"
        value={priceInput(p.min_subtotal_paise)}
        onChange={e => u('min_subtotal_paise', Math.round(Number(e.target.value) * 100))}
      />
      <label className="auth-check">
          <input type="checkbox" checked={!!p.active} onChange={e => u('active', e.target.checked)} /> Active Coupon</label>
    </>}
 {type === 'order' && <>
      <div className="editor-section">
        <div className="row between">
          <strong>
            {v.reference}
          </strong>
          <Status s={cap(v.status)} />
        </div>
        <p>
          {v.customer.name} · {v.customer.email}
          <br />
          {v.customer.mobile}
          <br />
          {v.customer.address}, {v.customer.city} {v.customer.pin}
        </p>
        <p>Payment: {cap(v.paymentMethod)} · {cap(v.paymentStatus)}
        </p>
      </div>
      <div className="editor-section">
        <h3>Purchased Items</h3>
        {v.items.map(i => <div className="order-item-detail" key={i.skuId}>
          <div className="row">
            <Photo image={i.image} />
            <div>
              <strong>
                {i.name}
              </strong>
              <div>
                {[i.color, i.size].filter(Boolean).join(' · ') || 'Standard'} · Qty {i.quantity}
              </div>
              <small>
                {i.sku}
              </small>
            </div>
          </div>
          <strong>
            {money(i.pricePaise * i.quantity)}
          </strong>
        </div>)}
        <div className="row between">
          <span>Subtotal</span>
          <strong>
            {money(v.subtotalPaise)}
          </strong>
        </div>
        <div className="row between">
          <span>Discount</span>
          <strong>
            {money(v.discountPaise)}
          </strong>
        </div>
        <div className="row between">
          <span>Shipping</span>
          <strong>
            {money(v.shippingPaise)}
          </strong>
        </div>
        <div className="row between">
          <strong>Total</strong>
          <strong>
            {money(v.totalPaise)}
          </strong>
        </div>
      </div>
      <Field label="Fulfilment Status">
        <select value={p.status} onChange={e => u('status', e.target.value)}>
          {[v.status, ...({
            placed: ['processing'],
            processing: ['shipped'],
            shipped: ['delivered']
          }[v.status] || [])].map(x => <option key={x} value={x}>
            {cap(x)}
          </option>)}
        </select>
      </Field>
    </>}
 {type === 'customer' && <>
      <div className="row">
        <span className="avatar">
          {v.name[0]}
        </span>
        <div>
          <h3>
            {v.name}
          </h3>
          <small>
            {v.email}
          </small>
        </div>
      </div>
      <h3>Order History</h3>
      {orders.filter(o => o.customer.email === v.email).map(o => <div className="row between" key={o.id}>
        <strong>
          {o.reference}
        </strong>
        <span>
          {money(o.totalPaise)} · {cap(o.status)}
        </span>
      </div>)}
    </>}
 <Notice message={error} />
    <div className={fullPage ? 'editor-page-actions' : 'modal-actions'}>
      <button type="button" className="btn secondary" onClick={close}>
        {fullPage ? 'Cancel' : 'Close'}
      </button>
      {type !== 'customer' && <button className="btn" disabled={busy || type === 'variant-add' && (!selected || selected.variantMode === 'none')}>
        {busy ? 'Saving…' : type === 'order' ? 'Update Status' : fullPage && !v ? 'Save Product' : 'Save Changes'}
      </button>}
    </div>
  </form>;
  if (fullPage) return <section className="admin-product-page">
    {editorForm}
  </section>;
  return <div className="modal-back admin-editor-back" onClick={e => {
    if (e.target === e.currentTarget) close();
  }}>
    <div className={'modal admin-editor ' + (type === 'product' && !v ? 'wide' : '')} role="dialog" aria-modal="true">
      <div className="editor-heading">
        <div>
          <h2>
            {title}
          </h2>
          <small>Commerce Studio · Manage Store Records</small>
        </div>
        <button className="close" aria-label="Close" onClick={close}>×</button>
      </div>
      {editorForm}
    </div>
  </div>;
}
export { AdminEditor };
