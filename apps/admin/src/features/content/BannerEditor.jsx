import { CmsImageField } from "../../components/CmsImageField.jsx";
import { Field, Icon } from "../../../../shared/ui.jsx";
import React from "react";
function BannerEditor({
  section,
  change,
  categories
}) {
  const banners = section.banners || [],
    options = [['/products', 'All Bags'], ['/products?category=new', 'New Arrivals'], ['/products?category=offers', 'Offers'], ...categories.filter(c => c.active !== false).map(c => ['/category/' + c.slug, c.name]), ['/blog', 'Blog'], ['/about', 'About Us'], ['/contact', 'Contact Us']];
  const update = (id, k, v) => change(banners.map(b => b.id === id ? {
    ...b,
    [k]: v
  } : b));
  const shift = (i, d) => {
    let a = [...banners],
      j = i + d;
    if (j >= 0 && j < a.length) {
      [a[i], a[j]] = [a[j], a[i]];
      change(a);
    }
  };
  return <div className="cms-banner-editor">
    <div className="row between cms-banner-toolbar">
      <div>
        <strong>
          {banners.length} Promotional Banners</strong>
        <p className="muted">Two banners per desktop row, one on mobile. Each image links to its selected destination.</p>
      </div>
      <button
        type="button"
        className="btn secondary sm"
        disabled={banners.length >= 8}
        onClick={() => change([...banners, {
        id: 'banner-' + crypto.randomUUID(),
        enabled: true,
        tag: '',
        title: '',
        button: 'Explore Collection',
        image: '',
        alt: '',
        destination: '/products'
      }])}
      >
        <Icon name="plus" /> Add Banner</button>
    </div>
    {banners.map((b, i) => <div className="cms-banner-row" key={b.id}>
        <CmsImageField
          label={'Banner ' + (i + 1) + ' Image'}
          value={b.image}
          emptyLabel="Choose A Banner Image"
          onChange={v => update(b.id, 'image', v)}
        />
        <div className="stack">
        <div className="row between">
          <strong>Banner {i + 1}
          </strong>
          <div className="cms-reorder">
            <label className="auth-check">
              <input type="checkbox" checked={b.enabled} onChange={e => update(b.id, 'enabled', e.target.checked)} /> Visible</label>
            <button
              type="button"
              aria-label={'Move Banner ' + (i + 1) + ' Up'}
              disabled={i === 0}
              onClick={() => shift(i, -1)}
            >↑</button>
            <button
              type="button"
              aria-label={'Move Banner ' + (i + 1) + ' Down'}
              disabled={i === banners.length - 1}
              onClick={() => shift(i, 1)}
            >↓</button>
            <button type="button" className="text-btn cms-remove-review" onClick={() => change(banners.filter(x => x.id !== b.id))}>Remove</button>
          </div>
        </div>
        {[['tag', 'Small Label'], ['title', 'Banner Heading'], ['button', 'Button Text'], ['alt', 'Image Alt Text']].map(([k, l]) => <Field
          key={k}
          label={'Banner ' + (i + 1) + ' ' + l}
          value={b[k]}
          onChange={e => update(b.id, k, e.target.value)}
        />)}
        <Field label={'Banner ' + (i + 1) + ' Destination'}>
          <select value={b.destination} onChange={e => update(b.id, 'destination', e.target.value)}>
            {!options.some(x => x[0] === b.destination) && <option value={b.destination}>
              {b.destination}
            </option>}
            {options.map(([path, label]) => <option key={path} value={path}>
              {label}
            </option>)}
          </select>
        </Field>
      </div>
      </div>)}
  </div>;
}
export { BannerEditor };
