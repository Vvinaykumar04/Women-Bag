import React from "react";
import { Status } from "../components/Status.jsx";
import { Table } from "../components/Table.jsx";
function customersPage(state) {
  const {
    setEditing,
    customers
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Users & Customers';
  subtitle = 'Registered shoppers and their account details.';
  content = <Table
    title="Customers"
    headers={['Name', 'Email', 'Account ID', 'Date Joined', 'Status', 'Actions']}
    records={customers}
    searchText={c => c.name + ' ' + c.email}
    row={c => <>
      <td>
        <div className="row">
          <span className="avatar">
            {c.name[0]}
          </span>
          <strong>
            {c.name}
          </strong>
        </div>
      </td>
      <td>
        {c.email}
      </td>
      <td>
        {c.id}
      </td>
      <td>
        {c.createdAt}
      </td>
      <td>
        <Status s={c.active ? 'Active' : 'Inactive'} />
      </td>
      <td>
        <button className="btn secondary sm" onClick={() => setEditing({
        type: 'customer',
        value: c
      })}>View Profile</button>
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
export { customersPage };
