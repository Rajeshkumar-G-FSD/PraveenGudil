import { Check } from 'lucide-react';
import Picture from './Picture.jsx';
import { roomCategories } from '../data/siteConfig.js';
import { fromPrice, inr } from '../data/booking.js';
import { useAvailability } from '../lib/availability.js';
import { nightsOf } from '../lib/dates.js';

/**
 * Choose one or more rooms (Terrace A, Luxury B, …), grouped by category.
 *   value:    array of room ids
 *   onChange: (update: (ids) => ids) => void — call with the current ids to get the new ones
 *   checkIn/checkOut: when both are set, rooms booked on those nights are marked
 *   compact:  smaller layout for the chat assistant
 */
export default function RoomPicker({ value = [], onChange, checkIn, checkOut, compact = false }) {
  const { isBlocked } = useAvailability();
  const nights = nightsOf(checkIn, checkOut);
  // onChange gets an updater, so quick taps in a row never lose a selection
  const toggle = (id) => onChange((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <div className="space-y-3">
      {roomCategories.map((c) => (
        <div key={c.id} className={`rounded-xl bg-white ${compact ? 'p-2.5 shadow-sm ring-1 ring-black/5' : 'border border-forest-900/15 p-3'}`}>
          <div className="mb-2 flex items-center gap-3">
            <span className={`${compact ? 'h-10 w-10' : 'h-12 w-12'} shrink-0 overflow-hidden rounded-lg`}>
              <Picture name={c.image} alt="" sizes="60px" className="contents" imgClassName="h-full w-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-charcoal">{c.name}</span>
              <span className="block truncate text-xs text-charcoal/55">{c.blurb}</span>
            </span>
            <span className="text-right text-xs text-charcoal/55">
              {c.units.some((u) => u.price !== fromPrice(c)) && 'from '}
              <span className="block text-sm font-semibold text-forest-800">{inr(fromPrice(c))}</span>
              per night
            </span>
          </div>
          <div className={`grid gap-1.5 ${compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-6'}`}>
            {c.units.map((u) => {
              const on = value.includes(u.id);
              const taken = nights.length > 0 && nights.some((d) => isBlocked([u.id], d));
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggle(u.id)}
                  aria-pressed={on}
                  title={taken ? `${u.name} is booked on some of your dates` : `${u.name} · ${inr(u.price)} per night`}
                  className={`relative rounded-lg border px-2 py-1.5 text-center text-xs font-semibold transition ${
                    on ? 'border-forest-800 bg-forest-800 text-white'
                      : taken ? 'border-charcoal/10 bg-charcoal/[0.05] text-charcoal/40 line-through'
                      : 'border-forest-900/15 bg-white text-charcoal hover:border-forest-600'}`}
                >
                  {on && <Check className="absolute top-1 right-1 h-3 w-3" strokeWidth={3} />}
                  {u.name.replace(`${c.name.split(' ')[0]} `, '')}
                  <span className={`block text-[10px] font-medium ${on ? 'text-white/75' : 'text-charcoal/50'}`}>{inr(u.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
