import { OrderRow } from "../features/orders/OrderRow.jsx";
import React from "react";
import { Table } from "../components/Table.jsx";
function ordersPage(state) {
  const {
    setEditing,
    orders
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Order Management';
  subtitle = 'Review exact purchased variants, delivery details and fulfilment.';
  content = <Table
    title="Orders"
    headers={['Order', 'Customer', 'Date', 'Total', 'Status', 'Payment', 'Action']}
    records={orders}
    searchText={o => o.reference + ' ' + o.customer.name + ' ' + o.status}
    row={o => <OrderRow o={o} onClick={() => setEditing({
    type: 'order',
    value: o
  })} />}
  />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { ordersPage };
