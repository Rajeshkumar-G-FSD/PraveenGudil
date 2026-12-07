/**
 * Room availability, stored in Firestore.
 *
 *   blockedDates/{roomId}_{YYYY-MM-DD}  { roomId, date, bookingId, createdAt }
 *       One document per room per booked night. Anyone can read these (to draw
 *       the calendar); the website can only create them, never change or
 *       delete them. To free a date, delete its document in the Firebase console.
 *       To block a date by hand (e.g. a phone booking), add a document with the
 *       same id pattern, e.g. "terrace-a_2026-12-24" with roomId and date.
 *   bookings/{autoId}  guest details of each enquiry. Not readable from the
 *       website — only the owner sees them, in the Firebase console.
 */
import { useSyncExternalStore } from 'react';
import { nightsOf, todayISO } from './dates.js';

const load = () => Promise.all([import('./firebase.js'), import('firebase/firestore')]);

/* ── Live list of booked nights, shared by every component ── */
let state = { status: 'idle', blocked: new Map() }; // status: idle | loading | ready | error
const listeners = new Set();
const emit = (next) => { state = next; listeners.forEach((l) => l()); };
let started = false;

function start() {
  if (started) return;
  started = true;
  emit({ ...state, status: 'loading' });
  load()
    .then(([{ db }, { collection, onSnapshot, query, where }]) => {
      onSnapshot(
        query(collection(db, 'blockedDates'), where('date', '>=', todayISO())),
        (snap) => {
          const blocked = new Map();
          snap.forEach((doc) => {
            const { roomId, date } = doc.data();
            if (!blocked.has(roomId)) blocked.set(roomId, new Set());
            blocked.get(roomId).add(date);
          });
          emit({ status: 'ready', blocked });
        },
        (err) => { console.warn('[availability]', err.code || err.message); emit({ ...state, status: 'error' }); },
      );
    })
    .catch((err) => { console.warn('[availability]', err.message); emit({ ...state, status: 'error' }); });
}

const subscribe = (l) => { listeners.add(l); start(); return () => listeners.delete(l); };
const getSnapshot = () => state;

/** { status, blocked: Map<roomId, Set<date>>, isBlocked(roomIds, date) } */
export function useAvailability() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...s, isBlocked: (roomIds, date) => roomIds.some((id) => s.blocked.get(id)?.has(date)) };
}

/* ── Saving a booking ── */
export class DatesTakenError extends Error {
  constructor(taken) { super('dates-taken'); this.taken = taken; } // taken: [{ roomId, date }]
}

/**
 * Blocks every night of the stay for every chosen room and stores the guest's
 * details, all in one transaction: if any night was booked meanwhile, nothing
 * is saved and DatesTakenError lists the clashes.
 * @returns booking id
 */
export async function reserveStay(b) {
  const [{ db }, { collection, doc, runTransaction, serverTimestamp }] = await load();
  const nights = nightsOf(b.checkIn, b.checkOut);
  const bookingRef = doc(collection(db, 'bookings'));
  const refs = b.rooms.flatMap((roomId) => nights.map((date) => ({ roomId, date, ref: doc(db, 'blockedDates', `${roomId}_${date}`) })));

  await runTransaction(db, async (tx) => {
    const snaps = await Promise.all(refs.map((r) => tx.get(r.ref)));
    const taken = refs.filter((_, i) => snaps[i].exists()).map(({ roomId, date }) => ({ roomId, date }));
    if (taken.length) throw new DatesTakenError(taken);
    for (const { roomId, date, ref } of refs) tx.set(ref, { roomId, date, bookingId: bookingRef.id, createdAt: serverTimestamp() });
    tx.set(bookingRef, {
      name: b.name, phone: b.phone, email: b.email || '',
      rooms: b.rooms, checkIn: b.checkIn, checkOut: b.checkOut,
      guests: Number(b.guests) || 0, plan: b.plan, campfire: Boolean(b.campfire),
      meals: b.meals || [], notes: (b.notes || '').slice(0, 1000),
      estimatedTotal: Number(b.total) || 0, source: b.source, status: 'pending',
      createdAt: serverTimestamp(),
    });
  });
  return bookingRef.id;
}
