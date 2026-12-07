/**
 * Price calculation and WhatsApp message building, shared by the booking
 * form and the booking assistant chat so both always agree.
 */
import { fromISO, nightsOf } from '../lib/dates.js';
import { addOns, bookableRooms, meals, property, roomCategories, rooms } from './siteConfig.js';

export const PLANS = [
  { id: 'room', label: 'Room stay' },
  { id: 'both', label: 'Room + Trekking' },
];

export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const categoryById = (id) => roomCategories.find((c) => c.id === id) ?? null;
export const categoryForRoom = (roomIdOrName) => {
  const room = rooms.find((r) => r.id === roomIdOrName || r.name === roomIdOrName);
  return room ? categoryById(room.category) : null;
};
export const roomById = (id) => bookableRooms.find((r) => r.id === id) ?? null;
/** Lowest room price in a category, for "from ₹…" labels. */
export const fromPrice = (cat) => Math.min(...cat.units.map((u) => u.price));

export const nightsBetween = (checkIn, checkOut) => nightsOf(checkIn, checkOut).length;

export const fmtDate = (iso) =>
  iso ? fromISO(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const BLANK = '\u0000';
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Per-addon wording, e.g. "per person" or "for the group". */
export const addOnUnit = (a) => (a.per === 'person' ? 'per person' : 'for the group');

/**
 * @param {{ rooms?: string[], guests?: number, nights?: number,
 *           plan: 'room'|'both', campfire?: boolean }} o
 *   rooms:  ids of the chosen rooms (bookableRooms), each priced per room per night
 *   guests: number of guests (for the message; prices are per room)
 */
export function calcQuote({ rooms: ids = [], guests = 0, nights = 0, plan = 'room', campfire = false }) {
  const lines = [];
  const people = Math.max(0, Number(guests) || 0);
  const chosen = ids.map(roomById).filter(Boolean);

  if (nights > 0) {
    for (const r of chosen) {
      lines.push({ label: r.name, detail: `${inr(r.price)} × ${plural(nights, 'night')}`, amount: r.price * nights });
    }
  }
  // Trekking only adds a line when it has a price (price: null → no charge shown)
  if (plan !== 'room' && people > 0 && addOns.trekking.price) {
    lines.push({ label: addOns.trekking.name, detail: `${inr(addOns.trekking.price)} × ${plural(people, 'guest')}`, amount: addOns.trekking.price * people });
  }
  if (campfire && chosen.length) {
    const pp = addOns.campfire.per === 'person';
    lines.push({
      label: addOns.campfire.name,
      detail: pp ? `${inr(addOns.campfire.price)} × ${plural(people, 'guest')}` : 'one price for the whole group',
      amount: pp ? addOns.campfire.price * people : addOns.campfire.price,
    });
  }
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0), guests: people };
}

/** "Terrace A, Luxury B" */
export const describeRooms = (ids = []) => ids.map(roomById).filter(Boolean).map((r) => r.name).join(', ');

/** Names of the ticked meals, in menu order: "Breakfast, Dinner". */
export const describeMeals = (ids = []) => meals.filter((m) => ids.includes(m.id)).map((m) => m.name).join(', ');

/** WhatsApp-formatted booking message (uses *bold*). */
export function buildBookingMessage(d) {
  const plan = PLANS.find((p) => p.id === d.plan) ?? PLANS[0];
  const nights = nightsBetween(d.checkIn, d.checkOut);
  const quote = calcQuote({ ...d, nights });
  const chosen = (d.rooms || []).map(roomById).filter(Boolean);

  const rows = [
    `Hello ${property.fullName}! I would like to make a booking.`,
    BLANK,
    `*Name:* ${d.name}`,
    `*Phone:* ${d.phone}`,
    d.email && `*Email:* ${d.email}`,
    `*Package:* ${plan.label}`,
    chosen.length && `*Rooms:*`,
    ...chosen.map((r) => `• ${r.name} (${inr(r.price)}/night)`),
    `*Total guests:* ${quote.guests}`,
    d.checkIn && `*Check-in:* ${fmtDate(d.checkIn)}`,
    d.checkOut && `*Check-out:* ${fmtDate(d.checkOut)}${nights ? ` (${plural(nights, 'night')})` : ''}`,
    `*Campfire:* ${d.campfire ? 'Yes' : 'No'}`,
    `*Meals:* ${describeMeals(d.meals) ? `${describeMeals(d.meals)} (charged separately)` : 'None'}`,
    d.notes && `*Notes:* ${d.notes}`,
  ];
  if (quote.total > 0) {
    rows.push(BLANK, `*Estimated total: ${inr(quote.total)}*`, ...quote.lines.map((l) => `• ${l.label}: ${l.detail} = ${inr(l.amount)}`));
    rows.push('_Estimate only. Please confirm the booking and the final price._');
  }
  rows.push(BLANK, '✅ I have read and agree to the Terms and Conditions.');
  // Drop empty optional fields; keep intentional blank lines
  return rows.filter((r) => typeof r === 'string' && r !== '').map((r) => (r === BLANK ? '' : r)).join('\n');
}

/** Opens the booking assistant chat from anywhere (optionally with a room category preselected). */
export const openAssistant = (detail = {}) => window.dispatchEvent(new CustomEvent('open-booking-assistant', { detail }));
