# Praveen Kudil Cottage – Website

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

## Room availability (Firebase)

Guests pick rooms (Terrace A, Luxury B, …) and then dates on a calendar. Free
dates show a green dot; booked dates are grey and can't be chosen. When a guest
taps **Send on WhatsApp**, the nights are reserved for those rooms in Firestore
(project `praveenkudilcottagedb`) and the WhatsApp message opens.

**One-time setup:** Firebase console → Firestore Database → **Rules** → paste
the contents of [`firestore.rules`](firestore.rules) → **Publish**. Until then
the calendar can't load availability (guests can still send WhatsApp enquiries).

**Managing bookings** (Firebase console → Firestore Database → Data):

- `bookings` — every enquiry with the guest's name, phone, rooms and dates.
  Only visible to you in the console, never on the website.
- `blockedDates` — one document per room per booked night, named like
  `terrace-a_2026-12-24`.
  - **Free a date** (cancelled or not confirmed): delete its document.
  - **Block a date by hand** (phone or walk-in booking): add a document with
    that id and the fields `roomId` (e.g. `terrace-a`) and `date`
    (e.g. `2026-12-24`), both strings.

Room ids and prices are in `src/data/siteConfig.js` (`roomCategories`). If you
add a room, also add its id to `roomIds()` in `firestore.rules` and publish again.
