import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import sanity from '@sanity/astro';

const { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET, PUBLIC_SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), 'PUBLIC_');
// Canonical URLs, sitemap and Open Graph need the public domain; Vercel sets VERCEL_PROJECT_PRODUCTION_URL on every build.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = PUBLIC_SITE_URL || (productionHost ? `https://${productionHost}` : 'http://localhost:4321');

export default defineConfig({
  site,
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'never',
  integrations: [
    sanity({
      projectId: PUBLIC_SANITY_PROJECT_ID || 'placeholder', // lets the build run before keys exist; src/lib/sanity.ts skips fetching then
      dataset: PUBLIC_SANITY_DATASET || 'production',
      useCdn: false, // static build: always read fresh content at build time
      apiVersion: '2025-01-01',
      studioBasePath: '/admin',
    }),
    react(),
  ],
});
