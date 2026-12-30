import { storeApi } from '../../../shared/services/storeApi.js';
import { Field, Icon, Notice } from "../../../shared/ui.jsx";
import { OrderCard } from "../features/orders/OrderCard.jsx";
import React, { useState } from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function TrackOrder() {
  const s = useShop(),
    [number, setNumber] = useState(s.lastOrder?.trackingToken || ''),
    [result, setResult] = useState(null),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false);
  async function lookup(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setResult(null);
    try {
      setResult(await storeApi.track({
        method: 'POST',
        body: {
          trackingNumber: number.trim()
        }
      }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <main className="track-page">
    <div className="breadcrumb">Home / Track Order</div>
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.track.title)}
      </h1>
      <p className="muted">
        {s.cms.pages.track.intro}
      </p>
    </div>
    <section className="track-search-card">
      <div className="track-search-head">
        <div className="track-search-icon">
          <Icon name="truck" />
        </div>
        <div>
          <h3>Enter Your Tracking Number</h3>
          <p>Copy the private tracking number shown on your order confirmation or in My Orders.</p>
        </div>
      </div>
      <form className="track-search-form" onSubmit={lookup}>
        <Field
          label="Tracking Number"
          required
          value={number}
          onChange={e => {
          setNumber(e.target.value);
          setResult(null);
          setErr('');
        }}
          placeholder="Paste your tracking number"
          autoComplete="off"
        />
        <button className="btn" disabled={busy || !number.trim()}>
          {busy ? 'Searching…' : 'Track Order'}
        </button>
      </form>
      <div className="track-help">
          <Icon name="shield" /> Order tracking is private. Do not share your tracking number publicly.</div>
      <Notice message={err} />
    </section>
    {result ? <section className="track-result">
          <OrderCard o={result} />
        </section> : <div className="track-empty">Enter your tracking number to view your order, purchased items and latest delivery status.</div>}
    <div className="track-history-link">
          <button className="text-btn" onClick={() => s.nav('/orders')}>View My Orders & Tracking Numbers</button>
        </div>
  </main>;
}
export { TrackOrder };
