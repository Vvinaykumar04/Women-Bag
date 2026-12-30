import { Photo, cap, money } from "../../../../shared/ui.jsx";
import React from "react";
import { TrackEvents, TrackingNumber, TrackingSteps } from "./Tracking.jsx";
function OrderCard({
  o
}) {
  return <div className="box order-card">
    <div className="row between">
      <strong>
        {o.reference}
      </strong>
      <span className="label-preview">
        {cap(o.status)}
      </span>
    </div>
    <small>
      {o.createdAt} · {cap(o.paymentStatus)}
    </small>
    <TrackingSteps status={o.status} />
    {o.items.map(i => <div className="order-item-detail" key={i.skuId}>
      <div className="row">
        <Photo image={i.image} />
        <div>
          <strong>
            {i.name}
          </strong>
          <div className="variant-line">
            {[i.color, i.size].filter(Boolean).join(' · ')} · Qty {i.quantity}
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
        {money(o.totalPaise)}
      </strong>
    </div>
    {o.customer && <small>Delivery: {o.customer.city} · {o.customer.pin}
    </small>}
    {o.trackingNumber && <TrackingNumber value={o.trackingNumber} />}
    <TrackEvents events={o.events} />
  </div>;
}
export { OrderCard };
