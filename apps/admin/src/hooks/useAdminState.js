import { adminApi } from '../../../shared/services/adminApi.js';
import { storeApi } from '../../../shared/services/storeApi.js';
import { useFavicon } from "../../../shared/ui.jsx";
import { defaultBranding, normalizeBranding } from "../../../shared/content.js";
import { useEffect, useState } from "react";
function stablePath() {
  return (location.pathname.replace(/\/$/, '') || '/admin/login') + location.search;
}
function useAdminState() {
  const [path, setPath] = useState(stablePath),
    [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [toast, setToast] = useState(''),
    [data, setData] = useState({}),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState(null),
    [filterProduct, setFilterProduct] = useState(null),
    [mobileNav, setMobileNav] = useState(false);
  const [branding, setBranding] = useState(defaultBranding);
  useFavicon(branding.favicon);
  useEffect(() => {
    const loadBranding = options => storeApi.content(options).then(c => setBranding(normalizeBranding(c.branding))).catch(() => {});
    const reload = () => loadBranding({ silent: true });
    loadBranding();
    window.addEventListener('focus', reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener('focus', reload);
      window.removeEventListener('storage', reload);
    };
  }, []);
  const nav = p => {
    let url = '/admin/' + p;
    history.pushState({}, '', url);
    setPath(url);
    setError('');
    setEditing(null);
    setMobileNav(false);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    let f = () => {
      setPath(stablePath());
      setEditing(null);
      setError('');
      setMobileNav(false);
    };
    window.addEventListener('popstate', f);
    return () => window.removeEventListener('popstate', f);
  }, []);
  useEffect(() => {
    adminApi.session().then(r => {
      setUser(r.user);
      if (!r.user && stablePath() !== '/admin/login') nav('login');else if (r.user && ['/admin', '/admin/login'].includes(stablePath())) nav('dashboard');
    }).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (!toast) return;
    let t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  let page = path.split('?')[0].split('/')[2] || 'dashboard';
  const productSubpage = path.split('?')[0].split('/')[3],
    editingProductId = new URLSearchParams(path.split('?')[1] || '').get('id');
  async function refresh() {
    if (!user) return;
    setBusy(true);
    try {
      let [dash, prods, cats, orders, customers, coupons] = await Promise.all([adminApi.dashboard(), adminApi.products(), adminApi.categories(), adminApi.orders(), adminApi.customers(), adminApi.coupons()]);
      setData({
        dash,
        prods,
        cats,
        orders,
        customers,
        coupons
      });
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (user) refresh();
  }, [user]);
  async function login(e) {
    e.preventDefault();
    let d = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      let r = await adminApi.login({
        method: 'POST',
        body: {
          email: d.get('email'),
          password: d.get('password'),
          totpCode: d.get('totpCode'),
          remember: d.has('remember')
        }
      });
      setUser(r.user);
      nav('dashboard');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function signout() {
    try {
      await adminApi.logout({
        method: 'POST',
        body: {}
      });
      setUser(null);
      setData({});
      nav('login');
    } catch (e) {
      setToast(e.message);
    }
  }
  async function save(path, method, body) {
    await adminApi.resource(path, {
      method,
      body
    });
    setEditing(null);
    setToast('Saved Successfully');
    await refresh();
  }
  return {
    path,
    user,
    loading,
    error,
    toast,
    data,
    busy,
    editing,
    setEditing,
    filterProduct,
    setFilterProduct,
    mobileNav,
    setMobileNav,
    branding,
    setBranding,
    nav,
    page,
    productSubpage,
    editingProductId,
    refresh,
    login,
    signout,
    save
  };
}
export { useAdminState };
