import { cfg } from '../../shared/config.js';
import { appFor, finish, call, fail } from '../../shared/http.js';
const app = appFor('admin');
const allow = req => {
  if (req.headers['x-role'] !== 'admin') fail(403, 'Admin access required');
};
app.use((req, res, next) => {
  allow(req);
  next();
});
app.get('/seo', async (req, res) => res.json(await call('catalog', '/seo?admin=1')));
app.put('/seo/site', async (req, res) => res.json(await call('catalog', '/seo/site', {
  method: 'PUT',
  body: req.body
})));
app.put('/seo/:type/:id', async (req, res) => res.json(await call('catalog', '/seo/' + req.params.type + '/' + req.params.id, {
  method: 'PUT',
  body: req.body
})));
app.post('/blog', async (req, res) => res.status(201).json(await call('catalog', '/blog', {
  method: 'POST',
  body: req.body
})));
app.put('/blog/:id', async (req, res) => res.json(await call('catalog', '/blog/' + req.params.id, {
  method: 'PUT',
  body: req.body
})));
app.get('/dashboard', async (req, res) => {
  let [orders, products, customers] = await Promise.all([call('commerce', '/admin/orders'), call('catalog', '/products?admin=1'), call('identity', '/customers')]);
  res.json({
    orders: orders.length,
    revenuePaise: orders.filter(o => ['paid', 'pay_on_delivery', 'sandbox_simulated'].includes(o.paymentStatus)).reduce((n, o) => n + Number(o.totalPaise), 0),
    customers: customers.length,
    products: products.length,
    lowStock: products.flatMap(p => p.variants).filter(v => v.stock < 5).length,
    recent: orders.slice(0, 6)
  });
});
app.get('/messages', async (req, res) => res.json(await call('catalog', '/messages')));
app.patch('/messages/:id', async (req, res) => res.json(await call('catalog', '/messages/' + req.params.id, {
  method: 'PATCH',
  body: req.body
})));
app.get('/smtp', async (req, res) => res.json(await call('catalog', '/smtp')));
app.put('/smtp', async (req, res) => res.json(await call('catalog', '/smtp', {
  method: 'PUT',
  body: req.body
})));
app.post('/smtp/test', async (req, res) => res.json(await call('catalog', '/smtp/test', {
  method: 'POST',
  body: {}
})));
app.get('/branding', async (req, res) => res.json(await call('catalog', '/branding')));
app.put('/branding', async (req, res) => res.json(await call('catalog', '/branding', {
  method: 'PUT',
  body: req.body
})));
app.get('/content', async (req, res) => res.json(await call('catalog', '/content')));
app.put('/content', async (req, res) => res.json(await call('catalog', '/content', {
  method: 'PUT',
  body: req.body
})));
app.post('/track', async (req, res) => res.json(await call('commerce', '/admin/track', {
  method: 'POST',
  body: req.body
})));
app.post('/offers', async (req, res) => res.json(await call('catalog', '/offers', {
  method: 'POST',
  body: req.body
})));
app.get('/customers', async (req, res) => res.json(await call('identity', '/customers')));
app.use(async (req, res) => {
  const path = req.path,
    method = req.method;
  let service, inner;
  if (/^\/(categories|products|variants|option-masters)(\/\d+)?(\/variants)?$/.test(path)) {
    service = 'catalog';
    inner = path + (method === 'GET' ? '?admin=1' : '');
  } else if (/^\/(orders|coupons)(\/[a-zA-Z0-9-]+)?$/.test(path)) {
    service = 'commerce';
    inner = '/admin' + path;
  } else fail(404, 'Admin endpoint not found');
  res.json(await call(service, inner, {
    method,
    body: method === 'GET' ? undefined : req.body
  }));
});
finish(app, 'admin', cfg.ports.admin);
