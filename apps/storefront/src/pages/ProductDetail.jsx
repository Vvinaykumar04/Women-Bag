import { Gallery } from "../features/catalog/Gallery.jsx";
import { Icon, Modal, money } from "../../../shared/ui.jsx";
import { Options } from "../features/catalog/VariantOptions.jsx";
import React, { useEffect, useState } from "react";
import { RelatedCarousel } from "../features/catalog/RelatedCarousel.jsx";
import { ReviewCarousel } from "../features/reviews/Testimonials.jsx";
import { defaultVariant } from "../features/catalog/variantSelection.js";
import { displayHeading } from "../../../shared/content.js";
import { groupSeo, productPath } from "../../../shared/seo.js";
import { productDetailsFor } from "../../../shared/product-details.js";
import { useShop } from "../context/ShopContext.jsx";
function ProductDetail({
  slug,
  initialSku
}) {
  const s = useShop(),
    p = s.products.find(p => p.slug === slug);
  if (!p) return <main className="empty">
    <h2>Product Not Found</h2>
    <button className="btn" onClick={() => s.browse()}>Browse Bags</button>
  </main>;
  return <ProductDetailContent key={p.id + ':' + initialSku} p={p} initialSku={initialSku} />;
}
function ProductDetailContent({
  p,
  initialSku
}) {
  const s = useShop(),
    [v, setV] = useState(() => defaultVariant(p, initialSku)),
    [qty, setQty] = useState(1),
    [pin, setPin] = useState(''),
    [pinMsg, setPinMsg] = useState(''),
    [guide, setGuide] = useState(false);
  useEffect(() => setV(old => p.variants.find(x => x.id === old?.id) || defaultVariant(p, initialSku)), [p]);
  let saved = s.wishlist.some(x => x.id === v.id),
    details = productDetailsFor(p, v);
  return <main className="wrap product-detail-page">
    <div className="breadcrumb">
      <button onClick={() => s.nav('/')}>Home</button> / <button onClick={() => s.browse()}>All Bags</button> / {p.name}
    </div>
    <div className="detail detail-layout">
      <Gallery v={v} alt={groupSeo(s.seo.records, 'product', p.id).alt} />
      <section className="product-info">
        <div className="eyebrow">WOMEN. · SIGNATURE COLLECTION</div>
        <h1>
          {displayHeading(p.name)}
        </h1>
        <p className="product-subtitle">
          {p.description || 'Refined textured finish, thoughtfully designed for everyday elegance.'}
        </p>
        <div className="product-rating">
          <span className="stars">★★★★★</span>
          <small>Illustrative Rating</small>
        </div>
        <div className="detail-price-wrap">
          <div className="row">
            <span className="detail-price">
              {money(v.pricePaise)}
            </span>
            {v.comparePricePaise > v.pricePaise && <span className="discount-badge">−{Math.round((1 - v.pricePaise / v.comparePricePaise) * 100)}%</span>}
          </div>
          {v.comparePricePaise > v.pricePaise && <small>M.R.P. <s>
              {money(v.comparePricePaise)}
            </s>
          </small>}
        </div>
        <div className="product-offer">
          <Icon name="gift" />
          <div>
            <strong>Welcome Offer</strong>
            <small>Use WELCOME10 at checkout.</small>
          </div>
        </div>
        <Options
          p={p}
          v={v}
          detail
          onChange={x => {
          setV(x);
          setQty(1);
          if (typeof history !== 'undefined') history.replaceState({}, '', productPath(p, x));
        }}
        />
        {p.variantMode.includes('size') || p.variantMode === 'both' ? <button className="text-btn" onClick={() => setGuide(true)}>Size Guide</button> : null}
        <section className="product-specs">
          <h3>Product Details</h3>
          <dl>
            {details.rows.map(row => <React.Fragment key={row.label.toLowerCase()}>
              <dt>
                {row.label}
              </dt>
              <dd>
                {row.value}
              </dd>
            </React.Fragment>)}
          </dl>
        </section>
        {(Array.isArray(details.about) ? details.about.length > 0 : !!details.about) && <section className="about-product">
          <h3>About This Item</h3>
          {Array.isArray(details.about) ? <ul>
            {details.about.map((item, i) => <li key={i}>
              {item}
            </li>)}
          </ul> : <p>
            {details.about}
          </p>}
        </section>}
      </section>
      <aside className="purchase-card">
          <span className="purchase-price">
          {money(v.pricePaise)}
        </span>
          <div className={'purchase-stock ' + (v.stock ? 'in-stock' : 'out-stock')}>
          {v.stock ? 'In Stock' : 'Out Of Stock'}
        </div>
          <small>
          {v.stock} available</small>
          <div className="purchase-variant">
          <strong>
            {[v.color, v.size].filter(Boolean).join(' · ') || 'Standard Product'}
          </strong>
          <span>SKU: {v.sku}
          </span>
        </div>
          <div className="delivery-box">
          <Icon name="truck" />
          <div>
            <strong>Delivery To Your Location</strong>
            <small>Free shipping above ₹2,999</small>
          </div>
        </div>
          <form
            className="pin-form"
            onSubmit={e => {
          e.preventDefault();
          setPinMsg(/^[1-9]\d{5}$/.test(pin) ? 'PIN format valid; delivery availability requires courier integration.' : 'Enter a valid PIN code');
        }}
          >
          <input
            value={pin}
            onChange={e => setPin(e.target.value)}
            maxLength={6}
            inputMode="numeric"
            placeholder="Enter PIN Code"
          />
          <button className="text-btn">Check</button>
        </form>
          <p className="delivery-result">
          {pinMsg}
        </p>
          <div className="row purchase-qty">
          <span>Quantity</span>
          <div className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>
              {qty}
            </span>
            <button onClick={() => setQty(Math.min(99, Math.max(1, v.stock), qty + 1))}>+</button>
          </div>
        </div>
          <button className="btn purchase-add" disabled={!v.stock || s.pending[v.id]} onClick={() => s.add(v, qty)}>
          <Icon name="bag" /> {s.pending[v.id] ? 'Adding…' : 'Add To Bag'}</button>
          <button
            className="btn secondary purchase-buy"
            disabled={!v.stock || s.pending[v.id]}
            onClick={async () => {
          if (await s.add(v, qty)) s.nav('/checkout');
        }}
          >Buy Now</button>
          <button className={'purchase-wishlist ' + (saved ? 'saved' : '')} onClick={() => s.saveWish(v)}>
          <Icon name="heart" /> {saved ? 'Saved To Wishlist' : 'Add To Wishlist'}
        </button>
          <div className="purchase-trust">
          <div>
            <Icon name="shield" /> Secure Local Checkout</div>
          <div>
            <Icon name="gift" /> Premium Packaging</div>
        </div>
          <small className="purchase-note">Sold By WOMEN.</small>
        </aside>
    </div>
    <section className="related-products product-review-split">
          <RelatedCarousel p={p} />
          <ReviewCarousel />
        </section>
    {guide && <Modal title="Size Guide" onClose={() => setGuide(false)}>
          <div className="size-guide-list">
          {p.variants.filter((v, i, a) => v.size && a.findIndex(x => x.size === v.size) === i).map(v => <div className="row between" key={v.size}>
          <strong>
            {v.size}
          </strong>
          <span>
            {v.dimensions || 'Not specified'}
          </span>
        </div>)}
        </div>
        </Modal>}
  </main>;
}
export { ProductDetail };
