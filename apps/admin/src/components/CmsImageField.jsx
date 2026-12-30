import { adminApi } from '../../../shared/services/adminApi.js';
import { Notice } from "../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
import { cmsImage, imageLink } from "../../../shared/content.js";
function CmsImageField({
  label,
  value,
  onChange,
  fallback = '',
  emptyLabel = 'Uses Catalog Image'
}) {
  const [err, setErr] = useState(''),
    [busy, setBusy] = useState(false),
    [mode, setMode] = useState('link'),
    [url, setUrl] = useState(() => imageLink(value)),
    [broken, setBroken] = useState(false);
  useEffect(() => {
    setBroken(false);
    setUrl(imageLink(value));
  }, [value]);
  function applyLink() {
    const next = imageLink(url);
    if (!next) {
      setErr('Enter a valid HTTPS image URL.');
      return;
    }
    setErr('');
    onChange(next);
  }
  async function upload(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    setBusy(true);
    try {
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(f.type) || f.size > 15000000) throw Error('Choose a JPG, PNG, WEBP or AVIF file under 15 MB.');
      const bitmap = await createImageBitmap(f),
        canvas = document.createElement('canvas');
      let data = '';
      for (const [max, quality] of [[1600, .83], [1280, .75], [960, .65], [680, .6]]) {
        const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        data = canvas.toDataURL('image/webp', quality);
        if (cmsImage(data)) break;
      }
      bitmap.close();
      if (!cmsImage(data)) throw Error('This photo is too detailed. Try a smaller image.');
      const result = await adminApi.uploadImage({
        method: 'POST',
        body: {
          image: data
        }
      });
      onChange(result.asset);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }
  return <div className="cms-image-field">
    <strong>
      {label}
    </strong>
    <div className="cms-image-preview">
      {(value || fallback) && !broken ? <img
        src={value || fallback}
        alt={label}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      /> : <span>
        {broken ? 'Image could not load' : emptyLabel}
      </span>}
    </div>
    <div className="media-source-tabs" role="group" aria-label={label + ' image source'}>
      <button
        type="button"
        aria-pressed={mode === 'link'}
        className={mode === 'link' ? 'active' : ''}
        onClick={() => {
        setMode('link');
        setErr('');
      }}
      >Image Link</button>
      <button
        type="button"
        aria-pressed={mode === 'upload'}
        className={mode === 'upload' ? 'active' : ''}
        onClick={() => {
        setMode('upload');
        setErr('');
      }}
      >Upload From Folder</button>
    </div>
    {mode === 'link' ? <div className="media-url">
        <input
          aria-label={label + ' Image Link'}
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        <button className="btn secondary sm" type="button" onClick={applyLink}>Use Link</button>
      </div> : <label className="btn secondary sm cms-upload">
        {busy ? 'Preparing…' : 'Choose Image From Folder'}
        <input
          aria-label={'Upload ' + label}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          disabled={busy}
          onChange={upload}
        />
      </label>}
    <div className="cms-image-controls">
        <button
          className="text-btn"
          type="button"
          onClick={() => {
        onChange(fallback);
        setErr('');
        setBroken(false);
      }}
        >Reset Image</button>
      </div>
    <small>
        {mode === 'link' ? 'Use a direct HTTPS image URL.' : 'JPG, PNG or WEBP · Automatically Optimised'}
      </small>
    <Notice message={err} />
  </div>;
}
export { CmsImageField };
