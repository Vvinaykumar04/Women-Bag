import { Icon } from "../../../../shared/ui.jsx";
import { ProductCard } from "./ProductCard.jsx";
import React, { useEffect, useRef, useState } from "react";
import { displayHeading } from "../../../../shared/content.js";
import { media } from "../../utils/media.js";
import { useShop } from "../../context/ShopContext.jsx";
function RelatedCarousel({
  p
}) {
  const s = useShop(),
    track = useRef(null),
    [auto, setAuto] = useState(() => !media('(prefers-reduced-motion: reduce)').matches),
    [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false);
  const items = s.products.filter(x => x.id !== p.id).sort((a, b) => Number(b.categorySlug === p.categorySlug) - Number(a.categorySlug === p.categorySlug));
  const slide = d => {
    const t = track.current,
      first = t?.querySelector('.product');
    if (!t || !first) return;
    const max = t.scrollWidth - t.clientWidth;
    if (max < 3) return;
    const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 0),
      pos = t.scrollLeft;
    const next = d > 0 ? pos >= max - 3 ? 0 : Math.min(max, pos + step) : pos <= 3 ? max : Math.max(0, pos - step);
    t.scrollTo({
      left: next,
      behavior: media('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  };
  useEffect(() => {
    if (!auto || hover || focus || items.length < 2) return;
    const timer = setInterval(() => slide(1), 4500);
    return () => clearInterval(timer);
  }, [auto, hover, focus, items.length]);
  return <div
    className="related-left"
    onMouseEnter={() => setHover(true)}
    onMouseLeave={() => setHover(false)}
    onFocusCapture={() => setFocus(true)}
    onBlurCapture={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
  }}
  >
    <div className="sec-head">
      <div>
        <div className="eyebrow">
          {s.cms.pages.product.intro}
        </div>
        <h2>
          {displayHeading(s.cms.pages.product.title)}
        </h2>
      </div>
      <div className="related-controls">
        <button
          type="button"
          className="review-nav prev"
          aria-label="Previous related products"
          onClick={() => slide(-1)}
        >
          <Icon name="chevron" />
        </button>
        <button
          type="button"
          className="review-nav"
          aria-label="Next related products"
          onClick={() => slide(1)}
        >
          <Icon name="chevron" />
        </button>
        <button
          type="button"
          className="review-pause"
          aria-label={auto ? 'Pause related products' : 'Play related products'}
          onClick={() => setAuto(a => !a)}
        >
          {auto ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
    <div className="products related-grid" aria-label="Related products carousel" ref={track}>
      {items.map(x => <ProductCard p={x} key={x.id} />)}
    </div>
  </div>;
}
export { RelatedCarousel };
