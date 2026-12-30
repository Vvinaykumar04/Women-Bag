import { adminApi } from '../../../../shared/services/adminApi.js';
import { BannerEditor } from "./BannerEditor.jsx";
import { CmsImageField } from "../../components/CmsImageField.jsx";
import { Field, Icon, Notice } from "../../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
import { contentSizeError, defaultContent, imageFields, normalizeContent, pageNames, sectionNames } from "../../../../shared/content.js";
function PagesManager({
  save,
  categories
}) {
  const [draft, setDraft] = useState(null),
    [page, setPage] = useState('home'),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    adminApi.content().then(r => setDraft(normalizeContent(r))).catch(e => setErr(e.message));
  }, []);
  const changeSection = (i, k, v) => setDraft(d => ({
      ...d,
      home: d.home.map((x, j) => j === i ? {
        ...x,
        [k]: v
      } : x)
    })),
    move = (i, direction) => setDraft(d => {
      let a = [...d.home],
        j = i + direction;
      if (j < 0 || j >= a.length) return d;
      [a[i], a[j]] = [a[j], a[i]];
      return {
        ...d,
        home: a
      };
    }),
    changePage = (k, v) => setDraft(d => ({
      ...d,
      pages: {
        ...d.pages,
        [page]: {
          ...d.pages[page],
          [k]: v
        }
      }
    }));
  async function publish() {
    setBusy(true);
    setErr('');
    try {
      const reviews = draft.home.find(x => x.key === 'testimonials')?.reviews || [];
      if (reviews.some(r => !r.name?.trim() || !r.quote?.trim())) throw Error('Fill in each testimonial name and review before publishing.');
      const bannerSection = draft.home.find(x => x.key === 'banners');
      if (bannerSection?.enabled && bannerSection.banners.some(b => b.enabled && (!b.title?.trim() || !b.image || !b.button?.trim()))) throw Error('Each visible promotional banner needs a heading, an image and button text.');
      const next = normalizeContent(draft);
      const sizeError = contentSizeError(next);
      if (sizeError) throw Error(sizeError);
      await save('/content', 'PUT', next);
      setDraft(next);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!draft) return <section className="panel" style={{
    padding: 25
  }}>
    <Notice message={err} />
    {err ? 'Content settings unavailable. Run the database migrations for the local app.' : 'Loading Content Settings…'}
  </section>;
  let v = draft.pages[page];
  return <div className="cms-layout">
    <aside className="cms-nav">
      <h3>Storefront Pages</h3>
      <select
        aria-label="Choose storefront page"
        className="cms-mobile-select"
        value={page}
        onChange={e => setPage(e.target.value)}
      >
        <option value="home">Homepage</option>
        {Object.entries(pageNames).map(([k, n]) => <option value={k} key={k}>
          {n}
        </option>)}
      </select>
      <button className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>Homepage</button>
      {Object.entries(pageNames).map(([k, n]) => <button key={k} className={page === k ? 'active' : ''} onClick={() => setPage(k)}>
        {n}
      </button>)}
    </aside>
    <section className="cms-panel">
      <h3>
        {page === 'home' ? 'Homepage Sections' : pageNames[page]}
      </h3>
      <p className="muted">
        {page === 'home' ? 'Manage section order, visibility, headings, images and calls to action. Upload a new photo and publish when ready.' : 'Edit page content and images here. Catalog products, prices and variants are managed under Products and Categories.'}
      </p>
      {page === 'home' ? draft.home.map((section, i) => <div className="cms-section" key={section.key}>
        <div className="cms-section-top">
          <strong>
            {sectionNames[section.key]}
          </strong>
          <div className="cms-reorder">
            <label className="auth-check">
              <input type="checkbox" checked={section.enabled} onChange={e => changeSection(i, 'enabled', e.target.checked)} /> Visible</label>
            <button aria-label={'Move ' + sectionNames[section.key] + ' up'} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button
              aria-label={'Move ' + sectionNames[section.key] + ' down'}
              disabled={i === draft.home.length - 1}
              onClick={() => move(i, 1)}
            >↓</button>
          </div>
        </div>
        <div className="fields">
          <Field label={section.key === 'trust' ? 'Trust Item 1' : 'Heading'}>
            {section.key === 'hero' || section.key === 'editorial' ? <textarea rows={2} value={section.title} onChange={e => changeSection(i, 'title', e.target.value)} /> : <input value={section.title} onChange={e => changeSection(i, 'title', e.target.value)} />}
          </Field>
          <Field
            label={section.key === 'trust' ? 'Trust Item 2' : section.key === 'craft' ? 'Eyebrow' : 'Supporting Text'}
            value={section.subtitle}
            onChange={e => changeSection(i, 'subtitle', e.target.value)}
          />
          {'alternateTitle' in section && <>
            <Field label={section.key === 'trust' ? 'Trust Item 3' : 'Second Slide Heading'}>
              {section.key === 'hero' ? <textarea rows={2} value={section.alternateTitle} onChange={e => changeSection(i, 'alternateTitle', e.target.value)} /> : <input value={section.alternateTitle} onChange={e => changeSection(i, 'alternateTitle', e.target.value)} />}
            </Field>
            <Field
              label={section.key === 'trust' ? 'Trust Item 4' : 'Second Slide Text'}
              value={section.alternateSubtitle}
              onChange={e => changeSection(i, 'alternateSubtitle', e.target.value)}
            />
          </>}
        </div>
        {section.key === 'hero' && <div className="cms-media-grid">
          <CmsImageField
            label="Slide 1 Banner"
            value={section.image}
            fallback="/assets/hero-signature.png"
            onChange={v => changeSection(i, 'image', v)}
          />
          <CmsImageField
            label="Slide 2 Banner"
            value={section.alternateImage}
            fallback="/assets/hero-everyday.png"
            onChange={v => changeSection(i, 'alternateImage', v)}
          />
          {[['tag', 'Slide 1 Eyebrow'], ['button', 'Slide 1 Button'], ['alternateTag', 'Slide 2 Eyebrow'], ['alternateButton', 'Slide 2 Button']].map(([k, l]) => <Field
            key={k}
            label={l}
            value={section[k]}
            onChange={e => changeSection(i, k, e.target.value)}
          />)}
        </div>}
        {section.key === 'categories' && <>
          <p className="muted">Change each category's home card photo. Category names and product photos remain in Categories and Products.</p>
          <div className="cms-media-grid">
            {categories.map(c => <CmsImageField
              key={c.slug}
              label={c.name + ' Card Image'}
              value={section.categoryImages?.[c.slug]}
              onChange={v => changeSection(i, 'categoryImages', {
              ...section.categoryImages,
              [c.slug]: v
            })}
            />)}
          </div>
        </>}
        {section.key === 'journal' && <>
              <Field label="View Articles Button" value={section.button} onChange={e => changeSection(i, 'button', e.target.value)} />
              <p className="muted">Published articles and images are managed in Blog Management.</p>
            </>}
        {section.key === 'craft' && <div className="cms-craft-editor">
              <Field label="Manufacturing Process Description">
              <textarea rows={6} value={section.body} onChange={e => changeSection(i, 'body', e.target.value)} />
            </Field>
              <p className="muted">Four image stages are shown in a 2×2 grid. Upload a photo or use an image link, and edit each caption and SEO alt text.</p>
              <div className="cms-media-grid">
              {section.craftImages.map((item, j) => {
              const update = (key, value) => changeSection(i, 'craftImages', section.craftImages.map((x, n) => n === j ? {
                ...x,
                [key]: value
              } : x));
              return <div className="cms-craft-card" key={j}>
                <CmsImageField
                  label={'Process Image ' + (j + 1)}
                  value={item.image}
                  fallback={defaultContent.home.find(x => x.key === 'craft').craftImages[j].image}
                  onChange={v => update('image', v)}
                />
                <Field
                  label={'Process ' + (j + 1) + ' Caption'}
                  value={item.caption}
                  onChange={e => update('caption', e.target.value)}
                />
                <Field label={'Process ' + (j + 1) + ' Alt Text'} value={item.alt} onChange={e => update('alt', e.target.value)} />
              </div>;
            })}
            </div>
            </div>}
        {section.key === 'banners' && <BannerEditor section={section} categories={categories} change={v => changeSection(i, 'banners', v)} />}
        {section.key === 'featured' && <>
              <Field label="Browse Button" value={section.button} onChange={e => changeSection(i, 'button', e.target.value)} />
              <p className="muted">Featured product photos, names and prices come from the Products module.</p>
            </>}
        {section.key === 'editorial' && <div className="cms-media-grid">
              <CmsImageField label="Editorial Image" value={section.image} onChange={v => changeSection(i, 'image', v)} />
              {[['tag', 'Eyebrow'], ['button', 'Button Text']].map(([k, l]) => <Field
                key={k}
                label={l}
                value={section[k]}
                onChange={e => changeSection(i, k, e.target.value)}
              />)}
            </div>}
        {section.key === 'testimonials' && <div className="cms-review-editor">
              <div className="row between cms-testimonial-toolbar">
              <div>
              <strong>
                {section.reviews.length} Testimonials</strong>
              <p className="muted">Three per row on desktop, one on mobile. Extra testimonials auto-slide.</p>
            </div>
              <button
                type="button"
                className="btn secondary sm"
                disabled={section.reviews.length >= 20}
                onClick={() => changeSection(i, 'reviews', [...section.reviews, {
              name: '',
              city: '',
              quote: '',
              image: ''
            }])}
              >
              <Icon name="plus" /> Add Testimonial</button>
            </div>
              {section.reviews.map((r, j) => {
            const update = (k, v) => changeSection(i, 'reviews', section.reviews.map((x, n) => n === j ? {
              ...x,
              [k]: v
            } : x));
            return <div className="cms-review-row" key={j}>
              <CmsImageField
                label={'Testimonial ' + (j + 1) + ' Portrait'}
                value={r.image}
                fallback={defaultContent.home.find(x => x.key === 'testimonials').reviews[j]?.image || ''}
                onChange={v => update('image', v)}
              />
              <div className="stack">
              <div className="row between">
                <strong>Testimonial {j + 1}
                </strong>
                <button
                  type="button"
                  className="text-btn cms-remove-review"
                  disabled={section.reviews.length <= 1}
                  onClick={() => changeSection(i, 'reviews', section.reviews.filter((_, n) => n !== j))}
                >Remove</button>
              </div>
              <Field label="Customer Name" value={r.name} onChange={e => update('name', e.target.value)} />
              <Field label="City" value={r.city} onChange={e => update('city', e.target.value)} />
              <Field label="Review Text">
                <textarea value={r.quote} onChange={e => update('quote', e.target.value)} />
              </Field>
            </div>
            </div>;
          })}
            </div>}
      </div>) : <div className="stack" style={{
        marginTop: 17
      }}>
            <Field
              label="Page Heading"
              required
              value={v.title}
              onChange={e => changePage('title', e.target.value)}
            />
            <Field label="Introduction / Supporting Text">
          <textarea value={v.intro} onChange={e => changePage('intro', e.target.value)} />
        </Field>
            {'body' in v && <Field label="Page Content">
          <textarea
            style={{
            minHeight: 180
          }}
            value={v.body}
            onChange={e => changePage('body', e.target.value)}
          />
        </Field>}
            {['login', 'signup', 'forgot-password'].includes(page) && <CmsImageField
              label="Page Image"
              value={v.image}
              fallback={defaultContent.pages[page].image}
              onChange={value => changePage('image', value)}
            />} {page === 'about' && <div className="stack">
            <h3>About Page Sections</h3>
            <div className="cms-media-grid">
            {Object.entries(imageFields.about).map(([key, label]) => <CmsImageField
              key={key}
              label={label}
              value={v[key]}
              fallback={defaultContent.pages.about[key]}
              onChange={value => changePage(key, value)}
            />)}
          </div>
            <Field label="Story Button Text" value={v.storyButton} onChange={e => changePage('storyButton', e.target.value)} />
            {[["storyTitle", "Our Story Heading"], ["missionTitle", "Mission Heading"], ["missionBody", "Mission Description"], ["visionTitle", "Vision Heading"], ["visionBody", "Vision Description"], ["whyTitle", "Why Choose Us Heading"], ["featureOneTitle", "Feature 1 Heading"], ["featureOneText", "Feature 1 Description"], ["featureTwoTitle", "Feature 2 Heading"], ["featureTwoText", "Feature 2 Description"], ["featureThreeTitle", "Feature 3 Heading"], ["featureThreeText", "Feature 3 Description"]].map(([key, label]) => key.endsWith('Title') ? <Field
              key={key}
              label={label}
              value={v[key]}
              onChange={e => changePage(key, e.target.value)}
            /> : <Field key={key} label={label}>
            <textarea value={v[key]} onChange={e => changePage(key, e.target.value)} />
          </Field>)}
          </div>}
            {page === 'contact' && <>
            <div className="cms-media-grid">
            <CmsImageField
              label="Contact Panel Image"
              value={v.image}
              fallback={defaultContent.pages.contact.image}
              onChange={value => changePage('image', value)}
            />
            {[['infoTitle', 'Contact Information Heading'], ['formTitle', 'Contact Form Heading'], ['formIntro', 'Form Introduction'], ['imageCaption', 'Image Caption'], ['nameLabel', 'Name Field Label'], ['emailLabel', 'Email Field Label'], ['phoneLabel', 'Phone Field Label'], ['subjectLabel', 'Subject Field Label'], ['messageLabel', 'Message Field Label'], ['sendButton', 'Submit Button Text']].map(([k, l]) => <Field
              key={k}
              label={l}
              value={v[k]}
              onChange={e => changePage(k, e.target.value)}
            />)}
          </div>
            <div className="fields">
            <Field
              label="Official Contact Email"
              type="email"
              value={v.email}
              onChange={e => changePage('email', e.target.value)}
            />
            <Field
              label="Official Contact Number"
              type="tel"
              value={v.phone}
              onChange={e => changePage('phone', e.target.value)}
            />
            <Field label="Office Address">
              <textarea value={v.address} onChange={e => changePage('address', e.target.value)} />
            </Field>
          </div>
          </>}
          </div>}
      <Notice message={err} />
      <div className="cms-save-bar">
            <button className="btn secondary" onClick={() => setDraft(normalizeContent(defaultContent))}>Reset Draft</button>
            <button className="btn" disabled={busy} onClick={publish}>
            {busy ? 'Publishing…' : 'Publish Content'}
          </button>
          </div>
    </section>
  </div>;
}
export { PagesManager };
