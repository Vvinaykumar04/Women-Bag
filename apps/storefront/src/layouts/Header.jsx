import { Brand, Icon } from "../../../shared/ui.jsx";
import React, { useEffect, useRef, useState } from "react";
import { ReviewCarousel } from "../features/reviews/Testimonials.jsx";
import { ShopLink } from "../../../shared/seo-store.jsx";
import { categoryPath } from "../../../shared/seo.js";
import { media } from "../utils/media.js";
import { useShop } from "../context/ShopContext.jsx";
function Header() {
  const s = useShop(),
    [search, setSearch] = useState(''),
    [mega, setMega] = useState(false),
    [mobileOpen, setMobileOpen] = useState(false),
    headerRef = useRef(null),
    triggerRef = useRef(null),
    closeTimer = useRef(null),
    pinned = useRef(false);
  const cancelClose = () => clearTimeout(closeTimer.current);
  const closeMenu = () => {
    cancelClose();
    pinned.current = false;
    setMega(false);
  };
  const openHover = e => {
    if (e.pointerType !== 'touch' && !media('(max-width:900px)').matches) {
      cancelClose();
      setMega(true);
    }
  };
  const leaveHeader = e => {
    if (e.pointerType === 'touch' || pinned.current || media('(max-width:900px)').matches) return;
    cancelClose();
    closeTimer.current = setTimeout(() => {
      if (!pinned.current) setMega(false);
    }, 240);
  };
  const toggleMenu = () => {
    cancelClose();
    if (pinned.current) {
      closeMenu();
    } else {
      pinned.current = true;
      setMega(true);
    }
  };
  useEffect(() => {
    closeMenu();
    setMobileOpen(false);
  }, [s.route]);
  useEffect(() => {
    const outside = e => {
      if (!headerRef.current?.contains(e.target)) {
        closeMenu();
        setMobileOpen(false);
      }
    };
    const esc = e => {
      if (e.key === 'Escape') {
        if (headerRef.current?.querySelector('.mega.open')) {
          closeMenu();
          triggerRef.current?.focus();
        } else setMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', esc);
    return () => {
      cancelClose();
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', esc);
    };
  }, []);
  return <>
    <div className="announce">
      <span>Complimentary Shipping On Orders Over ₹2,999</span>
      <button className="extra" onClick={() => s.nav('/track')}>Track My Order <Icon name="chevron" />
      </button>
    </div>
    <header
      className={'header ' + (mobileOpen ? 'mobile-open' : '')}
      ref={headerRef}
      onPointerEnter={cancelClose}
      onPointerLeave={leaveHeader}
    >
      <div className="wrap head-main">
        <Brand image={s.cms.branding?.logo} onClick={() => s.nav('/')} />
        <form
          className="h-search"
          onSubmit={e => {
          e.preventDefault();
          s.nav('/products?q=' + encodeURIComponent(search));
        }}
        >
          <Icon name="search" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search bags"
            placeholder="Search Handbags, Styles & Collections"
          />
          <button>Search</button>
        </form>
        <div className="row head-actions">
          <button className="iconbtn" aria-label="My account" onClick={() => s.user ? s.nav('/account') : s.auth()}>
            <Icon name="user" />
          </button>
          <button className="iconbtn" aria-label="Wishlist" onClick={() => s.nav('/wishlist')}>
            <Icon name="heart" />
            {s.wishlist.length > 0 && <span className="count">
              {s.wishlist.length}
            </span>}
          </button>
          <button className="iconbtn" aria-label="Cart" onClick={() => s.nav('/cart')}>
            <Icon name="bag" />
            {s.cart.length > 0 && <span className="count">
              {s.cart.reduce((n, c) => n + c.quantity, 0)}
            </span>}
          </button>
          <button
            type="button"
            className="iconbtn mobile-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            aria-controls="primary-nav"
            onClick={() => {
            if (mobileOpen) closeMenu();
            setMobileOpen(v => !v);
          }}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
      <nav id="primary-nav" className={'nav ' + (mobileOpen ? 'mobile-open' : '')}>
            <ShopLink href={categoryPath('new')} nav={s.nav}>New Arrivals</ShopLink>
            <button
              type="button"
              className="menu-link"
              ref={triggerRef}
              aria-expanded={mega}
              aria-controls="shop-style-menu"
              onPointerEnter={openHover}
              onClick={toggleMenu}
            >
            <span>Shop By Style</span>
            <svg
              className="menu-chevron"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
            <path d="m6 9 6 6 6-6" />
          </svg>
          </button>
            {s.categories.map(c => <ShopLink key={c.id} href={categoryPath(c.slug)} nav={s.nav}>
            {c.name}
          </ShopLink>)}
            <ShopLink className="sale" href={categoryPath('offers')} nav={s.nav}>Offers</ShopLink>
            <ShopLink className="info-nav" href="/about" nav={s.nav}>About Us</ShopLink>
            <ShopLink className="info-nav" href="/blog" nav={s.nav}>Blog</ShopLink>
            <ShopLink className="info-nav" href="/contact" nav={s.nav}>Contact Us</ShopLink>
            <button className="mobile-track-link" onClick={() => s.nav('/track')}>Track My Order</button>
          </nav>
      <div id="shop-style-menu" className={'mega ' + (mega ? 'open' : '')} onPointerEnter={cancelClose}>
            <div>
            <h4>Shop By Style</h4>
            {s.categories.map(c => <ShopLink key={c.id} href={categoryPath(c.slug)} nav={s.nav}>
            {c.name}
          </ShopLink>)}
          </div>
            <div>
            <h4>Curated Collections</h4>
            {[['new', 'New Arrivals'], ['all', 'Everyday Essentials'], ['offers', 'Special Offers']].map(([c, l]) => <ShopLink key={c} href={categoryPath(c)} nav={s.nav}>
            {l}
          </ShopLink>)}
          </div>
            <div className="mega-testimonial">
            {mega && <ReviewCarousel compact />}
          </div>
          </div>
    </header>
  </>;
}
export { Header };
