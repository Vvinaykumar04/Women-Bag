import { AdminEditor } from "../features/products/AdminEditor.jsx";
import React from "react";
function productEditorPage(state) {
  const {
    productSubpage,
    editingProductId,
    data,
    nav,
    save,
    setFilterProduct,
    prods,
    cats,
    orders
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  const adding = productSubpage === 'add',
    product = adding ? null : prods.find(p => String(p.id) === editingProductId);
  title = adding ? 'Add Product' : 'Edit Product';
  subtitle = adding ? 'Create a new catalogue item and its sellable variants.' : product ? 'Edit ' + product.name + ' and manage its catalogue information.' : 'Edit an existing product.';
  action = <button className="btn secondary" onClick={() => nav('products')}>Back To Products</button>;
  content = !Array.isArray(data.prods) || !Array.isArray(data.cats) ? <section className="panel" style={{
    padding: 25
  }}>Loading Product Details…</section> : !adding && !product ? <section className="panel" style={{
    padding: 25
  }}>
    <h3>Product Not Found</h3>
    <p>Return to the catalogue and choose an existing product.</p>
    <button className="btn" onClick={() => nav('products')}>Back To Products</button>
  </section> : <AdminEditor
    fullPage
    key={adding ? 'add-product' : 'edit-product-' + product.id}
    editing={{
    type: 'product',
    value: product
  }}
    prods={prods}
    cats={cats}
    orders={orders}
    save={async (...args) => {
    await save(...args);
    nav('products');
  }}
    close={() => nav('products')}
    openInventory={product ? () => {
    setFilterProduct(product.id);
    nav('inventory');
  } : null}
  />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { productEditorPage };
