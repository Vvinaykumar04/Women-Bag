import { storeApi } from '../../../shared/services/storeApi.js';
import { Notice } from "../../../shared/ui.jsx";
import { OrderCard } from "../features/orders/OrderCard.jsx";
import React, { useEffect, useState } from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function Orders() {
  const s = useShop(),
    [orders, setOrders] = useState([]),
    [error, setError] = useState('');
  useEffect(() => {
    if (!s.user) {
      setOrders([]);
      return;
    }
    storeApi.orders().then(setOrders).catch(e => setError(e.message));
  }, [s.user]);
  if (!s.user) return <main className="wrap empty">
    <h1>My Orders</h1>
    <p>Please log in to view your order history, or use your tracking number.</p>
    <div className="row" style={{
      justifyContent: 'center',
      flexWrap: 'wrap'
    }}>
      <button className="btn" onClick={() => s.auth()}>Log In</button>
      <button className="btn secondary" onClick={() => s.nav('/track')}>Track An Order</button>
    </div>
  </main>;
  return <main className="track-page">
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.orders.title)}
      </h1>
      <p className="muted">
        {s.cms.pages.orders.intro}
      </p>
    </div>
    <div className="track-history-link">
      <button className="btn secondary" onClick={() => s.nav('/track')}>Track An Order</button>
    </div>
    <Notice message={error} />
    {orders.map(o => <OrderCard o={o} key={o.id} />)}
    {!orders.length && <div className="box empty">
      <h2>No Orders Yet</h2>
      <button className="btn" onClick={() => s.browse()}>Shop Now</button>
    </div>}
  </main>;
}
export { Orders };
