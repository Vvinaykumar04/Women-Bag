import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { call } from '../../shared/http.js';
import { sitemapXml, robotsText, merchantFeedXml, resolveRoute, categoryPath, articlePath, escapeHtml } from '../../apps/shared/seo.js';
export function productionSeoConfig() {
  let origin = 'http://localhost:' + Number(process.env.GATEWAY_PORT || 4300),
    allowIndex = false;
  try {
    const u = new URL(process.env.PUBLIC_SITE_URL || origin);
    if (['http:', 'https:'].includes(u.protocol) && !u.username && !u.password && u.pathname === '/' && !u.search && !u.hash) {
      origin = u.origin;
      allowIndex = u.protocol === 'https:' && process.env.SEO_ALLOW_INDEXING === 'true';
    }
  } catch {}
  return {
    origin,
    allowIndex
  };
}
export async function publicSeo() {
  return {
    ...(await call('catalog', '/seo')),
    ...productionSeoConfig()
  };
}
async function publicData() {
  const [products, categories, content, seo] = await Promise.all([call('catalog', '/products'), call('catalog', '/categories'), call('catalog', '/content'), publicSeo()]);
  return {
    products,
    categories,
    content,
    seo,
    origin: seo.origin
  };
}
export function installSeoRoutes(app, root, store, express) {
  app.get('/api/store/seo', async (req, res) => res.json(await publicSeo()));
  app.get('/robots.txt', async (req, res) => {
    const {
      origin,
      allowIndex
    } = productionSeoConfig();
    res.type('text/plain').send(robotsText(origin, allowIndex));
  });
  app.get('/sitemap.xml', async (req, res) => {
    const {
      products,
      categories,
      content,
      seo,
      origin
    } = await publicData();
    res.type('application/xml').send(sitemapXml({
      products,
      categories,
      content,
      origin,
      records: seo.records,
      site: seo.site,
      posts: seo.posts,
      allowIndex: seo.allowIndex
    }));
  });
  app.get('/merchant-feed.xml', async (req, res) => {
    const {
      products,
      categories,
      content,
      seo,
      origin
    } = await publicData();
    res.type('application/xml').send(merchantFeedXml({
      products,
      categories,
      content,
      origin,
      records: seo.records,
      site: seo.site,
      posts: seo.posts,
      allowIndex: seo.allowIndex
    }));
  });
  app.get('/index.html', (req, res) => res.redirect(301, '/'));
  app.use(express.static(store, {
    index: false,
    redirect: false,
    maxAge: '1h',
    setHeaders: (res, file) => {
      if (/index-[A-Za-z0-9_-]+\.js$/.test(file)) res.set('Cache-Control', 'public,max-age=31536000,immutable');else if (/\.(png|webp|jpe?g|svg|avif)$/.test(file)) res.set('Cache-Control', 'public,max-age=86400');else if (/\.css$/.test(file)) res.set('Cache-Control', 'public,max-age=3600');
    }
  }));
  let modulePromise;
  const getRenderer = () => modulePromise || (modulePromise = import(pathToFileURL(path.join(root, 'dist-ssr', 'ssr.js')).href));
  app.get(/^(?!\/api(?:\/|$)|\/admin(?:\/|$)|\/uploads(?:\/|$)).*/, async (req, res) => {
    try {
      const data = await publicData(),
        url = new URL(req.originalUrl, 'https://local.invalid'),
        clean = url.pathname.replace(/\/$/, '') || '/',
        moved = data.seo.redirects?.[clean];
      if (moved) {
        const q = url.searchParams.get('sku');
        return res.redirect(301, moved + (q && moved.startsWith('/product/') ? '?sku=' + encodeURIComponent(q) : ''));
      }
      if (clean === '/products' && !url.searchParams.has('q') && url.searchParams.get('category') === 'all') return res.redirect(301, '/products');
      if (clean === '/products' && !url.searchParams.has('q')) {
        let c = data.categories.find(x => x.slug === url.searchParams.get('category'));
        if (c) return res.redirect(301, categoryPath(c.slug));
      }
      if (clean === '/blog' && url.searchParams.has('post')) {
        const b = data.seo.posts.find(x => x.slug === url.searchParams.get('post'));
        if (b) return res.redirect(301, articlePath(b));
      }
      if (url.pathname !== clean) return res.redirect(301, clean + url.search);
      const route = clean + url.search;
      const {
          renderStoreDocument
        } = await getRenderer(),
        template = await fs.readFile(path.join(store, 'index.html'), 'utf8'),
        result = renderStoreDocument(template, {
          ...data,
          route
        });
      res.status(result.meta.status).set('X-Robots-Tag', result.meta.robots).type('html').send(result.html);
    } catch (e) {
      console.error('Store rendering:', e.code || e.message);
      res.status(503).set('X-Robots-Tag', 'noindex').set('Retry-After', '60').type('html').send('<!doctype html><html lang="en"><title>Store Temporarily Unavailable</title><main><h1>Store Temporarily Unavailable</h1><p>Please try again shortly.</p><a href="/">Return To Store</a></main></html>');
    }
  });
}
