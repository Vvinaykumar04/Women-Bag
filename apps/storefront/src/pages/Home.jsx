import { CategoryCarousel } from "../features/home/CategoryCarousel.jsx";
import { CraftSection } from "../features/home/CraftSection.jsx";
import { Hero } from "../features/home/Hero.jsx";
import { HomeBlog } from "../../../shared/seo-store.jsx";
import { HomeReviews } from "../features/reviews/Testimonials.jsx";
import { Icon, Photo } from "../../../shared/ui.jsx";
import { ProductCard } from "../features/catalog/ProductCard.jsx";
import { PromoBanners } from "../features/home/PromoBanners.jsx";
import React from "react";
import { assetPath } from "../../../shared/seo.js";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function Home() {
  const s = useShop();
  return <main>
    {s.cms.home.filter(x => x.enabled).map(section => <React.Fragment key={section.key}>
      {section.key === 'hero' ? <Hero section={section} /> : section.key === 'trust' ? <div className="trust">
        <div className="wrap">
          {[['truck', section.title], ['shield', section.subtitle], ['return', section.alternateTitle], ['gift', section.alternateSubtitle]].map(([ic, l]) => <div className="row" key={ic}>
            <Icon name={ic} />
            <span>
              {l}
            </span>
          </div>)}
        </div>
      </div> : section.key === 'categories' ? <CategoryCarousel section={section} /> : section.key === 'banners' ? <PromoBanners section={section} /> : section.key === 'featured' ? <section className="section wrap home-featured" style={{
        paddingTop: 10
      }}>
        <div className="sec-head">
          <div>
            <div className="eyebrow">
              {section.subtitle}
            </div>
            <h2>
              {displayHeading(section.title)}
            </h2>
          </div>
          <button className="text-btn" onClick={() => s.browse()}>
            {section.button}
          </button>
        </div>
        <div className="products">
          {s.products.slice(0, 4).map(p => <ProductCard p={p} key={p.id} />)}
        </div>
      </section> : section.key === 'editorial' ? <section className="editorial">
        {section.image ? <img
          className="cms-editorial-image"
          src={assetPath(section.image)}
          alt="Featured collection"
          loading="lazy"
          decoding="async"
        /> : <Photo image={s.products[4]?.variants[0]?.images[0]} />}
        <div className="editorial-copy">
          <div className="eyebrow">
            {section.tag}
          </div>
          <h2>
            {displayHeading(section.title)}
          </h2>
          <p>
            {section.subtitle}
          </p>
          <button className="btn" onClick={() => s.browse('offers')}>
            {section.button}
          </button>
        </div>
      </section> : section.key === 'testimonials' ? <HomeReviews section={section} /> : section.key === 'journal' ? <HomeBlog
        section={section}
        posts={s.seo.posts}
        nav={s.nav}
        demo={s.demo}
      /> : section.key === 'craft' ? <CraftSection section={section} /> : null}
    </React.Fragment>)}
  </main>;
}
export { Home };
