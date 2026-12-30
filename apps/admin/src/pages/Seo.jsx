import { CmsImageField } from "../components/CmsImageField.jsx";
import React from "react";
import { SeoManager } from "../../../shared/seo-admin.jsx";
function seoPage(state) {
  const {
    refresh,
    prods,
    cats
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'SEO Management';
  subtitle = 'Control metadata, indexing, URLs and search previews for your store.';
  content = <SeoManager
    products={prods}
    categories={cats}
    refresh={refresh}
    ImageField={CmsImageField}
  />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { seoPage };
