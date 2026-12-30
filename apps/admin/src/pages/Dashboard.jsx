import { Icon, cap, money } from "../../../shared/ui.jsx";
import { OrderRow } from "../features/orders/OrderRow.jsx";
import React from "react";
import { Table } from "../components/Table.jsx";
import { exportCsv } from "../utils/exportCsv.js";
function dashboardPage(state) {
  const {
    page,
    nav,
    setEditing,
    dash,
    orders,
    variants
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = page === 'dashboard' ? 'Dashboard Overview' : 'Analytics & Reports';
  subtitle = 'Your actual local store activity and order records.';
  action = <button className="btn" onClick={() => page === 'dashboard' ? nav('reports') : exportCsv(orders)}>
    {page === 'dashboard' ? 'View Reports' : 'Export Orders CSV'}
  </button>;
  content = <>
    <div className="stat-grid">
      {[['Order Value', money(dash.revenuePaise), 'All placed orders', 'chart'], ['Total Orders', dash.orders || 0, 'Recorded orders', 'box'], ['Customers', dash.customers || 0, 'Registered customers', 'user'], ['Active Catalogue', dash.products || 0, (dash.lowStock || 0) + ' low-stock variants', 'bag']].map(([t, n, m, i]) => <div className="stat" key={t}>
        <p>
          {t}
        </p>
        <strong>
          {n}
        </strong>
        <small>
          {m}
        </small>
        <div className="metric-icon">
          <Icon name={i} />
        </div>
      </div>)}
    </div>
    <div className="chart-grid">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h3>Order Activity</h3>
            <small>Actual order status totals</small>
          </div>
        </div>
        <div className="admin-bars">
          {['placed', 'processing', 'shipped', 'delivered'].map(k => {
            let count = orders.filter(o => o.status === k).length;
            return <div key={k}>
              <span>
              {cap(k)}
            </span>
              <div>
              <i style={{
                  width: (orders.length ? count / orders.length * 100 : 0) + '%'
                }} />
            </div>
              <strong>
                  {count}
                </strong>
            </div>;
          })}
        </div>
      </section>
      <section className="panel">
            <div className="panel-head">
            <h3>Stock Health</h3>
          </div>
            <div className="admin-stock-summary">
            <strong>
            {variants.reduce((n, v) => n + v.stock, 0)}
          </strong>
            <span>Units available</span>
            <small>
            {variants.filter(v => v.stock < 5).length} variants with low stock</small>
          </div>
          </section>
    </div>
    <Table
      title={page === 'dashboard' ? 'Recent Orders' : 'Orders'}
      headers={['Order', 'Customer', 'Date', 'Total', 'Status', 'Payment', 'Action']}
      records={page === 'dashboard' ? orders.slice(0, 6) : orders}
      searchText={o => o.reference + ' ' + o.customer.name}
      row={o => <OrderRow o={o} onClick={() => setEditing({
      type: 'order',
      value: o
    })} />}
    />
  </>;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { dashboardPage };
