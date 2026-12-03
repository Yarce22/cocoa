// SEO output: robots, sitemap, canonical, Open Graph and LocalBusiness JSON-LD. Run after `npm run build`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const skip = !existsSync('dist/index.html') && 'run astro build first';
const pages = ['index.html', 'catering/index.html', 'reposteria/index.html', 'galeria/index.html', 'nosotros/index.html', 'contacto/index.html'];
const read = (f) => readFileSync(`dist/${f}`, 'utf8');

test('robots.txt blocks the Studio and points to the sitemap', { skip }, () => {
  const r = read('robots.txt');
  assert.match(r, /^Disallow: \/admin$/m);
  assert.match(r, /^Sitemap: https?:\/\/.+\/sitemap\.xml$/m);
});

test('sitemap lists every public page and not the Studio', { skip }, () => {
  const locs = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname).sort();
  assert.deepEqual(locs, ['/', '/catering', '/contacto', '/galeria', '/nosotros', '/reposteria']);
});

test('every page has canonical, Open Graph and the business JSON-LD with the four cities', { skip }, () => {
  for (const p of pages) {
    const h = read(p);
    const path = '/' + p.replace(/(^|\/)?index\.html$/, '');
    assert.equal(new URL(h.match(/rel="canonical" href="([^"]+)"/)[1]).pathname, path, p);
    assert.match(h, /property="og:image" content="https?:\/\/[^"]+"/, p);
    const ld = JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(ld['@type'], 'Bakery', p);
    assert.equal(ld.address.addressLocality, 'Pereira', p);
    for (const c of ['Pereira', 'Santa Rosa de Cabal', 'Armenia', 'Manizales']) assert.ok(ld.areaServed.some((a) => a.name === c), `${p} ${c}`);
  }
});
