import { AboutPage } from "./AboutPage.jsx";
import { ContactPage } from "./ContactPage.jsx";
import React from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function InfoPage({
  page
}) {
  const s = useShop(),
    v = s.cms.pages[page];
  if (page === 'contact') return <ContactPage v={v} />;
  if (page === 'about') return <AboutPage v={v} />;
  return <main className="cms-page">
    <div className="breadcrumb">Home / {v.title}
    </div>
    <div className="pagehead">
      <h1>
        {displayHeading(v.title)}
      </h1>
      <p className="muted">
        {v.intro}
      </p>
    </div>
    <section className="info-policy">
      {(v.body || '').split(/\n\n+/).filter(Boolean).map((block, i) => block.startsWith('## ') ? <section className="policy-block" key={i}>
        <h2>
          {displayHeading(block.split('\n')[0].slice(3))}
        </h2>
        <p>
          {block.split('\n').slice(1).join('\n')}
        </p>
      </section> : <p key={i}>
        {block}
      </p>)}
    </section>
    <div className="policy-help">
      <span>Need assistance?</span>
      <button className="text-btn" onClick={() => s.nav('/contact')}>Contact Us</button>
      {page === 'return-policy' && <button className="text-btn" onClick={() => s.nav('/track')}>Track My Order</button>}
    </div>
  </main>;
}
export { InfoPage };
