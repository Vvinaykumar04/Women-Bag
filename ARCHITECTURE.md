# WOMEN Commerce — developer guide

This release reorganizes the existing code, not the design. It keeps the same React UI, routes, CSS, images, MySQL tables, API URLs, security policies and service ports. No migration was added or modified. It does not connect the separate hosted prototype to your local MySQL.

## Project layout

```text
Women - React Node MySQL Microservices/
├── apps/
│   ├── storefront/                  # Customer React application
│   │   ├── src/
│   │   │   ├── main.jsx             # React entry + optional SSR bootstrap
│   │   │   ├── App.jsx              # Page composition
│   │   │   ├── ssr.jsx              # Server rendering + SEO markup
│   │   │   ├── routes/              # Storefront URL to page resolution
│   │   │   ├── layouts/             # Header, footer, authentication layout
│   │   │   ├── pages/               # Home, Catalog, ProductDetail, Cart, etc.
│   │   │   ├── features/            # Catalog, reviews, checkout, orders, home
│   │   │   ├── hooks/               # Store state, quote calculation request
│   │   │   ├── context/             # Shared storefront context + useShop
│   │   │   └── utils/               # Browser/media helpers
│   │   └── vite.config.js
│   ├── admin/                       # Administration React application
│   │   ├── src/
│   │   │   ├── main.jsx             # React entry only
│   │   │   ├── App.jsx              # Authentication + page composition
│   │   │   ├── routes/              # Admin URL to page resolution
│   │   │   ├── layouts/             # Admin sidebar and workspace shell
│   │   │   ├── pages/               # Dashboard, Products, Inventory, etc.
│   │   │   ├── features/            # Product editor/variants, content, etc.
│   │   │   ├── components/          # Reusable table, status, image uploader
│   │   │   ├── hooks/               # Admin state / session / refresh
│   │   │   ├── config/              # Navigation definitions
│   │   │   └── utils/               # CSV export
│   │   └── vite.config.js
│   └── shared/                      # Shared across both React applications
│       ├── services/
│       │   ├── api.js               # HTTP + CSRF + request loader state
│       │   ├── storeApi.js          # Customer-facing endpoints
│       │   └── adminApi.js          # Administrative endpoints
│       ├── components/              # Brand, photo, icons, modal, form, loader
│       ├── utils/                   # Currency and label formatting
│       ├── ui.jsx                   # Stable shared export entry
│       └── ...                      # SEO, CMS, variation logic and helpers
├── services/
│   ├── gateway/index.js             # Public API gateway, SSR, 4300
│   ├── identity/index.js            # Authentication and sessions, 4301
│   ├── catalog/index.js             # Catalog and inventory, 4302
│   ├── commerce/index.js            # Cart, quote, orders, payment, 4303
│   └── admin/index.js               # Admin service, 4304
├── shared/                         # Node DB/config/security/HTTP utilities
├── database/migrations/             # Original 001–011, unchanged
├── public/                          # Original images and theme.css
├── scripts/                         # Setup, migrations, launchers, MFA
├── tests/                           # Automated regression/security tests
├── package.json                     # Commands + type: module
└── START-WINDOWS.bat
```

All project JavaScript now uses `.js`; React files containing JSX use `.jsx`. `.mjs` is also valid JavaScript: it explicitly signals ES Modules. Since this project's root package already has `"type": "module"`, `.js` has the same module behavior. Imports and npm scripts were updated together. Don't mix CommonJS `require` with ESM without a reason. Use `.cjs` only if you intentionally need CommonJS.

## Where to make a change

- Homepage: `apps/storefront/src/pages/Home.jsx` and `features/home/` (hero, categories, banners, process).
- Product card/gallery/related carousel: `apps/storefront/src/features/catalog/`.
- Checkout and cart: `apps/storefront/src/pages/Checkout.jsx`, `Cart.jsx`, `features/checkout/` and `hooks/useQuote.js`.
- Page navigation: corresponding `routes/` file. Keep the gateway SEO routes/redirects in sync if a URL changes.
- Admin product editor: `apps/admin/src/features/products/`, separate variant helpers and media components. Admin pages call reusable page builders.
- Shared components: `apps/shared/components/`. Make props explicit; keep page-specific state in features/hooks.
- API URLs: `apps/shared/services/storeApi.js` and `adminApi.js`; use the common authenticated transport in `api.js`. A frontend must never query MySQL directly.
- Business rules and database queries: edit the owning Node service. Catalog query helpers are in `services/catalog/repository.js`; SEO response logic is separated in `services/catalog/seo.js` and `services/gateway/seo-route.js`. Clients send requests through the gateway, not directly to private service ports.
- CSS is intentionally unchanged in `public/theme.css` to preserve approved views and responsive behavior. Build creates a hashed stylesheet for cache invalidation. New features should add scoped styles, not duplicate generic styles.

This is a modular monorepo: five independently running Node processes, two React applications, shared contracts, and one MySQL database (`women`) using namespaced tables. It deliberately does **not** claim separate database servers per microservice. The current APIs and schema are preserved, not rewritten. The public demo and Figma are separate visual artifacts and were not modified.

## Update your existing installation

Use the complete new source in a **fresh folder** (or rename the old folder to a backup first). Do not merge old `.mjs` source back into the new version: all script paths now use `.js`. Copy only your existing private `.env` and `uploads/` as needed; keep the existing `women` database. Back it up before migration. With XAMPP MySQL running:

```powershell
npm ci
npm run db:migrate
npm run build
npm test
npm start
```

Open `http://localhost:4300/` or `http://localhost:4300/admin/login`. Development hot reload: `npm run dev`. New applications still require their own content, branding, configured secure deployment, real payment/shipping integration and proper production tests; this refactor does not introduce those services.

## Validation of this refactor

- The storefront and admin `main.jsx` contain only initialization (storefront retains safe SSR bootstrap parsing). Both client builds and the SSR build pass.
- All eleven migration files and `public/theme.css` are byte-for-byte unchanged from the prior security release. Source media assets are preserved.
- Compared before/after HTML and SEO metadata using original renderer on 27 storefront routes and initial admin workspace HTML on 18 routes, using identical test fixtures. All matched.
- Automated tests include frontend API path/method/body/CSRF regression. Full real browser, connected Windows XAMPP and actual payment service verification remain required. Local browser launch/connection was not available in the test environment.
