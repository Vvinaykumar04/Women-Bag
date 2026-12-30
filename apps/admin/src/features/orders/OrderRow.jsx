import React from "react";
import { Status } from "../../components/Status.jsx";
import { cap, money } from "../../../../shared/ui.jsx";
function OrderRow({
  o,
  onClick
}) {
  return <>
    <td>
      <strong>
        {o.reference}
      </strong>
    </td>
    <td>
      {o.customer.name}
    </td>
    <td>
      {o.createdAt}
    </td>
    <td>
      {money(o.totalPaise)}
    </td>
    <td>
      <Status s={cap(o.status)} />
    </td>
    <td>
      {cap(o.paymentStatus)}
    </td>
    <td>
      <button className="btn secondary sm" onClick={onClick}>View Details</button>
    </td>
  </>;
}
export { OrderRow };
