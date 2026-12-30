import { Icon } from "../../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
import { ShopLink } from "../../../../shared/seo-store.jsx";
import { assetPath, categoryPath, groupSeo } from "../../../../shared/seo.js";
import { displayHeading } from "../../../../shared/content.js";
import { media } from "../../utils/media.js";
import { useShop } from "../../context/ShopContext.jsx";
const heroes = [{
  asset: '/assets/hero-signature.png',
  title: <>Carry Your<br />Confidence.</>,
  tag: 'THE SIGNATURE COLLECTION',
  copy: 'Timeless silhouettes. Exquisite details. Made for every version of you.',
  button: 'Shop The Collection',
  cat: 'all'
}, {
  asset: '/assets/hero-everyday.png',
  title: <>Elevate The<br />Everyday.</>,
  tag: 'THE EVERYDAY EDIT',
  copy: 'Beautifully considered essentials for every journey.',
  button: 'Explore Totes',
  cat: 'totes'
}];
function Hero({
  section
}) {
  const s = useShop(),
    [i, setI] = useState(0),
    [pause, setPause] = useState(false),
    [auto, setAuto] = useState(!media('(prefers-reduced-motion:reduce)').matches);
  useEffect(() => {
    if (!auto || pause) return;
    let t = setInterval(() => setI(i => (i + 1) % heroes.length), 5500);
    return () => clearInterval(t);
  }, [auto, pause]);
  return <section className="hero-slider" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}>
    {heroes.map((h, j) => <article
      className={'hero-slide ' + (i === j ? 'active' : '')}
      key={j}
      aria-hidden={i !== j}
      inert={i !== j ? true : undefined}
    >
      <img
        className="hero-photo"
        src={assetPath((j === 0 ? section.image : section.alternateImage) || h.asset)}
        alt={groupSeo(s.seo.records, 'page', 'home').alt || 'Luxury handbag collection'}
        fetchPriority={j === 0 ? 'high' : 'low'}
        loading={j === 0 ? 'eager' : 'lazy'}
        decoding="async"
      />
      <div className="hero-shade" />
      <div className="hero-slide-content">
        <div className="eyebrow">
          {j === 0 ? section.tag : section.alternateTag}
        </div>
        {j === 0 ? <h1>
          {displayHeading(section.title).replace(/\s+/g, " ").trim()}
        </h1> : <h2 className="hero-alternate-title">
          {displayHeading(section.alternateTitle).replace(/\s+/g, " ").trim()}
        </h2>}
        <p>
          {j === 0 ? section.subtitle : section.alternateSubtitle}
        </p>
        <ShopLink className="btn hero-shop" href={categoryPath(h.cat)} nav={s.nav}>
          {j === 0 ? section.button : section.alternateButton}
        </ShopLink>
      </div>
    </article>)}
    <button className="hero-arrow prev" aria-label="Previous slide" onClick={() => setI((i + 1) % 2)}>
      <Icon name="chevron" />
    </button>
    <button className="hero-arrow next" aria-label="Next slide" onClick={() => setI((i + 1) % 2)}>
      <Icon name="chevron" />
    </button>
    <div className="hero-controls">
      <div className="hero-position">
        <span>0{i + 1}
        </span> / 02</div>
      <div className="hero-dots">
        {heroes.map((_, j) => <button
          key={j}
          className={i === j ? 'active' : ''}
          aria-label={'Slide ' + (j + 1)}
          onClick={() => setI(j)}
        >
          <span />
        </button>)}
      </div>
      <button className="hero-pause" onClick={() => setAuto(!auto)} aria-label={auto ? 'Pause' : 'Play'}>
        {auto ? 'Ⅱ' : '▷'}
      </button>
    </div>
  </section>;
}
export { Hero };
