import React from "react";
import { Status } from "../components/Status.jsx";
import { Table } from "../components/Table.jsx";
import { money } from "../../../shared/ui.jsx";
function couponsPage(state) {
  const {
    setEditing,
    coupons
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Coupons & Promotions';
  subtitle = 'Configure promotional codes and minimum qualifying totals.';
  action = <button className="btn" onClick={() => setEditing({
    type: 'coupon',
    value: null
  })}>Create Coupon</button>;
  content = <Table
    title="Coupons"
    headers={['Code', 'Discount', 'Minimum Cart', 'Status', 'Actions']}
    records={coupons}
    searchText={c => c.code}
    row={c => <>
      <td>
        <strong>
          {c.code}
        </strong>
      </td>
      <td>
        {c.discount_type === 'percent' ? c.discount_value + '%' : money(c.discount_value)}
      </td>
      <td>
        {money(c.min_subtotal_paise)}
      </td>
      <td>
        <Status s={c.active ? 'Active' : 'Inactive'} />
      </td>
      <td>
        <button className="btn secondary sm" onClick={() => setEditing({
        type: 'coupon',
        value: c
      })}>Edit Coupon</button>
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
export { couponsPage };
