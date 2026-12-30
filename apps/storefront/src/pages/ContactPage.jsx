import { storeApi } from '../../../shared/services/storeApi.js';
import { Field, Icon, Notice } from "../../../shared/ui.jsx";
import React, { useState } from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function ContactPage({
  v
}) {
  const s = useShop(),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState(''),
    [sent, setSent] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget,
      d = Object.fromEntries(new FormData(form));
    setBusy(true);
    setErr('');
    setSent(false);
    try {
      await storeApi.contact({
        method: 'POST',
        body: d
      });
      form.reset();
      setSent(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <main className="contact-page">
    <div className="breadcrumb">Home / Contact Us</div>
    <div className="pagehead">
      <h1>
        {displayHeading(v.title)}
      </h1>
      <p>
        {v.intro}
      </p>
    </div>
    <div className="contact-layout">
      <section className="contact-info-panel">
        <h2>
          {displayHeading(v.infoTitle)}
        </h2>
        <p>
          {v.body}
        </p>
        <div className="contact-info-list">
          {[['mail', 'Email Address', v.email, v.email ? 'mailto:' + v.email : null], ['phone', 'Phone Number', v.phone, v.phone ? 'tel:' + v.phone.replace(/[^+0-9]/g, '') : null], ['pin', 'Office Address', v.address, null]].map(([icon, label, value, href]) => <div className="contact-info-row" key={label}>
            <span className="contact-icon">
              <Icon name={icon} />
            </span>
            <div>
              <strong>
                {label}
              </strong>
              {href ? <a href={href}>
                {value}
              </a> : <span>
                {value || 'Not Yet Configured'}
              </span>}
            </div>
          </div>)}
        </div>
        <div className="contact-studio">
          <img src={v.image || "/assets/contact-studio.webp"} alt="Illustrative WOMEN studio interior" />
          <small>
            {v.imageCaption}
          </small>
        </div>
      </section>
      <section className="contact-form-panel">
        <h2>
          {displayHeading(v.formTitle)}
        </h2>
        <p>
          {v.formIntro}
        </p>
        <form className="contact-form" onSubmit={submit}>
          <Field
            label={v.nameLabel}
            name="name"
            required
            minLength={2}
            maxLength={150}
            placeholder="Enter your full name"
          />
          <Field
            label={v.emailLabel}
            name="email"
            required
            type="email"
            maxLength={254}
            placeholder="Enter your email"
          />
          <Field
            label={v.phoneLabel}
            name="phone"
            type="tel"
            maxLength={30}
            placeholder="Enter your phone number"
          />
          <Field
            label={v.subjectLabel}
            name="subject"
            required
            maxLength={180}
            placeholder="Enter subject"
          />
          <Field label={v.messageLabel}>
            <textarea
              name="message"
              required
              minLength={5}
              maxLength={3000}
              placeholder="Write your message here…"
            />
          </Field>
          <Notice message={err} />
          {sent && <div className="contact-success" role="status">Thank you. Your message has been received for review.</div>}
          <button className="btn" disabled={busy}>
            {busy ? 'Sending…' : v.sendButton}
          </button>
          <small className="contact-form-note">Your message is stored for review by the customer care team.</small>
        </form>
      </section>
    </div>
    <div className="contact-footer-help">
      <button className="text-btn" onClick={() => s.nav('/track')}>Track My Order</button>
      <span>·</span>
      <button className="text-btn" onClick={() => s.nav('/shipping')}>Shipping & Returns</button>
    </div>
  </main>;
}
export { ContactPage };
