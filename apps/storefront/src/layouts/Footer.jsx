import { BrandLogo, Icon } from "../../../shared/ui.jsx";
import React from "react";
import { ShopLink } from "../../../shared/seo-store.jsx";
import { categoryPath } from "../../../shared/seo.js";
import { useShop } from "../context/ShopContext.jsx";
const socialLinks = [["Instagram", "https://www.instagram.com/"], ["Facebook", "https://www.facebook.com/"], ["Pinterest", "https://www.pinterest.com/"], ["YouTube", "https://www.youtube.com/"]];
const socialPaths = {
  "Instagram": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"0.8\" fill=\"currentColor\" stroke=\"none\"/>",
  "Facebook": "<path fill=\"currentColor\" stroke=\"none\" d=\"M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5H18V3.7c-.5-.1-1.5-.3-2.8-.3C12 3.4 10 5.3 10 8.5V10H7v3h3v8z\"/>",
  "Pinterest": "<path fill=\"currentColor\" stroke=\"none\" d=\"M12 2.7a9.3 9.3 0 0 0-3.4 18c-.1-1.4 0-2.1.2-3.1l1.3-5.4s-.3-.7-.3-1.8c0-1.7 1-3 2.2-3 1 0 1.5.8 1.5 1.7 0 1-.7 2.7-1 4.1-.3 1.2.6 2.1 1.8 2.1 2 0 3.5-2.1 3.5-5.1 0-2.7-1.9-4.5-4.7-4.5-3.2 0-5.1 2.4-5.1 4.8 0 1 .4 2 1 2.6.1.1.1.2 0 .4l-.3 1c-.1.2-.2.3-.5.2-1.8-.8-2.8-3-2.8-4.8 0-4 2.9-7 8.2-7 4.3 0 7.6 3 7.6 7 0 4.1-2.6 7.4-6.2 7.4-1.2 0-2.3-.6-2.7-1.3l-.8 3.2c-.3 1.1-.8 2-1.4 3A9.3 9.3 0 1 0 12 2.7z\"/>",
  "YouTube": "<rect x=\"2.5\" y=\"5.5\" width=\"19\" height=\"13\" rx=\"4\"/><path fill=\"currentColor\" stroke=\"none\" d=\"m10 9 6 3-6 3z\"/>"
};
function SocialLinks() {
  const social = useShop().cms.branding?.social || {},
    configured = socialLinks.some(([name]) => !!social[name]);
  return <div className="footer-social">
    <h4>Follow Us</h4>
    <div className="footer-social-links">
      {socialLinks.map(([name, preview]) => {
        const url = social[name],
          label = name + (url ? ' (opens in new tab)' : ' (preview link)');
        return <a
          key={name}
          href={url || preview}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={url ? name : name + ' · Preview Link'}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            dangerouslySetInnerHTML={{
            __html: socialPaths[name]
          }}
          />
        </a>;
      })}
    </div>
    {!configured && <small className="footer-social-note">Social Profile Links Coming Soon</small>}
  </div>;
}
function PaymentTrust() {
  return <div className="payment-trust">
    <h4>Security &amp; Privacy</h4>
    <div className="payment-badges security-badges">
      {[['shield', 'Safe Shopping'], ['lock', 'Secure Checkout'], ['privacy', 'Privacy Protection']].map(([icon, label]) => <div className="payment-badge" key={label}>
        <Icon name={icon} />
        <span>
          {label}
        </span>
      </div>)}
    </div>
    <small>Security indicators for the store concept.</small>
  </div>;
}
function Footer({
  onCookie
}) {
  const s = useShop();
  return <footer className="foot">
    <div className="wrap">
      <div className="foot-grid">
        <div>
          <BrandLogo image={s.cms.branding?.logo} tone="light" />
          <p style={{
            marginTop: 14
          }}>Considered design. Timeless style.<br />Made for every version of you.</p>
          <SocialLinks />
        </div>
        <div>
            <h4>Explore</h4>
            {['All Bags', 'New Arrivals', 'Offers'].map((c, i) => <ShopLink key={c} href={categoryPath(['all', 'new', 'offers'][i])} nav={s.nav}>
            {c}
          </ShopLink>)}
            <ShopLink href="/terms" nav={s.nav}>Terms &amp; Conditions</ShopLink>
            <ShopLink href="/blog" nav={s.nav}>Blog</ShopLink>
            <ShopLink href="/privacy" nav={s.nav}>Privacy Policy</ShopLink>
            <ShopLink href="/return-policy" nav={s.nav}>Return Policy</ShopLink>
          </div>
        <div>
            <h4>Customer Care</h4>
            <button onClick={() => s.nav('/track')}>Track My Order</button>
            <ShopLink href="/shipping" nav={s.nav}>Shipping & Returns</ShopLink>
            <ShopLink href="/contact" nav={s.nav}>Contact Us</ShopLink>
            <ShopLink href="/about" nav={s.nav}>About Us</ShopLink>
            <button onClick={onCookie}>Cookie Preferences</button>
          </div>
        <div>
            <h4>Join The Inner Circle</h4>
            <p>Discover new collections and offers.</p>
            <button className="btn light sm" onClick={() => s.auth('signup')}>Create An Account</button>
            <PaymentTrust />
          </div>
      </div>
      <div className="subline">
            <span>© 2026 WOMEN. All Rights Reserved.</span>
          </div>
    </div>
  </footer>;
}
export { Footer };
