import { pool, rows } from '../shared/db.js';
import { createProduct } from '../services/catalog/repository.js';
import { LOCAL_ADMIN_HASH } from './local-admin-hash.js';
const cats = ['Totes', 'Shoulder Bags', 'Crossbody Bags', 'Clutches'];
const models = [{
  name: 'The Atelier Tote',
  category: 0,
  price: 429900,
  old: 529900,
  stock: 38,
  mode: 'both',
  badge: 'BESTSELLER',
  colors: [['Cognac', '#a4714b', 0, ['Medium', 'Large', 'Small']], ['Black', '#24201f', 1, ['Small', 'Medium']]]
}, {
  name: 'The Noir Shoulder',
  category: 1,
  price: 349900,
  stock: 24,
  mode: 'color',
  badge: 'NEW',
  colors: [['Black', '#252120', 0, [null]], ['Cognac', '#a66a3e', 1, [null]]]
}, {
  name: 'The Sienna Crossbody',
  category: 2,
  price: 289900,
  old: 349900,
  stock: 18,
  mode: 'both',
  badge: 'LIMITED STOCK',
  colors: [['Burgundy', '#783146', 0, ['Medium', 'Small']], ['Ivory', '#ebddc9', 1, ['Small', 'Medium']]]
}, {
  name: 'The Pearl Quilted',
  category: 1,
  price: 379900,
  stock: 42,
  mode: 'color',
  badge: 'NEW',
  colors: [['Ivory', '#e8dbcb', 0, [null]], ['Black', '#24201f', 1, [null]]]
}, {
  name: 'The Willow Hobo',
  category: 0,
  price: 459900,
  stock: 18,
  mode: 'size',
  colors: [[null, null, 0, ['Medium', 'Large', 'Small']]]
}, {
  name: 'The Olive Evening Clutch',
  category: 3,
  price: 249900,
  stock: 5,
  mode: 'none',
  badge: 'LIMITED STOCK',
  colors: [[null, null, 0, [null]]]
}];
const sizes = {
  Small: ['22 × 16 × 8 cm', -40000, 'S'],
  Medium: ['30 × 23 × 12 cm', 0, 'M'],
  Large: ['36 × 28 × 14 cm', 70000, 'L']
};
try {
  if (process.env.APP_ENV === 'production') throw Error('Demo seed is disabled in production. Create verified catalogue data and administer users with the operator commands.');
  let [count] = await rows('SELECT COUNT(*) AS count FROM wh_catalog_products');
  if (Number(count.count) === 0) {
    for (let i = 0; i < cats.length; i++) await rows('INSERT IGNORE INTO wh_catalog_categories(name,slug,image_tile) VALUES(?,?,?)', [cats[i], cats[i].toLowerCase().replaceAll(' ', '-'), [0, 1, 2, 5][i]]);
    const savedCats = await rows('SELECT id,name FROM wh_catalog_categories');
    for (const [i, m] of models.entries()) {
      const parts = m.colors.flatMap(([color, hex, photoSet, sizeList], ci) => sizeList.map(size => ({
        color,
        hex,
        photoSet,
        size,
        ci
      })));
      await createProduct({
        name: m.name,
        categoryId: savedCats.find(c => c.name === cats[m.category]).id,
        variantMode: m.mode,
        badge: m.badge,
        description: 'A signature silhouette with thoughtfully arranged compartments and refined detailing. Sample catalogue data; replace with actual product specifications.',
        material: 'Textured premium finish',
        variants: parts.map((v, index) => ({
          sku: 'WOM-' + String(i + 1).padStart(3, '0') + '-' + (v.color ? 'C' + (v.ci + 1) : 'N') + '-' + (sizes[v.size]?.[2] || 'STD'),
          color: v.color,
          hex: v.hex,
          size: v.size,
          dimensions: sizes[v.size]?.[0] || null,
          pricePaise: m.price + (sizes[v.size]?.[1] || 0) + (v.ci ? 20000 : 0),
          comparePricePaise: m.old ? m.old + (sizes[v.size]?.[1] || 0) + (v.ci ? 20000 : 0) : null,
          stock: Math.floor(m.stock / parts.length) + (index < m.stock % parts.length ? 1 : 0),
          imageTile: i,
          photoSet: v.photoSet
        }))
      });
    }
    console.log('Seeded illustrative products representing all four variation modes.');
  } else console.log('Catalogue not empty: sample products skipped.');
  await rows("INSERT IGNORE INTO wh_commerce_coupons(code,discount_type,discount_value,min_subtotal_paise) VALUES('WELCOME10','percent',10,0),('LUXE500','fixed',50000,500000)");
  if (process.argv.includes('--local-admin')) {
    const email = 'admin@admin.com';
    let [existing] = await rows('SELECT id,role FROM wh_identity_users WHERE email=?', [email]);
    if (!existing) {
      await rows('INSERT INTO wh_identity_users(name,email,password_hash,role) VALUES(?,?,?,?)', ['Local Administrator', email, LOCAL_ADMIN_HASH, 'admin']);
      console.log('Local admin created. Change the requested development password before deployment.');
    } else console.log('Admin email already exists; account unchanged. Role:', existing.role);
  }
} catch (e) {
  console.error(e.code || '', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
