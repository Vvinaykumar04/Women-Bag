import { adminApi } from './services/adminApi.js';
import React, { useMemo, useState, useEffect } from 'react';
import { Notice } from './ui.jsx';
import { SEO_PAGES, SEO_DEFAULTS, emptySeo, groupSeo, categoryPath, productPath, articlePath, slugify } from './seo.js';
const blankPost = {
  title: '',
  slug: '',
  excerpt: '',
  body: '',
  category: 'Style Guide',
  author: 'WOMEN. Editorial',
  image: '',
  alt: '',
  published: false,
  seo: emptySeo
};
function useSeo() {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const load = async () => {
    try {
      setData(await adminApi.seo());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    data,
    error,
    busy,
    run,
    load,
    setError
  };
}
function Text({
  label,
  value,
  onChange,
  placeholder = '',
  area = false,
  max,
  required = false
}) {
  return <label className="seo-field">
    {label}
    {area ? <textarea
      rows={3}
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      maxLength={max}
      placeholder={placeholder}
      required={required}
    /> : <input
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      maxLength={max}
      placeholder={placeholder}
      required={required}
    />}
  </label>;
}
function SeoFields({
  value,
  onChange,
  defaults,
  path,
  ImageField,
  blog = false
}) {
  const v = value || emptySeo,
    patch = (k, n) => onChange({
      ...v,
      [k]: n
    }),
    title = v.title || defaults.title,
    description = v.description || defaults.description;
  return <>
    <div className="seo-form-fields">
      <div>
        <Text
          label="SEO Title"
          value={v.title}
          onChange={x => patch('title', x)}
          max={180}
          placeholder={defaults.title}
        />
        <small>
          {(v.title || defaults.title || '').length} characters · Aim for a clear, descriptive title.</small>
        <Text
          label="Meta Description"
          area
          value={v.description}
          onChange={x => patch('description', x)}
          max={320}
          placeholder={defaults.description}
        />
        <small>
          {(v.description || defaults.description || '').length} characters · Summarise the page naturally.</small>
        <Text
          label="Canonical URL Path (Optional)"
          value={v.canonical}
          onChange={x => patch('canonical', x)}
          max={500}
          placeholder={path}
        />
        <small>Leave blank to use the page’s own canonical URL.</small>
        {!blog && <Text
          label="Primary Image Alt Text"
          value={v.alt}
          onChange={x => patch('alt', x)}
          max={200}
          placeholder={defaults.alt || 'Describe the image'}
        />}
        <label className="seo-switch">
          <input type="checkbox" checked={!!v.noindex} onChange={e => patch('noindex', e.target.checked)} /> Noindex This Page</label>
      </div>
      <div>
        <div className="seo-preview">
          <div className="eyebrow">SEARCH RESULT PREVIEW</div>
          <small>your-domain.in › {path.replace(/^\//, '').replaceAll('/', ' › ') || 'home'}
          </small>
          <h3>
            {title}
          </h3>
          <p>
            {description}
          </p>
          <span>Illustrative preview, not a ranking guarantee.</span>
        </div>
        <Text
          label="Social Sharing Title"
          value={v.socialTitle}
          onChange={x => patch('socialTitle', x)}
          max={180}
          placeholder={title}
        />
        <Text
          label="Social Sharing Description"
          area
          value={v.socialDescription}
          onChange={x => patch('socialDescription', x)}
          max={320}
          placeholder={description}
        />
        <ImageField
          label="Social Sharing Image"
          value={v.image || ''}
          onChange={x => patch('image', x)}
          emptyLabel="Uses the default page image"
        />
      </div>
    </div>
  </>;
}
export function SeoManager({
  products,
  categories,
  refresh,
  ImageField
}) {
  const h = useSeo(),
    [selected, setSelected] = useState(() => new URLSearchParams(location.search).get('target') || 'page:home'),
    [form, setForm] = useState(null),
    [site, setSite] = useState(null),
    [message, setMessage] = useState(''),
    [tab, setTab] = useState('pages');
  const choices = useMemo(() => [{
    label: 'Website Pages',
    items: Object.entries(SEO_PAGES).map(([id, name]) => ({
      key: 'page:' + id,
      name,
      path: id === 'home' ? '/' : id === 'catalog' ? '/products' : id === 'new' || id === 'offers' ? categoryPath(id) : '/' + id
    }))
  }, {
    label: 'Products',
    items: products.map(p => ({
      key: 'product:' + p.id,
      name: p.name,
      path: productPath(p),
      slug: p.slug,
      description: p.description,
      alt: p.name
    }))
  }, {
    label: 'Categories',
    items: categories.map(c => ({
      key: 'category:' + c.id,
      name: c.name,
      path: categoryPath(c.slug),
      slug: c.slug,
      alt: c.name
    }))
  }], [products, categories]);
  const option = choices.flatMap(c => c.items).find(x => x.key === selected);
  useEffect(() => {
    if (h.data && option) setForm({
      ...emptySeo,
      ...h.data.records[selected],
      ...(option.slug ? {
        slug: option.slug
      } : {})
    });
  }, [h.data, selected, option?.slug]);
  useEffect(() => {
    if (h.data) setSite({
      ...h.data.site
    });
  }, [h.data]);
  if (!h.data || !site) return <section className="panel seo-admin-panel">
    <Notice message={h.error} />
    <p>Loading SEO settings…</p>
  </section>;
  const defaults = {
    title: option?.key === 'page:home' ? site.title : option?.name + ' | ' + site.brand,
    description: option?.description || site.description,
    alt: option?.alt
  };
  return <div className="seo-admin">
    <div className="seo-status-grid">
      <div className="stat">
        <p>Managed Pages</p>
        <strong>
          {choices[0].items.length}
        </strong>
        <small>Site-wide defaults</small>
      </div>
      <div className="stat">
        <p>Catalogue Items</p>
        <strong>
          {products.length + categories.length}
        </strong>
        <small>Products and categories</small>
      </div>
      <div className="stat">
        <p>Custom SEO Entries</p>
        <strong>
          {Object.keys(h.data.records || {}).length}
        </strong>
        <small>Overrides saved</small>
      </div>
      <div className="stat">
        <p>Published Articles</p>
        <strong>
          {h.data.posts.filter(p => p.published).length}
        </strong>
        <small>Managed in Blog</small>
      </div>
    </div>
    <div className="seo-nav-tabs">
      <button className={'btn ' + (tab === 'pages' ? '' : 'secondary')} onClick={() => setTab('pages')}>Page & Product SEO</button>
      <button className={'btn ' + (tab === 'site' ? '' : 'secondary')} onClick={() => setTab('site')}>Global SEO Settings</button>
    </div>
    <Notice message={h.error} />
    {message && <div className="seo-success" role="status">
      {message}
    </div>}
    {tab === 'pages' && form && option ? <form
      className="panel seo-admin-panel"
      onSubmit={async e => {
      e.preventDefault();
      setMessage('');
      const ok = await h.run(() => adminApi.seoRecord(selected.replace(':', '/'), {
        method: 'PUT',
        body: form
      }));
      if (ok) {
        setMessage('SEO settings saved.');
        await refresh?.();
      }
    }}
    >
      <div className="row between">
        <div>
          <h3>Manage Page SEO</h3>
          <p className="muted">Select a page, product or category. Unfilled fields use automatic defaults.</p>
        </div>
      </div>
      <label className="seo-field">Select Page Or Catalogue Item<select value={selected} onChange={e => setSelected(e.target.value)}>
          {choices.map(c => <optgroup label={c.label} key={c.label}>
            {c.items.map(x => <option key={x.key} value={x.key}>
              {x.name}
            </option>)}
          </optgroup>)}
        </select>
      </label>
      {option.slug && <>
        <Text
          label="URL Slug"
          value={form.slug}
          onChange={x => setForm({
          ...form,
          slug: x
        })}
          max={100}
          required
        />
        <small>Change carefully. The local Node server maintains a permanent redirect from the previous URL.</small>
      </>}
      <SeoFields
        value={form}
        onChange={setForm}
        defaults={defaults}
        path={option.path}
        ImageField={ImageField}
      />
      <div className="row">
          <button type="submit" className="btn" disabled={h.busy}>
          {h.busy ? 'Saving…' : 'Save SEO Settings'}
        </button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => setForm({
          ...emptySeo,
          ...(option.slug ? {
            slug: option.slug
          } : {})
        })}
          >Reset To Defaults</button>
        </div>
    </form> : <form
      className="panel seo-admin-panel"
      onSubmit={async e => {
      e.preventDefault();
      setMessage('');
      if (await h.run(() => adminApi.seoSite({
        method: 'PUT',
        body: site
      }))) setMessage('Global SEO settings saved.');
    }}
    >
          <h3>Global SEO Settings</h3>
          <p className="muted">Control default metadata. Indexing also requires a verified public HTTPS origin and production launch configuration.</p>
          <div className="seo-form-fields">
        <div>
          <Text
            label="Brand Name"
            value={site.brand}
            onChange={x => setSite({
            ...site,
            brand: x
          })}
            max={80}
          />
          <Text
            label="Default SEO Title"
            value={site.title}
            onChange={x => setSite({
            ...site,
            title: x
          })}
            max={180}
          />
          <Text
            label="Default Meta Description"
            area
            value={site.description}
            onChange={x => setSite({
            ...site,
            description: x
          })}
            max={320}
          />
          <label className="seo-switch">
            <input
              type="checkbox"
              checked={site.indexEnabled}
              onChange={e => setSite({
              ...site,
              indexEnabled: e.target.checked
            })}
            /> Enable Indexing On Production Domain</label>
          <p className="muted">The private hosted preview remains noindex regardless of this setting. Sample articles are noindex until reviewed in Blog Management.</p>
          <Text
            label="Google Search Console Verification Token"
            value={site.verification}
            onChange={x => setSite({
            ...site,
            verification: x
          })}
            max={200}
          />
          <Text
            label="Google Analytics 4 Measurement ID (Optional)"
            value={site.analyticsId}
            onChange={x => setSite({
            ...site,
            analyticsId: x
          })}
            max={30}
            placeholder="G-XXXXXXXXXX"
          />
          <small>Analytics loads only on the configured production domain after customer consent.</small>
          <div className="seo-auto">
            <strong>Automatic Technical SEO</strong>
            <p>Canonical tags · Product and variant JSON-LD · Breadcrumbs · Sitemap · Robots · Crawlable navigation</p>
            <a href="/sitemap.xml" target="_blank" rel="noreferrer">View Sitemap</a> · <a href="/robots.txt" target="_blank" rel="noreferrer">View Robots.txt</a> · <a href="/merchant-feed.xml" target="_blank" rel="noreferrer">Merchant Product Feed</a>
          </div>
        </div>
        <ImageField
          label="Default Social Sharing Image"
          value={site.image}
          onChange={x => setSite({
          ...site,
          image: x
        })}
        />
      </div>
          <button type="submit" className="btn" disabled={h.busy}>
          {h.busy ? 'Saving…' : 'Save Global SEO'}
        </button>
        </form>}
  </div>;
}
export function BlogManager({
  ImageField
}) {
  const h = useSeo(),
    [editing, setEditing] = useState(null),
    [filter, setFilter] = useState(''),
    [status, setStatus] = useState('all'),
    [message, setMessage] = useState('');
  const posts = h.data?.posts || [],
    visible = posts.filter(p => (status === 'all' || (status === 'published' ? p.published : !p.published)) && [p.title, p.category, p.slug].join(' ').toLowerCase().includes(filter.toLowerCase()));
  if (!h.data) return <section className="panel seo-admin-panel">
    <Notice message={h.error} />
    <p>Loading blog…</p>
  </section>;
  const patch = (k, v) => setEditing(old => ({
    ...old,
    [k]: v
  }));
  return <div className="seo-admin">
    <Notice message={h.error} />
    {message && <div role="status" className="seo-success">
      {message}
    </div>}
    {editing ? <form
      className="panel seo-admin-panel blog-editor"
      onSubmit={async e => {
      e.preventDefault();
      const url = '/admin/blog' + (editing.id ? '/' + editing.id : '');
      if (await h.run(() => adminApi.request(url, {
        method: editing.id ? 'PUT' : 'POST',
        body: editing
      }))) {
        setEditing(null);
        setMessage('Article saved successfully.');
      }
    }}
    >
      <div className="row between">
        <h3>
          {editing.id ? 'Edit Article' : 'Create Article'}
        </h3>
        <button type="button" className="btn secondary" onClick={() => setEditing(null)}>Back To Articles</button>
      </div>
      <div className="seo-form-fields">
        <div>
          <Text
            label="Article Title"
            value={editing.title}
            onChange={x => setEditing(old => ({
            ...old,
            title: x,
            slug: old.id ? old.slug : slugify(x)
          }))}
            max={180}
            required
          />
          <Text
            label="URL Slug"
            value={editing.slug}
            onChange={x => patch('slug', x)}
            max={100}
            required
          />
          <Text
            label="Category"
            value={editing.category}
            onChange={x => patch('category', x)}
            max={80}
          />
          <Text
            label="Author"
            value={editing.author}
            onChange={x => patch('author', x)}
            max={100}
          />
          <Text
            label="Article Summary"
            value={editing.excerpt}
            onChange={x => patch('excerpt', x)}
            area
            max={500}
            required
          />
          <label className="seo-switch">
            <input type="checkbox" checked={editing.published} onChange={e => patch('published', e.target.checked)} /> Publish Article</label>
          <small>Draft articles are not visible in the storefront or sitemap.</small>
        </div>
        <div>
            <ImageField
              label="Cover Image"
              value={editing.image}
              onChange={x => patch('image', x)}
              emptyLabel="Choose an article cover"
            />
            <Text
              label="Cover Image Alt Text"
              value={editing.alt}
              onChange={x => patch('alt', x)}
              required
              max={200}
            />
          </div>
      </div>
      <label className="seo-field">Article Content<textarea
          className="blog-body-input"
          rows={16}
          value={editing.body || ''}
          onChange={e => patch('body', e.target.value)}
          maxLength={40000}
          required
          placeholder="Write article paragraphs. Use ## for a section heading."
        />
          </label>
      <small>Separate paragraphs with a blank line. Use ## at the start of a line for a heading. HTML is not accepted.</small>
      <h3 className="blog-seo-heading">Article SEO</h3>
      <SeoFields
        value={editing.seo}
        onChange={x => patch('seo', x)}
        defaults={{
        title: editing.title + ' | WOMEN.',
        description: editing.excerpt
      }}
        path={articlePath(editing)}
        ImageField={ImageField}
        blog
      />
      <div className="row">
        <button className="btn" type="submit" disabled={h.busy}>
          {h.busy ? 'Saving…' : editing.published ? 'Save & Publish' : 'Save Draft'}
        </button>
        <button type="button" className="btn secondary" onClick={() => setEditing(null)}>Cancel</button>
      </div>
    </form> : <section className="panel seo-admin-panel">
        <div className="row between">
        <div>
          <h3>Blog Articles</h3>
          <p className="muted">Publish editorial content and manage SEO for each article. Starter articles are set to noindex until reviewed.</p>
        </div>
        <button
          className="btn"
          onClick={() => {
          setMessage('');
          setEditing({
            ...blankPost,
            seo: {
              ...emptySeo
            }
          });
        }}
        >+ Add Article</button>
      </div>
        <div className="row seo-blog-filters">
          <input
            placeholder="Search articles"
            aria-label="Search articles"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />
          <select aria-label="Article status" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        </div>
        <div className="seo-table-wrap">
          <table className="seo-table">
          <thead>
            <tr>
              <th>Article</th>
              <th>Category</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(p => <tr key={p.id}>
              <td>
                <div className="seo-blog-cell">
                  <img src={p.image} alt={p.alt} />
                  <div>
                    <strong>
                      {p.title}
                    </strong>
                    <small>
                      {p.slug}
                    </small>
                  </div>
                </div>
              </td>
              <td>
                {p.category}
              </td>
              <td>
                <span className={'seo-status ' + (p.published ? 'published' : 'draft')}>
                  {p.published ? 'Published' : 'Draft'}
                </span>
              </td>
              <td>
                {String(p.updatedAt || p.publishedAt || '').slice(0, 10) || '—'}
              </td>
              <td>
                <div className="row">
                  <button
                    className="btn secondary sm"
                    onClick={() => {
                    setMessage('');
                    setEditing({
                      ...p,
                      seo: {
                        ...emptySeo,
                        ...p.seo
                      }
                    });
                  }}
                  >Edit</button>
                  {p.published && <a
                    className="btn secondary sm"
                    href={'/blog?post=' + encodeURIComponent(p.slug)}
                    target="_blank"
                    rel="noreferrer"
                  >View</a>}
                </div>
              </td>
            </tr>)}
          </tbody>
        </table>
          {!visible.length && <div className="empty">
                    <h3>No matching articles</h3>
                  </div>}
        </div>
      </section>}
  </div>;
}
