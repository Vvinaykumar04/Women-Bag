import { Icon } from "../../../../shared/ui.jsx";
import React, { useEffect, useRef, useState } from "react";
import { cmsReviewDefaults, displayHeading } from "../../../../shared/content.js";
import { media } from "../../utils/media.js";
import { useShop } from "../../context/ShopContext.jsx";
function getReviewSlides(cms) {
  return (cms.home.find(x => x.key === 'testimonials')?.reviews || cmsReviewDefaults).map(r => [r.quote, r.name, r.city, r.image]);
}
function ReviewCarousel({
  compact = false
}) {
  const reviewSlides = getReviewSlides(useShop().cms);
  const [i, setI] = useState(0),
    [auto] = useState(() => !media('(prefers-reduced-motion: reduce)').matches),
    [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!auto || hover || focus) return;
    const timer = setInterval(() => setI(v => (v + 1) % reviewSlides.length), 5000);
    return () => clearInterval(timer);
  }, [auto, hover, focus, reviewSlides.length]);
  const safeIndex = i % reviewSlides.length;
  const [q, name, city, asset] = reviewSlides[safeIndex];
  const shift = delta => setI(v => (v + delta + reviewSlides.length) % reviewSlides.length);
  return <aside
    className="review-carousel"
    aria-label="Illustrative testimonial carousel"
    onMouseEnter={() => setHover(true)}
    onMouseLeave={() => setHover(false)}
    onFocusCapture={() => setFocus(true)}
    onBlurCapture={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
  }}
  >
    <div className="eyebrow">Community Notes</div>
    <h2>
      {displayHeading(compact ? 'Customer Stories' : 'Carried With Love.')}
    </h2>
    <p className="review-label">Illustrative Testimonials</p>
    <article className="review-carousel-card" key={i} aria-live={auto && !hover && !focus ? 'off' : 'polite'}>
      <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
      <p>
        {q}
      </p>
      <div className="review-author">
        {asset ? <img
          src={asset}
          alt=""
          width="54"
          height="54"
        /> : <span className="review-initials" aria-hidden="true">
          {name.slice(0, 1).toUpperCase()}
        </span>}
        <div>
          <strong>
            {name}
            {city ? ' · ' + city : ''}
          </strong>
          <small>Illustrative Review</small>
        </div>
      </div>
    </article>
    <div className="review-carousel-controls">
      <button
        type="button"
        className="review-nav prev"
        aria-label="Previous review"
        onClick={() => shift(-1)}
      >
        <Icon name="chevron" />
      </button>
      <div className="review-carousel-dots">
        {reviewSlides.map((_, j) => <button
          key={j}
          type="button"
          aria-label={'Review ' + (j + 1)}
          aria-pressed={safeIndex === j}
          className={safeIndex === j ? 'active' : ''}
          onClick={() => setI(j)}
        >
          <span />
        </button>)}
      </div>
      <button
        type="button"
        className="review-nav"
        aria-label="Next review"
        onClick={() => shift(1)}
      >
        <Icon name="chevron" />
      </button>
    </div>
  </aside>;
}
function HomeReviews({
  section
}) {
  const reviews = section.reviews || cmsReviewDefaults,
    viewport = useRef(null),
    [visible, setVisible] = useState(() => media('(max-width:640px)').matches ? 1 : media('(max-width:1000px)').matches ? 2 : 3),
    [active, setActive] = useState(0),
    [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false),
    [touch, setTouch] = useState(false),
    [reduced, setReduced] = useState(() => media('(prefers-reduced-motion: reduce)').matches);
  const count = reviews.length,
    max = Math.max(0, count - visible),
    moving = max > 0;
  const metrics = () => {
    const el = viewport.current,
      card = el?.querySelector('.review');
    return card ? {
      el,
      step: card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0)
    } : null;
  };
  const go = (next, smooth = true) => {
    const m = metrics();
    if (!m) return;
    const index = Math.max(0, Math.min(max, next));
    m.el.scrollTo({
      left: index * m.step,
      behavior: smooth && !reduced ? 'smooth' : 'instant'
    });
    setActive(index);
  };
  useEffect(() => {
    const update = () => {
      const el = viewport.current;
      if (!el) return;
      const n = Number(getComputedStyle(el).getPropertyValue('--review-visible')) || 3;
      setVisible(n);
      setActive(a => Math.max(0, Math.min(a, reviews.length - n)));
    };
    update();
    const ro = new ResizeObserver(update);
    if (viewport.current) ro.observe(viewport.current);
    const mq = media('(prefers-reduced-motion: reduce)'),
      motion = e => setReduced(e.matches);
    mq.addEventListener('change', motion);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', motion);
    };
  }, [reviews.length]);
  useEffect(() => {
    go(Math.min(active, max), false);
  }, [visible, count]);
  useEffect(() => {
    if (!moving || hover || focus || touch || reduced) return;
    const timer = setTimeout(() => go(active >= max ? 0 : active + 1), 4600);
    return () => clearTimeout(timer);
  }, [active, max, moving, hover, focus, touch, reduced]);
  const onScroll = () => {
    const m = metrics();
    if (m && m.step > 0) setActive(Math.max(0, Math.min(max, Math.round(m.el.scrollLeft / m.step))));
  };
  return <section
    className="section reviews home-reviews"
    aria-roledescription="carousel"
    aria-label={section.title}
    onPointerEnter={e => {
    if (e.pointerType === 'mouse') setHover(true);
  }}
    onPointerLeave={e => {
    if (e.pointerType === 'mouse') setHover(false);
  }}
    onFocusCapture={() => setFocus(true)}
    onBlurCapture={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
  }}
  >
    <div className="wrap">
      <div className="sec-head">
        <div>
          <div className="eyebrow">
            {section.subtitle}
          </div>
          <h2>
            {displayHeading(section.title)}
          </h2>
        </div>
        {moving && <div className="home-review-arrows">
          <button
            type="button"
            className="review-nav prev"
            aria-label="Previous testimonial"
            onClick={() => go(active <= 0 ? max : active - 1)}
          >
            <Icon name="chevron" />
          </button>
          <button
            type="button"
            className="review-nav"
            aria-label="Next testimonial"
            onClick={() => go(active >= max ? 0 : active + 1)}
          >
            <Icon name="chevron" />
          </button>
        </div>}
      </div>
      <div
        className="home-review-viewport"
        ref={viewport}
        onScroll={onScroll}
        onPointerDown={e => {
        if (e.pointerType === 'touch') setTouch(true);
      }}
        onPointerUp={() => setTouch(false)}
        onPointerCancel={() => setTouch(false)}
      >
        {reviews.map((r, j) => <article className="review" key={j} aria-label={'Testimonial ' + (j + 1) + ' of ' + count}>
          <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p>
            {r.quote}
          </p>
          <div className="review-author">
            {r.image ? <img
              src={r.image}
              alt=""
              loading="lazy"
              width="64"
              height="64"
            /> : <span className="review-initials" aria-hidden="true">
              {r.name.slice(0, 1).toUpperCase()}
            </span>}
            <div>
              <strong>
                {r.name}
                {r.city ? ' · ' + r.city : ''}
              </strong>
              <small>Illustrative Review</small>
            </div>
          </div>
        </article>)}
      </div>
      <div className="home-review-footer">
        <small>Illustrative Testimonials</small>
        {moving && <div className="home-review-dots" aria-label="Choose testimonial position">
          {Array.from({
            length: max + 1
          }, (_, n) => <button
            type="button"
            key={n}
            className={Math.min(active, max) === n ? 'active' : ''}
            aria-label={'Show testimonials from ' + (n + 1)}
            aria-pressed={Math.min(active, max) === n}
            onClick={() => go(n)}
          >
            <span />
          </button>)}
        </div>}
      </div>
    </div>
  </section>;
}
export { HomeReviews, ReviewCarousel };
