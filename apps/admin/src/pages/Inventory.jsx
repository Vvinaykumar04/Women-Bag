import { Photo, money } from "../../../shared/ui.jsx";
import React from "react";
import { Status } from "../components/Status.jsx";
import { Table } from "../components/Table.jsx";
function inventoryPage(state) {
  const {
    nav,
    setEditing,
    filterProduct,
    setFilterProduct,
    prods,
    variants
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Inventory Management';
  subtitle = 'Each sellable SKU has its own price, availability and stock.';
  let selected = prods.find(p => p.id === filterProduct);
  action = <button className="btn" onClick={() => selected ? nav('products/edit?id=' + selected.id) : nav('products')}>Add / Edit Variants</button>;
  content = <>
    <div className="table-product-filter">
      <label>Product <select value={filterProduct || ''} onChange={e => setFilterProduct(e.target.value ? Number(e.target.value) : null)}>
          <option value="">All Products</option>
          {prods.map(p => <option value={p.id} key={p.id}>
            {p.name}
          </option>)}
        </select>
      </label>
    </div>
    <Table
      title="Sellable Variants"
      headers={['Product', 'SKU', 'Color', 'Size', 'Price', 'Stock', 'Status', 'Actions']}
      records={variants.filter(v => !filterProduct || v.productId === filterProduct)}
      searchText={v => [v.productName, v.sku, v.color, v.size].join(' ')}
      row={v => <>
        <td>
          <div className="row">
            <Photo image={v.images[0]} />
            <strong>
              {v.productName}
            </strong>
          </div>
        </td>
        <td>
          {v.sku}
        </td>
        <td>
          {v.color || '—'}
        </td>
        <td>
          {v.size || '—'}
        </td>
        <td>
          {money(v.pricePaise)}
        </td>
        <td>
          {v.stock}
        </td>
        <td>
          <Status s={!v.active ? 'Inactive' : !v.stock ? 'Out Of Stock' : v.stock < 5 ? 'Low Stock' : 'In Stock'} />
        </td>
        <td>
          <button
            className="btn secondary sm"
            onClick={() => setEditing({
          type: 'variant',
          value: v
        })}
          >Edit Variant</button>
        </td>
      </>}
    />
  </>;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { inventoryPage };
