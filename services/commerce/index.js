import { randomUUID, createHmac } from 'node:crypto';
import { cfg } from '../../shared/config.js';
import { rows, tx } from '../../shared/db.js';
import { appFor, finish, call, fail, sha, positive, integer, string, mail, equal } from '../../shared/http.js';
import { totals } from '../../shared/variants.js';
const app = appFor('commerce');
const owner = req => {
  let s = req.headers['x-owner'];
  if (!/^(g:[a-f0-9]{64}|u:[1-9][0-9]*)$/.test(String(s))) fail(401, 'Shopping session required');
  return s;
};
const token = id => createHmac('sha256', cfg.key).update('track:' + id).digest('hex');
async function basket(key) {
  const cart = await rows('SELECT sku_id AS skuId,quantity FROM wh_commerce_cart WHERE owner_key=? ORDER BY updated_at DESC', [key]);
  const vs = await call('catalog', '/skus/lookup', {
    method: 'POST',
    body: {
      ids: cart.map(x => x.skuId)
    }
  });
  return cart.map(c => ({
    skuId: Number(c.skuId),
    quantity: Number(c.quantity),
    variant: vs.find(v => v.id === Number(c.skuId)) || null
  }));
}
app.get('/cart', async (req, res) => res.json(await basket(owner(req))));
app.put('/cart/:id', async (req, res) => {
  const key = owner(req),
    skuId = positive(req.params.id),
    quantity = integer(req.body.quantity, 'quantity', 0, 99);
  if (!quantity) await rows('DELETE FROM wh_commerce_cart WHERE owner_key=? AND sku_id=?', [key, skuId]);else {
    const v = (await call('catalog', '/skus/lookup', {
      method: 'POST',
      body: {
        ids: [skuId]
      }
    }))[0];
    if (!v || quantity > v.stock) fail(409, 'Selected size or color is out of stock');
    await rows('INSERT INTO wh_commerce_cart(owner_key,sku_id,quantity) VALUES(?,?,?) ON DUPLICATE KEY UPDATE quantity=VALUES(quantity)', [key, skuId, quantity]);
  }
  res.json(await basket(key));
});
app.get('/wishlist', async (req, res) => {
  let rs = await rows('SELECT sku_id AS skuId FROM wh_commerce_wishlist WHERE owner_key=? ORDER BY created_at DESC', [owner(req)]);
  let variants = await call('catalog', '/skus/lookup', {
    method: 'POST',
    body: {
      ids: rs.map(x => x.skuId)
    }
  });
  res.json(variants);
});
app.put('/wishlist/:id', async (req, res) => {
  const key = owner(req),
    id = positive(req.params.id);
  if (req.body.saved === false) await rows('DELETE FROM wh_commerce_wishlist WHERE owner_key=? AND sku_id=?', [key, id]);else {
    let v = await call('catalog', '/skus/lookup', {
      method: 'POST',
      body: {
        ids: [id]
      }
    });
    if (!v.length) fail(404, 'Variant not found');
    await rows('INSERT IGNORE INTO wh_commerce_wishlist(owner_key,sku_id) VALUES(?,?)', [key, id]);
  }
  res.json({
    ok: true
  });
});
app.post('/merge', async (req, res) => {
  const from = String(req.body.guest || ''),
    to = String(req.body.user || '');
  if (!/^g:[a-f0-9]{64}$/.test(from) || !/^u:[0-9]+$/.test(to)) fail(400, 'Invalid merge');
  await tx(async c => {
    await rows('INSERT INTO wh_commerce_cart(owner_key,sku_id,quantity) SELECT ?,sku_id,quantity FROM wh_commerce_cart WHERE owner_key=? ON DUPLICATE KEY UPDATE quantity=LEAST(99,wh_commerce_cart.quantity+VALUES(quantity))', [to, from], c);
    await rows('INSERT IGNORE INTO wh_commerce_wishlist(owner_key,sku_id) SELECT ?,sku_id FROM wh_commerce_wishlist WHERE owner_key=?', [to, from], c);
    await rows('DELETE FROM wh_commerce_cart WHERE owner_key=?', [from], c);
    await rows('DELETE FROM wh_commerce_wishlist WHERE owner_key=?', [from], c);
  });
  res.json({
    ok: true
  });
});
async function coupon(code) {
  if (!code) return null;
  const [r] = await rows('SELECT * FROM wh_commerce_coupons WHERE code=? AND active=1', [String(code).trim().toUpperCase()]);
  if (!r) fail(400, 'Coupon not available');
  return r;
}
app.post('/quote', async (req, res) => {
  const b = await basket(owner(req));
  if (b.some(i => !i.variant || i.quantity > i.variant.stock)) fail(409, 'Review unavailable variants in your bag');
  let c = await coupon(req.body.couponCode),
    t = totals(b.map(i => ({
      ...i.variant,
      quantity: i.quantity
    })), c);
  if (c && t.subtotalPaise < c.min_subtotal_paise) fail(400, 'Minimum order value not met');
  res.json(t);
});
async function orderDetail(id, conn) {
  let [o] = await rows('SELECT o.*,p.method AS payment_method,p.status AS payment_status FROM wh_commerce_orders o LEFT JOIN wh_commerce_payments p ON o.id=p.order_id WHERE o.id=?', [id], conn);
  if (!o) return null;
  let items = await rows('SELECT sku_id AS skuId,sku,product_name AS name,color,size,dimensions,image_json AS imageJson,unit_price_paise AS pricePaise,quantity FROM wh_commerce_order_items WHERE order_id=? ORDER BY id', [id], conn),
    events = await rows('SELECT status,description,created_at AS createdAt FROM wh_commerce_order_events WHERE order_id=? ORDER BY id', [id], conn);
  return {
    id: o.id,
    reference: o.reference,
    status: o.status,
    customer: {
      name: o.customer_name,
      email: o.email,
      mobile: o.mobile,
      address: o.address_line,
      city: o.city,
      pin: o.pin
    },
    createdAt: o.created_at,
    subtotalPaise: o.subtotal_paise,
    discountPaise: o.discount_paise,
    shippingPaise: o.shipping_paise,
    totalPaise: o.total_paise,
    couponCode: o.coupon_code,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    items: items.map(i => ({
      ...i,
      skuId: Number(i.skuId),
      image: i.imageJson ? JSON.parse(i.imageJson) : null,
      imageJson: undefined
    })),
    events
  };
}
function contact(b) {
  return {
    name: string(b.name, 'full name', 150, 2),
    email: mail(b.email),
    mobile: (() => {
      const s = String(b.mobile || '');
      if (!/^[6-9][0-9]{9}$/.test(s)) fail(400, 'Enter a valid Indian mobile number');
      return s;
    })(),
    address: string(b.address, 'delivery address', 500, 4),
    city: string(b.city, 'city', 120),
    pin: (() => {
      const s = String(b.pin || '');
      if (!/^[1-9][0-9]{5}$/.test(s)) fail(400, 'Enter a valid PIN code');
      return s;
    })()
  };
}
app.post('/checkout', async (req, res) => {
  const key = owner(req);
  if (!key.startsWith('u:')) fail(401, 'Please log in to complete checkout. Your bag is saved.');
  const b = req.body,
    person = contact(b.contact || {}),
    method = b.paymentMethod;
  if (!['cod', 'upi', 'card', 'netbanking'].includes(method)) fail(400, 'Choose a payment method');
  if (method !== 'cod' && cfg.paymentMode !== 'sandbox') fail(503, 'Online payment gateway is not configured');
  const idem = String(b.idempotencyKey || '');
  if (!/^[0-9a-f-]{36}$/i.test(idem)) fail(400, 'Invalid checkout request');
  const code = b.couponCode ? String(b.couponCode).trim().toUpperCase() : null;
  const requestHash = sha(JSON.stringify({
    person,
    method,
    code
  }));
  let old = (await rows('SELECT id,status,request_hash FROM wh_commerce_orders WHERE owner_key=? AND idempotency_key=?', [key, idem]))[0];
  if (old) {
    if (old.request_hash !== requestHash) fail(409, 'Checkout request changed');
    if (!['creating', 'failed'].includes(old.status)) {
      return res.json({
        order: await orderDetail(old.id),
        trackingToken: token(old.id)
      });
    }
    if (old.status === 'failed') fail(409, 'Retry with a new checkout request.');
    fail(409, 'Order is being prepared; check order history before retrying.');
  }
  const lines = await basket(key);
  if (!lines.length) fail(400, 'Your shopping bag is empty');
  if (lines.some(x => !x.variant || x.quantity > x.variant.stock)) fail(409, 'A variant is unavailable; review your bag');
  let c = await coupon(code);
  let quoted = totals(lines.map(x => ({
    ...x.variant,
    quantity: x.quantity
  })), c);
  if (c && quoted.subtotalPaise < c.min_subtotal_paise) fail(400, 'Minimum order value not met');
  let id = randomUUID(),
    ref = 'WH-' + id.slice(0, 8).toUpperCase();
  try {
    await rows('INSERT INTO wh_commerce_orders(id,reference,idempotency_key,request_hash,owner_key,user_id,tracking_token_hash,customer_name,email,mobile,address_line,city,pin,coupon_code) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [id, ref, idem, requestHash, key, key.startsWith('u:') ? Number(key.slice(2)) : null, sha(token(id)), person.name, person.email, person.mobile, person.address, person.city, person.pin, code]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') fail(409, 'This checkout request is already processing. Check your orders.');
    throw e;
  }
  let committed = false;
  try {
    const reserved = await call('catalog', '/reservations', {
      method: 'POST',
      body: {
        id,
        items: lines.map(x => ({
          skuId: x.skuId,
          quantity: x.quantity
        }))
      }
    });
    const t = totals(reserved, c);
    if (c && t.subtotalPaise < c.min_subtotal_paise) fail(409, 'Coupon eligibility changed');
    if (t.totalPaise !== quoted.totalPaise) fail(409, 'Product price changed; review your cart');
    await tx(async conn => {
      await rows('UPDATE wh_commerce_orders SET status=?,subtotal_paise=?,discount_paise=?,shipping_paise=?,total_paise=? WHERE id=?', ['placed', t.subtotalPaise, t.discountPaise, t.shippingPaise, t.totalPaise, id], conn);
      for (const v of reserved) {
        await rows('INSERT INTO wh_commerce_order_items(order_id,sku_id,sku,product_name,color,size,dimensions,image_json,unit_price_paise,quantity) VALUES(?,?,?,?,?,?,?,?,?,?)', [id, v.id, v.sku, v.productName, v.color, v.size, v.dimensions, JSON.stringify(v.images[0] || null), v.pricePaise, v.quantity], conn);
        await rows('DELETE FROM wh_commerce_cart WHERE owner_key=? AND sku_id=? AND quantity=?', [key, v.id, v.quantity], conn);
      }
      await rows('INSERT INTO wh_commerce_payments(order_id,method,status,amount_paise) VALUES(?,?,?,?)', [id, method, method === 'cod' ? 'pay_on_delivery' : 'sandbox_simulated', t.totalPaise], conn);
      await rows('INSERT INTO wh_commerce_order_events(order_id,status,description) VALUES(?,?,?)', [id, 'placed', 'Order placed'], conn);
    });
    committed = true;
    await call('catalog', '/reservations/' + id + '/commit', {
      method: 'POST',
      body: {}
    }).catch(e => console.error('Reservation commit retry needed:', id));
    res.status(201).json({
      order: await orderDetail(id),
      trackingToken: token(id)
    });
  } catch (e) {
    if (!committed) {
      await call('catalog', '/reservations/' + id + '/release', {
        method: 'POST',
        body: {}
      }).catch(() => console.error('Reservation release retry needed:', id));
      await rows("UPDATE wh_commerce_orders SET status='failed' WHERE id=? AND status='creating'", [id]);
    }
    throw e;
  }
});
app.get('/orders', async (req, res) => {
  let key = owner(req);
  if (!key.startsWith('u:')) fail(401, 'Please log in to view your orders.');
  let rr = await rows("SELECT id FROM wh_commerce_orders WHERE owner_key=? AND status NOT IN ('creating','failed') ORDER BY created_at DESC LIMIT 100", [key]);
  res.json(await Promise.all(rr.map(async x => ({
    ...(await orderDetail(x.id)),
    trackingNumber: token(x.id)
  }))));
});
app.post('/track', async (req, res) => {
  const n = String(req.body.trackingNumber || req.body.token || '').trim(),
    ref = String(req.body.reference || '').trim().toUpperCase();
  if (!/^[a-f0-9]{64}$/i.test(n)) fail(404, 'Order not found. Check your tracking number.');
  let [o] = await rows("SELECT id,tracking_token_hash FROM wh_commerce_orders WHERE tracking_token_hash=? AND status NOT IN ('creating','failed')" + (ref ? ' AND reference=?' : ''), ref ? [sha(n), ref] : [sha(n)]);
  if (!o || !equal(sha(n), o.tracking_token_hash)) fail(404, 'Order not found. Check your tracking number.');
  const {
    customer,
    ...view
  } = await orderDetail(o.id);
  res.json(view);
});
app.post('/admin/track', async (req, res) => {
  const n = String(req.body.trackingNumber || '').trim();
  if (!n || n.length > 100) fail(400, 'Enter a tracking number or order reference');
  let [o] = await rows("SELECT id FROM wh_commerce_orders WHERE (reference=? OR tracking_token_hash=?) AND status NOT IN ('creating','failed')", [n.toUpperCase(), sha(n)]);
  if (!o) fail(404, 'Order not found. Check the tracking number or reference.');
  res.json(await orderDetail(o.id));
});
app.get('/admin/orders', async (req, res) => {
  let rr = await rows("SELECT id FROM wh_commerce_orders WHERE status NOT IN ('creating','failed') ORDER BY created_at DESC LIMIT 1000");
  res.json(await Promise.all(rr.map(x => orderDetail(x.id))));
});
app.patch('/admin/orders/:id', async (req, res) => {
  let id = req.params.id,
    status = req.body.status;
  const transitions = {
    placed: ['processing'],
    processing: ['shipped'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: []
  };
  await tx(async c => {
    let [o] = await rows('SELECT status FROM wh_commerce_orders WHERE id=? FOR UPDATE', [id], c);
    if (!o) fail(404, 'Order not found');
    if (o.status === status) return;
    if (!transitions[o.status]?.includes(status)) fail(409, 'Invalid fulfilment transition');
    await rows('UPDATE wh_commerce_orders SET status=? WHERE id=?', [status, id], c);
    await rows('INSERT INTO wh_commerce_order_events(order_id,status,description) VALUES(?,?,?)', [id, status, 'Order ' + status], c);
  });
  res.json(await orderDetail(id));
});
app.get('/admin/coupons', async (req, res) => res.json(await rows('SELECT * FROM wh_commerce_coupons ORDER BY id')));
app.post('/admin/coupons', async (req, res) => {
  let b = req.body,
    type = b.discount_type;
  if (!['fixed', 'percent'].includes(type)) fail(400, 'Invalid discount type');
  let code = string(b.code, 'coupon code', 50).toUpperCase(),
    value = integer(b.discount_value, 'discount', 1, type === 'percent' ? 100 : 1000000000);
  const r = await rows('INSERT INTO wh_commerce_coupons(code,discount_type,discount_value,min_subtotal_paise,active) VALUES(?,?,?,?,?)', [code, type, value, integer(b.min_subtotal_paise || 0, 'minimum subtotal'), b.active !== false]);
  res.status(201).json({
    id: r.insertId
  });
});
app.patch('/admin/coupons/:id', async (req, res) => {
  let b = req.body,
    type = b.discount_type;
  if (!['fixed', 'percent'].includes(type)) fail(400, 'Invalid discount type');
  await rows('UPDATE wh_commerce_coupons SET code=?,discount_type=?,discount_value=?,min_subtotal_paise=?,active=? WHERE id=?', [string(b.code, 'coupon code', 50).toUpperCase(), type, integer(b.discount_value, 'discount', 1, type === 'percent' ? 100 : 1000000000), integer(b.min_subtotal_paise || 0, 'minimum subtotal'), b.active !== false, positive(req.params.id)]);
  res.json({
    ok: true
  });
});
finish(app, 'commerce', cfg.ports.commerce);
