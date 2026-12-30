import { api } from './api.js';

// Customer-facing API endpoints, all through the authenticated gateway client.
export const storeApi = {
  products: options => api('/store/catalog/products', options),
  categories: options => api('/store/catalog/categories', options),
  cart: options => api('/store/cart', options),
  wishlist: options => api('/store/wishlist', options),
  content: options => api('/store/content', options),
  seo: options => api('/store/seo', options),
  session: options => api('/store/auth/me', options),
  logout: options => api('/store/auth/logout', options),
  quote: options => api('/store/quote', options),
  checkoutCapabilities: options => api('/store/checkout-capabilities', options),
  checkout: options => api('/store/checkout', options),
  contact: options => api('/store/contact', options),
  orders: options => api('/store/orders', options),
  track: options => api('/store/track', options),
  authenticate: (mode, options) => api('/store/auth/' + mode, options),
  cartItem: (id, options) => api('/store/cart/' + id, options),
  wishlistItem: (id, options) => api('/store/wishlist/' + id, options)
};
