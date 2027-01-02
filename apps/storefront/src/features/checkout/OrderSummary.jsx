import { Notice, Photo, money } from "../../../../shared/ui.jsx";
import React, { useState } from "react";
import { useQuote } from "../../hooks/useQuote.js";
import { useShop } from "../../context/ShopContext.jsx";
function Summary({
  checkout = false
}) {
  const s = useShop(),
    {
      quote,
      err,
      updating
    } = useQuote(),
    [code, setCode] = useState(s.coupon);
  return <aside className="box summary">
    <h3>Order Summary</h3>
    {checkout && s.cart.map(c => <div className="checkout-variant" key={c.skuId}>
      <div className="row">
        <Photo image={c.variant?.images[0]} />
        <div>
          <strong>
            {c.variant?.productName || 'Unavailable'}
          </strong>
          <small>
            {[c.variant?.color, c.variant?.size].filter(Boolean).join(' · ')} · Qty {c.quantity}
          </small>
        </div>
      </div>
      <strong>
        {money(c.variant?.pricePaise * c.quantity)}
      </strong>
    </div>)}
    <Notice message={err} />
    {updating && <small className="muted" role="status">Updating Total…</small>}
    {quote && <>
      <div className="row between">
        <span>Subtotal</span>
        <strong>
          {money(quote.subtotalPaise)}
        </strong>
      </div>
      <div className="row between">
        <span>Shipping</span>
        <strong>
          {quote.shippingPaise ? money(quote.shippingPaise) : 'Free'}
        </strong>
      </div>
      {quote.discountPaise > 0 && <div className="row between">
        <span>Coupon Savings</span>
        <strong>−{money(quote.discountPaise)}
        </strong>
      </div>}
      <div className="row between total">
        <span>Total</span>
        <strong>
          {money(quote.totalPaise)}
        </strong>
      </div>
    </>}
    {!checkout && <>
      <form className="row" onSubmit={e => {
        e.preventDefault();
        s.setCoupon(code);
      }}>
        <input
          style={{
          width: '100%',
          minWidth: 0,
          padding: 10,
          border: '1px solid #ddd'
        }}
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder="Coupon Code"
        />
        <button className="btn secondary sm">Apply</button>
      </form>
      <small style={{
        display: 'block',
        margin: '8px 0 15px'
      }}>Try WELCOME10.</small>
      <button className="btn" disabled={!quote || !!err || updating} onClick={() => s.nav('/checkout')}>Proceed To Checkout</button>
    </>}
  </aside>;
}
export { Summary };
