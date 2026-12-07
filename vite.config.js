import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { property, location, seo, contact, roomCategories } from './src/data/siteConfig.js';

/** Injects LodgingBusiness structured data built only from verified config values. */
function structuredData() {
  return {
    name: 'structured-data',
    transformIndexHtml(html) {
      const address = {
        '@type': 'PostalAddress',
        addressLocality: property.locality,
        addressRegion: property.state,
        addressCountry: 'IN',
        ...(property.streetAddress && { streetAddress: property.streetAddress }),
        ...(property.postalCode && { postalCode: property.postalCode }),
      };
      const data = {
        '@context': 'https://schema.org',
        '@type': 'LodgingBusiness',
        name: property.fullName,
        description: seo.description,
        url: seo.siteUrl,
        image: `${seo.siteUrl}/images/optimized/${property.heroImage}-1600.webp`,
        logo: `${seo.siteUrl}/images/brand/logo-384.png`,
        address,
        ...(location.lat && location.lng && {
          geo: { '@type': 'GeoCoordinates', latitude: location.lat, longitude: location.lng },
        }),
        ...(contact.phone && { telephone: contact.phone }),
        ...(roomCategories.length && (() => {
          const prices = roomCategories.flatMap((c) => c.units.map((u) => u.price));
          return { priceRange: `₹${Math.min(...prices)}–₹${Math.max(...prices)} per room per night` };
        })()),
        ...(contact.email && { email: contact.email }),
      };
      return html.replace(
        '</head>',
        `  <script type="application/ld+json">${JSON.stringify(data)}</script>\n  </head>`
      );
    },
  };
}

/** Full-size source PNGs are only inputs for `npm run images`; keep them out of the deploy. */
function dropOriginals() {
  let outDir;
  return {
    name: 'drop-original-images',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    async closeBundle() { await rm(path.join(outDir, 'images/original'), { recursive: true, force: true }); },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), structuredData(), dropOriginals()],
});
