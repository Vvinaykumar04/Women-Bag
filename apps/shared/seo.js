import { cmsImage, imageLink } from './content.js';
export const SEO_PAGES = {
  home: 'Home',
  catalog: 'All Bags',
  new: 'New Arrivals',
  offers: 'Offers',
  about: 'About Us',
  contact: 'Contact Us',
  shipping: 'Shipping & Returns',
  terms: 'Terms & Conditions',
  privacy: 'Privacy Policy',
  'return-policy': 'Return Policy',
  blog: 'Blog'
};
export const SEO_DEFAULTS = {
  brand: 'WOMEN.',
  title: 'Premium Women’s Handbags | WOMEN.',
  description: 'Discover considered handbags for every occasion. Explore totes, shoulder bags, crossbody bags and clutches at WOMEN.',
  indexEnabled: false,
  image: '/assets/hero.webp',
  verification: '',
  analyticsId: ''
};
export const emptySeo = {
  title: '',
  description: '',
  canonical: '',
  image: '',
  alt: '',
  socialTitle: '',
  socialDescription: '',
  noindex: false
};
export const DEFAULT_POSTS = [{
  id: 1,
  slug: 'choose-the-right-handbag',
  title: 'How To Choose The Right Handbag For Your Everyday Style',
  excerpt: 'A practical guide to silhouettes, sizes, and the small details that make your daily bag work harder.',
  category: 'Style Guide',
  image: '/assets/hero-signature.webp',
  alt: 'An elegant structured handbag collection',
  author: 'WOMEN. Editorial',
  published: true,
  seo: {
    noindex: true
  },
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  body: 'A handbag should complement the way you live, not complicate it. Think about what you carry, where you go and how often you need your hands free.\n\n## Start With Your Daily Essentials\nMake a quick list of the items you carry most days: your phone, keys, wallet, water bottle, laptop or cosmetics. Choose dimensions that leave enough space without making the bag unnecessarily bulky.\n\n## Match The Silhouette To Your Routine\nTotes work well for office essentials and longer days. Crossbody bags distribute weight and leave your hands free for shopping or travelling. Shoulder bags are versatile when you want a refined look with easy access. A clutch is a compact choice for evenings and occasions.\n\n## Consider Comfort And Craft\nCheck the strap length, closures, compartments and material care instructions. Look for a bag that feels comfortable when fully packed. Pick a colour that works with the clothes you reach for most frequently.\n\n## Make It Your Own\nExplore different colour and size options. Review the dimensions and product images before deciding, so the bag suits your style and routine.'
}, {
  id: 2,
  slug: 'handbag-care-guide',
  title: 'Handbag Care: Simple Habits To Keep Your Bag Looking Beautiful',
  excerpt: 'Protect your favourite bag with easy storage and cleaning habits that suit its material.',
  category: 'Care Guide',
  image: '/assets/about-craft.webp',
  alt: 'Close-up of handbag craftsmanship',
  author: 'WOMEN. Editorial',
  published: true,
  seo: {
    noindex: true
  },
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  body: 'Thoughtful care helps keep your handbag looking polished over time. Follow the manufacturer’s specific care guidance for your bag, since different materials have different needs.\n\n## Store With Care\nKeep your bag in a dry, ventilated space away from direct sunlight. Use a soft cloth bag and lightly fill it with clean tissue to support its shape. Avoid hanging a heavily loaded bag by its straps.\n\n## Clean Gently\nRemove surface dust with a soft dry cloth. Before applying any cleaner, check the care label and test a small hidden area. Avoid harsh solvents and excessive moisture.\n\n## Keep The Interior Organised\nUse a small pouch for cosmetics and pens, and avoid putting damp items inside. Empty the bag periodically to remove loose debris.\n\n## Rotate Your Collection\nChanging your everyday bag gives each piece a rest and makes it easier to choose the right size and style for different occasions.'
}, {
  id: 3,
  slug: 'tote-crossbody-or-shoulder-bag',
  title: 'Tote, Crossbody Or Shoulder Bag: Find Your Perfect Fit',
  excerpt: 'Compare three versatile handbag styles and choose the one that fits your everyday needs.',
  category: 'Buying Guide',
  image: '/assets/hero-everyday.webp',
  alt: 'Everyday handbags in a premium collection',
  author: 'WOMEN. Editorial',
  published: true,
  seo: {
    noindex: true
  },
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  body: 'Finding your signature bag starts with understanding how each shape fits into your daily routine.\n\n## The Roomy Tote\nA tote often provides a spacious main compartment, making it useful for work, shopping and longer outings. Check the measurements against your laptop or other larger essentials, and consider whether you prefer a zip closure.\n\n## The Hands-Free Crossbody\nAn adjustable crossbody strap can be practical for commuting and errands. Compact models hold the essentials; larger versions offer more flexibility. Check the strap length before buying.\n\n## The Versatile Shoulder Bag\nA shoulder bag strikes a balance between practical space and a dressed-up silhouette. Choose a strap drop that feels comfortable over your everyday clothing.\n\n## Compare Before You Buy\nLook at front, side and interior images, check the dimensions and review your selected variant. The right bag is the one that suits your lifestyle.'
}];
const clean = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
export const slugify = v => String(v || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100).replace(/-$/, '');
export function validSlug(s) {
  return typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 100;
}
export function canonicalPath(value) {
  const s = clean(value, 500);
  if (!s) return '';
  if (!/^\/(?!\/)[a-zA-Z0-9][a-zA-Z0-9/_-]*$/.test(s) && s !== '/') throw Error('Canonical must be a path on this website, e.g. /product/my-bag');
  return s.replace(/\/$/, '') || '/';
}
export function normalizeSeo(value = {}) {
  const x = value || {},
    image = clean(x.image, 160000);
  if (image && !cmsImage(image)) throw Error('Use a valid image URL or upload a raster image.');
  return {
    title: clean(x.title, 180),
    description: clean(x.description, 320),
    canonical: canonicalPath(x.canonical),
    image,
    alt: clean(x.alt, 200),
    socialTitle: clean(x.socialTitle, 180),
    socialDescription: clean(x.socialDescription, 320),
    noindex: x.noindex === true
  };
}
export function normalizeSite(value = {}) {
  const x = value || {},
    image = clean(x.image, 160000) || SEO_DEFAULTS.image;
  if (!cmsImage(image)) throw Error('Choose a valid social image.');
  const verification = clean(x.verification, 200),
    analyticsId = clean(x.analyticsId, 30);
  if (verification && !/^[A-Za-z0-9_-]+$/.test(verification)) throw Error('Enter only the Google Search Console verification token.');
  if (analyticsId && !/^G-[A-Z0-9]+$/.test(analyticsId)) throw Error('Enter a GA4 Measurement ID such as G-XXXXXXXXXX.');
  return {
    brand: clean(x.brand, 80) || SEO_DEFAULTS.brand,
    title: clean(x.title, 180) || SEO_DEFAULTS.title,
    description: clean(x.description, 320) || SEO_DEFAULTS.description,
    image,
    indexEnabled: x.indexEnabled === true,
    verification,
    analyticsId
  };
}
export function normalizePost(x = {}) {
  let title = clean(x.title, 180),
    slug = clean(x.slug, 100) || slugify(title),
    excerpt = clean(x.excerpt, 500),
    body = clean(x.body, 40000),
    category = clean(x.category, 80) || 'Style Guide',
    author = clean(x.author, 100) || 'WOMEN. Editorial',
    image = clean(x.image, 160000),
    alt = clean(x.alt, 200);
  if (!title || !validSlug(slug) || !excerpt || !body) throw Error('Enter a title, valid URL slug, summary and article content.');
  if (!image || !cmsImage(image)) throw Error('Choose a valid cover image.');
  if (!alt) throw Error('Enter cover image alt text.');
  return {
    title,
    slug,
    excerpt,
    body,
    category,
    author,
    image,
    alt,
    published: x.published === true,
    seo: normalizeSeo(x.seo)
  };
}
export const publicPosts = posts => (posts || []).filter(x => x.published === true || x.published === 1).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)) || Number(b.id) - Number(a.id));
export const groupSeo = (records, type, id) => (records || {})[type + ':' + id] || emptySeo;
export function productPath(p, v) {
  return '/product/' + encodeURIComponent(p.slug) + (v ? '?sku=' + encodeURIComponent(v.id) : '');
}
export const categoryPath = c => c === 'all' ? '/products' : c === 'new' || c === 'offers' ? '/products?category=' + c : '/category/' + encodeURIComponent(c);
export const articlePath = p => '/blog/' + encodeURIComponent(p.slug);
export function assetPath(s) {
  return typeof s === 'string' ? s.replace(/^\/assets\/(hero|hero-signature|hero-everyday|auth-editorial|bags|bags-side|bags-alternate|bags-alternate-side)\.png$/, '/assets/$1.webp') : s;
}
export function seoImage(v) {
  if (!v?.asset || v.type === 'video') return '';
  const s = assetPath(v.asset),
    m = /^\/assets\/(bags(?:-alternate)?(?:-side)?)\.webp$/.exec(s);
  if (m && Number.isInteger(Number(v.col)) && Number.isInteger(Number(v.row))) {
    return '/assets/' + m[1] + '-tile-' + (Number(v.row) * 3 + Number(v.col)) + (Number(v.f) < 1 ? '-detail' : '') + '.webp';
  }
  return s;
}
export function resolveRoute(route, products = [], categories = [], posts = []) {
  const u = new URL(route || '/', 'https://local.invalid'),
    path = u.pathname.replace(/\/$/, '') || '/';
  const query = u.searchParams;
  if (path === '/') return {
    kind: 'page',
    id: 'home',
    path: '/',
    name: 'Home',
    status: 200
  };
  if (path === '/products' || path.startsWith('/category/')) {
    const slug = path.startsWith('/category/') ? decodeURIComponent(path.slice(10)) : query.get('category') || 'all',
      c = categories.find(x => x.slug === slug);
    if (query.has('q')) return {
      kind: 'private',
      id: 'search',
      path: '/products',
      name: 'Search Results',
      status: 200
    };
    if (c) return {
      kind: 'category',
      id: c.id,
      path: categoryPath(c.slug),
      name: c.name,
      c,
      status: 200
    };
    if (['all', 'new', 'offers'].includes(slug)) return {
      kind: 'page',
      id: slug === 'all' ? 'catalog' : slug,
      path: categoryPath(slug),
      name: SEO_PAGES[slug === 'all' ? 'catalog' : slug],
      status: 200
    };
  }
  if (path.startsWith('/product/')) {
    const p = products.find(x => x.slug === decodeURIComponent(path.slice(9)));
    if (p) {
      const v = p.variants.find(x => String(x.id) === query.get('sku')) || p.variants.find(x => x.stock > 0) || p.variants[0];
      if (v) return {
        kind: 'product',
        id: p.id,
        path: productPath(p),
        name: p.name,
        p,
        v,
        status: 200
      };
    }
  }
  if (path === '/blog' && !query.has('post')) return {
    kind: 'page',
    id: 'blog',
    path: '/blog',
    name: 'Blog',
    status: 200
  };
  if (path.startsWith('/blog/') || path === '/blog' && query.has('post')) {
    let slug = path === '/blog' ? query.get('post') : decodeURIComponent(path.slice(6)),
      post = publicPosts(posts).find(p => p.slug === slug);
    if (post) return {
      kind: 'blog',
      id: post.id,
      path: articlePath(post),
      name: post.title,
      post,
      status: 200
    };
  }
  if (Object.hasOwn(SEO_PAGES, path.slice(1)) && !['home', 'catalog', 'new', 'offers', 'blog'].includes(path.slice(1))) return {
    kind: 'page',
    id: path.slice(1),
    path,
    name: SEO_PAGES[path.slice(1)],
    status: 200
  };
  if (['/login', '/signup', '/forgot-password', '/cart', '/wishlist', '/checkout', '/orders', '/order-confirmation', '/account', '/track'].includes(path)) return {
    kind: 'private',
    id: path.slice(1),
    path,
    name: path.slice(1).replace(/-/g, ' '),
    status: 200
  };
  return {
    kind: 'private',
    id: 'not-found',
    path,
    name: 'Page Not Found',
    status: 404
  };
}
export function getPageSeo({
  route = '/',
  products = [],
  categories = [],
  posts = [],
  records = {},
  site = SEO_DEFAULTS,
  content = {},
  origin = 'http://localhost:4300',
  allowIndex = false
} = {}) {
  const r = resolveRoute(route, products, categories, posts),
    defaults = normalizeSite(site),
    custom = r.kind === 'blog' ? r.post.seo || emptySeo : groupSeo(records, r.kind, r.id);
  const brand = defaults.brand,
    absolute = p => {
      if (!p) return '';
      try {
        const u = new URL(assetPath(p), origin);
        return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
      } catch {
        return '';
      }
    },
    hero = content.home?.find(x => x.key === 'hero'),
    page = content.pages?.[r.id];
  const title = custom.title || (r.id === 'home' ? defaults.title : r.name + ' | ' + brand),
    description = custom.description || (r.kind === 'product' ? r.p.description || 'Explore ' + r.name + ' at ' + brand + '.' : r.kind === 'blog' ? r.post.excerpt : r.kind === 'category' ? 'Explore ' + r.c.name + ' at ' + brand + '. Discover styles, colours and sizes to suit your everyday needs.' : r.id === 'home' ? defaults.description : page?.intro || 'Explore ' + r.name + ' at ' + brand + '.');
  const canonical = absolute(custom.canonical || r.path),
    image = absolute(custom.image || (r.kind === 'product' ? seoImage(r.v.images?.[0]) : r.kind === 'blog' ? r.post.image : r.kind === 'category' ? r.c.imageAsset : null) || defaults.image || hero?.image),
    indexable = allowIndex && defaults.indexEnabled && r.kind !== 'private' && !custom.noindex;
  const schema = [],
    breadcrumbs = [{
      name: 'Home',
      path: '/'
    }];
  if (r.path !== '/') breadcrumbs.push(...(r.kind === 'product' ? [{
    name: r.p.category,
    path: categoryPath(r.p.categorySlug)
  }] : r.kind === 'blog' ? [{
    name: 'Blog',
    path: '/blog'
  }] : []), {
    name: r.name,
    path: r.path
  });
  if (r.kind !== 'private') {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: absolute(b.path)
      }))
    });
    if (r.id === 'home') schema.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: brand,
      url: absolute('/'),
      logo: absolute(content.branding?.logo || '/assets/errovin-icon.png')
    });
    if (r.kind === 'product') {
      const p = r.p,
        variant = v => ({
          '@type': 'Product',
          '@id': absolute(productPath(p, v)) + '#sku',
          name: [p.name, v.color, v.size].filter(Boolean).join(' - '),
          description: p.description || description,
          sku: v.sku,
          image: (v.images || []).filter(x => x.type !== 'video').map(seoImage).map(absolute).filter(Boolean),
          brand: {
            '@type': 'Brand',
            name: brand
          },
          ...(v.color ? {
            color: v.color
          } : {}),
          ...(v.size ? {
            size: v.size
          } : {}),
          offers: {
            '@type': 'Offer',
            url: absolute(productPath(p, v)),
            priceCurrency: 'INR',
            price: (Number(v.pricePaise) / 100).toFixed(2),
            availability: 'https://schema.org/' + (v.stock > 0 ? 'InStock' : 'OutOfStock'),
            itemCondition: 'https://schema.org/NewCondition'
          }
        });
      const enabled = p.variants.filter(v => v.active !== false && v.active !== 0);
      if (p.variantMode === 'none') schema.push({
        '@context': 'https://schema.org',
        ...variant(r.v)
      });else schema.push({
        '@context': 'https://schema.org',
        '@type': 'ProductGroup',
        '@id': absolute(productPath(p)) + '#group',
        name: p.name,
        description: p.description || description,
        productGroupID: String(p.id),
        variesBy: [...(p.variantMode === 'both' || p.variantMode === 'color' ? ['https://schema.org/color'] : []), ...(p.variantMode === 'both' || p.variantMode === 'size' ? ['https://schema.org/size'] : [])],
        hasVariant: enabled.map(variant)
      });
    }
    if (r.kind === 'blog') {
      const p = r.post;
      schema.push({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.excerpt,
        image: absolute(p.image),
        datePublished: p.publishedAt,
        dateModified: p.updatedAt,
        author: {
          '@type': 'Organization',
          name: p.author
        },
        publisher: {
          '@type': 'Organization',
          name: brand
        },
        mainEntityOfPage: absolute(r.path)
      });
    }
  }
  return {
    ...r,
    title,
    description,
    canonical,
    indexable,
    verification: allowIndex ? defaults.verification : '',
    robots: indexable ? 'index,follow' : 'noindex,follow',
    image,
    alt: custom.alt || r.name,
    socialTitle: custom.socialTitle || title,
    socialDescription: custom.socialDescription || description,
    schema,
    breadcrumbs
  };
}
export const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
export const safeJson = x => JSON.stringify(x).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
export function headMarkup(m) {
  const e = escapeHtml;
  return '<title>' + e(m.title) + '</title>' + (m.verification ? '<meta name="google-site-verification" content="' + e(m.verification) + '">' : '') + '<meta name="description" content="' + e(m.description) + '"><meta name="robots" content="' + m.robots + '"><link rel="canonical" href="' + e(m.canonical) + '"><meta property="og:title" content="' + e(m.socialTitle) + '"><meta property="og:description" content="' + e(m.socialDescription) + '"><meta property="og:url" content="' + e(m.canonical) + '"><meta property="og:type" content="' + (m.kind === 'product' ? 'product' : m.kind === 'blog' ? 'article' : 'website') + '"><meta property="og:image" content="' + e(m.image) + '"><meta property="og:image:alt" content="' + e(m.alt) + '"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + e(m.socialTitle) + '"><meta name="twitter:description" content="' + e(m.socialDescription) + '"><meta name="twitter:image" content="' + e(m.image) + '"><script id="store-structured-data" type="application/ld+json">' + safeJson(m.schema) + '</script>';
}
export function sitemapPaths(data) {
  const paths = ['/', '/products', '/products?category=new', '/products?category=offers', '/about', '/contact', '/shipping', '/terms', '/privacy', '/return-policy', '/blog', ...(data.categories || []).map(c => categoryPath(c.slug)), ...(data.products || []).map(p => productPath(p)), ...publicPosts(data.posts).map(articlePath)];
  return [...new Set(paths)].map(route => getPageSeo({
    ...data,
    route
  })).filter(m => m.indexable && m.status === 200 && m.canonical === new URL(m.path, data.origin).href);
}
export function sitemapXml(data) {
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + sitemapPaths(data).map(m => '<url><loc>' + escapeHtml(m.canonical) + '</loc></url>').join('') + '</urlset>';
}
export function robotsText(origin, enabled) {
  return enabled ? 'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ' + new URL('/sitemap.xml', origin).href + '\n' : 'User-agent: *\nDisallow: /\n';
}
export function merchantFeedXml(data) {
  const e = escapeHtml,
    base = data.origin,
    absolute = v => new URL(v, base).href;
  const items = [];
  if (data.allowIndex && data.site.indexEnabled) for (const p of data.products || []) {
    const meta = getPageSeo({
      ...data,
      route: productPath(p)
    });
    if (!meta.indexable) continue;
    for (const v of p.variants || []) {
      const image = seoImage(v.images?.[0]);
      if (!image || v.active === false || v.active === 0) continue;
      const name = [p.name, v.color, v.size].filter(Boolean).join(' - '),
        prop = (k, val) => '<g:' + k + '>' + e(val) + '</g:' + k + '>';
      items.push('<item>' + prop('id', v.sku) + prop('title', name) + prop('description', p.description || meta.description) + prop('link', absolute(productPath(p, v))) + prop('image_link', absolute(image)) + prop('price', (Number(v.pricePaise) / 100).toFixed(2) + ' INR') + prop('availability', v.stock > 0 ? 'in_stock' : 'out_of_stock') + prop('condition', 'new') + prop('brand', data.site.brand) + (p.variantMode !== 'none' ? prop('item_group_id', p.id) : '') + (v.color ? prop('color', v.color) : '') + (v.size ? prop('size', v.size) : '') + (v.images || []).slice(1).filter(i => i.type !== 'video').map(i => prop('additional_image_link', absolute(seoImage(i)))).join('') + '</item>');
    }
  }
  return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>' + e(data.site.brand) + '</title><link>' + e(base) + '</link><description>' + e(data.site.description) + '</description>' + items.join('') + '</channel></rss>';
}
