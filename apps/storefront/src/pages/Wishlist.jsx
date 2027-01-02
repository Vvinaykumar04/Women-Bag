import { Icon, Photo, money } from "../../../shared/ui.jsx";
import React from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function Wishlist() {
  const s = useShop();
  return <main className="wrap">
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.wishlist.title)}
      </h1>
      <p className="muted">
        {s.cms.pages.wishlist.intro}
      </p>
    </div>
    {s.wishlist.length ? <div className="products wishlist-products" style={{
      paddingBottom: 55
    }}>
      {s.wishlist.map(v => <article className="product wishlist-card" key={v.id}>
        <Photo image={v.images[0]} />
        <button className="favorite saved" onClick={() => s.saveWish(v)} aria-label="Remove saved variant">
          <Icon name="heart" />
        </button>
        <div className="prod-text">
          <h3>
            {displayHeading(v.productName)}
          </h3>
          <div className="variant-line">
            {[v.color, v.size].filter(Boolean).join(' · ') || 'Standard Product'}
          </div>
          <span className="price">
            {money(v.pricePaise)}
          </span>
          <small className="wishlist-stock">
            {v.stock ? 'In Stock' : 'Unavailable'}
          </small>
          <button className="btn secondary card-add" disabled={!v.stock || s.pending[v.id]} onClick={() => s.add(v)}>{s.pending[v.id] ? 'Adding…' : 'Add To Bag'}</button>
          <button className="text-btn change-variant" onClick={() => s.nav('/product/' + v.slug + '?sku=' + v.id)}>View Product</button>
        </div>
      </article>)}
    </div> : <div className="empty box">
      <h2>Save What You Love</h2>
      <button className="btn" onClick={() => s.browse()}>Discover Bags</button>
    </div>}
  </main>;
}
export { Wishlist };
