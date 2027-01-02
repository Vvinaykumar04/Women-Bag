import { Icon, Photo, money } from "../../../../shared/ui.jsx";
import { Options } from "./VariantOptions.jsx";
import React, { useEffect, useState } from "react";
import { ShopLink } from "../../../../shared/seo-store.jsx";
import { defaultVariant } from "./variantSelection.js";
import { groupSeo, productPath } from "../../../../shared/seo.js";
import { useShop } from "../../context/ShopContext.jsx";
function ProductCard({
  p,
  offerOnly = false
}) {
  const s = useShop(),
    first = () => offerOnly ? p.variants.find(v => v.stock > 0 && v.comparePricePaise > v.pricePaise) || p.variants.find(v => v.comparePricePaise > v.pricePaise) || defaultVariant(p) : defaultVariant(p),
    [v, setV] = useState(first);
  useEffect(() => setV(old => p.variants.find(x => x.id === old?.id) || first()), [p, offerOnly]);
  if (!v) return null;
  let saved = s.wishlist.some(x => x.id === v.id);
  return <article className="product">
    <Photo image={v.images[0]} label={groupSeo(s.seo.records, 'product', p.id).alt || p.name + ' ' + (v.color || '')} />
    <ShopLink
      className="card-image-link"
      aria-label={'View ' + p.name}
      href={productPath(p, v)}
      nav={s.nav}
    />
    {p.badge && <span className="badge">
      {p.badge}
    </span>}
    <button
      className={'favorite ' + (saved ? 'saved' : '')}
      onClick={() => s.saveWish(v)}
      aria-label={saved ? 'Remove saved variant' : 'Save selected variant'}
    >
      <Icon name="heart" />
    </button>
    <div className="prod-text">
      <span className="prod-type">
        {p.category}
      </span>
      <h3>
        <ShopLink style={{
          padding: 0,
          textAlign: 'left'
        }} href={productPath(p, v)} nav={s.nav}>
          {p.name}
        </ShopLink>
      </h3>
      <span className="price">
          {money(v.pricePaise)}
          {v.comparePricePaise > v.pricePaise && <span className="old">
          {money(v.comparePricePaise)}
        </span>}
        </span>
      <Options p={p} v={v} onChange={setV} />
      <button className="btn secondary card-add" disabled={v.stock < 1 || s.pending[v.id]} onClick={() => s.add(v)}>
          {v.stock < 1 ? 'Out Of Stock' : s.pending[v.id] ? 'Adding…' : 'Add To Bag'}
        </button>
    </div>
  </article>;
}
export { ProductCard };
