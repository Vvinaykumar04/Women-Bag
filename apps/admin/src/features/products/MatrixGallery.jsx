import { CmsImageField } from "../../components/CmsImageField.jsx";
import { GALLERY_LABELS, imageLink } from "../../../../shared/content.js";
import { Notice, Photo, csrfHeaders } from "../../../../shared/ui.jsx";
import React, { useState } from "react";
function MatrixVideoField({
  value,
  onChange
}) {
  const [url, setUrl] = useState(() => imageLink(value)),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false);
  async function upload(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      if (!['video/mp4', 'video/webm'].includes(f.type) || f.size > 20000000) throw Error('Choose an MP4 or WebM file under 20 MB.');
      const r = await fetch('/api/admin/video', {
        method: 'POST',
        credentials: 'same-origin',
        headers: await csrfHeaders('/admin/video', f.type),
        body: f
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error || 'Video upload failed');
      onChange(result.asset);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <div className="cms-image-field">
    <strong>Product Video (Optional)</strong>
    {value && <video
      className="matrix-video-preview"
      controls
      preload="metadata"
      src={value}
    />}
    <div className="media-url">
      <input
        type="url"
        aria-label="Product Video Link"
        placeholder="Direct HTTPS MP4 or WebM URL"
        value={url}
        onChange={e => setUrl(e.target.value)}
      />
      <button
        type="button"
        className="btn secondary sm"
        onClick={() => {
        const link = imageLink(url);
        if (!link) return setErr('Enter a direct HTTPS video URL.');
        onChange(link);
        setErr('');
      }}
      >Use Link</button>
    </div>
    <label className="btn secondary sm cms-upload">
        {busy ? 'Uploading…' : 'Upload Video From Folder'}
        <input
          type="file"
          aria-label="Upload Product Video"
          accept="video/mp4,video/webm"
          disabled={busy}
          onChange={upload}
        />
      </label>
    <button type="button" className="text-btn" onClick={() => {
      onChange('');
      setUrl('');
    }}>Remove Video</button>
    <small>MP4 or WebM · 20 MB maximum</small>
    <Notice message={err} />
  </div>;
}
function MatrixGallery({
  label,
  group,
  onChange,
  representative
}) {
  const sources = group?.imageSources || Array(6).fill(''),
    [selected, setSelected] = useState(-1),
    video = group?.video || '',
    legacy = group?.images || representative?.images || [];
  return <div className="matrix-gallery">
    <h4>
      {label}
    </h4>
    <small>Image 1 required · Images 2–6 and video optional. Shared by every SKU in this group.</small>
    <div className="matrix-media-row" role="group" aria-label={label + ' media slots'}>
      {GALLERY_LABELS.map((text, i) => {
        const existing = !group?.dirty && legacy.find(x => x.label === text && x.type !== 'video'),
          filled = !!sources[i] || !!existing;
        return <button
          key={i}
          type="button"
          className={'matrix-media-slot ' + (selected === i ? 'selected' : '')}
          aria-label={'Image ' + (i + 1) + ' ' + text}
          aria-expanded={selected === i}
          onClick={() => setSelected(selected === i ? -1 : i)}
        >
          <span className="matrix-media-thumb">
          {sources[i] ? <img src={sources[i]} alt={text} /> : existing ? <Photo image={existing} label={text} /> : <span>+</span>}
        </span>
          <strong>Image {i + 1}
        </strong>
          <small>
          {i === 0 ? 'Required' : filled ? 'Added' : 'Optional'}
        </small>
        </button>;
      })}
      <button
        type="button"
        className={'matrix-media-slot video-slot ' + (selected === 6 ? 'selected' : '')}
        aria-expanded={selected === 6}
        aria-label="Product Video"
        onClick={() => setSelected(selected === 6 ? -1 : 6)}
      >
        <span className="matrix-media-thumb">
          <span>
            {video ? '▶' : '＋'}
          </span>
        </span>
        <strong>Video</strong>
        <small>
          {video ? 'Added' : 'Optional'}
        </small>
      </button>
    </div>
    {selected >= 0 && selected < 6 && <CmsImageField
      key={selected}
      label={'Image ' + (selected + 1) + ' · ' + GALLERY_LABELS[selected]}
      value={sources[selected]}
      emptyLabel="Add product photo"
      onChange={value => {
      const next = Array.from({
        length: 6
      }, (_, i) => sources[i] || '');
      next[selected] = value;
      onChange({
        ...group,
        imageSources: next,
        dirty: true
      });
    }}
    />}
    {selected === 6 && <MatrixVideoField
      value={video}
      onChange={value => onChange({
      ...group,
      video: value,
      videoDirty: true
    })}
    />}
  </div>;
}
export { MatrixGallery };
