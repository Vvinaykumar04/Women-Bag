import { getSmtp, saveSmtp, sendTest, notifyContact } from './mailer.js';
import { seoSnapshot, saveSite, saveSeoEntry, saveBlog } from './seo.js';
import { defaultContent, normalizeContent, contentSizeError, cmsImage, normalizeBranding, imageLink } from '../../apps/shared/content.js';
import { cfg } from '../../shared/config.js';
import { rows, tx } from '../../shared/db.js';
import { appFor, finish, positive, string, slug, integer, fail, mail } from '../../shared/http.js';
import { listProducts, readSkus, createProduct, appendVariant, reserve, finishReservation, updateSkuGallery, updateProduct, detailsPayload, optionMasters } from './repository.js';
const app = appFor('catalog');
app.post('/contact', async (req, res) => {
  const b = req.body,
    name = string(b.name, 'name', 150, 2),
    email = mail(b.email),
    phone = String(b.phone || '').trim(),
    subject = string(b.subject, 'subject', 180),
    message = string(b.message, 'message', 3000, 5);
  if (phone && !/^\+?[0-9 ()-]{7,30}$/.test(phone)) fail(400, 'Enter a valid phone number');
  let r = await rows('INSERT INTO wh_content_messages(name,email,phone,subject,message) VALUES(?,?,?,?,?)', [name, email, phone || null, subject, message]);
  res.status(201).json({
    ok: true,
    id: Number(r.insertId)
  });
  // Runs after the response so a slow mail server never delays the customer.
  notifyContact({
    name,
    email,
    phone,
    subject,
    message
  });
});
app.get('/smtp', async (req, res) => res.json(await getSmtp()));
app.put('/smtp', async (req, res) => res.json(await saveSmtp(req.body)));
app.post('/smtp/test', async (req, res) => res.json(await sendTest()));
app.get('/messages', async (req, res) => res.json(await rows('SELECT id,name,email,phone,subject,message,status,created_at AS createdAt FROM wh_content_messages ORDER BY id DESC LIMIT 500')));
app.patch('/messages/:id', async (req, res) => {
  const id = positive(req.params.id);
  const r = await rows("UPDATE wh_content_messages SET status='read' WHERE id=?", [id]);
  if (!r.affectedRows) fail(404, 'Message not found');
  res.json({
    ok: true
  });
});
async function loadContent(conn) {
  const [r] = await rows('SELECT content_json FROM wh_content_settings WHERE id=1', [], conn);
  return normalizeContent(r ? JSON.parse(r.content_json) : defaultContent);
}
// Separate settings and page publishing, preserving the other editor's latest changes.
async function updateContent(change) {
  return tx(async conn => {
    await rows('INSERT IGNORE INTO wh_content_settings(id,content_json) VALUES(1,?)', [JSON.stringify(defaultContent)], conn);
    const [r] = await rows('SELECT content_json FROM wh_content_settings WHERE id=1 FOR UPDATE', [], conn);
    const current = normalizeContent(JSON.parse(r.content_json)),
      next = change(current),
      error = contentSizeError(next);
    if (error) fail(400, error);
    await rows('UPDATE wh_content_settings SET content_json=? WHERE id=1', [JSON.stringify(next)], conn);
    return next;
  });
}
app.get('/content', async (req, res) => res.json(await loadContent()));
app.put('/content', async (req, res) => res.json(await updateContent(current => normalizeContent({
  ...req.body,
  branding: current.branding
}))));
app.get('/branding', async (req, res) => res.json((await loadContent()).branding));
app.put('/branding', async (req, res) => {
  for (const [k, v] of Object.entries(req.body?.social || {})) if (v && !imageLink(v)) fail(400, 'Enter a valid HTTPS link for ' + k);
  const next = await updateContent(current => ({
    ...current,
    branding: normalizeBranding(req.body)
  }));
  res.json(next.branding);
});
app.get('/option-masters', async (req, res) => res.json(await optionMasters()));
app.post('/option-masters', async (req, res) => {
  const b = req.body,
    name = string(b.name, 'option name', 80);
  if (b.type === 'color') {
    const hex = String(b.hex || '').trim();
    if (!/^#[0-9a-f]{6}$/i.test(hex)) fail(400, 'Choose a valid color swatch.');
    await rows('INSERT INTO wh_catalog_color_master(name,hex) VALUES(?,?)', [name, hex]);
  } else if (b.type === 'size') {
    const dimensions = b.dimensions ? string(b.dimensions, 'dimensions', 100) : null;
    await rows('INSERT INTO wh_catalog_size_master(name,dimensions) VALUES(?,?)', [name, dimensions]);
  } else fail(400, 'Choose a color or size.');
  res.status(201).json(await optionMasters());
});
app.get('/seo', async (req, res) => res.json(await seoSnapshot(req.query.admin === '1')));
app.put('/seo/site', async (req, res) => res.json(await saveSite(req.body)));
app.put('/seo/:type/:id', async (req, res) => res.json(await saveSeoEntry(req.params.type, req.params.id, req.body)));
app.post('/blog', async (req, res) => res.status(201).json(await saveBlog(null, req.body)));
app.put('/blog/:id', async (req, res) => res.json(await saveBlog(req.params.id, req.body)));
app.get('/categories', async (req, res) => res.json(await rows('SELECT id,name,slug,image_tile AS imageTile,image_asset AS imageAsset,active FROM wh_catalog_categories ' + (req.query.admin === '1' ? '' : 'WHERE active=1 ') + 'ORDER BY id')));
app.get('/products', async (req, res) => res.json(await listProducts(req.query.admin === '1')));
app.post('/skus/lookup', async (req, res) => {
  if (!Array.isArray(req.body.ids) || req.body.ids.length > 100) fail(400, 'Invalid SKU selection');
  res.json(await readSkus(req.body.ids.map(x => positive(x))));
});
app.post('/products', async (req, res) => res.status(201).json(await createProduct(req.body)));
app.patch('/products/:id', async (req, res) => res.json(await updateProduct(positive(req.params.id), req.body)));
app.post('/products/:id/variants', async (req, res) => res.status(201).json(await appendVariant(positive(req.params.id), req.body)));
app.patch('/variants/:id', async (req, res) => {
  const b = req.body,
    id = positive(req.params.id),
    price = integer(b.pricePaise, 'price', 1),
    compare = b.comparePricePaise == null || b.comparePricePaise === '' ? null : integer(b.comparePricePaise, 'compare price', price);
  await tx(async conn => {
    const result = await rows('UPDATE wh_catalog_skus SET price_paise=?,compare_price_paise=?,stock=?,active=? WHERE id=?', [price, compare, integer(b.stock, 'stock', 0, 1000000), b.active !== false, id], conn);
    if (!result.affectedRows) fail(404, 'Variant not found');
    if (b.productDetails !== undefined) await rows('UPDATE wh_catalog_skus SET product_details=? WHERE id=?', [JSON.stringify(detailsPayload(b.productDetails)), id], conn);
    if (b.imageSources !== undefined) await updateSkuGallery(conn, id, b.imageSources);
  });
  res.json({
    ok: true
  });
});
app.post('/offers', async (req, res) => {
  const {
    skuIds,
    mode,
    discountPercent
  } = req.body;
  if (!Array.isArray(skuIds) || !skuIds.length || skuIds.length > 500 || !['apply', 'remove'].includes(mode)) fail(400, 'Select valid variants and an offer action.');
  const ids = skuIds.map(x => positive(x, 'SKU ID'));
  if (new Set(ids).size !== ids.length) fail(400, 'Duplicate variant selection');
  const pct = mode === 'apply' ? integer(discountPercent, 'discount percentage', 1, 90) : 0;
  await tx(async conn => {
    const selected = await rows('SELECT s.id,s.price_paise AS price,s.compare_price_paise AS compare_price,s.active AS sku_active,p.active AS product_active,c.active AS category_active FROM wh_catalog_skus s JOIN wh_catalog_products p ON p.id=s.product_id JOIN wh_catalog_categories c ON c.id=p.category_id WHERE s.id IN (' + ids.map(() => '?').join(',') + ') ORDER BY s.id FOR UPDATE', ids, conn);
    if (selected.length !== ids.length || mode === 'apply' && selected.some(v => !v.sku_active || !v.product_active || !v.category_active)) fail(409, 'A selected variant is unavailable. Refresh and try again.');
    for (const v of selected) {
      const base = Math.max(Number(v.price), Number(v.compare_price) || 0),
        price = mode === 'remove' ? base : Math.max(1, Math.floor(base * (100 - pct) / 100));
      await rows('UPDATE wh_catalog_skus SET price_paise=?,compare_price_paise=? WHERE id=?', [price, mode === 'remove' ? null : base, v.id], conn);
    }
  });
  res.json({
    ok: true,
    count: ids.length
  });
});
function categoryImage(value) {
  if (value == null || value === '') return null;
  const asset = cmsImage(value);
  if (!asset || asset.length > 2048) fail(400, 'Use a valid HTTPS link or upload the image first.');
  return asset;
}
app.post('/categories', async (req, res) => {
  let b = req.body,
    n = string(b.name, 'category', 120);
  const r = await rows('INSERT INTO wh_catalog_categories(name,slug,image_tile,image_asset,active) VALUES(?,?,?,?,?)', [n, slug(n), integer(b.imageTile ?? 0, 'image tile', 0, 5), categoryImage(b.imageAsset), b.active !== false]);
  res.status(201).json({
    id: r.insertId
  });
});
app.patch('/categories/:id', async (req, res) => {
  let b = req.body;
  await rows('UPDATE wh_catalog_categories SET name=?,image_tile=?,image_asset=?,active=? WHERE id=?', [string(b.name, 'category', 120), integer(b.imageTile ?? 0, 'image tile', 0, 5), categoryImage(b.imageAsset), b.active !== false, positive(req.params.id)]);
  res.json({
    ok: true
  });
});
app.post('/reservations', async (req, res) => {
  let {
    id,
    items
  } = req.body;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !Array.isArray(items) || !items.length || items.length > 50) fail(400, 'Invalid reservation');
  res.json(await reserve(id, items));
});
app.post('/reservations/:id/commit', async (req, res) => res.json(await finishReservation(req.params.id)));
app.post('/reservations/:id/release', async (req, res) => res.json(await finishReservation(req.params.id, true)));
finish(app, 'catalog', cfg.ports.catalog);
