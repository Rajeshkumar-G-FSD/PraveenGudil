import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, BedDouble, CalendarDays, Check, ChevronLeft, ChevronRight, Copy, Flame, Footprints, Loader2,
  LogIn, LogOut, Mail, Phone, Search, ShieldAlert, Users, Utensils, X,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import { bookableRooms, property } from '../data/siteConfig.js';
import { describeMeals, describeRooms, fmtDate, inr, nightsBetween, roomById } from '../data/booking.js';
import { fromISO, nightsOf, toISO, todayISO } from '../lib/dates.js';
import { CANCEL_REASONS, cancelBooking, confirmBooking, isAdmin, login, logout, onUser, resetPassword, watchBookings } from '../lib/admin.js';

const BASE = import.meta.env.BASE_URL;
const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const STATUS = {
  pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-50 text-red-700' },
};

/** /admin — owner's bookings panel. Not linked from the website and hidden from search engines. */
export default function AdminPage() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    document.title = `Admin | ${property.fullName}`;
    const meta = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' });
    document.head.appendChild(meta);
    const off = onUser(async (u) => {
      setUser(u);
      setAdmin(u ? await isAdmin(u.uid) : null);
    });
    return () => { off(); meta.remove(); };
  }, []);

  if (user === undefined || (user && admin === null)) return <Centered><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></Centered>;
  if (!user) return <LoginScreen />;
  if (!admin) return <NoAccess user={user} />;
  return <Dashboard user={user} />;
}

