import { adminApi } from '../../../../shared/services/adminApi.js';
import { Field, Icon, Notice, Photo, cap, money } from "../../../../shared/ui.jsx";
import React, { useState } from "react";
import { Status } from "../../components/Status.jsx";
function AdminTrack({
  save
}) {
  const [number, setNumber] = useState(''),
    [order, setOrder] = useState(null),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState('');
  const load = async () => adminApi.track({
    method: 'POST',
    body: {
      trackingNumber: number.trim()
    }
  });
  async function lookup(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setOrder(null);
    try {
      setOrder(await load());
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function advance() {
    const next = {
      placed: 'processing',
      processing: 'shipped',
      shipped: 'delivered'
    }[order.status];
    if (!next) return;
    setBusy(true);
    setErr('');
    try {
      await save('/orders/' + order.id, 'PATCH', {
        status: next
      });
      setOrder(await load());
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  const statuses = ['placed', 'processing', 'shipped', 'delivered'],
    at = order ? statuses.indexOf(order.status) : -1,
    next = order ? {
      placed: 'processing',
      processing: 'shipped',
      shipped: 'delivered'
    }[order.status] : null;
  return <div className="admin-track-layout">
    <section className="track-search-card">
      <div className="track-search-head">
        <div className="track-search-icon">
          <Icon name="truck" />
        </div>
        <div>
          <h3>Search Order Tracking</h3>
          <p>Enter the customer's tracking number or their order reference.</p>
        </div>
      </div>
      <form className="track-search-form" onSubmit={lookup}>
        <Field
          label="Tracking Number / Order Reference"
          required
          value={number}
          placeholder="Enter a tracking number or WH- order reference"
          autoComplete="off"
          onChange={e => {
          setNumber(e.target.value);
          setOrder(null);
          setErr('');
        }}
        />
        <button className="btn" disabled={busy || !number.trim()}>
          {busy ? 'Searching…' : 'Track Order'}
        </button>
      </form>
      <Notice message={err} />
    </section>
    {!order ? <div className="track-empty">Search for an order to see its latest status and purchased products.</div> : <section className="track-result">
          <div className="row between">
          <div>
          <h3>
            {order.reference}
          </h3>
          <small>
            {order.createdAt}
          </small>
        </div>
          <Status s={cap(order.status)} />
        </div>
          {order.status === 'cancelled' ? <div className="track-empty">Order Cancelled</div> : <div className="track-status-steps">
          {statuses.map((st, i) => <span key={st} className={(i <= at ? 'complete ' : '') + (i === at ? 'current' : '')}>
          <i>
            {i < at ? '✓' : i + 1}
          </i>
          {cap(st)}
        </span>)}
        </div>}
          <div className="track-customer">
          <strong>
          {order.customer.name}
        </strong>
          <br />
          {order.customer.email} · {order.customer.mobile}
          <br />
          {order.customer.address}, {order.customer.city} {order.customer.pin}
        </div>
          <h3>Purchased Products</h3>
          {order.items.map(i => <div className="order-item-detail" key={i.skuId}>
          <div className="row">
          <Photo image={i.image} />
          <div>
            <strong>
              {i.name}
            </strong>
            <div className="variant-line">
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
          <strong>Order Total</strong>
          <strong>
          {money(order.totalPaise)}
        </strong>
        </div>
          <p className="muted">Payment: {cap(order.paymentMethod)} · {cap(order.paymentStatus)}
        </p>
          {order.events?.length > 0 && <div className="track-events">
          <h3>Tracking Activity</h3>
          {order.events.slice().reverse().map((e, i) => <div className="track-event" key={i}>
          <i />
          <div>
            <strong>
              {cap(e.status)}
            </strong>
            <br />
            <small>
              {e.description}
            </small>
          </div>
          <small>
            {e.createdAt ? new Date(e.createdAt).toLocaleString('en-IN') : ''}
          </small>
        </div>)}
        </div>}
          {next && <div className="track-actions">
          <button className="btn" disabled={busy} onClick={advance}>Mark As {cap(next)}
        </button>
        </div>}
        </section>}
  </div>;
}
export { AdminTrack };
