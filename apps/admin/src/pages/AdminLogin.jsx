import { BrandLogo, Icon, Notice } from "../../../shared/ui.jsx";
import React, { useState } from "react";
function AdminLogin({
  onLogin,
  busy,
  error,
  branding
}) {
  const [reveal, setReveal] = useState(false);
  return <main className="admin-login">
    <aside className="admin-login-brand">
      <div>
        <BrandLogo image={branding?.logo} tone="light" />
        <div className="brand-sub">Commerce Studio</div>
      </div>
      <div>
        <div className="eyebrow">STORE MANAGEMENT</div>
        <h1>Beautiful Brands.<br />Better Business.</h1>
        <p>Manage every product, variant, order and customer from one professional workspace.</p>
        <div className="admin-login-features">
          {[['grid', 'Store Overview'], ['box', 'SKU Inventory'], ['shield', 'Role-Based Access']].map(([i, t]) => <span key={t}>
            <Icon name={i} />
            {t}
          </span>)}
        </div>
      </div>
      <small>WOMEN. · Private Management Portal</small>
    </aside>
    <section className="admin-login-form">
      <div>
        <div className="auth-mode-tabs">
          <span className="admin-access-label">
            <Icon name="shield" /> Administrator Access</span>
        </div>
        <h1>Welcome Back.</h1>
        <p className="auth-intro">Sign in to the dedicated admin workspace.</p>
        <form className="auth-form" onSubmit={onLogin}>
          <label className="auth-field">Email Address<input
              required
              type="email"
              name="email"
              autoComplete="username"
              placeholder="Enter Admin Email"
            />
          </label>
          <label className="auth-field">Password<div className="password-wrap">
              <input
                required
                type={reveal ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Enter Password"
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setReveal(!reveal)}
                aria-label="Show or hide password"
              >
                <Icon name="eye" />
              </button>
            </div>
          </label>
          <label className="auth-field">Authenticator Code <input
              name="totpCode"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="[0-9]{6}"
              placeholder="Six-digit code (required in production)"
            />
          </label>
          <label className="auth-check">
            <input type="checkbox" name="remember" /> Remember Me</label>
          <Notice message={error} />
          <button className="btn auth-submit" disabled={busy}>
            {busy ? 'Signing In…' : 'Sign In To Admin'}
          </button>
        </form>
        <div className="auth-preview-note">
          <Icon name="shield" />
          <span>Authorized administrators only. Customer credentials cannot access this portal.</span>
        </div>
        <a
          className="text-btn"
          style={{
          display: 'block',
          marginTop: 20
        }}
          href={import.meta.env.DEV ? 'http://localhost:5173' : '/'}
        >Back To Storefront</a>
      </div>
    </section>
  </main>;
}
export { AdminLogin };
