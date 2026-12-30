import { OfferManager } from "../features/offers/OfferManager.jsx";
import React from "react";
function offersPage(state) {
  const {
    save,
    prods,
    cats
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Offers & Discounts';
  subtitle = 'Select products, preview reduced prices and publish the offer to the storefront.';
  content = <OfferManager prods={prods} cats={cats} save={save} />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { offersPage };
