import { Icon, Photo, money } from "../../../shared/ui.jsx";
import React from "react";
import { Status } from "../components/Status.jsx";
import { Table } from "../components/Table.jsx";
import { modeLabels } from "../features/products/variantConfig.js";
function productsPage(state) {
  const {
    nav,
    setFilterProduct,
    prods
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Product Management';
  subtitle = 'Manage products and their optional color and size variations.';
  action = <button className="btn" onClick={() => nav('products/add')}>
    <Icon name="plus" /> Add Product</button>;
  content = <Table
    title="Product Catalogue"
    headers={['Product', 'Category', 'Variation Mode', 'From Price', 'Variants', 'Stock', 'Status', 'Actions']}
    records={prods}
    searchText={p => p.name + ' ' + p.category + ' ' + p.variantMode}
    row={p => <>
      <td>
        <div className="row">
          <Photo image={p.variants[0]?.images[0]} />
          <strong>
            {p.name}
          </strong>
        </div>
      </td>
      <td>
        {p.category}
      </td>
      <td>
        {modeLabels[p.variantMode]}
      </td>
      <td>
        {money(p.variants.length ? Math.min(...p.variants.map(v => v.pricePaise)) : 0)}
      </td>
      <td>
        {p.variants.length}
      </td>
      <td>
        {p.variants.reduce((n, v) => n + v.stock, 0)}
      </td>
      <td>
        <Status s={p.active ? 'Active' : 'Inactive'} />
      </td>
      <td>
        <div className="row">
          <button className="btn secondary sm" onClick={() => nav('products/edit?id=' + encodeURIComponent(p.id))}>Edit</button>
          <button className="btn secondary sm" onClick={() => nav('seo?target=' + encodeURIComponent('product:' + p.id))}>SEO</button>
          <button
            className="btn secondary sm"
            onClick={() => {
          setFilterProduct(p.id);
          nav('inventory');
        }}
          >Variants</button>
        </div>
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
export { productsPage };
