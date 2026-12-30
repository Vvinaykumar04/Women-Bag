import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';
import { getPageSeo, headMarkup, safeJson } from '../../shared/seo.js';
export function renderStoreDocument(template, bootstrap) {
  const {
    seo = {},
    route = '/',
    products = [],
    categories = [],
    content,
    origin
  } = bootstrap;
  const meta = getPageSeo({
    route,
    products,
    categories,
    content,
    origin,
    posts: seo.posts,
    records: seo.records,
    site: seo.site,
    allowIndex: seo.allowIndex
  });
  const rendered = renderToString(<App bootstrap={bootstrap} />);
  const doc = template.replace(/<title>[\s\S]*?<\/title>/, () => headMarkup(meta)).replace(/<div id="root">[\s\S]*?<\/body>/, () => '<div id="root">' + rendered + '</div><script id="store-bootstrap" type="application/json">' + safeJson(bootstrap) + '</script></body>');
  if (!doc.includes('store-bootstrap')) throw Error('Store template did not include mount point');
  return {
    html: doc,
    meta
  };
}
