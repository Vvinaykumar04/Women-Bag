import { PagesManager } from "../features/content/PagesManager.jsx";
import React from "react";
function contentPage(state) {
  const {
    data,
    save
  } = state;
  let action = null,
    content = null,
    subtitle = '',
    title = '';
  title = 'Pages & Content';
  subtitle = 'Manage storefront page text and homepage section order, visibility and content.';
  content = <PagesManager save={save} categories={data.cats || []} />;
  return {
    action,
    content,
    subtitle,
    title
  };
}
export { contentPage };
