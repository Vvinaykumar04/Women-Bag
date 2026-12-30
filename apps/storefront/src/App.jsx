import { AuthFooter, AuthHeader } from "./layouts/AuthLayout.jsx";
import { BrandedLoader, Modal, PageRequestLoader, cap } from "../../shared/ui.jsx";
import { Footer } from "./layouts/Footer.jsx";
import { Header } from "./layouts/Header.jsx";
import React from "react";
import { ShopContext } from "./context/ShopContext.jsx";
import { renderStoreRoute } from "./routes/storefrontRoutes.jsx";
import { useStorefrontState } from "./hooks/useStorefrontState.js";
function App({
  bootstrap = null
} = {}) {
  const {
    ctx,
    loading,
    error,
    contentSettings,
    cookie,
    cookieModal,
    setCookieModal,
    acceptCookie,
    info,
    setInfo,
    toast
  } = useStorefrontState({
    bootstrap
  });
  if (loading) return <BrandedLoader initial logo={contentSettings.branding?.logo} />;
  const {
    authPage,
    content
  } = renderStoreRoute(ctx, error);
  return <ShopContext.Provider value={ctx}>
    <PageRequestLoader logo={contentSettings.branding?.logo} />
    {authPage ? <AuthHeader /> : <Header />}
    {content}
    {authPage ? <AuthFooter onCookie={() => setCookieModal(true)} /> : <Footer onCookie={() => setCookieModal(true)} />}
 {!cookie && <div className="cookie">
      <div>
        <h3>Your Privacy, Your Choice</h3>
        <p>Essential cookies keep your shopping bag and account secure. Choose optional analytics and personalisation preferences. No advertising trackers are installed.</p>
      </div>
      <div className="row">
        <button
          className="btn secondary"
          onClick={() => acceptCookie({
          necessary: true,
          analytics: false,
          personalisation: false
        })}
        >Reject Optional</button>
        <button className="btn secondary" onClick={() => setCookieModal(true)}>Manage Preferences</button>
        <button
          className="btn"
          onClick={() => acceptCookie({
          necessary: true,
          analytics: true,
          personalisation: true
        })}
        >Accept All</button>
      </div>
    </div>}
 {cookieModal && <Modal title="Cookie Preferences" onClose={() => setCookieModal(false)}>
      <form onSubmit={e => {
        e.preventDefault();
        let d = new FormData(e.currentTarget);
        acceptCookie({
          necessary: true,
          analytics: d.has('analytics'),
          personalisation: d.has('personalisation')
        });
      }}>
        <p>Essential storage is always active for cart and account functionality.</p>
        {['analytics', 'personalisation'].map(k => <label className="cookie-switch" key={k}>
          <strong>
            {cap(k)}
          </strong>
          <input name={k} type="checkbox" defaultChecked={cookie?.[k]} />
        </label>)}
        <button className="btn">Save Preferences</button>
      </form>
    </Modal>}
 {info && <Modal title={info} onClose={() => setInfo(null)}>
      <p>Store policy and support contact details will be configured before commercial launch. This local store uses the approved concept design.</p>
      <button className="btn" onClick={() => setInfo(null)}>Close</button>
    </Modal>}
    {toast && <div className="toast" role="status">
      {toast}
    </div>}
  </ShopContext.Provider>;
}
export { App };
export default App;
