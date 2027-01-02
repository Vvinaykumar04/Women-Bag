import { Icon, Photo, money } from "../../../shared/ui.jsx";
import React from "react";
import { Summary } from "../features/checkout/OrderSummary.jsx";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function Cart() {
  const s = useShop();
  return <main className="wrap">
    <div className="breadcrumb">Home / Shopping Bag</div>
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.cart.title)}
      </h1>
      <p className="muted">
        {s.cms.pages.cart.intro}
      </p>
    </div>
    {s.cart.length ? <div className="cart-grid">
      <div className="box">
        {s.cart.map(c => <div className="cart-item" key={c.skuId}>
          <Photo image={c.variant?.images[0]} />
          <div>
            <h3>
              {displayHeading(c.variant?.productName || 'Unavailable Variant')}
            </h3>
            <div className="variant-line">
              {[c.variant?.color, c.variant?.size].filter(Boolean).join(' · ') || 'Standard'}
            </div>
            <small>
              {c.variant?.sku} · {money(c.variant?.pricePaise)} each</small>
            <div className="qty" style={{
              marginTop: 10
            }}>
              <button disabled={s.pending[c.skuId]} onClick={() => s.change(c.skuId, c.quantity - 1)}>−</button>
              <span>
                {c.quantity}
              </span>
              <button disabled={s.pending[c.skuId]} onClick={() => s.change(c.skuId, c.quantity + 1)}>+</button>
            </div>
          </div>
          <div>
              <strong>
              {money((c.variant?.pricePaise || 0) * c.quantity)}
            </strong>
              <br />
              <button className="text-btn" disabled={s.pending[c.skuId]} onClick={() => s.change(c.skuId, 0)}>Remove</button>
            </div>
        </div>)}
        <button className="text-btn" style={{
          marginTop: 20
        }} onClick={() => s.browse()}>Continue Shopping</button>
      </div>
      <Summary />
    </div> : <div className="box empty">
          <Icon name="bag" />
          <h2>Your Bag Is Empty</h2>
          <button className="btn" onClick={() => s.browse()}>Explore The Collection</button>
        </div>}
  </main>;
}
export { Cart };
