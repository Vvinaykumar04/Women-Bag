import { ProductCard } from "../features/catalog/ProductCard.jsx";
import React, { useState } from "react";
import { ReviewCarousel } from "../features/reviews/Testimonials.jsx";
import { ShopLink } from "../../../shared/seo-store.jsx";
import { categoryPath, groupSeo } from "../../../shared/seo.js";
import { useShop } from "../context/ShopContext.jsx";
function Catalog({
  params
}) {
  const s = useShop(),
    cat = params.get('category') || 'all',
    q = params.get('q') || '',
    [sort, setSort] = useState('featured');
  let ps = s.products.filter(p => (cat === 'all' || cat === 'new' && p.badge === 'NEW' || cat === 'offers' && p.variants.some(v => v.comparePricePaise > v.pricePaise) || p.categorySlug === cat) && (!q || (p.name + ' ' + p.category).toLowerCase().includes(q.toLowerCase())));
  if (sort !== 'featured') ps.sort((a, b) => (sort === 'low' ? 1 : -1) * (Math.min(...a.variants.map(v => v.pricePaise)) - Math.min(...b.variants.map(v => v.pricePaise))));
  let filters = [{
    slug: 'all',
    name: 'All Bags'
  }, ...s.categories, {
    slug: 'new',
    name: 'New Arrivals'
  }, {
    slug: 'offers',
    name: 'Offers'
  }];
  return <main className="wrap catalog-page">
    <div className="breadcrumb">Home / Shop</div>
    <div className="pagehead">
      <h1>
        {q ? 'Search Results' : cat === 'all' ? s.cms.pages.catalog.title : filters.find(f => f.slug === cat)?.name || s.cms.pages.catalog.title}
      </h1>
      <p className="muted">
        {cat === 'all' ? s.cms.pages.catalog.intro : groupSeo(s.seo.records, 'category', s.categories.find(c => c.slug === cat)?.id).description || s.cms.pages.catalog.intro}
      </p>
    </div>
    <section className="catalog">
      <div className="catalog-tools">
        <div className="catalog-filter-row">
          <div className="catalog-tabs">
            {filters.map(f => <ShopLink
              className={'catalog-tab ' + (f.slug === cat ? 'active' : '')}
              key={f.slug}
              href={categoryPath(f.slug)}
              nav={s.nav}
            >
              {f.name}
            </ShopLink>)}
          </div>
        </div>
        <div className="row between sort">
          <span className="muted">
            {ps.length} Products {q && ' · ' + q}
          </span>
          <label className="catalog-sort-label">Sort By <select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="low">Price: Low To High</option>
              <option value="high">Price: High To Low</option>
            </select>
          </label>
        </div>
      </div>
      <div className={cat === 'all' ? 'catalog-full-width' : 'product-review-split'}>
        <div>
          <div className={'products catalog-products ' + (ps.length < 3 ? 'sparse' : '')}>
            {ps.map(p => <ProductCard p={p} offerOnly={cat === 'offers'} key={cat + ':' + p.id} />)}
          </div>
          {!ps.length && <div className="empty">
            <h2>No Matching Bags</h2>
            <button className="btn" onClick={() => s.browse()}>View All Bags</button>
          </div>}
        </div>
        {cat !== 'all' && <ReviewCarousel />}
      </div>
    </section>
  </main>;
}
export { Catalog };
