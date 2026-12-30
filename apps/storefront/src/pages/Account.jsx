import React from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function Account() {
  const s = useShop();
  return <main className="wrap">
    <div className="pagehead">
      <h1>
        {displayHeading(s.cms.pages.account.title)}
      </h1>
      <p className="muted">
        {s.cms.pages.account.intro}
      </p>
    </div>
    <div className="box stack" style={{
      marginBottom: 45
    }}>
      <h3>
        {displayHeading(s.user ? 'Welcome, ' + s.user.name : 'Sign In To Your Account')}
      </h3>
      {s.user && <p>
        {s.user.email}
      </p>}
      <div className="row">
        <button className="btn" onClick={() => s.nav('/orders')}>My Orders</button>
        <button className="btn secondary" onClick={() => s.nav('/wishlist')}>My Wishlist</button>
        {s.user ? <button className="btn secondary" onClick={s.signOut}>Sign Out</button> : <button className="btn secondary" onClick={() => s.auth()}>Log In</button>}
      </div>
    </div>
  </main>;
}
export { Account };
