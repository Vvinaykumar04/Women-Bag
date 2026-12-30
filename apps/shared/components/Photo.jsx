import React from "react";
import { assetPath, seoImage } from "../seo.js";
import { isDirectImage } from "../content.js";
function cssImage(asset) {
  return 'url(' + JSON.stringify(assetPath(asset) || '') + ')';
}
function imageStyle(v) {
  if (!v) return {};
  const f = v.f || 1,
    asset = assetPath(typeof location !== 'undefined' && location.pathname.startsWith('/admin') && v.asset.startsWith('/assets/') ? '/admin' + v.asset : v.asset);
  if (isDirectImage(v.asset)) return {
    backgroundImage: cssImage(asset),
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  };
  return {
    backgroundImage: cssImage(asset),
    backgroundSize: 300 / f + '% ' + 200 / f + '%',
    backgroundPosition: (v.col + (v.x || 0)) / (3 - f) * 100 + '% ' + (v.row + (v.y || 0)) / (2 - f) * 100 + '%'
  };
}
function Photo({
  image,
  label = '',
  className = ''
}) {
  const src = seoImage(image);
  const alt = label || image?.label || 'Product image';
  return src ? <div className={'photo react-photo ' + className}>
    <img
      className="seo-photo"
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  </div> : <div
    className={'photo react-photo ' + className}
    style={imageStyle(image)}
    role="img"
    aria-label={alt}
  />;
}
export { Photo, cssImage, imageStyle };
