import { canonicalMatrix, groupKey, variantKey } from '../../apps/shared/variant-matrix.js';
import { validateProductDetails, readProductDetails } from '../../apps/shared/product-details.js';
import { rows, tx } from '../../shared/db.js';
import { fail, sha, positive, string, integer, slug } from '../../shared/http.js';
import { checkVariants, normalizeVariant } from '../../shared/variants.js';
import { directGallery, isDirectImage, validateImageSources, mergeGalleryMedia } from '../../apps/shared/content.js';
export function detailsPayload(value) {
  try {
    return validateProductDetails(value);
  } catch (e) {
    fail(400, e.message);
  }
}
export const gallery = (tile, set) => {
  let col = tile % 3,
    row = Math.floor(tile / 3),
    base = set ? 'bags-alternate.png' : 'bags.png',
    side = set ? 'bags-alternate-side.png' : 'bags-side.png';
  return [{
    asset: '/assets/' + base,
    col,
    row,
    x: 0,
    y: 0,
    f: 1,
    label: 'Front View'
  }, {
    asset: '/assets/' + side,
    col,
    row,
    x: 0,
    y: 0,
    f: 1,
    label: 'Side View'
  }, {
    asset: '/assets/' + base,
    col,
    row,
    x: .27,
    y: tile === 5 ? .23 : .43,
    f: .48,
    label: 'Material & Detail'
  }];
};
function parseGroupImages(raw) {
  try {
    if (!raw) return null;
    const a = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(a) && a.length ? a : null;
  } catch {
    return null;
  }
}
export async function optionMasters(conn) {
  const colors = await rows('SELECT id,name,hex FROM wh_catalog_color_master ORDER BY name', [], conn),
    sizes = await rows('SELECT id,name,dimensions FROM wh_catalog_size_master ORDER BY id', [], conn);
  return {
    colors,
    sizes
  };
}
const select = 'SELECT s.id,s.product_id AS productId,s.sku,s.price_paise AS pricePaise,s.compare_price_paise AS comparePricePaise,s.stock,s.active,s.product_details AS productDetails,c.name AS color,c.hex,z.name AS size,z.dimensions,p.name AS productName,p.active AS productActive,k.active AS categoryActive,p.slug,p.variant_mode AS variantMode,g.images_json AS groupImages FROM wh_catalog_skus s JOIN wh_catalog_products p ON p.id=s.product_id JOIN wh_catalog_categories k ON k.id=p.category_id LEFT JOIN wh_catalog_colors c ON s.color_id=c.id LEFT JOIN wh_catalog_sizes z ON s.size_id=z.id LEFT JOIN wh_catalog_gallery_groups g ON g.product_id=s.product_id AND g.scope_key=CASE WHEN c.id IS NULL THEN \'all\' ELSE CONCAT(\'color:\',LOWER(c.name)) END';
export async function readSkus(ids, conn, includeInactive = false) {
  if (!ids.length) return [];
  const rv = await rows(select + ' WHERE s.id IN (' + ids.map(() => '?').join(',') + ')' + (includeInactive ? '' : ' AND s.active=1 AND p.active=1 AND k.active=1'), ids, conn);
  const im = await rows('SELECT sku_id AS skuId,asset,tile_col AS col,tile_row AS tileRow,crop_x AS x,crop_y AS y,crop_f AS f,label FROM wh_catalog_sku_images WHERE sku_id IN (' + ids.map(() => '?').join(',') + ') ORDER BY position', ids, conn);
  return rv.map(({
    groupImages,
    ...v
  }) => ({
    ...v,
    productDetails: readProductDetails(v.productDetails),
    id: Number(v.id),
    productId: Number(v.productId),
    pricePaise: Number(v.pricePaise),
    comparePricePaise: v.comparePricePaise == null ? null : Number(v.comparePricePaise),
    stock: Number(v.stock),
    active: !!v.active,
    images: parseGroupImages(groupImages) || im.filter(x => Number(x.skuId) === Number(v.id)).map(i => ({
      asset: i.asset,
      direct: isDirectImage(i.asset),
      col: Number(i.col),
      row: Number(i.tileRow),
      x: Number(i.x),
      y: Number(i.y),
      f: Number(i.f),
      label: i.label
    }))
  }));
}
export async function listProducts(admin = false) {
  const ps = await rows('SELECT p.id,p.name,p.slug,p.description,p.material,p.badge,p.product_details AS productDetails,p.variant_mode AS variantMode,p.active,p.category_id AS categoryId,c.name AS category,c.slug AS categorySlug FROM wh_catalog_products p JOIN wh_catalog_categories c ON c.id=p.category_id ' + (admin ? '' : 'WHERE p.active=1 AND c.active=1 ') + 'ORDER BY p.id');
  if (!ps.length) return [];
  const ids = ps.map(p => p.id),
    ss = await rows('SELECT id FROM wh_catalog_skus WHERE product_id IN (' + ids.map(() => '?').join(',') + ')' + (admin ? '' : ' AND active=1') + ' ORDER BY id', ids);
  const vs = await readSkus(ss.map(s => s.id), undefined, admin);
  return ps.map(p => ({
    ...p,
    productDetails: readProductDetails(p.productDetails),
    id: Number(p.id),
    categoryId: Number(p.categoryId),
    active: !!p.active,
    variants: vs.filter(v => v.productId === Number(p.id))
  })).filter(p => admin || p.variants.length);
}
async function addOptions(conn, productId, v) {
  let colorId = null,
    sizeId = null;
  if (v.color) {
    await rows('INSERT IGNORE INTO wh_catalog_color_master(name,hex) VALUES(?,?)', [v.color, v.hex], conn);
    await rows('INSERT INTO wh_catalog_colors(product_id,name,hex) VALUES(?,?,?) ON DUPLICATE KEY UPDATE hex=VALUES(hex)', [productId, v.color, v.hex], conn);
    [{
      id: colorId
    }] = await rows('SELECT id FROM wh_catalog_colors WHERE product_id=? AND name=?', [productId, v.color], conn);
  }
  if (v.size) {
    await rows('INSERT IGNORE INTO wh_catalog_size_master(name,dimensions) VALUES(?,?)', [v.size, v.dimensions], conn);
    await rows('INSERT INTO wh_catalog_sizes(product_id,name,dimensions) VALUES(?,?,?) ON DUPLICATE KEY UPDATE dimensions=VALUES(dimensions)', [productId, v.size, v.dimensions], conn);
    [{
      id: sizeId
    }] = await rows('SELECT id FROM wh_catalog_sizes WHERE product_id=? AND name=?', [productId, v.size], conn);
  }
  return {
    colorId,
    sizeId,
    key: 'c' + (colorId || 0) + ':s' + (sizeId || 0)
  };
}
async function addSku(conn, productId, variant, mode, skipImages = false) {
  const {
    colorId,
    sizeId,
    key
  } = await addOptions(conn, productId, variant);
  let r = await rows('INSERT INTO wh_catalog_skus(product_id,sku,color_id,size_id,variant_mode,option_key,price_paise,compare_price_paise,stock,active,product_details) VALUES(?,?,?,?,?,?,?,?,?,?,?)', [productId, variant.sku, colorId, sizeId, mode, key, variant.pricePaise, variant.comparePricePaise, variant.stock, variant.active, JSON.stringify(variant.productDetails || {})], conn);
  if (!skipImages) for (const [i, img] of (directGallery(variant.imageSources).length ? directGallery(variant.imageSources) : gallery(variant.imageTile, variant.photoSet)).entries()) await rows('INSERT INTO wh_catalog_sku_images(sku_id,position,asset,tile_col,tile_row,crop_x,crop_y,crop_f,label) VALUES(?,?,?,?,?,?,?,?,?)', [r.insertId, i, img.asset, img.col, img.row, img.x, img.y, img.f, img.label], conn);
  return r.insertId;
}
export async function createProduct(body) {
  const mode = body.variantMode || 'none',
    details = detailsPayload(body.productDetails);
  return tx(async c => {
    const matrix = body.matrix ? await checkedMatrix(c, mode, body) : null,
      variants = matrix ? matrix.rows : checkVariants(mode, body.variants);
    const r = await rows('INSERT INTO wh_catalog_products(category_id,slug,name,description,material,badge,variant_mode,active,product_details) VALUES(?,?,?,?,?,?,?,?,?)', [positive(body.categoryId), slug(body.slug || body.name), string(body.name, 'product name', 180), string(body.description || '', 'description', 3000, 0), string(body.material || 'Textured premium finish', 'material', 160), body.badge ? string(body.badge, 'badge', 50) : null, mode, body.active !== false, JSON.stringify(details)], c);
    for (let v of variants) await addSku(c, r.insertId, v, mode, !!matrix);
    if (matrix) await persistGalleryGroups(c, r.insertId, matrix.groups);
    return {
      id: Number(r.insertId)
    };
  });
}
export async function appendVariant(productId, input) {
  return tx(async c => {
    let [p] = await rows('SELECT variant_mode FROM wh_catalog_products WHERE id=? FOR UPDATE', [productId], c);
    if (!p) fail(404, 'Product not found');
    if (p.variant_mode === 'none') fail(409, 'A product without variations has one SKU; edit its existing SKU.');
    const v = normalizeVariant(p.variant_mode, input);
    return {
      id: await addSku(c, productId, v, p.variant_mode)
    };
  });
}
export async function reserve(id, items) {
  const clean = items.map(i => ({
    skuId: positive(i.skuId, 'SKU ID'),
    quantity: integer(i.quantity, 'quantity', 1, 99)
  })).sort((a, b) => a.skuId - b.skuId);
  if (new Set(clean.map(i => i.skuId)).size !== clean.length) fail(400, 'Duplicate SKU lines');
  const hash = sha(JSON.stringify(clean));
  return tx(async c => {
    let [old] = await rows('SELECT * FROM wh_catalog_reservations WHERE id=? FOR UPDATE', [id], c);
    if (old) {
      if (old.request_hash !== hash || old.status === 'released') fail(409, 'Reservation cannot be reused');
      let data = await rows('SELECT snapshot_json FROM wh_catalog_reservation_items WHERE reservation_id=? ORDER BY sku_id', [id], c);
      return data.map(x => JSON.parse(x.snapshot_json));
    }
    await rows('INSERT INTO wh_catalog_reservations(id,request_hash) VALUES(?,?)', [id, hash], c);
    let locked = await rows('SELECT id,stock FROM wh_catalog_skus WHERE id IN (' + clean.map(() => '?').join(',') + ') ORDER BY id FOR UPDATE', clean.map(i => i.skuId), c);
    const vs = await readSkus(clean.map(i => i.skuId), c);
    let result = [];
    for (const i of clean) {
      const v = vs.find(v => v.id === i.skuId),
        l = locked.find(x => Number(x.id) === i.skuId);
      if (!v || !l || Number(l.stock) < i.quantity) fail(409, 'A selected variant is unavailable or out of stock');
      const snap = {
        ...v,
        quantity: i.quantity
      };
      await rows('UPDATE wh_catalog_skus SET stock=stock-? WHERE id=?', [i.quantity, i.skuId], c);
      await rows('INSERT INTO wh_catalog_reservation_items(reservation_id,sku_id,quantity,snapshot_json) VALUES(?,?,?,?)', [id, v.id, i.quantity, JSON.stringify(snap)], c);
      result.push(snap);
    }
    return result;
  });
}
export async function finishReservation(id, release = false) {
  return tx(async c => {
    let [r] = await rows('SELECT status FROM wh_catalog_reservations WHERE id=? FOR UPDATE', [id], c);
    if (!r) return {
      ok: true
    };
    if (r.status === 'released' || r.status === 'committed') return {
      ok: true,
      status: r.status
    };
    if (release) {
      const its = await rows('SELECT sku_id,quantity FROM wh_catalog_reservation_items WHERE reservation_id=? ORDER BY sku_id', [id], c);
      for (let i of its) await rows('UPDATE wh_catalog_skus SET stock=stock+? WHERE id=?', [i.quantity, i.sku_id], c);
    }
    await rows('UPDATE wh_catalog_reservations SET status=? WHERE id=?', [release ? 'released' : 'committed', id], c);
    return {
      ok: true
    };
  });
}
export async function updateSkuGallery(conn, id, sources) {
  const [v] = await rows('SELECT s.product_id AS productId,c.name AS color FROM wh_catalog_skus s LEFT JOIN wh_catalog_colors c ON c.id=s.color_id WHERE s.id=?', [id], conn);
  if (v) {
    const [group] = await rows('SELECT id FROM wh_catalog_gallery_groups WHERE product_id=? AND scope_key=?', [v.productId, groupKey(v.color)], conn);
    if (group) {
      await persistGalleryGroups(conn, v.productId, [{
        key: groupKey(v.color),
        sources
      }]);
      return;
    }
  }
  const error = validateImageSources(sources);
  if (error || sources.some(x => x.length > 2048)) fail(400, error || 'Upload images before saving.');
  let images = directGallery(sources);
  if (!images.length) {
    const old = await rows('SELECT asset FROM wh_catalog_sku_images WHERE sku_id=?', [id], conn);
    if (old.every(i => !isDirectImage(i.asset))) return;
    images = gallery(0, 0);
  }
  await rows('DELETE FROM wh_catalog_sku_images WHERE sku_id=?', [id], conn);
  for (const [i, img] of images.entries()) await rows('INSERT INTO wh_catalog_sku_images(sku_id,position,asset,tile_col,tile_row,crop_x,crop_y,crop_f,label) VALUES(?,?,?,?,?,?,?,?,?)', [id, i, img.asset, img.col, img.row, img.x, img.y, img.f, img.label], conn);
}
export async function updateProduct(id, b) {
  const name = string(b.name, 'name', 180),
    description = string(b.description ?? '', 'description', 3000, 0),
    material = string(b.material, 'material', 160),
    categoryId = positive(b.categoryId);
  const productDetails = b.productDetails === undefined ? undefined : detailsPayload(b.productDetails);
  let overrides;
  if (b.variantDetails !== undefined) {
    if (!Array.isArray(b.variantDetails) || b.variantDetails.length > 100) fail(400, 'Invalid SKU details');
    const seen = new Set();
    overrides = b.variantDetails.map(item => {
      const skuId = positive(item?.id, 'SKU ID');
      if (seen.has(skuId)) fail(400, 'Duplicate SKU details');
      seen.add(skuId);
      return {
        id: skuId,
        details: detailsPayload(item.productDetails)
      };
    });
  }
  return tx(async conn => {
    const [p] = await rows('SELECT id,variant_mode FROM wh_catalog_products WHERE id=? FOR UPDATE', [id], conn);
    if (!p) fail(404, 'Product not found');
    if (b.matrix) {
      if (b.variantMode !== p.variant_mode) fail(400, 'Variation type cannot change for an existing product.');
      const matrix = await checkedMatrix(conn, p.variant_mode, b, true, id);
      await reconcileMatrix(conn, id, p.variant_mode, matrix);
    }
    if (overrides?.length) {
      let owned = await rows('SELECT id FROM wh_catalog_skus WHERE product_id=? AND id IN (' + overrides.map(() => '?').join(',') + ') ORDER BY id FOR UPDATE', [id, ...overrides.map(x => x.id)], conn);
      if (owned.length !== overrides.length) fail(400, 'A SKU does not belong to this product.');
    }
    const values = [name, description, material, b.badge || null, categoryId, b.active !== false];
    let sets = 'name=?,description=?,material=?,badge=?,category_id=?,active=?';
    if (productDetails !== undefined) {
      sets += ',product_details=?';
      values.push(JSON.stringify(productDetails));
    }
    await rows('UPDATE wh_catalog_products SET ' + sets + ' WHERE id=?', [...values, id], conn);
    for (const item of overrides || []) await rows('UPDATE wh_catalog_skus SET product_details=? WHERE id=? AND product_id=?', [JSON.stringify(item.details), item.id, id], conn);
    return {
      ok: true
    };
  });
}
async function checkedMatrix(conn, mode, body, allowEmpty = false, productId = null) {
  let matrix;
  try {
    matrix = canonicalMatrix(mode, body.variants, body.imageGroups || [], await optionMasters(conn), {
      allowEmpty
    });
  } catch (e) {
    fail(400, e.message);
  }
  for (const g of matrix.groups) {
    if (g.sources !== undefined && !g.sources[0]) fail(400, 'Image 1 is required for each gallery.');
    if (g.sources === undefined) {
      if (!productId) fail(400, 'Image 1 is required for each gallery.');
      const [stored] = await rows('SELECT images_json FROM wh_catalog_gallery_groups WHERE product_id=? AND scope_key=?', [productId, g.key], conn);
      const current = parseGroupImages(stored?.images_json) || (await legacyImagesForGroup(conn, productId, g.key));
      if (!current.some(x => x.type !== 'video')) fail(400, 'Image 1 is required for each gallery.');
    }
  }
  const originals = matrix.rows;
  const validated = originals.length ? checkVariants(mode, originals) : [];
  return {
    rows: validated.map((v, i) => ({
      ...v,
      id: originals[i].id ?? null,
      originalStock: originals[i].originalStock
    })),
    groups: matrix.groups
  };
}

