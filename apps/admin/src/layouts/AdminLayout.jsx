import { AdminEditor } from "../features/products/AdminEditor.jsx";
import { BrandLogo, Icon, Notice, PageRequestLoader } from "../../../shared/ui.jsx";
import React from "react";
import { navs } from "../config/navigation.js";
function AdminLayout({
  state,
  view
}) {
  const {
    user,
    error,
    toast,
    data,
    busy,
    editing,
    setEditing,
    setFilterProduct,
    mobileNav,
    setMobileNav,
    branding,
    nav,
    page,
    refresh,
    signout,
    save
  } = state;
  const {
    action,
    content,
    subtitle,
    title
  } = view;
  const {
    prods = [],
    cats = [],
    orders = []
  } = data;
  return <div className="admin">
    <PageRequestLoader logo={branding.logo} />
    <aside className={'sidebar ' + (mobileNav ? 'mobile-open' : '')}>
      <div className="sidebar-brand" style={{
        paddingLeft: 10
      }}>
        <div>
          <BrandLogo image={branding.logo} tone="light" />
          <div className="brand-sub">Commerce Studio</div>
        </div>
        <button
          type="button"
          className="admin-menu-toggle"
          aria-expanded={mobileNav}
          aria-controls="admin-navigation"
          onClick={() => setMobileNav(v => !v)}
        >
          <Icon name="menu" /> {mobileNav ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="admin-navigation" className="side-group">
        <div className="side-label">Workspace</div>
        {navs.map(([p, l, i]) => <button
          key={p}
          className={'side-link ' + (page === p ? 'active' : '')}
          onClick={() => {
          if (p !== 'inventory') setFilterProduct(null);
          nav(p);
        }}
        >
          <Icon name={i} />
          {l}
        </button>)}
      </div>
      <div className="side-foot">
          <a className="side-link" href={import.meta.env.DEV ? 'http://localhost:5173' : '/'}>
          <Icon name="eye" /> View Storefront</a>
          <button className="side-link" onClick={signout}>Sign Out</button>
        </div>
    </aside>
    <div className="admin-main">
          <div className="admin-top">
          <div>
          <strong>Commerce Studio</strong>
          <small className="muted"> / {title}
          </small>
        </div>
          <div className="row">
          <button className="btn secondary sm" onClick={refresh} disabled={busy}>Refresh</button>
          <span className="avatar">
            {user.name[0]}
          </span>
          <span className="muted">
            {user.name}
          </span>
          <button className="text-btn" onClick={signout}>Sign Out</button>
        </div>
        </div>
          <main className="admin-body">
          <div className="admin-title">
          <div>
            <h1>
              {title}
            </h1>
            <p>
              {subtitle}
            </p>
          </div>
          {action}
        </div>
          <Notice message={error} />
          {busy && <p className="muted" style={{
          marginBottom: 15
        }}>Refreshing store data…</p>}
          {content}
        </main>
        </div>
 {editing && <AdminEditor
      key={editing.type + ':' + (editing.value?.id || 'new')}
      editing={editing}
      prods={prods}
      cats={cats}
      orders={orders}
      save={save}
      close={() => setEditing(null)}
    />}
 {toast && <div className="toast" role="status">
      {toast}
    </div>}
  </div>;
}
export { AdminLayout };
