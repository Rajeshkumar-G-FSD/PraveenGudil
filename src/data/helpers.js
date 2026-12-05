import manifest from './imageManifest.json';
import { contact, location, property, scenicFallbacks, coonoorDestinations, ootyDestinations } from './siteConfig.js';

const BASE = import.meta.env.BASE_URL;

export const hasImage = (name) => Boolean(name && manifest[name]);
export const imageMeta = (name) => manifest[name];

/** URL of the optimized image closest to (but not smaller than) the requested width. */
export function imageUrl(name, width = 1600, format = 'webp') {
  const m = manifest[name];
  if (!m) return '';
  const w = m.widths.find((x) => x >= width) ?? m.widths[m.widths.length - 1];
  return `${BASE}images/optimized/${name}-${w}.${format}`;
}

/** A destination's own photo, or a scenic photo of the surroundings as fallback. */
const ALL_DESTINATIONS = [...coonoorDestinations, ...ootyDestinations];
export function destinationImage(dest) {
  if (hasImage(dest.image)) return dest.image;
  // Stable fallback per destination so hero slides and cards match
  const i = Math.max(0, ALL_DESTINATIONS.findIndex((d) => d.id === dest.id));
  return scenicFallbacks[(i + 1) % scenicFallbacks.length];
}

export const formatDistance = (km) =>
  km == null ? null : km < 1 ? `${Math.round(km * 1000)} m` : `${km} km`;

export const formatPrice = (price) =>
  price == null
    ? null
    : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

const cottageOrigin = () =>
  location.lat && location.lng ? `${location.lat},${location.lng}` : location.mapsQuery;

/** Google Maps directions from the cottage to a destination. */
export const directionsUrl = (destName, region = 'Nilgiris, Tamil Nadu') =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(cottageOrigin())}&destination=${encodeURIComponent(`${destName}, ${region}`)}`;

/** Google Maps directions to the cottage from the visitor's current location. */
export const cottageDirectionsUrl = () =>
  location.directionsUrl ||
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cottageOrigin())}`;

/** Map embed: searching the listing name shows the cottage's Google info card. */
export const mapEmbedUrl = () =>
  `https://www.google.com/maps?q=${encodeURIComponent(location.mapsQuery || cottageOrigin())}&z=15&output=embed`;

/** Full postal address as one line. */
export const fullAddress = () =>
  [property.streetAddress, property.locality, property.district, property.state, property.postalCode].filter(Boolean).join(', ');

export const whatsappUrl = (message = '') =>
  contact.whatsapp
    ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`
    : null;

export const telUrl = () => (contact.phone ? `tel:${contact.phone.replace(/\s/g, '')}` : null);

export const defaultEnquiry = (roomName) =>
  `Hello ${property.fullName}, I would like to enquire about${roomName ? ` the ${roomName}` : ' a stay'}. Please share availability and rates.`;

/* ── Form input rules (booking form + WhatsApp assistant) ── */
export const PHONE_DIGITS = 10;
export const NAME_ERROR = 'Name can contain letters only. Numbers and symbols are not allowed.';
export const PHONE_LETTERS_ERROR = 'Mobile number can contain digits only.';
export const PHONE_MAX_ERROR = `Mobile number can't be more than ${PHONE_DIGITS} digits.`;
/** Typing warnings (blocked characters) fade out on their own; submit errors stay. */
export const TRANSIENT_WARNINGS = new Set([NAME_ERROR, PHONE_LETTERS_ERROR, PHONE_MAX_ERROR]);
export const PHONE_ERROR = `Please enter a ${PHONE_DIGITS}-digit mobile number.`;

/** Letters (any language), spaces, dots, apostrophes and hyphens only. */
export const cleanName = (v) => v.replace(/[^\p{L}\p{M}\s.'-]/gu, '').replace(/\s{2,}/g, ' ').replace(/^\s+/, '');
export const nameHasInvalid = (v) => /[^\p{L}\p{M}\s.'-]/u.test(v);
export const isValidName = (v) => /\p{L}.*\p{L}/u.test(v.trim()) && !nameHasInvalid(v);

/** Digits only, at most 10. A pasted/autofilled +91 or leading 0 is dropped. */
export const cleanPhone = (v) => {
  let d = v.replace(/\D/g, '');
  if (d.length > PHONE_DIGITS && d.startsWith('91')) d = d.slice(2);
  else if (d.length > PHONE_DIGITS && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, PHONE_DIGITS);
};
export const isValidPhone = (v) => new RegExp(`^\\d{${PHONE_DIGITS}}$`).test(v);
