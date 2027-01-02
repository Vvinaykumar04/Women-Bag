import { adminApi } from '../../../../shared/services/adminApi.js';
import { Field, Notice } from "../../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
function SmtpSettings() {
  const [draft, setDraft] = useState(null),
    [password, setPassword] = useState(''),
    [dirty, setDirty] = useState(false),
    [err, setErr] = useState(''),
    [info, setInfo] = useState(''),
    [busy, setBusy] = useState('');
  useEffect(() => {
    adminApi.smtp().then(setDraft).catch(e => setErr(e.message));
  }, []);
  const change = (k, v) => {
    setDirty(true);
    setInfo('');
    setDraft(d => ({
      ...d,
      [k]: v
    }));
  };
  async function save(e) {
    e.preventDefault();
    setBusy('save');
    setErr('');
    setInfo('');
    try {
      setDraft(await adminApi.smtp({
        method: 'PUT',
        body: {
          ...draft,
          port: Number(draft.port),
          password
        }
      }));
      setPassword('');
      setDirty(false);
      setInfo('SMTP Settings Saved Successfully.');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy('');
    }
  }
  async function test() {
    setBusy('test');
    setErr('');
    setInfo('');
    try {
      const r = await adminApi.smtpTest({
        method: 'POST',
        body: {}
      });
      setInfo('Test email sent to ' + r.sentTo + '.');
      setDraft(d => ({
        ...d,
        lastError: null
      }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy('');
    }
  }
  if (!draft) return <section className="panel branding-panel">
    <h3>Email (SMTP) Settings</h3>
    <Notice message={err} />
    {!err && <p>Loading SMTP Settings…</p>}
  </section>;
  const text = (key, label, props = {}) => <Field
    label={label}
    value={draft[key]}
    required
    onChange={e => change(key, e.target.value)}
    {...props}
  />;
  return <form className="panel branding-panel" onSubmit={save}>
    <h3>Email (SMTP) Settings</h3>
    <p className="branding-setting-help">Contact Us enquiries are always saved in Contact Messages. Add your SMTP details to also receive them by email. For Gmail, use an App Password, not your normal password.</p>
    <div className="fields">
      <Field label="Email Notifications">
        <select value={draft.enabled ? 'on' : 'off'} onChange={e => change('enabled', e.target.value === 'on')}>
          <option value="off">Disabled</option>
          <option value="on">Enabled</option>
        </select>
      </Field>
      {text('notifyEmail', 'Receive Enquiries At', { type: 'email' })}
      {text('host', 'SMTP Host', { placeholder: 'smtp.gmail.com' })}
      {text('port', 'SMTP Port', { type: 'number', min: 1, max: 65535 })}
      <Field label="Security">
        <select value={draft.security} onChange={e => change('security', e.target.value)}>
          <option value="ssl">SSL/TLS (usually port 465)</option>
          <option value="starttls">STARTTLS (usually port 587)</option>
        </select>
      </Field>
      {text('username', 'SMTP Username', { autoComplete: 'off' })}
      <Field
        label="SMTP Password"
        type="password"
        autoComplete="new-password"
        value={password}
        placeholder={draft.hasPassword ? 'Saved. Leave blank to keep it' : 'Enter SMTP password'}
        onChange={e => {
          setPassword(e.target.value);
          setDirty(true);
          setInfo('');
        }}
      />
      {text('fromName', 'Sender Name')}
      {text('fromEmail', 'Sender Email', { type: 'email' })}
    </div>
    {draft.lastError && !err && <Notice message={'Last email failed: ' + draft.lastError} />}
    <Notice message={err} />
    {info && <p className="muted" role="status">{info}</p>}
    <div className="cms-save-bar">
      <button
        type="button"
        className="btn secondary"
        disabled={!!busy || dirty || !draft.hasPassword}
        title={dirty || !draft.hasPassword ? 'Save the settings first' : undefined}
        onClick={test}
      >
        {busy === 'test' ? 'Sending…' : 'Send Test Email'}
      </button>
      <button type="submit" className="btn" disabled={!!busy}>
        {busy === 'save' ? 'Saving…' : 'Save SMTP Settings'}
      </button>
    </div>
  </form>;
}
export { SmtpSettings };
