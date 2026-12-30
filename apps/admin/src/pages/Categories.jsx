import React from "react";
import { Status } from "../components/Status.jsx";
import { Table } from "../components/Table.jsx";
function categoriesPage(state) {
  const {
    setEditing,
    prods,
    cats
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Category Management';
  subtitle = 'Manage the storefront navigation and collections.';
  action = <button className="btn" onClick={() => setEditing({
    type: 'category',
    value: null
  })}>Add Category</button>;
  content = <Table
    title="Categories"
    headers={['Category', 'Slug', 'Products', 'Visibility', 'Action']}
    records={cats}
    searchText={c => c.name}
    row={c => <>
      <td>
        <strong>
          {c.name}
        </strong>
      </td>
      <td>
        {c.slug}
      </td>
      <td>
        {prods.filter(p => p.categoryId === Number(c.id)).length}
      </td>
      <td>
        <Status s={c.active ? 'Active' : 'Inactive'} />
      </td>
      <td>
        <button className="btn secondary sm" onClick={() => setEditing({
        type: 'category',
        value: c
      })}>Edit</button>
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
export { categoriesPage };
