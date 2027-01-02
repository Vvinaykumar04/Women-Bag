import { api } from './api.js';

// Administration API endpoints, all through the authenticated gateway client.
export const adminApi = {
  uploadImage: options => api('/admin/media', options),
  content: options => api('/admin/content', options),
  messages: options => api('/admin/messages', options),
  track: options => api('/admin/track', options),
  optionMasters: options => api('/admin/option-masters', options),
  branding: options => api('/admin/branding', options),
  smtp: options => api('/admin/smtp', options),
  smtpTest: options => api('/admin/smtp/test', options),
  session: options => api('/admin/auth/me', options),
  dashboard: options => api('/admin/dashboard', options),
  products: options => api('/admin/products', options),
  categories: options => api('/admin/categories', options),
  orders: options => api('/admin/orders', options),
  customers: options => api('/admin/customers', options),
  coupons: options => api('/admin/coupons', options),
  login: options => api('/admin/auth/login', options),
  logout: options => api('/admin/auth/logout', options),
  seo: options => api('/admin/seo', options),
  seoSite: options => api('/admin/seo/site', options),
  message: (id, options) => api('/admin/messages/' + id, options),
  resource: (path, options) => api('/admin' + path, options),
  seoRecord: (target, options) => api('/admin/seo/' + target, options),
  request: (path, options) => api(path, options)
};
