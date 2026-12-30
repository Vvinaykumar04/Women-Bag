import { Brand, Icon } from "../../../shared/ui.jsx";
import React from "react";
import { ShopLink } from "../../../shared/seo-store.jsx";
import { useShop } from "../context/ShopContext.jsx";
function AuthHeader() {
  const s = useShop();
  return <div className="auth-top">
    <div className="wrap auth-top-inner">
      <Brand image={s.cms.branding?.logo} onClick={() => s.nav('/')} />
      <span className="auth-top-center">
        <Icon name="shield" /> Secure Account</span>
      <button
        className="auth-back"
        onClick={() => s.nav(s.authReturn === '/checkout' ? '/checkout' : s.authReturn === '/cart' ? '/cart' : '/')}
      >
        {s.authReturn === '/checkout' ? 'Back To Checkout' : s.authReturn === '/cart' ? 'Back To Shopping Bag' : 'Continue Shopping'}
      </button>
    </div>
  </div>;
}
function AuthFooter({
  onCookie
}) {
  const s = useShop();
  return <footer className="auth-footer">
    <div className="wrap row between">
      <small>© 2026 WOMEN.</small>
      <div className="row">
        <ShopLink href="/privacy" nav={s.nav}>Privacy Policy</ShopLink>
        <ShopLink href="/terms" nav={s.nav}>Terms &amp; Conditions</ShopLink>
        <ShopLink href="/blog" nav={s.nav}>Blog</ShopLink>
        <ShopLink href="/return-policy" nav={s.nav}>Return Policy</ShopLink>
        <button onClick={onCookie}>Cookie Preferences</button>
      </div>
      <small>India · INR ₹</small>
    </div>
  </footer>;
}
export { AuthFooter, AuthHeader };
