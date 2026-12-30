import React from "react";
import { assetPath } from "../../../../shared/seo.js";
import { displayHeading } from "../../../../shared/content.js";
function CraftSection({
  section
}) {
  return <section className="craft-section" aria-label={section.title || 'Manufacturing process'}>
    <div className="craft-inner">
      <div className="craft-copy">
        {section.subtitle && <div className="eyebrow">
          {section.subtitle}
        </div>}
        <h2>
          {displayHeading(section.title)}
        </h2>
        {(section.body || '').split(/\n\s*\n/).filter(x => x.trim()).map((p, i) => <p key={i}>
          {p}
        </p>)}
      </div>
      <div>
        <div className="craft-photos">
          {section.craftImages.map((item, i) => <figure className="craft-figure" key={i}>
            <img
              src={assetPath(item.image)}
              alt={item.alt || item.caption}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
            {item.caption && <figcaption>
              {item.caption}
            </figcaption>}
          </figure>)}
        </div>
        <p className="craft-image-note">Illustrative craftsmanship imagery</p>
      </div>
    </div>
  </section>;
}
export { CraftSection };
