import { Orders } from "./Orders.jsx";
import React from "react";
import { TrackingNumber } from "../features/orders/Tracking.jsx";
import { displayHeading } from "../../../shared/content.js";
import { money } from "../../../shared/ui.jsx";
import { useShop } from "../context/ShopContext.jsx";
function Confirmation() {
  const s = useShop(),
    r = s.lastOrder;
  if (!r) return <Orders />;
  return <main className="wrap">
    <div className="box order-success">
      <div className="success-check">✓</div>
      <h2>
        {displayHeading(s.cms.pages.confirmation.title)}
      </h2>
      <p>
        {s.cms.pages.confirmation.intro}
      </p>
      <p>
        {r.order.paymentStatus === 'sandbox_simulated' ? 'Sandbox payment only. No money charged.' : 'Payment is due on delivery.'}
      </p>
      <strong>
        {r.order.reference} · {money(r.order.totalPaise)}
      </strong>
      <TrackingNumber value={r.trackingToken} />
      <div className="row" style={{
        justifyContent: 'center'
      }}>
        <button className="btn" onClick={() => s.nav('/track')}>Track My Order</button>
        <button className="btn secondary" onClick={() => s.browse()}>Continue Shopping</button>
      </div>
    </div>
  </main>;
}
export { Confirmation };
