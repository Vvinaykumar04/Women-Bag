import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { cfg } from '../shared/config.js';
const enable = process.env.WOMEN_INTEGRATION === '1' && /(_test|_integration)$/.test(cfg.db.database);
test('real MySQL integration: dedicated admin, optional SKUs, guest cart, signup and order snapshots', {
  skip: !enable
}, async () => {
  const base = process.env.WOMEN_TEST_URL || 'http://localhost:' + cfg.ports.gateway,
    jar = new Map();
  async function request(p, method = 'GET', body, expected) {
    const r = await fetch(base + '/api' + p, {
      method,
      headers: {
        'content-type': 'application/json',
        cookie: [...jar].map(([k, v]) => k + '=' + v).join('; ')
      },
      ...(body !== undefined ? {
        body: JSON.stringify(body)
      } : {})
    });
    for (let c of r.headers.getSetCookie()) {
      let pair = c.split(';')[0],
        idx = pair.indexOf('=');
      jar.set(pair.slice(0, idx), pair.slice(idx + 1));
    }
    let j = await r.json();
    if (expected !== undefined) assert.equal(r.status, expected, JSON.stringify(j));else assert(r.ok, JSON.stringify(j));
    return j;
  }
  await request('/admin/products', 'GET', undefined, 403);
  assert(process.env.WOMEN_TEST_ADMIN_PASSWORD, 'Set WOMEN_TEST_ADMIN_PASSWORD for your test database administrator.');
  const admin = await request('/admin/auth/login', 'POST', {
    email: 'admin@admin.com',
    password: process.env.WOMEN_TEST_ADMIN_PASSWORD
  });
  assert.equal(admin.user.role, 'admin');
  const cats = await request('/admin/categories'),
    cat = cats[0];
  assert(cat, 'Run seed in dedicated test database');
  let tag = randomUUID().slice(0, 8),
    created = [];
  for (const mode of ['none', 'color', 'size', 'both']) {
    let baseV = {
        sku: 'TEST-' + tag + '-' + mode,
        pricePaise: 425900,
        stock: 10,
        imageTile: 0,
        photoSet: 0
      },
      variant = {
        ...baseV,
        ...(mode === 'color' || mode === 'both' ? {
          color: 'Black',
          hex: '#242424',
          photoSet: 1
        } : {}),
        ...(mode === 'size' || mode === 'both' ? {
          size: 'Small',
          dimensions: '22 x 16 cm'
        } : {})
      };
    let response = await request('/admin/products', 'POST', {
      name: 'Test ' + tag + ' ' + mode,
      categoryId: cat.id,
      variantMode: mode,
      description: 'Integration test catalogue only',
      material: 'Sample',
      variants: [variant]
    });
    created.push(response.id);
  }
  let ps = await request('/store/catalog/products');
  for (let id of created) assert(ps.find(p => p.id === id));
  let selected = ps.find(p => p.id === created[3]).variants[0];
  assert.equal(selected.color, 'Black');
  assert.equal(selected.size, 'Small');
  await request('/store/cart/' + selected.id, 'PUT', {
    quantity: 2
  });
  await request('/store/wishlist/' + selected.id, 'PUT', {
    saved: true
  });
  let c = await request('/store/cart');
  assert.equal(c[0].variant.color, 'Black');
  assert.equal(c[0].quantity, 2);
  await request('/store/checkout', 'POST', {
    paymentMethod: 'cod',
    idempotencyKey: randomUUID()
  }, 401);
  assert((await request('/store/cart')).some(x => x.skuId === selected.id && x.quantity === 2));
  let customer = await request('/store/auth/signup', 'POST', {
    name: 'Integration Test',
    email: 'test-' + tag + '@example.test',
    password: 'LocalTestPass!123'
  });
  assert.equal(customer.user.role, 'customer');
  c = await request('/store/cart');
  assert(c.some(x => x.skuId === selected.id && x.quantity === 2));
  assert((await request('/store/wishlist')).some(w => w.id === selected.id));
  let order = await request('/store/checkout', 'POST', {
    contact: {
      name: 'Integration Test',
      email: customer.user.email,
      mobile: '9999999999',
      address: 'Test address only',
      city: 'New Delhi',
      pin: '110001'
    },
    couponCode: 'WELCOME10',
    paymentMethod: 'cod',
    idempotencyKey: randomUUID()
  });
  assert.equal(order.order.items[0].sku, selected.sku);
  assert.equal(order.order.items[0].color, 'Black');
  assert.equal(order.order.items[0].size, 'Small');
  assert.equal(order.order.items[0].quantity, 2);
  assert.equal(order.order.items[0].pricePaise, selected.pricePaise);
  assert.equal(order.order.paymentStatus, 'pay_on_delivery');
  let after = await request('/store/catalog/products');
  assert.equal(after.find(p => p.id === created[3]).variants[0].stock, 8);
  let adminOrders = await request('/admin/orders');
  assert.deepEqual(adminOrders.find(o => o.id === order.order.id).items, order.order.items);
  let tracked = await request('/store/track', 'POST', {
    reference: order.order.reference,
    token: order.trackingToken
  });
  assert.equal(tracked.id, order.order.id);
  await request('/admin/orders/' + order.order.id, 'PATCH', {
    status: 'processing'
  });
  assert.equal((await request('/store/orders')).find(o => o.id === order.order.id).status, 'processing');
});
test('real MySQL integration: SEO draft, publish, public HTML, noindex, and unpublish', {
  skip: !enable
}, async () => {
  const base = process.env.WOMEN_TEST_URL || 'http://localhost:' + cfg.ports.gateway,
    jar = new Map();
  const request = async (p, method = 'GET', body) => {
    const r = await fetch(base + '/api' + p, {
      method,
      headers: {
        'content-type': 'application/json',
        cookie: [...jar].map(([k, v]) => k + '=' + v).join('; ')
      },
      ...(body !== undefined ? {
        body: JSON.stringify(body)
      } : {})
    });
    for (const c of r.headers.getSetCookie()) {
      const pair = c.split(';')[0],
        i = pair.indexOf('=');
      jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
    const data = await r.json();
    assert(r.ok, JSON.stringify(data));
    return data;
  };
  await request('/admin/auth/login', 'POST', {
    email: 'admin@admin.com',
    password: process.env.WOMEN_TEST_ADMIN_PASSWORD
  });
  const tag = randomUUID().slice(0, 8),
    post = {
      title: 'SEO integration ' + tag,
      slug: 'seo-test-' + tag,
      excerpt: 'Integration article summary',
      body: 'Private fixture content ' + tag,
      category: 'Test',
      author: 'Test',
      image: '/assets/about-story.webp',
      alt: 'Test bag image',
      published: false,
      seo: {
        title: 'SEO Test ' + tag,
        noindex: true
      }
    },
    url = '/blog/' + post.slug;
  const {
    id
  } = await request('/admin/blog', 'POST', post);
  let r = await fetch(base + url);
  assert.equal(r.status, 404);
  assert(!(await r.text()).includes(post.body));
  assert(!(await request('/store/seo')).posts.some(p => p.id === id));
  await request('/admin/blog/' + id, 'PUT', {
    ...post,
    published: true
  });
  r = await fetch(base + url);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('x-robots-tag'), /noindex/);
  const html = await r.text();
  assert(html.includes(post.body));
  assert(html.includes('BlogPosting'));
  assert(html.includes(post.seo.title));
  assert(!(await (await fetch(base + '/sitemap.xml')).text()).includes(post.slug));
  await request('/admin/blog/' + id, 'PUT', {
    ...post,
    published: false
  });
  r = await fetch(base + url);
  assert.equal(r.status, 404);
  assert(!(await r.text()).includes(post.body));
  assert(!(await request('/store/seo')).posts.some(p => p.id === id));
});
