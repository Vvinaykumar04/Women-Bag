import { rows, tx } from '../../shared/db.js';
import { fail, positive } from '../../shared/http.js';
import { SEO_PAGES, SEO_DEFAULTS, normalizeSeo, normalizeSite, normalizePost, validSlug, productPath, categoryPath, articlePath } from '../../apps/shared/seo.js';
const decode = x => typeof x === 'string' ? JSON.parse(x) : x;
const invalid = fn => {
  try {
    return fn();
  } catch (e) {
    fail(400, e.message);
  }
};
const selectPosts = 'SELECT id,slug,title,excerpt,body,category,author,image,alt,published,seo_json AS seo,published_at AS publishedAt,updated_at AS updatedAt FROM wh_blog_posts';
export async function seoSnapshot(admin = false, conn) {
  const [settings] = await rows('SELECT settings_json FROM wh_seo_settings WHERE id=1', [], conn);
  const rec = await rows("SELECT entity_type AS type,entity_id AS ident,metadata_json FROM wh_seo_entries e " + (admin ? '' : "WHERE e.entity_type='page' OR (e.entity_type='product' AND EXISTS(SELECT 1 FROM wh_catalog_products p JOIN wh_catalog_categories c ON c.id=p.category_id WHERE p.id=e.entity_id AND p.active=1 AND c.active=1)) OR (e.entity_type='category' AND EXISTS(SELECT 1 FROM wh_catalog_categories c WHERE c.id=e.entity_id AND c.active=1))"), [], conn);
  const ps = await rows(selectPosts + (admin ? '' : ' WHERE published=1') + ' ORDER BY published_at DESC,id DESC', [], conn);
  const redirects = await rows('SELECT old_path AS oldPath,new_path AS newPath FROM wh_seo_redirects', [], conn);
  return {
    site: normalizeSite(settings ? decode(settings.settings_json) : SEO_DEFAULTS),
    records: Object.fromEntries(rec.map(r => [r.type + ':' + r.ident, decode(r.metadata_json)])),
    posts: ps.map(p => ({
      ...p,
      id: Number(p.id),
      published: !!p.published,
      seo: decode(p.seo) || {},
      publishedAt: p.publishedAt ? String(p.publishedAt).replace(' ', 'T') + 'Z' : null,
      updatedAt: String(p.updatedAt).replace(' ', 'T') + 'Z'
    })),
    redirects: Object.fromEntries(redirects.map(r => [r.oldPath, r.newPath]))
  };
}
export async function saveSite(body) {
  const value = invalid(() => normalizeSite(body));
  if (value.image.length > 2048) fail(400, 'Upload the image before saving.');
  await rows('INSERT INTO wh_seo_settings(id,settings_json) VALUES(1,?) ON DUPLICATE KEY UPDATE settings_json=VALUES(settings_json)', [JSON.stringify(value)]);
  return value;
}
async function collision(conn, newPath) {
  const [existing] = await rows('SELECT old_path FROM wh_seo_redirects WHERE old_path=?', [newPath], conn);
  if (existing) fail(409, 'This URL is reserved by an existing redirect. Choose a different slug.');
}
async function redirect(conn, oldPath, newPath) {
  if (oldPath === newPath) return;
  await collision(conn, newPath);
  await rows('UPDATE wh_seo_redirects SET new_path=? WHERE new_path=?', [newPath, oldPath], conn);
  await rows('INSERT INTO wh_seo_redirects(old_path,new_path) VALUES(?,?) ON DUPLICATE KEY UPDATE new_path=VALUES(new_path)', [oldPath, newPath], conn);
}
export async function saveSeoEntry(type, id, body) {
  const metadata = invalid(() => normalizeSeo(body));
  if (metadata.image.length > 2048) fail(400, 'Upload the image before saving.');
  return tx(async conn => {
    if (type === 'page') {
      if (!Object.hasOwn(SEO_PAGES, id)) fail(404, 'Page not found');
    } else if (['product', 'category'].includes(type)) {
      id = positive(id);
      const table = type === 'product' ? 'wh_catalog_products' : 'wh_catalog_categories';
      const [p] = await rows('SELECT id,slug FROM ' + table + ' WHERE id=? FOR UPDATE', [id], conn);
      if (!p) fail(404, 'Catalogue item not found');
      if (body.slug !== undefined && body.slug !== p.slug) {
        const slug = body.slug;
        if (!validSlug(slug) || type === 'category' && ['all', 'new', 'offers'].includes(slug)) fail(400, 'Enter a unique URL slug with lowercase letters, numbers and hyphens.');
        const oldPath = type === 'product' ? productPath(p) : categoryPath(p.slug),
          newPath = type === 'product' ? productPath({
            slug
          }) : categoryPath(slug);
        await redirect(conn, oldPath, newPath);
        await rows('UPDATE ' + table + ' SET slug=? WHERE id=?', [slug, id], conn);
      }
    } else fail(400, 'Invalid SEO entry type');
    await rows('INSERT INTO wh_seo_entries(entity_type,entity_id,metadata_json) VALUES(?,?,?) ON DUPLICATE KEY UPDATE metadata_json=VALUES(metadata_json)', [type, String(id), JSON.stringify(metadata)], conn);
    return {
      ok: true
    };
  });
}
export async function saveBlog(id, body) {
  const p = invalid(() => normalizePost(body));
  if (p.image.length > 2048 || p.seo.image.length > 2048) fail(400, 'Upload images before saving.');
  return tx(async conn => {
    let prev = null;
    if (id) {
      id = positive(id);
      [prev] = await rows('SELECT id,slug,published_at AS date FROM wh_blog_posts WHERE id=? FOR UPDATE', [id], conn);
      if (!prev) fail(404, 'Blog post not found');
      if (prev.slug !== p.slug) await redirect(conn, articlePath(prev), articlePath(p));
    } else await collision(conn, articlePath(p));
    const params = [p.slug, p.title, p.excerpt, p.body, p.category, p.author, p.image, p.alt, p.published, JSON.stringify(p.seo)],
      date = p.published ? prev?.date || new Date() : prev?.date || null;
    if (prev) await rows('UPDATE wh_blog_posts SET slug=?,title=?,excerpt=?,body=?,category=?,author=?,image=?,alt=?,published=?,seo_json=?,published_at=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [...params, date, id], conn);else {
      const r = await rows('INSERT INTO wh_blog_posts(slug,title,excerpt,body,category,author,image,alt,published,seo_json,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)', [...params, date], conn);
      id = Number(r.insertId);
    }
    return {
      id
    };
  });
}
