import { BlogManager } from "../../../shared/seo-admin.jsx";
import { CmsImageField } from "../components/CmsImageField.jsx";
import React from "react";
function blogPage(state) {
  const {} = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Blog Management';
  subtitle = 'Publish editorial articles, manage drafts, and optimise each article for search.';
  content = <BlogManager ImageField={CmsImageField} />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { blogPage };
