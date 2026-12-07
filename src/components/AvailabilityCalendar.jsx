import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useAvailability } from '../lib/availability.js';
import { fromISO, nightsOf, toISO, todayISO } from '../lib/dates.js';

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MAX_NIGHTS = 30;

/**
 * Month calendar showing which nights are free for the chosen rooms.
 *   rooms:    room ids (bookableRooms) — a night is booked if ANY of them is taken
 *   checkIn / checkOut: 'YYYY-MM-DD' ('' when not chosen)
 *   onChange: ({ checkIn, checkOut }) => void
 *   compact:  smaller cells for the chat assistant
 *
 * Available days have a green dot; booked days are grey and crossed out and
 * cannot be chosen. A stay can't run across a booked night, but you may check
 * out on the morning of a booked night.
 */
export default function AvailabilityCalendar({ rooms = [], checkIn, checkOut, onChange, compact = false }) {
  const { status, isBlocked } = useAvailability();
  const today = todayISO();
  const [month, setMonth] = useState(() => { const d = fromISO(checkIn || today); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [hint, setHint] = useState('');

  const showAvail = rooms.length > 0;
  const live = showAvail && status === 'ready'; // green dots only once real data is loaded
  const blocked = (iso) => showAvail && isBlocked(rooms, iso);
  const picking = checkIn && !checkOut; // waiting for the check-out tap
  // Free run of nights from check-in: you can check out up to the first booked night
  const canCheckOut = (iso) => picking && iso > checkIn && nightsOf(checkIn, iso).length <= MAX_NIGHTS
    && !nightsOf(checkIn, iso).some(blocked);

  const days = useMemo(() => {
    const first = new Date(month);
    const lead = (first.getDay() + 6) % 7; // Monday first
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => toISO(new Date(month.getFullYear(), month.getMonth(), i + 1)))];
  }, [month]);

  const pick = (iso) => {
    setHint('');
    if (canCheckOut(iso)) return onChange({ checkIn, checkOut: iso });
    if (blocked(iso)) return setHint('That date is already booked. Please choose a green date.');
    if (picking && iso > checkIn) setHint('Some nights in between are booked, so we started a new stay from this date.');
    onChange({ checkIn: iso, checkOut: '' });
  };

  const atFirstMonth = month <= new Date(fromISO(today).getFullYear(), fromISO(today).getMonth(), 1);
  const shift = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  const cell = compact ? 'h-9 text-[13px]' : 'h-11 text-sm';

  return (
    <div className={`rounded-2xl border border-forest-900/10 bg-white ${compact ? 'p-2.5' : 'p-4'}`}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => shift(-1)} disabled={atFirstMonth} aria-label="Previous month"
          className="rounded-full p-1.5 text-forest-800 hover:bg-forest-50 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
        <p className="flex items-center gap-2 text-sm font-semibold text-charcoal" aria-live="polite">
          {month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          {showAvail && status === 'loading' && <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-600" aria-label="Loading availability" />}
        </p>
        <button type="button" onClick={() => shift(1)} aria-label="Next month"
          className="rounded-full p-1.5 text-forest-800 hover:bg-forest-50"><ChevronRight className="h-4 w-4" /></button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center" role="grid">
        {WEEK.map((w) => <span key={w} className="pb-1 text-[11px] font-semibold uppercase text-charcoal/45">{w}</span>)}
        {days.map((iso, i) => {
          if (!iso) return <span key={`x${i}`} />;
          const past = iso < today;
          const isBlocked = !past && blocked(iso);
          const checkoutOk = canCheckOut(iso);
          const start = iso === checkIn;
          const end = iso === checkOut;
          const inRange = checkIn && checkOut && iso > checkIn && iso < checkOut;
          const disabled = past || (isBlocked && !checkoutOk);
          const label = `${fromISO(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}${
            isBlocked ? ', booked' : live && !past ? ', available' : ''}`;
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => pick(iso)}
              aria-label={label}
              aria-pressed={start || end}
              className={`relative flex flex-col items-center justify-center rounded-lg font-medium tabular-nums transition ${cell} ${
                start || end ? 'bg-forest-800 text-white shadow'
                  : inRange ? 'bg-forest-100 text-forest-900'
                  : past ? 'text-charcoal/25'
                  : isBlocked ? `bg-charcoal/[0.07] text-charcoal/35 line-through ${checkoutOk ? 'cursor-pointer hover:bg-forest-100' : 'cursor-not-allowed'}`
                  : 'text-charcoal hover:bg-forest-50'}`}
            >
              {fromISO(iso).getDate()}
              {live && !past && !isBlocked && !start && !end && !inRange && (
                <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
              )}
            </button>
          );
        })}
      </div>

      <div className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-charcoal/60 ${compact ? 'text-[10px]' : 'text-xs'}`}>
        {live && <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Available</span>}
        {live && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-charcoal/[0.12]" /> Booked</span>}
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-forest-800" /> Your dates</span>
      </div>
      <p className={`mt-2 font-medium ${hint ? 'text-amber-700' : 'text-forest-700'} ${compact ? 'text-[11px]' : 'text-xs'}`} aria-live="polite">
        {hint || (!rooms.length ? 'Choose a room first to see its free dates.'
          : !checkIn ? 'Tap your check-in date.'
          : !checkOut ? 'Now tap your check-out date.'
          : `${nightsOf(checkIn, checkOut).length} night${nightsOf(checkIn, checkOut).length > 1 ? 's' : ''} selected. Tap another date to change.`)}
      </p>
      {showAvail && status === 'error' && (
        <p className={`mt-1 text-amber-700 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
          Live availability couldn't be loaded. We'll confirm your dates on WhatsApp.
        </p>
      )}
    </div>
  );
}

