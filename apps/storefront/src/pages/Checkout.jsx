import { storeApi } from '../../../shared/services/storeApi.js';
import { Cart } from "./Cart.jsx";
import { Field, Icon, Notice } from "../../../shared/ui.jsx";
import React, { useEffect, useRef, useState } from "react";
import { ShopLink } from "../../../shared/seo-store.jsx";
import { Summary } from "../features/checkout/OrderSummary.jsx";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function CheckoutAuthGate() {
  const s = useShop(),
    count = s.cart.reduce((n, c) => n + c.quantity, 0);
  return <main className="wrap checkout-auth-gate">
    <div className="breadcrumb">Home / Shopping Bag / Checkout</div>
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.checkout.title)}
      </h1>
      <p className="muted">Sign In To Continue Securely</p>
    </div>
    <div className="checkout-grid">
      <section className="box checkout-auth-panel">
        <div className="checkout-auth-badge">
          <Icon name="lock" />
        </div>
        <h2>Log In To Complete Your Order</h2>
        <p>For a secure checkout and easy order tracking, please log in or create an account before placing your order.</p>
        <div className="checkout-preserved">
          <Icon name="shield" />
          <span>
            {count ? count + ' ' + (count === 1 ? 'item' : 'items') + ' in your shopping bag. Your selected colours, sizes and quantities are saved.' : 'You can sign in now or continue shopping to add items.'}
          </span>
        </div>
        <div className="checkout-auth-actions">
          <button type="button" className="btn" onClick={() => s.auth('login')}>Log In &amp; Continue</button>
          <button type="button" className="btn secondary" onClick={() => s.auth('signup')}>Create An Account</button>
        </div>
        <ShopLink className="text-btn" href={count ? '/cart' : '/products'} nav={s.nav}>
          {count ? 'Back To Shopping Bag' : 'Continue Shopping'}
        </ShopLink>
      </section>
      {count > 0 && <Summary checkout />}
    </div>
  </main>;
}
function Checkout() {
  const s = useShop(),
    [capabilities, setCapabilities] = useState({
      methods: ['cod'],
      sandbox: false
    }),
    [contact, setContact] = useState(() => ({
      ...s.checkoutDraft,
      name: s.checkoutDraft.name || s.user?.name || '',
      email: s.checkoutDraft.email || s.user?.email || ''
    })),
    [payment, setPayment] = useState(s.checkoutDraft.payment || 'cod'),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    id = useRef(crypto.randomUUID());
  useEffect(() => {
    let active = true;
    storeApi.checkoutCapabilities({ silent: true }).then(v => {
      if (active) {
        setCapabilities(v);
        setPayment(p => v.methods.includes(p) ? p : 'cod');
      }
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => s.setCheckoutDraft({
    ...contact,
    payment
  }), [contact, payment]);
  if (!s.cart.length) return <Cart />;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (s.user?.role !== 'customer') {
      s.requireCheckoutLogin();
      return;
    }
    setBusy(true);
    setError('');
    try {
      let r = await storeApi.checkout({
        method: 'POST',
        body: {
          contact,
          couponCode: s.coupon,
          paymentMethod: payment,
          idempotencyKey: id.current
        }
      });
      s.setLastOrder(r);
      s.setCheckoutDraft({});
      s.setCoupon('');
      await s.refresh();
      s.nav('/order-confirmation');
    } catch (e) {
      if (e.status === 401) {
        s.requireCheckoutLogin();
        return;
      }
      if (e.status === 400 || e.status === 409 && !/processing|already|request changed|prepared/i.test(e.message)) id.current = crypto.randomUUID();
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <main className="wrap">
    <div className="breadcrumb">Home / Shopping Bag / Checkout</div>
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.checkout.title)}
      </h1>
      <small>
        {s.cms.pages.checkout.intro}
      </small>
    </div>
    <div className="checkout-grid">
      <form className="stack" onSubmit={submit}>
        <div className="box">
          <div className="row between">
            <h3>1. Contact & Delivery</h3>
            <small className="muted">Signed In</small>
          </div>
          <div className="fields" style={{
            marginTop: 18
          }}>
            {[['name', 'Full Name', 'text'], ['email', 'Email Address', 'email'], ['mobile', 'Mobile Number', 'tel'], ['pin', 'PIN Code', 'text'], ['address', 'Street Address', 'text'], ['city', 'City', 'text']].map(([k, l, t]) => <Field
              key={k}
              label={l}
              type={t}
              required
              value={contact[k] || ''}
              onChange={e => setContact({
              ...contact,
              [k]: e.target.value
            })}
            />)}
          </div>
        </div>
        <div className="box">
              <h3>2. Payment Method</h3>
              <div className="payment" style={{
            marginTop: 16
          }}>
              {[['cod', 'Cash On Delivery', 'Pay after delivery'], ['upi', 'UPI', 'Sandbox demonstration only'], ['card', 'Credit / Debit Card', 'Sandbox demonstration only'], ['netbanking', 'Net Banking', 'Sandbox demonstration only']].filter(([k]) => capabilities.methods.includes(k)).map(([k, l, t]) => <label key={k}>
              <input type="radio" checked={payment === k} onChange={() => setPayment(k)} />
              <Icon name={k === 'cod' ? 'truck' : 'card'} />
              <span>
                <strong>
                  {l}
                </strong>
                <small>
                  {t}
                </small>
              </span>
            </label>)}
            </div>
              <p className="muted" style={{
            marginTop: 12
          }}>
            {capabilities.sandbox ? 'Online gateway integration not configured. No real payment credentials or charges.' : 'Only Cash On Delivery is enabled. Online payment is not yet available.'}
          </p>
              <Notice message={error} />
              <button className="btn" disabled={busy} style={{
            width: '100%',
            marginTop: 15
          }}>
            {busy ? 'Placing Order…' : payment === 'cod' ? 'Place Order · Cash On Delivery' : 'Place Sandbox Order'}
          </button>
            </div>
      </form>
      <Summary checkout />
    </div>
  </main>;
}
export { Checkout, CheckoutAuthGate };
