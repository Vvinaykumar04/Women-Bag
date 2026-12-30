import React from "react";
import { Status } from "../components/Status.jsx";
import { Table } from "../components/Table.jsx";
import { cap, money } from "../../../shared/ui.jsx";
function paymentsPage(state) {
  const {
    setEditing,
    orders
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Payment Management';
  subtitle = 'COD and sandbox online transaction records; no real gateway is configured.';
  content = <Table
    title="Payments"
    headers={['Reference', 'Customer', 'Amount', 'Method', 'Status', 'Action']}
    records={orders}
    searchText={o => o.reference + ' ' + o.paymentStatus + ' ' + o.customer.name}
    row={o => <>
      <td>
        {o.reference}
      </td>
      <td>
        {o.customer.name}
      </td>
      <td>
        {money(o.totalPaise)}
      </td>
      <td>
        {cap(o.paymentMethod)}
      </td>
      <td>
        <Status s={cap(o.paymentStatus)} />
      </td>
      <td>
        <button className="btn secondary sm" onClick={() => setEditing({
        type: 'order',
        value: o
      })}>Details</button>
      </td>
    </>}
  />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { paymentsPage };
