import { Icon, Photo } from "../../../../shared/ui.jsx";
import React, { useEffect, useRef, useState } from "react";
import { ShopLink } from "../../../../shared/seo-store.jsx";
import { categoryPath, groupSeo } from "../../../../shared/seo.js";
import { displayHeading } from "../../../../shared/content.js";
import { useShop } from "../../context/ShopContext.jsx";
function CategoryCarousel({
  section
}) {
  const s = useShop(),
    r = useRef(),
    [ends, setEnds] = useState([true, false]);
  const check = () => {
    let t = r.current;
    if (t) setEnds([t.scrollLeft <= 2, t.scrollLeft >= t.scrollWidth - t.clientWidth - 2]);
  };
  useEffect(() => {
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [s.categories]);
  function arrow(d) {
    let t = r.current,
      card = t?.querySelector('.category');
    if (card) t.scrollBy({
      left: d * (card.offsetWidth + parseFloat(getComputedStyle(t).columnGap)),
      behavior: 'smooth'
    });
  }
  return <section className="section wrap signature-section">
    <div className="sec-head">
      <div>
        <div className="eyebrow">
          {section.subtitle}
        </div>
        <h2>
          {displayHeading(section.title)}
        </h2>
      </div>
      <div className="row category-controls">
        <button
          className="category-arrow prev"
          aria-label="Previous categories"
          disabled={ends[0]}
          onClick={() => arrow(-1)}
        >
          <Icon name="chevron" />
        </button>
        <button
          className="category-arrow next"
          aria-label="Next categories"
          disabled={ends[1]}
          onClick={() => arrow(1)}
        >
          <Icon name="chevron" />
        </button>
      </div>
    </div>
    <div className="category-carousel" ref={r} onScroll={check}>
      {s.categories.map(c => {
        let p = s.products.find(p => p.categoryId === Number(c.id));
        return <ShopLink
          key={c.id}
          className="category"
          href={categoryPath(c.slug)}
          nav={s.nav}
        >
          {section.categoryImages?.[c.slug] || c.imageAsset ? <img
            className="cms-category-photo"
            src={section.categoryImages?.[c.slug] || c.imageAsset}
            alt={groupSeo(s.seo.records, 'category', c.id).alt || c.name}
            loading="lazy"
          /> : p ? <Photo image={p.variants[0].images[0]} label={groupSeo(s.seo.records, 'category', c.id).alt || c.name} /> : <div className="category-empty-photo">
          <Icon name="bag" />
        </div>}
          <div className="cat-copy">
          <strong>
            {c.name}
          </strong>
          <Icon name="chevron" />
        </div>
        </ShopLink>;
      })}
    </div>
  </section>;
}
export { CategoryCarousel };
