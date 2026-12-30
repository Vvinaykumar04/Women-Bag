import { Icon, Modal, cssImage, imageStyle } from "../../../../shared/ui.jsx";
import React, { useEffect, useRef, useState } from "react";
import { isDirectImage } from "../../../../shared/content.js";
import { media } from "../../utils/media.js";
import { seoImage } from "../../../../shared/seo.js";
function Gallery({
  v,
  alt
}) {
  let [i, setI] = useState(0),
    [zoom, setZoom] = useState(null),
    [full, setFull] = useState(false);
  const stage = useRef(),
    gallery = useRef();
  useEffect(() => {
    setI(0);
    setZoom(null);
  }, [v.id]);
  let views = v.images || [],
    view = views[i] || views[0];
  const [natural, setNatural] = useState(null);
  useEffect(() => {
    setNatural(null);
    if (!view?.asset || view.type === 'video' || !isDirectImage(view.asset)) return;
    let alive = true;
    const im = new Image();
    im.onload = () => {
      if (alive) setNatural({
        w: im.naturalWidth,
        h: im.naturalHeight
      });
    };
    im.src = view.asset;
    return () => {
      alive = false;
    };
  }, [view?.asset]);
  const move = e => {
    if (e.pointerType === 'touch' || media('(max-width:760px), (hover:none)').matches || !view || view.type === 'video') return;
    const r = stage.current.getBoundingClientRect(),
      g = gallery.current.getBoundingClientRect(),
      layout = gallery.current.parentElement.getBoundingClientRect(),
      info = gallery.current.parentElement.querySelector('.product-info').getBoundingClientRect(),
      width = layout.right - info.left,
      height = r.height;
    if (isDirectImage(view.asset)) {
      const ratio = natural ? natural.w / natural.h : 1,
        baseW = Math.max(r.width, r.height * ratio),
        baseH = baseW / ratio,
        k = Math.max(2.5, width / r.width, height / r.height),
        lw = width / k,
        lh = height / k,
        left = Math.max(0, Math.min(r.width - lw, e.clientX - r.left - lw / 2)),
        top = Math.max(0, Math.min(r.height - lh, e.clientY - r.top - lh / 2));
      setZoom({
        panel: {
          left: info.left - g.left,
          top: r.top - g.top,
          width,
          height
        },
        lens: {
          left,
          top,
          width: lw,
          height: lh
        },
        image: {
          backgroundImage: cssImage(view.asset),
          backgroundSize: baseW * k + 'px ' + baseH * k + 'px',
          backgroundPosition: ((r.width - baseW) / 2 - left) * k + 'px ' + ((r.height - baseH) / 2 - top) * k + 'px'
        }
      });
      return;
    }
    const f = view.f || 1,
      tile = Math.max(r.width * 2.5 / f, width / f, height / f),
      lw = width / (tile * f) * r.width,
      lh = height / (tile * f) * r.height,
      left = Math.max(0, Math.min(r.width - lw, e.clientX - r.left - lw / 2)),
      top = Math.max(0, Math.min(r.height - lh, e.clientY - r.top - lh / 2));
    setZoom({
      panel: {
        left: info.left - g.left,
        top: r.top - g.top,
        width,
        height
      },
      lens: {
        left,
        top,
        width: lw,
        height: lh
      },
      image: {
        backgroundImage: cssImage(view.asset),
        backgroundSize: tile * 3 + 'px ' + tile * 2 + 'px',
        backgroundPosition: -(view.col + view.x + left / r.width * f) * tile + 'px ' + -(view.row + view.y + top / r.height * f) * tile + 'px'
      }
    });
  };
  return <section className="detail-gallery" ref={gallery}>
    <div className="gallery-grid">
      <div className="gallery-thumbs">
        {views.map((a, j) => <button
          className={'gallery-thumb ' + (i === j ? 'active' : '')}
          aria-label={a.label}
          aria-pressed={i === j}
          key={j}
          onClick={() => {
          setI(j);
          setZoom(null);
        }}
        >
          {a.type === 'video' ? <span className="gallery-tile gallery-video-icon">▶</span> : <img
            className="gallery-tile"
            src={seoImage(a)}
            alt={[v.productName, v.color, a.label].filter(Boolean).join(' · ')}
            loading="lazy"
            decoding="async"
          />}
          <small>
            {['Front', 'Side', 'Detail'][j] || a.label}
          </small>
        </button>)}
      </div>
      <div className="gallery-main-wrap">
          <div
            className="gallery-stage"
            ref={stage}
            tabIndex={0}
            onPointerMove={move}
            onPointerLeave={() => setZoom(null)}
            onKeyDown={e => {
          if (e.key === 'Enter' && view?.type !== 'video') setFull(true);
        }}
            onClick={() => {
          if (view?.type !== 'video' && media('(hover:none)').matches) setFull(true);
        }}
          >
          {view?.type === 'video' ? <video
            key={view.asset}
            className="gallery-product-video"
            controls
            playsInline
            preload="metadata"
            src={view.asset}
          /> : <img
            className="gallery-main-image"
            src={seoImage(view)}
            alt={alt || [v.productName, v.color, view?.label].filter(Boolean).join(' · ')}
            fetchPriority="high"
            decoding="async"
          />}
          {zoom && <div className="gallery-lens is-active" style={zoom.lens} />}
          {view?.type !== 'video' && <div className="gallery-zoom-badge">
            <Icon name="zoom" />
          </div>}
        </div>
          <div className="gallery-caption">
          <span>
            {view?.label}
          </span>
          {view?.type !== 'video' && <>
            <span className="gallery-desktop-hint">Hover To Zoom</span>
            <button className="text-btn gallery-expand" onClick={() => setFull(true)}>View Full Image</button>
          </>}
        </div>
        </div>
    </div>
    {zoom && <div className="gallery-zoom-panel is-active" style={zoom.panel}>
          <div className="gallery-zoom-image" style={zoom.image} />
          <div className="gallery-zoom-caption">
          <Icon name="zoom" /> Magnified View <span className="gallery-zoom-label">
          {view?.label}
        </span>
        </div>
        </div>}
    <div className="gallery-promise">
          <span>
          <Icon name="shield" /> Detailed Product View</span>
          <span>
          <Icon name="gift" /> Signature Packaging</span>
        </div>
    {full && <Modal title={v.productName + ' · ' + view?.label} onClose={() => setFull(false)}>
          {view?.type === 'video' ? <video
            className="gallery-product-video"
            controls
            playsInline
            src={view.asset}
          /> : <div className="gallery-lightbox" style={imageStyle(view)} />}
          <div className="row between">
          <button className="btn secondary sm" onClick={() => setI((i + views.length - 1) % views.length)}>Previous</button>
          <button className="btn secondary sm" onClick={() => setI((i + 1) % views.length)}>Next</button>
        </div>
        </Modal>}
  </section>;
}
export { Gallery };
