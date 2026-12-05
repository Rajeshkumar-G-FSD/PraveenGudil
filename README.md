# Praveen Gudil Cottage – Website

React + Vite + Tailwind CSS + Framer Motion.

```bash
npm install
npm run dev       # local development
npm run build     # production build → dist/
npm run preview   # preview the production build
npm run images    # regenerate WebP/AVIF after adding photos
```

## Editing content
Almost everything lives in **`src/data/siteConfig.js`**: property details, contact numbers,
map location, amenities, rooms & prices, Coonoor/Ooty destinations & distances, gallery.
Empty values (`''` / `null`) are hidden on the site automatically.

**Before going live, fill in:**
- `contact.phone` / `contact.whatsapp` / `contact.email`: the WhatsApp and call buttons appear once these are set
- `location.lat` / `location.lng`: verified coordinates of the cottage
- `property.streetAddress` / `property.postalCode`
- Room `price` and `guests`
- `distanceKm` for each destination (only verified distances)
- `confirmed: true` on amenities the owner confirms (e.g. Wi-Fi, cab arrangements)
- `seo.siteUrl` plus the domain in `index.html`, `public/robots.txt` and `public/sitemap.xml`

## Photos
- Put original photos in `public/images/original/`, then run `npm run images`.
- Refer to a photo by its file name without the extension (e.g. `praveengudil_garden`).
- Destinations currently show scenic photos of the cottage surroundings. Add real photos
  of each attraction and set its `image` field.
- Original PNGs are not copied into `dist/`. Only the optimized files are deployed.
