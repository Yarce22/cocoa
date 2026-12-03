import type { APIRoute } from 'astro';

// Every .astro file in src/pages is one public page (the Studio at /admin is injected by @sanity/astro, not listed here).
const paths = Object.keys(import.meta.glob('./*.astro')).map((f) => f.replace(/^\.\/(index)?|\.astro$/g, ''));

export const GET: APIRoute = ({ site }) => {
  const urls = paths.map((p) => `<url><loc>${new URL(`/${p}`, site)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
