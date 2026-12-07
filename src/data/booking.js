/**
 * Price calculation and WhatsApp message building, shared by the booking
 * form and the booking assistant chat so both always agree.
 */
import { addOns, meals, property, roomCategories, rooms } from './siteConfig.js';

export const PLANS = [
  { id: 'room', label: 'Room stay' },
  { id: 'trekking', label: 'Trekking only' },
  { id: 'both', label: 'Room + Trekking' },
];

export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const categoryById = (id) => roomCategories.find((c) => c.id === id) ?? null;
export const categoryForRoom = (roomIdOrName) => {
  const room = rooms.find((r) => r.id === roomIdOrName || r.name === roomIdOrName);
  return room ? categoryById(room.category) : null;
};

export const nightsBetween = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  return Math.max(0, Math.round((new Date(checkOut) - new Date(checkIn)) / 864e5));
};

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const BLANK = '\u0000';
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Total guests across a room selection like { 'glass-terrace': 2, luxury: 3 }. */
export const selectionGuests = (selection = {}) => Object.values(selection).reduce((a, g) => a + (Number(g) || 0), 0);

/** Per-addon wording, e.g. "per person" or "for the group". */
export const addOnUnit = (a) => (a.per === 'person' ? 'per person' : 'for the group');

/**
 * @param {{ selection?: Record<string, number>, guests?: number, nights?: number,
 *           plan: 'room'|'trekking'|'both', campfire?: boolean }} o
 *   selection: guests per room category (used for stays)
 *   guests:    number of trekkers for a trekking-only booking
 */
export function calcQuote({ selection = {}, guests = 0, nights = 0, plan = 'room', campfire = false }) {
  const lines = [];
  const hasStay = plan !== 'trekking';
  const stayGuests = selectionGuests(selection);
  const people = hasStay ? stayGuests : Math.max(0, Number(guests) || 0);

  if (hasStay && nights > 0) {
    for (const cat of roomCategories) {
      const g = Number(selection[cat.id]) || 0;
      if (g > 0) {
        lines.push({
          label: `${cat.name} room`,
          detail: `${inr(cat.perPerson)} × ${plural(g, 'guest')} × ${plural(nights, 'night')}`,
          amount: cat.perPerson * g * nights,
        });
      }
    }
  }
  // Trekking only adds a line when it has a price (price: null → no charge shown)
  if (plan !== 'room' && people > 0 && addOns.trekking.price) {
    lines.push({ label: addOns.trekking.name, detail: `${inr(addOns.trekking.price)} × ${plural(people, 'guest')}`, amount: addOns.trekking.price * people });
  }
  if (campfire && hasStay && stayGuests > 0) {
    const pp = addOns.campfire.per === 'person';
    lines.push({
      label: addOns.campfire.name,
      detail: pp ? `${inr(addOns.campfire.price)} × ${plural(stayGuests, 'guest')}` : 'one price for the whole group',
      amount: pp ? addOns.campfire.price * stayGuests : addOns.campfire.price,
    });
  }
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0), guests: people };
}

/** Names of the ticked meals, in menu order: "Breakfast, Dinner". */
export const describeMeals = (ids = []) => meals.filter((m) => ids.includes(m.id)).map((m) => m.name).join(', ');

/** "Glass Terrace × 2 guests, Luxury × 3 guests" */
export const describeSelection = (selection = {}) =>
  roomCategories
    .filter((c) => Number(selection[c.id]) > 0)
    .map((c) => `${c.name} × ${plural(Number(selection[c.id]), 'guest')}`)
    .join(', ');

/** WhatsApp-formatted booking message (uses *bold*). */
export function buildBookingMessage(d) {
  const plan = PLANS.find((p) => p.id === d.plan) ?? PLANS[0];
  const hasStay = d.plan !== 'trekking';
  const nights = nightsBetween(d.checkIn, d.checkOut);
  const quote = calcQuote({ ...d, nights });
  const chosen = roomCategories.filter((c) => Number(d.selection?.[c.id]) > 0);

  const rows = [
    `Hello ${property.fullName}! I would like to make a booking.`,
    BLANK,
    `*Name:* ${d.name}`,
    `*Phone:* ${d.phone}`,
    d.email && `*Email:* ${d.email}`,
    `*Package:* ${plan.label}`,
    hasStay && chosen.length && `*Rooms:*`,
    ...(hasStay ? chosen.map((c) => `• ${c.name}: ${plural(Number(d.selection[c.id]), 'guest')} (${inr(c.perPerson)}/person/night)`) : []),
    `*Total guests:* ${quote.guests}`,
    hasStay && d.checkIn && `*Check-in:* ${fmtDate(d.checkIn)}`,
    hasStay && d.checkOut && `*Check-out:* ${fmtDate(d.checkOut)}${nights ? ` (${plural(nights, 'night')})` : ''}`,
    !hasStay && d.checkIn && `*Trekking date:* ${fmtDate(d.checkIn)}`,
    hasStay && `*Campfire:* ${d.campfire ? 'Yes' : 'No'}`,
    hasStay && `*Meals:* ${describeMeals(d.meals) ? `${describeMeals(d.meals)} (charged separately)` : 'None'}`,
    d.notes && `*Notes:* ${d.notes}`,
  ];
  if (quote.total > 0) {
    rows.push(BLANK, `*Estimated total: ${inr(quote.total)}*`, ...quote.lines.map((l) => `• ${l.label}: ${l.detail} = ${inr(l.amount)}`));
    rows.push('_Estimate only. Please confirm availability and the final price._');
  }
  // Drop empty optional fields; keep intentional blank lines
  return rows.filter((r) => typeof r === 'string' && r !== '').map((r) => (r === BLANK ? '' : r)).join('\n');
}

/** Opens the booking assistant chat from anywhere (optionally with a room category preselected). */
export const openAssistant = (detail = {}) => window.dispatchEvent(new CustomEvent('open-booking-assistant', { detail }));
