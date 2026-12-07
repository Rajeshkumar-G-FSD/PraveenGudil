/**
 * Admin panel data: login (Firebase Authentication, email + password) and
 * bookings. Only users listed in the Firestore collection `admins` (document id
 * = the user's UID) may read bookings — enforced by firestore.rules.
 */
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from 'firebase/auth';
import {
  collection, doc, getDoc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { app, db } from './firebase.js';
import { nightsOf } from './dates.js';

const auth = getAuth(app);

export const onUser = (cb) => onAuthStateChanged(auth, cb);
export const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
export const logout = () => signOut(auth);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

/** true if this signed-in user is listed in `admins`. */
export async function isAdmin(uid) {
  try { return (await getDoc(doc(db, 'admins', uid))).exists(); } catch { return false; }
}

/** Live list of all bookings, newest check-in first. Returns an unsubscribe function. */
export function watchBookings(onData, onError) {
  return onSnapshot(
    query(collection(db, 'bookings'), orderBy('checkIn', 'desc')),
    (snap) => onData(snap.docs.map((d) => {
      const b = d.data();
      return { id: d.id, ...b, createdAt: b.createdAt?.toDate?.() ?? null };
    })),
    onError,
  );
}

export const confirmBooking = (id) => updateDoc(doc(db, 'bookings', id), { status: 'confirmed', updatedAt: serverTimestamp() });

/** Why a booking was cancelled (stored as `cancelReason`). */
export const CANCEL_REASONS = [
  { id: 'no-show', label: 'Guest not coming (no-show)' },
  { id: 'guest-cancelled', label: 'Guest cancelled' },
  { id: 'other', label: 'Other reason' },
];

/**
 * Marks a booking cancelled and frees its nights (only those still held by this
 * booking), so the dates show as available again on the website straight away.
 */
export async function cancelBooking(b, { reason = 'other', note = '' } = {}) {
  const refs = (b.rooms || []).flatMap((roomId) => nightsOf(b.checkIn, b.checkOut).map((date) => doc(db, 'blockedDates', `${roomId}_${date}`)));
  await runTransaction(db, async (tx) => {
    const snaps = await Promise.all(refs.map((r) => tx.get(r)));
    snaps.forEach((s, i) => { if (s.exists() && s.data().bookingId === b.id) tx.delete(refs[i]); });
    tx.update(doc(db, 'bookings', b.id), {
      status: 'cancelled', cancelReason: reason, cancelNote: note.trim().slice(0, 200), updatedAt: serverTimestamp(),
    });
  });
}
