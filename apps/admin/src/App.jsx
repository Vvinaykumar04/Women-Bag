import { AdminLayout } from "./layouts/AdminLayout.jsx";
import { AdminLogin } from "./pages/AdminLogin.jsx";
import { BrandedLoader, PageRequestLoader } from "../../shared/ui.jsx";
import React from "react";
import { resolveAdminPage } from "./routes/adminRoutes.jsx";
import { useAdminState } from "./hooks/useAdminState.js";
function Admin() {
  const state = useAdminState();
  const {
    loading,
    user,
    page,
    branding,
    login,
    busy,
    error
  } = state;
  if (loading) return <BrandedLoader initial logo={branding.logo} />;
  if (!user || page === 'login') return <>
    <PageRequestLoader logo={branding.logo} />
    <AdminLogin
      branding={branding}
      onLogin={login}
      busy={busy}
      error={error}
    />
  </>;
  const view = resolveAdminPage(state);
  return <AdminLayout state={state} view={view} />;
}
export { Admin };
export default Admin;
