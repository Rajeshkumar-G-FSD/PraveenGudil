import { DatesTakenError, reserveStay } from './availability.js';
import { fmtDate, roomById } from '../data/booking.js';

const TIMEOUT_MS = 12000;
const withTimeout = (p) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), TIMEOUT_MS))]);

/**
 * Saves a room booking in Firebase (blocking its dates), then opens WhatsApp.
 * The WhatsApp tab is opened straight away (so pop-up blockers allow it) and
 * pointed at the message once the dates are saved.
 *
 * @returns {Promise<{ ok: true, saved: boolean } | { ok: false, taken: string }>}
 *   taken: human-readable clashes, e.g. "Terrace A on 24 Dec 2026"
 *   saved: false when the database could not be reached — WhatsApp still opens.
 */
export async function submitBooking({ booking, url }) {
  const tab = url ? window.open('', '_blank') : null;
  const go = () => { if (!url) return; if (tab) { tab.opener = null; tab.location.href = url; } else window.location.href = url; };

  try {
    await withTimeout(reserveStay(booking));
    go();
    return { ok: true, saved: true };
  } catch (err) {
    if (err instanceof DatesTakenError) {
      tab?.close();
      return { ok: false, taken: err.taken.map((t) => `${roomById(t.roomId)?.name ?? t.roomId} on ${fmtDate(t.date)}`).join(', ') };
    }
    console.warn('[booking] not saved:', err.code || err.message);
    go();
    return { ok: true, saved: false };
  }
}
