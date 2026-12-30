import React from "react";
import { ShopLink } from "../../../../shared/seo-store.jsx";
import { assetPath } from "../../../../shared/seo.js";
import { displayHeading } from "../../../../shared/content.js";
import { useShop } from "../../context/ShopContext.jsx";
function PromoBanners({
  section
}) {
  const s = useShop(),
    banners = (section.banners || []).filter(b => b.enabled && b.image && b.title);
  if (!banners.length) return null;
  return <section className="promo-banners" aria-label={section.title || 'Promotional collections'}>
    {banners.map(b => <ShopLink
      key={b.id}
      className="promo-banner"
      href={b.destination}
      nav={s.nav}
    >
      <img
        src={assetPath(b.image)}
        alt={b.alt || b.title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
      <div className="promo-banner-copy">
        {b.tag && <span className="promo-banner-tag">
          {b.tag}
        </span>}
        <h2 className="promo-banner-title">
          {displayHeading(b.title)}
        </h2>
        <span className="promo-banner-cta">
          {b.button}
        </span>
      </div>
    </ShopLink>)}
  </section>;
}
export { PromoBanners };
