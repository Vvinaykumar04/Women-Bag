import { BrandLogo } from "./Brand.jsx";
import React from "react";
import { getLoading, loadingSubscribe } from "../services/api.js";
function BrandedLoader({
  initial = false,
  logo = ""
}) {
  return <div className={'brand-page-loader' + (initial ? ' brand-loader-initial' : '')} role="status" aria-label="Loading page">
    <div className="brand-page-loader-inner">
      <BrandLogo image={logo} className="brand-loader-wordmark" />
      <div className="brand-loader-sub">The Art Of Carrying</div>
      <div className="brand-loader-spinner" aria-hidden="true" />
    </div>
  </div>;
}
function PageRequestLoader({
  logo = ""
}) {
  const pending = React.useSyncExternalStore(loadingSubscribe, getLoading, getLoading),
    [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    if (!pending) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => setVisible(true), 220);
    return () => clearTimeout(timer);
  }, [pending]);
  return pending && visible ? <BrandedLoader logo={logo} /> : null;
}
export { BrandedLoader, PageRequestLoader };
