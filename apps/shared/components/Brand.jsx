import React from "react";
function BrandLogo({
  image = '',
  className = 'wordmark'
}) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [image]);
  return image && !failed ? <img
    className="brand-logo-image"
    src={image}
    alt="WOMEN."
    referrerPolicy="no-referrer"
    onError={() => setFailed(true)}
  /> : <div className={className}>WOMEN<span>.</span>
  </div>;
}
function useFavicon(image) {
  React.useEffect(() => {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.append(link);
    }
    link.href = image || '/assets/favicon.svg';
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
