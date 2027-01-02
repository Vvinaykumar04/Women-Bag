import { storeApi } from '../../../shared/services/storeApi.js';
import { SEO_DEFAULTS, categoryPath, productPath } from "../../../shared/seo.js";
import { useFavicon } from "../../../shared/ui.jsx";
import { authPagePath, authReturnFor } from "../../../shared/auth-flow.js";
import { defaultContent, normalizeContent } from "../../../shared/content.js";
import { useAnalytics, useSeoHead } from "../../../shared/seo-store.jsx";
import { useEffect, useRef, useState } from "react";
const FOCUS_REFRESH_MS = 60_000;
// Keeping the old reference avoids re-running effects such as the cart quote.
const keepIfSame = next => old => JSON.stringify(old) === JSON.stringify(next) ? old : next;
const initial = () => (location.pathname.replace(/\/$/, '') || '/') + location.search;
function useStorefrontState({
  bootstrap = null
} = {}) {
  const [route, setRoute] = useState(() => typeof window === 'undefined' ? bootstrap?.route || '/' : initial()),
    [contentSettings, setContentSettings] = useState(() => bootstrap?.content || defaultContent),
    [products, setProducts] = useState(() => bootstrap?.products || []),
    [categories, setCategories] = useState(() => bootstrap?.categories || []),
    [seo, setSeo] = useState(() => bootstrap?.seo || {
      site: SEO_DEFAULTS,
      records: {},
      posts: [],
      redirects: {},
      allowIndex: false
    }),
    [cart, setCart] = useState([]),
    [wishlist, setWishlist] = useState([]),
    [pending, setPending] = useState({}),
    [user, setUser] = useState(null),
    [loading, setLoading] = useState(!bootstrap),
    [error, setError] = useState(''),
    [toast, setToast] = useState(''),
    [coupon, setCoupon] = useState(''),
    [lastOrder, setLastOrder] = useState(null),
    [info, setInfo] = useState(null),
    [cookie, setCookie] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem('women_cookie_preferences'));
      } catch {
        return null;
      }
    }),
    [cookieModal, setCookieModal] = useState(false),
    [checkoutDraft, setCheckoutDraft] = useState({}),
    [authReturn, setAuthReturn] = useState(() => authReturnFor(route));
  // Counts cart/wishlist updates so a slow background refresh cannot undo them.
  const bagVersion = useRef(0);
  // Bag updates run one at a time so an older response cannot replace a newer one.
  const bagQueue = useRef(Promise.resolve());
  const updateBag = async (id, quantity) => {
    setPending(x => ({ ...x, [id]: true }));
    const request = bagQueue.current.then(() => storeApi.cartItem(id, {
      method: 'PUT',
      body: {
        quantity
      }
    }));
    bagQueue.current = request.catch(() => {});
    try {
      const b = await request;
      bagVersion.current++;
      setCart(b);
    } finally {
      setPending(x => ({ ...x, [id]: false }));
    }
  };
  const nav = p => {
    history.pushState({}, '', p);
    setRoute(p);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const f = () => {
      setRoute(initial());
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', f);
    return () => window.removeEventListener('popstate', f);
  }, []);
  const flash = x => setToast(x);
  useEffect(() => {
    if (!toast) return;
    let t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  // The first load is covered by `loading`, so these requests never need the page loader.
  async function refresh({ background = false } = {}) {
    const options = { silent: true },
      version = bagVersion.current;
    const [p, c, b, w, content, seoData] = await Promise.all([storeApi.products(options), storeApi.categories(options), storeApi.cart(options), storeApi.wishlist(options), storeApi.content(options).catch(() => null), storeApi.seo(options).catch(() => null)]);
    setProducts(p);
    setCategories(c);
    if (!background || version === bagVersion.current) {
      if (!background) bagVersion.current++;
      setCart(keepIfSame(b));
      setWishlist(keepIfSame(w));
    }
    if (content) setContentSettings(normalizeContent(content));
    if (seoData) setSeo(seoData);
  }
  useEffect(() => {
    let last = Date.now();
    const f = () => {
      last = Date.now();
      refresh({ background: true }).catch(() => {});
    };
    const focus = () => {
      if (Date.now() - last >= FOCUS_REFRESH_MS) f();
    };
    const storage = e => {
      if (e.key === 'women_frontend_preview_v1') f();
    };
    window.addEventListener('focus', focus);
    window.addEventListener('storage', storage);
    return () => {
      window.removeEventListener('focus', focus);
      window.removeEventListener('storage', storage);
    };
  }, []);
  useEffect(() => {
    (async () => {
      try {
        let m = await storeApi.session({ silent: true });
        setUser(m.user);
        await refresh();
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  const signIn = async (data, mode) => {
    const returnTo = authReturnFor(route);
    let r = await storeApi.authenticate(mode, {
      method: 'POST',
      body: data
    });
    setUser(r.user);
    await refresh();
    nav(returnTo);
    setAuthReturn('/account');
    flash(mode === 'signup' ? 'Account created successfully' : 'Welcome back, ' + r.user.name);
  };
  const signOut = async () => {
    try {
      await storeApi.logout({
        method: 'POST',
        body: {}
      });
      setUser(null);
      await refresh();
      nav('/');
      flash('Signed out');
    } catch (e) {
      flash(e.message);
    }
  };
  const auth = (mode = 'login') => {
    const returnTo = authReturnFor(route);
    setAuthReturn(returnTo);
    nav(authPagePath(mode, returnTo));
  };
  const requireCheckoutLogin = () => {
    setUser(null);
    setAuthReturn('/checkout');
    nav(authPagePath('login', '/checkout'));
  };
  const browse = (category = 'all') => nav(categoryPath(category));
  const open = (p, v) => nav(productPath(p, v));
  const add = async (v, n = 1) => {
    try {
      let current = cart.find(c => c.skuId === v.id)?.quantity || 0;
      await updateBag(v.id, current + n);
      flash((v.color ? v.color + ' · ' : '') + (v.size ? v.size + ' · ' : '') + 'Added to your bag');
      return true;
    } catch (e) {
      flash(e.message);
      return false;
    }
  };
  const change = async (id, n) => {
    try {
      await updateBag(id, n);
      return true;
    } catch (e) {
      flash(e.message);
      return false;
    }
  };
  const saveWish = async v => {
    try {
      let saved = wishlist.some(w => w.id === v.id);
      await storeApi.wishlistItem(v.id, {
        method: 'PUT',
        body: {
          saved: !saved
        }
      });
      const next = await storeApi.wishlist({ silent: true });
      bagVersion.current++;
      setWishlist(next);
      flash(saved ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (e) {
      flash(e.message);
    }
  };
  const acceptCookie = value => {
    localStorage.setItem('women_cookie_preferences', JSON.stringify(value));
    setCookie(value);
    setCookieModal(false);
  };
  const ctx = {
    route,
    nav,
    browse,
    open,
    seo,
    demo: false,
    cms: contentSettings,
    user,
    auth,
    signIn,
    signOut,
    products,
    categories,
    cart,
    wishlist,
    pending,
    add,
    change,
    saveWish,
    flash,
    coupon,
    setCoupon,
    refresh,
    lastOrder,
    setLastOrder,
    info: setInfo,
    checkoutDraft,
    setCheckoutDraft,
    authReturn: authReturnFor(route),
    setAuthReturn,
    requireCheckoutLogin
  };
  useFavicon(contentSettings.branding?.favicon);
  useAnalytics(seo.site, !!cookie?.analytics, !!seo.allowIndex && !!seo.site?.indexEnabled, route);
  useSeoHead({
    route,
    products,
    categories,
    posts: seo.posts,
    site: seo.site,
    records: seo.records,
    content: contentSettings,
    origin: seo.origin || bootstrap?.origin || (typeof location === 'undefined' ? 'http://localhost:4300' : location.origin),
    allowIndex: !!seo.allowIndex
  });
  useEffect(() => {
    const clean = route.split('?')[0].replace(/\/$/, '') || '/',
      redirect = seo.redirects?.[clean];
    if (redirect) {
      history.replaceState({}, '', redirect);
      setRoute(redirect);
    }
  }, [route, seo.redirects]);
  return {
    ctx,
    loading,
    error,
    contentSettings,
    cookie,
    cookieModal,
    setCookieModal,
    acceptCookie,
    info,
    setInfo,
    toast
  };
}
export { useStorefrontState };
