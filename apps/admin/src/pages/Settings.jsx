import { BrandingSettings } from "../features/settings/BrandingSettings.jsx";
import { SmtpSettings } from "../features/settings/SmtpSettings.jsx";
import React from "react";
function settingsPage(state) {
  const {
    user,
    setBranding
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Store Settings';
  subtitle = 'Manage branding, favicon, social links, email (SMTP) and store settings.';
  content = <div className="branding-settings">
    <BrandingSettings onSaved={setBranding} />
    <SmtpSettings />
    <section className="panel admin-settings">
      <h3>Store Information</h3>
      <dl className="settings-dl">
        <dt>Store</dt>
        <dd>WOMEN.</dd>
        <dt>Currency</dt>
        <dd>Indian Rupee (INR)</dd>
        <dt>Account</dt>
        <dd>
          {user.email}
        </dd>
        <dt>Role</dt>
        <dd>Administrator</dd>
        <dt>Online Payments</dt>
        <dd>Sandbox (configure a gateway before launch)</dd>
        <dt>Database</dt>
        <dd>MySQL / XAMPP, women</dd>
      </dl>
      <p className="muted">The local development admin password should be changed before public deployment.</p>
    </section>
  </div>;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { settingsPage };
