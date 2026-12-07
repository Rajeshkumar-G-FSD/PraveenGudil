/** Local-calendar date helpers. Dates are 'YYYY-MM-DD' strings in the visitor's time zone. */
const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const todayISO = () => toISO(new Date());
export const addDaysISO = (iso, n) => { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); };

/** Every night of a stay: check-in up to (not including) check-out. */
export function nightsOf(checkIn, checkOut) {
  const out = [];
  if (!checkIn || !checkOut) return out;
  for (let d = checkIn; d < checkOut; d = addDaysISO(d, 1)) out.push(d);
  return out;
}
