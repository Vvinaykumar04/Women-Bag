# WOMEN. — React / Node.js microservice commerce

Approved design: [Latest Women Figma design](https://www.figma.com/design/Vq2OzoFlRa03q5xNTDC0KV). The application is rebuilt as two actual React applications, not a static Figma wrapper. The delivered project contains the React/Node implementation; the linked Figma is the visual reference.

## Developer architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the modular frontend, separate API clients, service ownership, and update instructions. The refactor changes source organization only; the approved visual design and existing database schema are preserved.

## Windows + XAMPP setup
Extract the archive into `C:\Users\Public\Vinay\Work`. The project folder will be `C:\Users\Public\Vinay\Work\Women - React Node MySQL Microservices`. If this folder already exists, back up your current project (especially `.env`, `uploads/` and the MySQL database) before replacing source files. Do not overwrite your existing configuration or uploaded images. Use Node.js 20.19+ and start **MySQL** in XAMPP. Your existing MySQL/MariaDB database must be named **women**. phpMyAdmin is the database management UI; Node connects directly to MySQL, not to the phpMyAdmin URL.

Open a terminal in **Women - React Node MySQL Microservices**, then:
```powershell
npm ci
npm run setup
npm run db:migrate
npm run db:seed -- --local-admin
npm run build
npm start
```
Alternatively double-click `START-WINDOWS.bat` (or run `START-WINDOWS.ps1` in PowerShell). The setup generates a private random service key and initializes `.env` with local XAMPP defaults: host 127.0.0.1, port 3306, database women, user root, empty password. If your MySQL port or credentials differ, edit .env **locally** before migrating. Never send credentials over chat. The migrations create and extend namespaced `wh_*` tables and indexes, including the image-source schema. They never drop the existing database, overwrite existing non-project tables, or reset data. Review `database/migrations/` and back up existing data first if the database contains important records. The sample catalog is only seeded if the WOMEN catalog is empty.

- Storefront: **http://localhost:4300/**
- Customer login: **http://localhost:4300/login**
- Customer signup: **http://localhost:4300/signup**
- Admin login: **http://localhost:4300/admin/login**

The local admin seed creates `admin@admin.com` with the requested development password, hashed using scrypt. It **does not change an existing account** or elevate an existing customer account. Change this weak development password before public deployment; do not use these credentials publicly. To create an additional admin, set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD in a private terminal and run `npm run admin:create`. To change the existing admin password, set ADMIN_PASSWORD privately to a strong new password and run `npm run admin:password` (optional ADMIN_EMAIL; defaults to admin@admin.com). It invalidates existing sessions.

For development with hot reload: `npm run dev`. Storefront http://localhost:5173 and admin http://localhost:5174/admin/login. Gateway remains http://localhost:4300, and the frontend dev servers proxy /api requests to it. Do not expose the development servers to the internet.

## Service architecture

| Process | Port | Owns |
|---|---:|---|
| API Gateway / storefront BFF | 4300 | Public API, cookie sessions, store routing, serves both built React apps |
| Identity | 4301 | Password hashes, users, role authorization, session token hashes |
| Catalog + Inventory | 4302 | Categories, products, optional color/size options, SKUs, images, atomic stock reservations |
| Commerce | 4303 | Persistent carts/wishlists, coupon evaluation, orders, immutable purchasing snapshots, payment metadata, fulfilment |
| Admin BFF | 4304 | Role-protected admin aggregation and management routes |

Each service runs in its own Node.js process and listens on loopback. Gateway calls authenticated internal service endpoints; the database is shared as requested, with service-owned table prefixes and no cross-service SQL joins. The admin and customer session cookies are distinct, HTTP-only and same-site. Passwords are salted/scrypt-hashed and only session token hashes are persisted. Product and order queries are parameterized. Production deployments must use HTTPS/`COOKIE_SECURE=true`, a least-privilege DB service user, proper key management, rate limits, monitored backups and an external message queue/outbox for cross-service reservation recovery.

## Schema and optional variants

Each product has one mode: **none**, **color**, **size**, **both**. Every sellable item always has a SKU. A standard product has one SKU with both option IDs null. Color-only SKUs have color and no size. Size-only SKUs have size and no color. Both mode uses the specific valid combinations rather than requiring a cross-product. Unique option keys prevent duplicate combinations; independent SKU prices, stock and images are stored separately. Product options are normalized to color and size tables with product-scoped foreign keys. Cart/wishlist store SKU IDs, not product IDs. Checkout revalidates stock and price, reserves the exact SKU within a MySQL transaction, records immutable product name/color/size/SKU/unit price/photo snapshots, and writes order/payment/events. Amounts are integer paise to avoid floating point errors.

The sample catalogue includes all four modes, color-specific gallery photography, responsive full-width catalogue, image zoom and the approved authentication screens. Admin can create categories/products with a selected mode, add variants, update stock/price, edit product metadata, view customer orders and update allowed fulfilment transitions, manage coupons and export order CSV.

## Payment & production boundaries
The app records **Cash on Delivery** orders and sandbox-only UPI, card and net banking selections. No live payment gateway, payment credentials or real online charges. Configure a real provider, signed webhooks/idempotency and refunds before launch. Password-reset email, shipping/courier serviceability, actual product specifications, business policies and verified customer reviews still require business integrations. Product imagery/ratings/prices are concept sample data. Guest customers receive a private order reference/tracking key; signed-in customers see account orders. Never share the tracking key.

## Tests
`npm test` validates the schema and variant modes, prices, password verification, gallery & API contracts. `npm run test:integration` uses the currently running local services and requires `WOMEN_INTEGRATION=1` with a dedicated test database. Set DB_NAME to a dedicated name ending in _test or _integration, start the services with that same database, seed it, and set WOMEN_TEST_ADMIN_PASSWORD privately; then enable WOMEN_INTEGRATION=1. It creates test records only; do not run the integration suite against a production/customer database. All service health routes are available locally at their ports. The actual Windows XAMPP connection cannot be verified until the PC is connected.

### Image Sources
Admin image editors accept direct HTTPS links or local JPG/PNG/WebP/AVIF selections. The browser optimizes local files before uploading. On the Node backend, authenticated media uploads are saved to the project `uploads/` directory; content, category and SKU gallery records store the resulting relative URL. Keep this directory with database backups. Run `npm run db:migrate` for migration 007 and later catalog migrations before serving the updated catalog. The hosted frontend preview stores optimized images in browser-local storage and does not have a shared upload server.

### Latest Storefront And Admin Features (December 28, 2026)
- Responsive homepage, full-width All Bags listing (no testimonials), product detail and category pages with separate testimonial carousels, product thumbnails and hover zoom.
- Homepage testimonials display three cards on desktop, two on tablets and one on phones; additional reviews auto-slide and hover pauses playback. Admin can add or remove up to 20 reviews.
- **Admin → Products / Inventory:** dedicated product add and edit pages; exact SKU gallery images, prices, variants, stock and availability.
- **Admin → Categories:** create, edit, enable or disable categories; update category card images.
- **Admin → Pages & Content:** homepage sections, banners, testimonial images/text, About Us, Contact Us, login/signup images and Terms & Conditions, Privacy Policy and Return Policy. Publish changes without rebuilding.
- **Admin → Contact Messages:** view and mark Contact Us enquiries as read.
- **Admin → Settings → Email (SMTP) Settings:** add or change the SMTP account that emails new enquiries to the store, and send a test email. Requires migration 012. The password is encrypted with a key derived from `INTERNAL_SERVICE_KEY`; enter it again if that key changes.
- **Admin → Settings:** website logo, browser favicon and social profile URLs; all images support HTTPS links or file uploads. Profile icons open in new tabs.
- **Admin → Offers / Coupons / Users / Track Order:** SKU-specific offers, coupons, customer records and order tracking/status.
- Branded page loader appears when loading takes time. Tablet layout tested at 822 × 751; two product cards per row and aligned footer navigation.

The ZIP contains the updated full-stack source, all twelve database migrations and the sample gallery assets. It intentionally does not contain database records, private `.env` credentials, uploaded customer assets, build output or dependency folders. Run the setup steps above. Actual live payment, password reset email and courier integrations are not configured.

### Product Details JSON (Migration 008)
Migration `008_product_details_json.sql` adds a nullable JSON column named `product_details` to both `wh_catalog_products` and `wh_catalog_skus`. Existing rows remain valid and retain their current Product Details and About This Item display. Run the migrations before starting the updated server.

In **Admin → Products → Add Product / Edit Product**, use **Common Product Details**. All SKUs inherit this metadata, including a standard product without variations. For a product that has color, size or both variations, each SKU provides an independent **Variant Details Override**. Edit existing SKU JSON from the product page or Inventory. A shared JSON example:

```json
{
  "details": {
    "Material": "Canvas",
    "Finish": "Matte",
    "Closure": "Zip",
    "Compartments": 3,
    "Care": "Wipe with a dry cloth"
  },
  "about": [
    "Thoughtfully arranged compartments.",
    "Designed for everyday use."
  ]
}
```
A particular SKU can override or add fields:

```json
{
  "details": {
    "Dimensions": "30 × 23 × 12 cm",
    "Weight": "450 g",
    "Finish": "Pebbled finish"
  },
  "about": "This variant has a pebbled finish."
}
```

The selected product category, actual variant color and size remain authoritative. For a standard or partially varied product, descriptive color/size can be provided in JSON if no corresponding selectable option exists. JSON row values may be text, numbers, booleans, or arrays of simple values; `null` removes an inherited custom detail. `about` accepts text or an array of bullet lines; leaving it out inherits the product copy. Invalid JSON, duplicate labels and unsafe keys are rejected. Up to 40 detail rows per object are supported. No further schema migration is needed to add new attribute labels.

Both editors validate JSON and display a live customer preview. Switching SKU updates the displayed details immediately.

### Automatic Variant Matrix (Migration 009)
Migration `009_variant_option_masters.sql` adds MySQL color and size master tables (`wh_catalog_color_master`, `wh_catalog_size_master`) and a shared gallery table (`wh_catalog_gallery_groups`). It backfills names from existing product options and seeds reusable starting options; existing product IDs, SKU IDs, prices, stock, and order snapshots are not deleted. The product-specific color/size tables remain the sellable option records; master choices are validated on each matrix save. Existing SKU image rows remain available as a legacy fallback until the product is edited through the new matrix.

In Admin → Products → Add / Edit Product select:
- **Color & Size:** check colors and then check the exact sizes available for each color. Each checked combination generates an independent SKU, price, stock, and JSON details. Upload only once per color.
- **Size Only:** check sizes; one SKU per selected size, one shared product gallery.
- **Color Only:** check colors; one SKU and gallery per color.
- **Standard:** one SKU and one gallery. No selectable variation.

Add new reusable colors or sizes directly from the master list. When editing, the existing variation type is locked to preserve historic references; exact combinations can be selected, removed, or reselected. Removed combinations are deactivated, not deleted; existing SKU codes and stock are retained. A matrix save updates catalog data transactionally. Images and custom details remain editable separately for each appropriate group/SKU.

Run the migrations before launching the updated backend. The included unit and browser-local regression tests validate matrix selection and edit behavior; run a test on your XAMPP database after backing it up. The hosted preview uses browser-local demonstration data.

### Product media galleries (V18)
Add/Edit Product shows six photo slots in one horizontal row plus an optional video. Image 1 is required for all newly created galleries; existing legacy galleries remain intact. Photos 2–6 and the video are optional. Color groups share media across sizes; size-only products share a single gallery. Direct HTTPS video URLs and authenticated MP4/WebM folder uploads (20 MB maximum) are supported locally. Customer product details show the video as a separate playable thumbnail. The existing migration 009 JSON gallery column stores typed media entries, so no additional migration is required. The hosted demo uses browser-local storage with a smaller upload limit and does not connect to MySQL.

### Technical SEO and Blog CMS (V19 / Migration 010)

Run `npm run db:migrate` against your existing `women` database. Migration 010 adds four new tables (`wh_seo_settings`, `wh_seo_entries`, `wh_seo_redirects`, `wh_blog_posts`) and three sample editorial articles, without dropping or replacing existing records. Sample articles are published for review but default to **noindex** until approved for launch.

- **Admin → SEO Management**: set global brand, defaults, search-verification token and optional GA4 Measurement ID; choose any home/static page, product or category for metadata, social sharing, image alt text, canonical path and index/noindex. Product/category slug edits create permanent 301 redirects; selected SKU query URLs retain the SKU. Global and page-level settings combine with the server's production indexing gate.
- **Admin → Blog Management**: create or edit an article, title, URL slug, author, category, excerpt, content (paragraphs separated by blank lines, `##` section headings), cover image (link or folder upload), alt text, article metadata, publish/draft and optional noindex. Drafts never appear in the public API, server-rendered article body, blog listing or sitemap. The storefront header, footer and home page expose articles.
- **Node production storefront**: `npm run build` compiles the React SSR entry into `dist-ssr`; `npm start` serves live MySQL-backed server-rendered HTML at port 4300 with page metadata, canonical links, Open Graph/Twitter tags, Organization/Breadcrumb/Product/ProductGroup/Offer/BlogPosting JSON-LD, direct variant URLs, 301 redirects, 404 responses and private noindex pages. Browser JS makes shopping and admin forms interactive. Sample reviews are never emitted as genuine aggregate-rating structured data.
- **Performance**: generated WebP assets and real product tile images, lazy-loaded listing media, high-priority selected hero/product photo and longer cache headers on hashed scripts/assets. The 2.6 MB hero now uses an approximately 237 KB WebP. Actual Core Web Vitals must be measured on the eventual public domain.
- **Search Console / Merchant Center**: when launch is ready, set your chosen HTTPS domain in `.env` as `PUBLIC_SITE_URL=https://your-domain.example`, set `SEO_ALLOW_INDEXING=true`, restart services, then use Admin → Global SEO Settings to enable indexing. Keep admin, checkout, accounts and sample articles out of indexing. Submit `/sitemap.xml` to Search Console. Verify your domain and provide the Google verification token via Admin. The XML at `/merchant-feed.xml` exposes eligible active SKU URLs, images, real INR price, stock and variant grouping. Merchant Center setup/approval, authentic product identifiers, accurate policies and actual live payment/shipping remain merchant responsibilities. Optional GA4 loads only in the configured production storefront after analytics consent; do not add analytics identifiers until the privacy notice and consent setup are approved.
- The existing private hosted demo performs static pre-rendering for seeded pages with browser-local edits and noindex, so it is not a substitute for the actual Node/MySQL production backend. No public indexing, Google Search Console verification, or Merchant account has been activated. No ranking is guaranteed.

Back up your current directory/database and preserve .env and uploads. After extracting this ZIP, run `npm ci`, `npm run db:migrate`, `npm run build`, `npm start` (or START-WINDOWS.bat). Verify migration 010 via phpMyAdmin. The live XAMPP integration is still unverified; unit, browser-local and SSR render tests passed. For real isolated test DB, use WOMEN_INTEGRATION=1 with a database name ending in _test or _integration and the dedicated admin password, then run `npm run test:integration`.


## Production hardening (latest release)

Run all 11 migrations, including `011_auth_security.sql`, against your existing women database. For deployment use [PRODUCTION-SECURITY.md](PRODUCTION-SECURITY.md), secure HTTPS, encrypted administrator TOTP enrollment and the dedicated `npm run start:production` command. Local `npm start` remains suitable for XAMPP testing, not public production. The hosted frontend remains a browser-only demo.