async function legacyImagesForGroup(conn, productId, key) {
  const r = await rows(
    'SELECT i.asset,i.tile_col AS col,i.tile_row AS tileRow,i.crop_x AS x,i.crop_y AS y,i.crop_f AS f,i.label FROM wh_catalog_sku_images i JOIN wh_catalog_skus s ON s.id=i.sku_id LEFT JOIN wh_catalog_colors c ON c.id=s.color_id WHERE s.product_id=? AND s.id=(SELECT MIN(s2.id) FROM wh_catalog_skus s2 LEFT JOIN wh_catalog_colors c2 ON c2.id=s2.color_id WHERE s2.product_id=? AND (CASE WHEN c2.id IS NULL THEN ? ELSE CONCAT(?,LOWER(c2.name)) END)=?) ORDER BY i.position',
    [productId, productId, 'all', 'color:', key],
    conn
  );

  return r.map(i => ({
    asset: i.asset,
    direct: isDirectImage(i.asset),
    col: Number(i.col),
    row: Number(i.tileRow),
    x: Number(i.x),
    y: Number(i.y),
    f: Number(i.f),
    label: i.label
  }));
}

async function persistGalleryGroups(conn, productId, groups) {
  for (const g of groups) {
    let [existing] = await rows('SELECT images_json FROM wh_catalog_gallery_groups WHERE product_id=? AND scope_key=? FOR UPDATE', [productId, g.key], conn);
    if (existing && g.sources === undefined && g.video === undefined) continue;
    if (g.sources !== undefined) {
      const err = validateImageSources(g.sources);
      if (err || g.sources.some(x => x.length > 2048)) fail(400, err || 'Upload images before saving.');
    }
    if (g.video && g.video.length > 2048) fail(400, 'Upload the video before saving.');
    const prior = parseGroupImages(existing?.images_json) || (await legacyImagesForGroup(conn, productId, g.key));
    const images = mergeGalleryMedia(prior, g, gallery(0, 0));
    await rows('INSERT INTO wh_catalog_gallery_groups(product_id,scope_key,images_json) VALUES(?,?,?) ON DUPLICATE KEY UPDATE images_json=VALUES(images_json)', [productId, g.key, JSON.stringify(images)], conn);
  }
}
async function reconcileMatrix(conn, productId, mode, matrix) {
  const existing = await rows('SELECT s.id,s.sku,s.stock,c.name AS color,z.name AS size FROM wh_catalog_skus s LEFT JOIN wh_catalog_colors c ON c.id=s.color_id LEFT JOIN wh_catalog_sizes z ON z.id=s.size_id WHERE s.product_id=? ORDER BY s.id FOR UPDATE', [productId], conn),
    kept = new Set();
  for (const v of matrix.rows) {
    const old = existing.find(x => variantKey(x.color, x.size) === variantKey(v.color, v.size));
    if (v.id != null && (!old || Number(v.id) !== Number(old.id))) fail(400, 'SKU does not match the selected combination.');
    if (old) {
      if (v.sku.toLowerCase() !== old.sku.toLowerCase()) fail(400, 'Existing SKU codes cannot be changed.');
      let stock = v.stock;
      if (v.originalStock !== undefined && Number(v.originalStock) !== Number(old.stock)) {
        if (Number(v.originalStock) !== Number(v.stock)) fail(409, 'Stock changed while editing. Refresh and try again.');
        stock = Number(old.stock);
      }
      await rows('UPDATE wh_catalog_skus SET price_paise=?,compare_price_paise=?,stock=?,active=?,product_details=? WHERE id=?', [v.pricePaise, v.comparePricePaise, stock, v.active, JSON.stringify(v.productDetails), old.id], conn);
      kept.add(Number(old.id));
    } else kept.add(Number(await addSku(conn, productId, v, mode, true)));
  }
  for (const old of existing) if (!kept.has(Number(old.id))) await rows('UPDATE wh_catalog_skus SET active=0 WHERE id=?', [old.id], conn);
  await persistGalleryGroups(conn, productId, matrix.groups);
}
