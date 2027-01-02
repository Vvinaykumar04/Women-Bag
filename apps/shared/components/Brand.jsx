import React from "react";
// tone="light" is the white logo, for dark backgrounds.
function BrandLogo({
  image = '',
  tone = 'dark'
}) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [image]);
  return image && !failed ? <img
    className="brand-logo-image"
    src={image}
    alt="ERROVIN"
    referrerPolicy="no-referrer"
    onError={() => setFailed(true)}
  /> : <img
    className="brand-logo-image brand-logo-default"
    src={tone === 'light' ? '/assets/errovin-logo-white.svg' : '/assets/errovin-logo.svg'}
    width="356"
    height="40"
    alt="ERROVIN"
  />;
}
function useFavicon(image) {
  React.useEffect(() => {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.append(link);
    }
    link.href = image || '/assets/errovin-favicon.svg';
  }, [image]);
}
function Brand({
  onClick,
  image
}) {
  return <button className="brand-home" onClick={onClick}>
    <BrandLogo image={image} />
    <div className="brand-sub">The Art Of Carrying</div>
  </button>;
}
export { Brand, BrandLogo, useFavicon };
