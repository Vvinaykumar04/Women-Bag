import { Account } from "../pages/Account.jsx";
import { Auth } from "../pages/Auth.jsx";
import { BlogPage, ShopLink } from "../../../shared/seo-store.jsx";
import { Cart } from "../pages/Cart.jsx";
import { Catalog } from "../pages/Catalog.jsx";
import { Checkout, CheckoutAuthGate } from "../pages/Checkout.jsx";
import { Confirmation } from "../pages/Confirmation.jsx";
import { Home } from "../pages/Home.jsx";
import { InfoPage } from "../pages/InfoPage.jsx";
import { Orders } from "../pages/Orders.jsx";
import { ProductDetail } from "../pages/ProductDetail.jsx";
import React from "react";
import { TrackOrder } from "../pages/TrackOrder.jsx";
import { Wishlist } from "../pages/Wishlist.jsx";
function renderStoreRoute(ctx, error) {
  const {
    route,
    seo,
    nav,
    categories,
    user
  } = ctx;
  let [pathname, qs = ''] = route.split('?'),
    params = new URLSearchParams(qs);
  let authPage = ['/login', '/signup', '/forgot-password'].includes(pathname);
  let content;
  if (error) content = <div className="wrap empty">
    <h2>Store Unavailable</h2>
    <p>
      {error}
    </p>
    <p>Start XAMPP MySQL, run database migrations and start all services.</p>
    <button className="btn" onClick={() => location.reload()}>Try Again</button>
  </div>;else if (pathname === '/products' || pathname.startsWith('/category/')) {
    if (pathname.startsWith('/category/')) params.set('category', decodeURIComponent(pathname.slice(10)));
    content = <Catalog params={params} />;
  } else if (pathname === '/blog' || pathname.startsWith('/blog/')) content = <BlogPage
    posts={seo.posts}
    slug={pathname === '/blog' ? params.get('post') : decodeURIComponent(pathname.slice(6))}
    nav={nav}
    demo={ctx.demo}
    categories={categories}
  />;else if (pathname.startsWith('/product/')) content = <ProductDetail slug={pathname.split('/')[2]} initialSku={params.get('sku')} />;else if (pathname === '/wishlist') content = <Wishlist />;else if (pathname === '/cart') content = <Cart />;else if (pathname === '/checkout') content = user?.role === 'customer' ? <Checkout /> : <CheckoutAuthGate />;else if (pathname === '/track') content = <TrackOrder />;else if (pathname === '/orders') content = <Orders />;else if (pathname === '/order-confirmation') content = <Confirmation />;else if (pathname === '/account') content = <Account />;else if (['/about', '/contact', '/shipping', '/privacy', '/terms', '/return-policy'].includes(pathname)) content = <InfoPage page={pathname.slice(1)} />;else if (authPage) content = <Auth mode={pathname.slice(1)} />;else if (pathname === '/') content = <Home />;else content = <main className="wrap empty">
    <h1>Page Not Found</h1>
    <p>This page may have moved or is no longer available.</p>
    <ShopLink nav={nav} href="/" className="btn">Back To Home</ShopLink>
  </main>;
  return {
    authPage,
    content
  };
}
export { renderStoreRoute };
