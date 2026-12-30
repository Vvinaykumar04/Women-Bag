import { displayHeading } from './content.js';
import React, { useEffect } from 'react';
import { publicPosts, articlePath, categoryPath, assetPath, getPageSeo } from './seo.js';
export function ShopLink({
  href,
  nav,
  children,
  ...props
}) {
  return <a
    href={href}
    {...props}
    onClick={e => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      nav(href);
    }
  }}
  >
    {children}
  </a>;
}
export function useSeoHead(data) {
  useEffect(() => {
    if (!data) return;
    const m = getPageSeo(data),
      head = document.head;
    document.title = m.title;
    function tag(kind, name, value, attr = 'name') {
      let t = head.querySelector(kind + '[' + attr + '="' + name + '"]');
      if (!t) {
        t = document.createElement(kind);
        t.setAttribute(attr, name);
        head.appendChild(t);
      }
      t.setAttribute(kind === 'link' ? 'href' : 'content', value);
    }
    tag('meta', 'description', m.description);
    tag('meta', 'robots', m.robots);
    tag('link', 'canonical', m.canonical, 'rel');
    for (const [k, v] of Object.entries({
      'og:title': m.socialTitle,
      'og:description': m.socialDescription,
      'og:url': m.canonical,
      'og:image': m.image,
      'og:image:alt': m.alt,
      'og:type': m.kind === 'product' ? 'product' : m.kind === 'blog' ? 'article' : 'website'
    })) tag('meta', k, v, 'property');
    for (const [k, v] of Object.entries({
      'twitter:card': 'summary_large_image',
      'twitter:title': m.socialTitle,
      'twitter:description': m.socialDescription,
      'twitter:image': m.image
    })) tag('meta', k, v);
    let script = head.querySelector('#store-structured-data');
    if (!script) {
      script = document.createElement('script');
      script.id = 'store-structured-data';
      script.type = 'application/ld+json';
      head.appendChild(script);
    }
    script.textContent = JSON.stringify(m.schema);
  }, [data?.route, data?.products, data?.categories, data?.posts, data?.records, data?.site, data?.allowIndex, data?.content]);
}
const fmt = v => String(v || '').slice(0, 10);
const reading = p => Math.max(1, Math.ceil(String(p.body || '').split(/\s+/).length / 210)) + ' Min Read';
const hrefFor = (p, demo) => demo ? '/blog?post=' + encodeURIComponent(p.slug) : articlePath(p);
function Cards({
  posts,
  nav,
  demo
}) {
  return <div className="blog-grid">
    {posts.map(p => <article key={p.id} className="blog-card">
      <ShopLink nav={nav} href={hrefFor(p, demo)} className="blog-card-image">
        <img
          loading="lazy"
          decoding="async"
          src={assetPath(p.image)}
          alt={p.alt}
        />
      </ShopLink>
      <div className="blog-card-copy">
        <div className="blog-card-meta">
          {p.category} <span>•</span> {reading(p)}
        </div>
        <h2>
          <ShopLink nav={nav} href={hrefFor(p, demo)}>
            {p.title}
          </ShopLink>
        </h2>
        <p>
          {p.excerpt}
        </p>
        <div className="row between">
          <small>
            {fmt(p.publishedAt)}
          </small>
          <ShopLink className="text-btn" nav={nav} href={hrefFor(p, demo)}>Read Article</ShopLink>
        </div>
      </div>
    </article>)}
  </div>;
}
export function BlogPage({
  posts,
  slug,
  nav,
  demo,
  categories
}) {
  const all = publicPosts(posts),
    p = slug ? all.find(x => x.slug === slug) : null;
  if (slug && !p) return <main className="wrap empty">
    <h1>Article Not Found</h1>
    <ShopLink href="/blog" nav={nav} className="btn">Back To Blog</ShopLink>
  </main>;
  if (!p) return <main className="wrap blog-page">
    <div className="breadcrumb">
      <ShopLink href="/" nav={nav}>Home</ShopLink> / Blog</div>
    <header className="blog-hero">
      <div className="eyebrow">THE WOMEN. JOURNAL</div>
      <h1>Style Notes</h1>
      <p>Thoughtful advice on finding, styling and caring for your handbags.</p>
    </header>
    {all.length ? <Cards posts={all} nav={nav} demo={demo} /> : <p className="blog-empty">New articles coming soon.</p>}
  </main>;
  return <main className="wrap blog-page blog-article">
    <div className="breadcrumb">
      <ShopLink nav={nav} href="/">Home</ShopLink> / <ShopLink nav={nav} href="/blog">Blog</ShopLink> / {p.category}
    </div>
    <article>
      <header className="blog-article-head">
        <div className="eyebrow">
          {p.category}
        </div>
        <h1>
          {displayHeading(p.title)}
        </h1>
        <p>
          {p.excerpt}
        </p>
        <div className="blog-byline">
          {p.author} <span>·</span> {fmt(p.publishedAt)} <span>·</span> {reading(p)}
        </div>
      </header>
      <img
        className="blog-cover"
        fetchPriority="high"
        decoding="async"
        src={assetPath(p.image)}
        alt={p.alt}
      />
      <div className="blog-prose">
        {p.body.split(/\n\n+/).filter(Boolean).map((block, i) => block.startsWith('## ') ? <section key={i}>
          <h2>
            {displayHeading(block.split('\n')[0].slice(3))}
          </h2>
          {block.split('\n').slice(1).join('\n') && <p>
            {block.split('\n').slice(1).join('\n')}
          </p>}
        </section> : <p key={i}>
          {block}
        </p>)}
        <aside className="blog-shop-callout">
          <h2>Find Your Everyday Companion</h2>
          <p>Explore our handbags by style and choose a colour and size that suits you.</p>
          <div className="row">
            {categories.slice(0, 4).map(c => <ShopLink
              key={c.id}
              nav={nav}
              href={categoryPath(c.slug)}
              className="btn secondary sm"
            >
              {c.name}
            </ShopLink>)}
          </div>
        </aside>
        <ShopLink className="text-btn" nav={nav} href="/blog">Back To Blog</ShopLink>
      </div>
    </article>
    {all.length > 1 && <section className="blog-more">
      <div className="sec-head">
        <h2>More Style Notes</h2>
      </div>
      <Cards posts={all.filter(x => x.id !== p.id).slice(0, 3)} nav={nav} demo={demo} />
    </section>}
  </main>;
}
export function HomeBlog({
  posts,
  nav,
  demo,
  section
}) {
  const latest = publicPosts(posts).slice(0, 3);
  if (!latest.length) return null;
  return <section className="wrap section home-blog">
    <div className="sec-head">
      <div>
        <div className="eyebrow">
          {section?.subtitle ?? "THE WOMEN. JOURNAL"}
        </div>
        <h2>
          {displayHeading(section?.title || "Style Notes")}
        </h2>
      </div>
      <ShopLink href="/blog" nav={nav} className="text-btn">
        {section?.button || "View All Articles"}
      </ShopLink>
    </div>
    <Cards posts={latest} nav={nav} demo={demo} />
  </section>;
}
export function useAnalytics(site, consented, enabled, route) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const id = site?.analyticsId;
    if (!id || !enabled || !/^G-[A-Z0-9]+$/.test(id)) return;
    if (!consented) {
      window['ga-disable-' + id] = true;
      return;
    }
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    const gtag = (...args) => window.dataLayer.push(args);
    let script = document.querySelector('script[data-store-ga4="' + id + '"]');
    if (!script) {
      script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      script.dataset.storeGa4 = id;
      document.head.append(script);
      gtag('js', new Date());
      gtag('config', id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
    }
    gtag('event', 'page_view', {
      page_path: route.split('?')[0],
      page_title: document.title,
      page_location: location.origin + route.split('?')[0]
    });
  }, [site?.analyticsId, consented, enabled, route]);
}