/* ─────────────────────────── Login ─────────────────────────── */

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Please check your network.',
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase yet.',
  'auth/configuration-not-found': 'Email/password sign-in is not enabled in Firebase yet.',
};

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok?, text }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try { await login(email, password); } catch (err) { setMsg({ text: AUTH_ERRORS[err.code] ?? `Sign-in failed (${err.code ?? err.message}).` }); }
    setBusy(false);
  };
  const forgot = async () => {
    if (!email) return setMsg({ text: 'Type your email above first, then tap "Forgot password?".' });
    try { await resetPassword(email); setMsg({ ok: true, text: 'Password reset email sent. Check your inbox.' }); }
    catch (err) { setMsg({ text: AUTH_ERRORS[err.code] ?? 'Could not send the reset email.' }); }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-forest-950 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[1.75rem] bg-ivory p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <Logo size={48} alt="" />
          <div>
            <p className="font-display text-2xl text-forest-900">{property.name}</p>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-charcoal/50">Admin panel</p>
          </div>
        </div>
        <label htmlFor="email" className="label mt-8">Email</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        <label htmlFor="password" className="label mt-4">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        {msg && (
          <p role="alert" className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm ${msg.ok ? 'bg-forest-50 text-forest-900' : 'bg-red-50 text-red-700'}`}>
            {msg.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />} {msg.text}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full py-3 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Sign in
        </button>
        <div className="mt-4 flex justify-between text-xs">
          <button type="button" onClick={forgot} className="font-semibold text-forest-700 hover:underline">Forgot password?</button>
          <a href={BASE} className="text-charcoal/50 hover:text-charcoal">← Back to website</a>
        </div>
      </form>
    </div>
  );
}

function NoAccess({ user }) {
  const [copied, setCopied] = useState(false);
  return (
    <Centered>
      <div className="max-w-md rounded-[1.75rem] bg-white p-8 text-center shadow-xl">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="mt-4 font-display text-2xl text-forest-900">No admin access yet</h1>
        <p className="mt-2 text-sm text-charcoal/65">
          You're signed in as <b>{user.email}</b>, but this account isn't an admin. In the Firebase console, add a
          document to the <b>admins</b> collection whose ID is this user ID:
        </p>
        <button onClick={() => { navigator.clipboard?.writeText(user.uid); setCopied(true); }}
          className="mx-auto mt-4 flex items-center gap-2 rounded-lg bg-forest-50 px-3 py-2 font-mono text-xs text-forest-900 hover:bg-forest-100">
          {user.uid} {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
        <p className="mt-3 text-xs text-charcoal/50">Then reload this page.</p>
        <button onClick={logout} className="btn-outline mt-6"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
    </Centered>
  );
}

const Centered = ({ children }) => <div className="flex min-h-svh items-center justify-center bg-ivory p-4">{children}</div>;

/* ─────────────────────────── Dashboard ─────────────────────────── */

function Dashboard({ user }) {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(todayISO());
  const [tab, setTab] = useState('upcoming');
  const [search, setSearch] = useState('');

  useEffect(() => watchBookings(
    (list) => { setBookings(list); setError(''); },
    (err) => setError(err.code === 'permission-denied'
      ? 'Permission denied: publish the latest firestore.rules in the Firebase console.'
      : `Could not load bookings (${err.code ?? err.message}).`),
  ), []);

  const active = useMemo(() => (bookings ?? []).filter((b) => b.status !== 'cancelled'), [bookings]);

  // date → [{ roomId, booking }] for every booked night
  const byDate = useMemo(() => {
    const m = new Map();
    for (const b of active) {
      for (const d of nightsOf(b.checkIn, b.checkOut)) {
        if (!m.has(d)) m.set(d, []);
        for (const roomId of b.rooms || []) m.get(d).push({ roomId, booking: b });
      }
    }
    return m;
  }, [active]);

  const today = todayISO();
  const tonight = byDate.get(today) ?? [];
  const stats = [
    { label: 'Rooms booked tonight', value: `${tonight.length}/${bookableRooms.length}` },
    { label: 'Arriving today', value: active.filter((b) => b.checkIn === today).length },
    { label: 'Pending enquiries', value: active.filter((b) => b.status === 'pending' && b.checkOut > today).length },
    { label: 'Upcoming bookings', value: active.filter((b) => b.checkOut > today).length },
  ];

  const q = search.trim().toLowerCase();
  const listed = (bookings ?? [])
    .filter((b) => (tab === 'upcoming' ? b.status !== 'cancelled' && b.checkOut > today
      : tab === 'past' ? b.status !== 'cancelled' && b.checkOut <= today
      : tab === 'cancelled' ? b.status === 'cancelled' : true))
    .filter((b) => !q || `${b.name} ${b.phone} ${b.email} ${describeRooms(b.rooms)}`.toLowerCase().includes(q))
    .sort((a, b) => (tab === 'upcoming' ? a.checkIn.localeCompare(b.checkIn) : b.checkIn.localeCompare(a.checkIn)));

  return (
    <div className="min-h-svh bg-ivory">
      <header className="sticky top-0 z-30 bg-forest-950 text-white shadow-lg">
        <div className="container-x flex items-center gap-3 py-3">
          <Logo size={40} alt="" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl leading-none">{property.name} · Bookings</p>
            <p className="mt-1 truncate text-xs text-white/60">{user.email}</p>
          </div>
          <a href={BASE} className="hidden text-sm text-white/70 hover:text-white sm:block">View website</a>
          <button onClick={logout} className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10">
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="container-x py-8">
        {error && <p role="alert" className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="h-4 w-4" /> {error}</p>}
        {!bookings && !error && <p className="flex items-center gap-2 text-charcoal/60"><Loader2 className="h-4 w-4 animate-spin" /> Loading bookings…</p>}

        {bookings && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                  <p className="font-display text-3xl text-forest-900 tabular-nums">{s.value}</p>
                  <p className="mt-1 text-xs font-medium text-charcoal/55">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
              <OccupancyCalendar byDate={byDate} selected={selected} onSelect={setSelected} />
              <DayView date={selected} byDate={byDate} active={active} />
            </div>

            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-3xl text-forest-900">All bookings</h2>
                <label className="relative">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, room…"
                    className="field !py-2 pl-9 sm:w-72" aria-label="Search bookings" />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-2" role="tablist">
                {[['upcoming', 'Upcoming'], ['past', 'Past'], ['cancelled', 'Cancelled'], ['all', 'All']].map(([id, label]) => (
                  <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${tab === id ? 'bg-forest-800 text-white' : 'bg-white text-charcoal/70 ring-1 ring-black/10 hover:ring-forest-600'}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-6 grid gap-4 xl:grid-cols-2">
                {listed.map((b) => <BookingCard key={b.id} b={b} />)}
                {!listed.length && <p className="text-sm text-charcoal/55">No bookings here.</p>}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

/* Month calendar: how many rooms are booked each night */
function OccupancyCalendar({ byDate, selected, onSelect }) {
  const [month, setMonth] = useState(() => { const d = fromISO(selected); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const total = bookableRooms.length;
  const days = useMemo(() => {
    const lead = (month.getDay() + 6) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => toISO(new Date(month.getFullYear(), month.getMonth(), i + 1)))];
  }, [month]);
  const shift = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  const today = todayISO();

  return (
    <div className="self-start rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => shift(-1)} aria-label="Previous month" className="rounded-full p-1.5 hover:bg-forest-50"><ChevronLeft className="h-4 w-4" /></button>
        <p className="text-sm font-semibold">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
        <button onClick={() => shift(1)} aria-label="Next month" className="rounded-full p-1.5 hover:bg-forest-50"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK.map((w) => <span key={w} className="pb-1 text-[11px] font-semibold uppercase text-charcoal/45">{w}</span>)}
        {days.map((iso, i) => {
          if (!iso) return <span key={`x${i}`} />;
          const n = byDate.get(iso)?.length ?? 0;
          const tone = n === 0 ? '' : n >= total ? 'bg-red-100 text-red-800' : 'bg-amber-50 text-amber-900';
          const isSel = iso === selected;
          return (
            <button key={iso} onClick={() => onSelect(iso)} aria-pressed={isSel}
              aria-label={`${fromISO(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}: ${n} of ${total} rooms booked`}
              className={`flex h-12 flex-col items-center justify-center rounded-lg text-sm font-medium transition ${
                isSel ? 'bg-forest-800 text-white' : `${tone} hover:ring-1 hover:ring-forest-600`} ${iso === today && !isSel ? 'ring-1 ring-forest-700' : ''}`}>
              {fromISO(iso).getDate()}
              {n > 0 && <span className={`text-[10px] font-semibold ${isSel ? 'text-white/80' : ''}`}>{n}/{total}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-charcoal/55">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-50 ring-1 ring-amber-200" /> Some rooms booked</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-100" /> Fully booked</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded ring-1 ring-forest-700" /> Today</span>
      </div>
    </div>
  );
}

/* One date: every room's guest that night, plus arrivals and departures */
function DayView({ date, byDate, active }) {
  const nights = byDate.get(date) ?? [];
  const guestIn = (roomId) => nights.find((n) => n.roomId === roomId)?.booking;
  const arriving = active.filter((b) => b.checkIn === date);
  const departing = active.filter((b) => b.checkOut === date);
  const staying = active.filter((b) => b.checkIn < date && b.checkOut > date);
  const label = fromISO(date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="min-w-0 space-y-6">
      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="flex items-center gap-2 font-display text-2xl text-forest-900"><CalendarDays className="h-5 w-5" /> {label}</h2>
        <p className="mt-1 text-sm text-charcoal/55">{nights.length} of {bookableRooms.length} rooms booked for this night</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {bookableRooms.map((r) => {
            const b = guestIn(r.id);
            return (
              <div key={r.id} className={`rounded-xl p-3 text-sm ${b ? 'bg-forest-800 text-white' : 'bg-forest-50 text-forest-900'}`}>
                <p className="flex items-center gap-1.5 font-semibold"><BedDouble className="h-3.5 w-3.5" /> {r.name}</p>
                <p className={`mt-1 truncate text-xs ${b ? 'text-white/80' : 'text-forest-700/70'}`}>{b ? `${b.name} · ${b.phone}` : 'Free'}</p>
              </div>
            );
          })}
        </div>
      </div>
      {[['Arriving', arriving], ['Staying', staying], ['Leaving', departing]].map(([title, list]) => list.length > 0 && (
        <div key={title}>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-charcoal/55">{title} ({list.length})</h3>
          <div className="grid gap-4 xl:grid-cols-2">{list.map((b) => <BookingCard key={b.id} b={b} />)}</div>
        </div>
      ))}
      {!arriving.length && !staying.length && !departing.length && (
        <p className="rounded-2xl bg-white p-5 text-sm text-charcoal/55 ring-1 ring-black/5">No guests on this date.</p>
      )}
    </div>
  );
}

/* Full guest details of one booking, with confirm / cancel */
function BookingCard({ b }) {
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const st = STATUS[b.status] ?? STATUS.pending;
  const n = nightsBetween(b.checkIn, b.checkOut);
  const [cancelling, setCancelling] = useState(false); // shows the cancel form
  const [reason, setReason] = useState('no-show');
  const [note, setNote] = useState('');
  const reasonLabel = CANCEL_REASONS.find((r) => r.id === b.cancelReason)?.label;
  const act = async (kind) => {
    setBusy(kind); setErr('');
    try {
      if (kind === 'cancel') { await cancelBooking(b, { reason, note }); setCancelling(false); }
      else await confirmBooking(b.id);
    } catch (e) {
      setErr(e.code === 'permission-denied'
        ? 'Not allowed by the Firebase rules. Publish the latest firestore.rules (Firestore → Rules) and try again.'
        : `Could not update (${e.code ?? e.message}).`);
    }
    setBusy('');
  };

  return (
    <article className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 ${b.status === 'cancelled' ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-display text-xl text-forest-900">{b.name}</p>
          <p className="text-sm font-medium text-charcoal/70">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {n} night{n === 1 ? '' : 's'}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>
          {st.label}{b.status === 'cancelled' && b.cancelReason === 'no-show' ? ' · No-show' : ''}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <a href={`tel:+91${b.phone}`} className="flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 text-forest-900 hover:bg-forest-100"><Phone className="h-3.5 w-3.5" /> {b.phone}</a>
        <a href={`https://wa.me/91${b.phone}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full bg-[#e7f8ee] px-3 py-1.5 text-[#17703d] hover:bg-[#d4f2e1]"><WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp</a>
        {b.email && <a href={`mailto:${b.email}`} className="flex min-w-0 items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 text-forest-900 hover:bg-forest-100"><Mail className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{b.email}</span></a>}
      </div>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <Detail icon={BedDouble} k="Rooms" v={(b.rooms || []).map((id) => roomById(id)?.name ?? id).join(', ')} />
        <Detail icon={Users} k="Guests" v={b.guests} />
        <Detail icon={Footprints} k="Trekking" v={b.plan === 'both' ? 'Yes' : 'No'} />
        <Detail icon={Flame} k="Campfire" v={b.campfire ? 'Yes' : 'No'} />
        <Detail icon={Utensils} k="Meals" v={describeMeals(b.meals) || 'None'} />
        {b.notes && <Detail k="Notes" v={b.notes} />}
        {b.estimatedTotal > 0 && <Detail k="Estimate" v={inr(b.estimatedTotal)} />}
        {b.status === 'cancelled' && (reasonLabel || b.cancelNote) && (
          <Detail k="Cancelled" v={[reasonLabel, b.cancelNote].filter(Boolean).join(' — ')} />
        )}
      </dl>
      <p className="mt-3 text-[11px] text-charcoal/45">
        Booked {b.createdAt ? b.createdAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'} via {b.source === 'assistant' ? 'WhatsApp assistant' : 'booking form'} · ID {b.id}
      </p>

      {err && <p role="alert" className="mt-2 text-xs text-red-600">{err}</p>}
      {b.status !== 'cancelled' && cancelling && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50/60 p-4">
          <p className="text-sm font-semibold text-red-800">Cancel this booking?</p>
          <p className="mt-0.5 text-xs text-red-800/70">
            {describeRooms(b.rooms)} · {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} will become free for other guests on the website straight away.
          </p>
          <div className="mt-3 space-y-1.5" role="radiogroup" aria-label="Reason">
            {CANCEL_REASONS.map((r) => (
              <label key={r.id} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name={`reason-${b.id}`} checked={reason === r.id} onChange={() => setReason(r.id)} className="h-4 w-4 accent-red-700" />
                {r.label}
              </label>
            ))}
          </div>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Note (optional), e.g. called, no answer"
            className="mt-3 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-red-300" />
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => act('cancel')} disabled={!!busy} className="flex items-center gap-1.5 rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60">
              {busy === 'cancel' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} Cancel booking & free dates
            </button>
            <button onClick={() => { setCancelling(false); setErr(''); }} disabled={!!busy} className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-charcoal/70 hover:text-charcoal">
              Keep booking
            </button>
          </div>
        </div>
      )}
      {b.status !== 'cancelled' && !cancelling && (
        <div className="mt-4 flex gap-2">
          {b.status !== 'confirmed' && (
            <button onClick={() => act('confirm')} disabled={!!busy} className="flex items-center gap-1.5 rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900 disabled:opacity-60">
              {busy === 'confirm' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Confirm
            </button>
          )}
          <button onClick={() => { setReason('no-show'); setNote(''); setCancelling(true); }} disabled={!!busy} className="flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
            <X className="h-3.5 w-3.5" /> Cancel / not coming
          </button>
        </div>
      )}
    </article>
  );
}

function Detail({ icon: Icon, k, v }) {
  return (
    <>
      <dt className="flex items-center gap-1.5 text-charcoal/50">{Icon && <Icon className="h-3.5 w-3.5" />}{k}</dt>
      <dd className="min-w-0 break-words font-medium text-charcoal">{v}</dd>
    </>
  );
}
