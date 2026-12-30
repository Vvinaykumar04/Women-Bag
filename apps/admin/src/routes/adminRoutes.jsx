import { blogPage } from "../pages/Blog.jsx";
import { categoriesPage } from "../pages/Categories.jsx";
import { contentPage } from "../pages/Content.jsx";
import { couponsPage } from "../pages/Coupons.jsx";
import { customersPage } from "../pages/Customers.jsx";
import { dashboardPage } from "../pages/Dashboard.jsx";
import { inventoryPage } from "../pages/Inventory.jsx";
import { messagesPage } from "../pages/Messages.jsx";
import { offersPage } from "../pages/Offers.jsx";
import { ordersPage } from "../pages/Orders.jsx";
import { paymentsPage } from "../pages/Payments.jsx";
import { productEditorPage } from "../pages/ProductEditor.jsx";
import { productsPage } from "../pages/Products.jsx";
import { seoPage } from "../pages/Seo.jsx";
import { settingsPage } from "../pages/Settings.jsx";
import { trackingPage } from "../pages/TrackOrder.jsx";
function resolveAdminPage(state) {
  const {
    page,
    productSubpage,
    data
  } = state;
  const {
    dash = {},
    prods = [],
    cats = [],
    orders = [],
    customers = [],
    coupons = []
  } = data;
  const variants = prods.flatMap(p => p.variants.map(v => ({
    ...v,
    product: p
  })));
  const input = {
    ...state,
    dash,
    prods,
    cats,
    orders,
    customers,
    coupons,
    variants
  };
  if (page === 'dashboard' || page === 'reports') return dashboardPage(input);
  if (page === 'products' && (productSubpage === 'add' || productSubpage === 'edit')) return productEditorPage(input);
  if (page === 'products') return productsPage(input);
  if (page === 'inventory') return inventoryPage(input);
  if (page === 'categories') return categoriesPage(input);
  if (page === 'orders') return ordersPage(input);
  if (page === 'track') return trackingPage(input);
  if (page === 'customers') return customersPage(input);
  if (page === 'coupons') return couponsPage(input);
  if (page === 'offers') return offersPage(input);
  if (page === 'pages') return contentPage(input);
  if (page === 'seo') return seoPage(input);
  if (page === 'blog') return blogPage(input);
  if (page === 'messages') return messagesPage(input);
  if (page === 'payments') return paymentsPage(input);
  return settingsPage(input);
}
export { resolveAdminPage };
