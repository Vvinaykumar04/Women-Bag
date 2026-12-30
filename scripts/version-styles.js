// Produce content-addressed stylesheet URLs after Vite's public-asset copy.
// This lets browsers/CDNs cache immutable CSS without serving old styles to new markup.
import { createHash } from 'node:crypto';
import { access, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
const dist = path.resolve('dist');
let store = dist;
try {
  await access(path.join(dist, 'storefront', 'index.html'));
  store = path.join(dist, 'storefront');
} catch {}
for (const [dir, prefix] of [[store, '/'], [path.join(dist, 'admin'), '/admin/']]) {
  const sheet = await readFile(path.join(dir, 'theme.css'));
  const hash = createHash('sha256').update(sheet).digest('hex').slice(0, 16);
  const file = 'theme-' + hash + '.css';
  await writeFile(path.join(dir, file), sheet);
  const index = path.join(dir, 'index.html'),
    html = await readFile(index, 'utf8');
  const pattern = /href="(?:\/admin)?\/theme(?:-[a-f0-9]+)?\.css(?:\?[^"]*)?"/g;
  if (!pattern.test(html)) throw new Error('Stylesheet link not found in ' + index);
  pattern.lastIndex = 0;
  await writeFile(index, html.replace(pattern, 'href="' + prefix + file + '"'));
  console.log(prefix + file);
}
