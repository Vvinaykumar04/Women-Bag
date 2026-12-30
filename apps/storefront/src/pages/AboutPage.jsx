import React from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function AboutPage({
  v
}) {
  const s = useShop();
  return <main className="about-page">
    <div className="breadcrumb">Home / About Us</div>
    <div className="pagehead">
      <h1>
        {displayHeading(v.title)}
      </h1>
      <p>
        {v.intro}
      </p>
    </div>
    <section className="about-story">
      <img src={v.storyImage || "/assets/about-story.webp"} alt="Elegant cognac handbag editorial" />
      <div>
        <h2>
          {displayHeading(v.storyTitle)}
        </h2>
        <p>
          {v.body}
        </p>
        <button className="btn secondary" onClick={() => s.browse()}>
          {v.storyButton}
        </button>
      </div>
    </section>
    <section className="about-purpose">
      <article>
        <h2>
          {displayHeading(v.missionTitle)}
        </h2>
        <p>
          {v.missionBody}
        </p>
      </article>
      <article>
        <h2>
          {displayHeading(v.visionTitle)}
        </h2>
        <p>
          {v.visionBody}
        </p>
      </article>
    </section>
    <section className="about-why">
      <h2>
        {displayHeading(v.whyTitle)}
      </h2>
      <div className="about-features">
        {[[v.featureOneImage || '/assets/about-timeless.webp', v.featureOneTitle, v.featureOneText], [v.featureTwoImage || '/assets/about-craft.webp', v.featureTwoTitle, v.featureTwoText], [v.featureThreeImage || '/assets/about-everyday.webp', v.featureThreeTitle, v.featureThreeText]].map(([asset, title, copy]) => <article className="about-feature" key={title}>
          <img src={asset} alt={title} loading="lazy" />
          <div className="feature-copy">
            <h3>
              {displayHeading(title)}
            </h3>
            <p>
              {copy}
            </p>
          </div>
        </article>)}
      </div>
    </section>
  </main>;
}
export { AboutPage };
