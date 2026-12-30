import React from "react";
import { cap } from "../../../../shared/ui.jsx";
import { useShop } from "../../context/ShopContext.jsx";
function TrackingSteps({
  status
}) {
  const states = ['placed', 'processing', 'shipped', 'delivered'],
    at = states.indexOf(status);
  if (status === 'cancelled') return <div className="track-empty">Order Cancelled</div>;
  return <div className="track-status-steps" aria-label="Order fulfilment progress">
    {states.map((x, i) => <span key={x} className={(i <= at ? 'complete ' : '') + (i === at ? 'current' : '')}>
      <i>
        {i < at ? '✓' : i + 1}
      </i>
      {cap(x)}
    </span>)}
  </div>;
}
function TrackEvents({
  events = []
}) {
  if (!events.length) return null;
  return <div className="track-events">
    <h3>Tracking Activity</h3>
    {events.slice().reverse().map((e, i) => <div className="track-event" key={i}>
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
  </div>;
}
function TrackingNumber({
  value
}) {
  const s = useShop();
  return <div className="track-number-box">
    <strong>Tracking Number</strong>
    <div className="track-number-row">
      <code>
        {value}
      </code>
      <button
        className="btn secondary sm"
        onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          s.flash('Tracking number copied');
        } catch {
          s.flash('Copy the tracking number manually');
        }
      }}
      >Copy</button>
    </div>
    <small>Keep this number private. Use it to track your order even without signing in.</small>
  </div>;
}
export { TrackEvents, TrackingNumber, TrackingSteps };
