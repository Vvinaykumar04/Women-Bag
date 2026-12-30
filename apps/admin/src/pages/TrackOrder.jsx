import { AdminTrack } from "../features/orders/AdminTrack.jsx";
import React from "react";
function trackingPage(state) {
  const {
    save
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Track Order';
  subtitle = 'Find an order by tracking number or order reference and review its fulfilment progress.';
  content = <AdminTrack save={save} />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { trackingPage };
