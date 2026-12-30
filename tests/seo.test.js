import test from 'node:test';
import assert from 'node:assert/strict';
import { getPageSeo, sitemapXml, robotsText, normalizeSeo, normalizePost, SEO_DEFAULTS, DEFAULT_POSTS, seoImage, safeJson, headMarkup, merchantFeedXml } from '../apps/shared/seo.js';
const products = [{
    id: 7,
    name: 'Everyday Tote',
    description: 'A spacious tote with a structured finish.',
    slug: 'everyday-tote',
    category: 'Totes',
    categorySlug: 'totes',
    variantMode: 'both',
    variants: [{
      id: 20,
      sku: 'WH-BLK-S',
      color: 'Black',
      size: 'Small',
      pricePaise: 200000,
      stock: 5,
      images: [{
        asset: '/assets/bags.png',
        col: 0,
        row: 0,
        f: 1,
        label: 'Front View'
      }]
    }, {
      id: 21,
      sku: 'WH-CRM-L',
      color: 'Ivory',
      size: 'Large',
      pricePaise: 250000,
      stock: 0,
      images: [{
        asset: '/assets/bags-alternate.png',
        col: 0,
        row: 0,
        f: 1,
        label: 'Front View'
      }]
    }]
  }],
  categories = [{
    id: 1,
    name: 'Totes',
    slug: 'totes'
  }],
  data = {
    products,
    categories,
    posts: DEFAULT_POSTS.map(p => ({
      ...p,
      seo: {
        noindex: false
      }
    })),
    site: {
      ...SEO_DEFAULTS,
      indexEnabled: true
    },
    origin: 'https://women.example',
    allowIndex: true,
    records: {}
  };
test('variant metadata is canonical, exact, and excludes fake reviews', () => {
  const m = getPageSeo({
      ...data,
      route: '/product/everyday-tote?sku=21'
    }),
    g = m.schema.find(x => x['@type'] === 'ProductGroup');
  assert.equal(m.canonical, 'https://women.example/product/everyday-tote');
  assert.equal(m.v.sku, 'WH-CRM-L');
  assert.equal(g.hasVariant.length, 2);
  assert.equal(g.hasVariant[1].offers.price, '2500.00');
  assert.equal(g.hasVariant[1].offers.availability, 'https://schema.org/OutOfStock');
  assert.equal(g.hasVariant[1].url, undefined);
  assert.match(g.hasVariant[1].offers.url, /sku=21/);
  assert.equal(g.hasVariant[0].image[0], 'https://women.example/assets/bags-tile-0.webp');
  assert.ok(!JSON.stringify(g).includes('aggregateRating'));
  assert.equal(m.indexable, true);
});
test('metadata overrides, private routes, noindex, sitemap, blog draft and false indexing', () => {
  const records = {
      'product:7': normalizeSeo({
        title: 'Custom title',
        description: 'Actual detail',
        noindex: true
      }),
      'category:1': normalizeSeo({
        title: 'Shop Totes'
      })
    },
    d = {
      ...data,
      records,
      posts: [...data.posts, {
        ...DEFAULT_POSTS[0],
        id: 9,
        slug: 'private-draft',
        published: false
      }]
    };
  let m = getPageSeo({
    ...d,
    route: '/product/everyday-tote'
  });
  assert.equal(m.title, 'Custom title');
  assert.equal(m.robots, 'noindex,follow');
  assert.equal(getPageSeo({
    ...d,
    route: '/category/totes'
  }).title, 'Shop Totes');
  assert.equal(getPageSeo({
    ...d,
    route: '/cart'
  }).indexable, false);
  assert.equal(getPageSeo({
    ...d,
    route: '/blog/private-draft'
  }).status, 404);
  assert.equal(getPageSeo({
    ...d,
    route: '/product/unknown'
  }).status, 404);
  const xml = sitemapXml(d);
  assert.ok(xml.includes('https://women.example/category/totes'));
  assert.ok(xml.includes('https://women.example/blog/handbag-care-guide'));
  assert.ok(!xml.includes('everyday-tote'));
  assert.ok(!xml.includes('private-draft'));
  assert.ok(!sitemapXml({
    ...d,
    allowIndex: false
  }).includes('<loc>'));
  assert.match(robotsText(data.origin, false), /Disallow: \//);
  assert.throws(() => normalizeSeo({
    canonical: 'https://other.example'
  }), /Canonical/);
  assert.throws(() => normalizePost({
    title: 'x'
  }), /title/);
  assert.ok(!safeJson({
    test: '</script>'
  }).includes('</script>'));
  assert.ok(headMarkup(getPageSeo({
    ...data,
    route: '/blog/handbag-care-guide'
  })).includes('BlogPosting'));
});
test('merchant feed uses exact variant URLs and real availability, with launch gate', () => {
  const feed = merchantFeedXml(data);
  assert.ok(feed.includes('<g:id>WH-CRM-L</g:id>'));
  assert.ok(feed.includes('2500.00 INR'));
  assert.ok(feed.includes('out_of_stock'));
  assert.ok(!merchantFeedXml({
    ...data,
    allowIndex: false
  }).includes('<item>'));
});
