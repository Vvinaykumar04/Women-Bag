import { adminApi } from '../../../../shared/services/adminApi.js';
import { CmsImageField } from "../../components/CmsImageField.jsx";
import { Field, Notice } from "../../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
import { defaultBranding, imageLink, normalizeBranding } from "../../../../shared/content.js";
function BrandingSettings({
  onSaved
}) {
  const [draft, setDraft] = useState(null),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    adminApi.branding().then(v => setDraft(normalizeBranding(v))).catch(e => setErr(e.message));
  }, []);
  const change = (k, v) => {
    setSaved(false);
    setDraft(d => ({
      ...d,
      [k]: v
    }));
  };
  async function saveBranding() {
    setBusy(true);
    setErr('');
    setSaved(false);
    try {
      for (const [name, url] of Object.entries(draft.social)) if (url.trim() && !imageLink(url)) throw Error('Enter a valid HTTPS link for ' + name + '.');
      const result = await adminApi.branding({
        method: 'PUT',
        body: draft
      });
      const next = normalizeBranding(result);
      setDraft(next);
      onSaved(next);
      setSaved(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!draft) return <section className="panel branding-panel">
    <h3>Branding &amp; Social Links</h3>
    <Notice message={err} />
    {!err && <p>Loading Branding Settings…</p>}
  </section>;
  return <section className="panel branding-panel">
    <h3>Branding &amp; Social Links</h3>
    <p className="branding-setting-help">Change the visual identity across the storefront, admin and browser tab. Reset restores the original ERROVIN design.</p>
    <div className="cms-media-grid">
      <CmsImageField
        label="Website Logo"
        emptyLabel="Default ERROVIN Logo"
        value={draft.logo}
        onChange={v => change('logo', v)}
      />
      <CmsImageField
        label="Browser Favicon"
        emptyLabel="Default ERROVIN Favicon"
        value={draft.favicon}
        onChange={v => change('favicon', v)}
      />
    </div>
    <h3>Social Media Profile Links</h3>
    <p className="branding-setting-help">Provide your official profile URLs. Each footer icon opens the configured profile in a new tab.</p>
    <div className="fields">
      {Object.keys(defaultBranding.social).map(name => <Field
        key={name}
        label={name + ' Profile URL'}
        type="url"
        value={draft.social[name]}
        placeholder={'https://' + name.toLowerCase() + '.com/yourbrand'}
        onChange={e => change('social', {
        ...draft.social,
        [name]: e.target.value
      })}
      />)}
    </div>
    <Notice message={err} />
    {saved && <p className="muted" role="status">Branding Settings Saved Successfully.</p>}
    <div className="cms-save-bar">
        <button
          type="button"
          className="btn secondary"
          onClick={() => {
        setDraft(normalizeBranding(defaultBranding));
        setSaved(false);
      }}
        >Reset Draft</button>
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={saveBranding}
        >
        {busy ? 'Saving…' : 'Save Branding Settings'}
      </button>
      </div>
  </section>;
}
export { BrandingSettings };
