import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Mail, MessageCircle, Minus, Phone, Plus, Send } from 'lucide-react';
import Picture from './Picture.jsx';
import Reveal from './Reveal.jsx';
import { Fold, Heading, Subtitle } from './AnimatedText.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import MealPicker from './MealPicker.jsx';
import { addOns, contact, roomCategories } from '../data/siteConfig.js';
import { NAME_ERROR, PHONE_DIGITS, PHONE_ERROR, PHONE_LETTERS_ERROR, PHONE_MAX_ERROR, TRANSIENT_WARNINGS, cleanName, cleanPhone, isValidName, isValidPhone, nameHasInvalid, telUrl, whatsappUrl } from '../data/helpers.js';
import { PLANS, addOnUnit, buildBookingMessage, calcQuote, categoryForRoom, inr, nightsBetween, openAssistant, selectionGuests } from '../data/booking.js';

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso, d) => { const x = new Date(iso); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

const MAX_GUESTS = 30;
const initial = {
  name: '', mobile: '', email: '', checkIn: '', checkOut: '',
  selection: {}, trekkers: 2, plan: 'room', campfire: false, meals: [], requests: '',
};

export default function Booking({ selectedRoom }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);

  // "Check Availability" on a room card adds that room's category with 2 guests
  useEffect(() => {
    const cat = categoryForRoom(selectedRoom);
    if (!cat) return;
    setForm((f) => ({
      ...f,
      plan: f.plan === 'trekking' ? 'room' : f.plan,
      selection: f.selection[cat.id] ? f.selection : { ...f.selection, [cat.id]: 2 },
    }));
  }, [selectedRoom]);

  const stay = form.plan !== 'trekking';
  const stayGuests = selectionGuests(form.selection);
  const nights = stay ? nightsBetween(form.checkIn, form.checkOut) : 0;
  const quote = calcQuote({ selection: form.selection, guests: form.trekkers, nights, plan: form.plan, campfire: form.campfire });

  const setRoomGuests = (catId, g) => {
    setForm((f) => {
      const others = selectionGuests(f.selection) - (f.selection[catId] || 0);
      const value = Math.max(0, Math.min(g, MAX_GUESTS - others));
      const selection = { ...f.selection, [catId]: value };
      if (!value) delete selection[catId];
      return { ...f, selection };
    });
    setErrors((er) => ({ ...er, rooms: undefined }));
  };

  const set = (k) => (e) => {
    let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    // Name: letters only. Mobile: digits only, max 10. Blocked characters show a warning.
    if (k === 'name' || k === 'mobile') {
      let next, warning;
      if (k === 'name') {
        next = cleanName(v);
        warning = nameHasInvalid(v) ? NAME_ERROR : undefined;
      } else {
        const typedExtra = v.replace(/\D/g, '').length > PHONE_DIGITS && form.mobile.length === PHONE_DIGITS;
        next = typedExtra ? form.mobile : cleanPhone(v);
        warning = /[^\d\s+()-]/.test(v) ? PHONE_LETTERS_ERROR : typedExtra ? PHONE_MAX_ERROR : undefined;
      }
      setForm((f) => ({ ...f, [k]: next }));
      // keep a showing warning until it fades; replace any submit error
      setErrors((er) => ({ ...er, [k]: warning ?? (TRANSIENT_WARNINGS.has(er[k]) ? er[k] : undefined) }));
      return;
    }
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'checkIn' && (!f.checkOut || f.checkOut <= v)) next.checkOut = addDays(v, 1);
      if (k === 'plan' && v === 'trekking') next.campfire = false;
      return next;
    });
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // Typing warnings fade after 3 seconds
  useEffect(() => {
    const keys = ['name', 'mobile'].filter((k) => TRANSIENT_WARNINGS.has(errors[k]));
    if (!keys.length) return undefined;
    const t = setTimeout(() => setErrors((er) => {
      const next = { ...er };
      keys.forEach((k) => { if (TRANSIENT_WARNINGS.has(next[k])) next[k] = undefined; });
      return next;
    }), 3000);
    return () => clearTimeout(t);
  }, [errors.name, errors.mobile]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    else if (!isValidName(form.name)) e.name = NAME_ERROR;
    if (!form.mobile) e.mobile = 'Please enter your mobile number';
    else if (!isValidPhone(form.mobile)) e.mobile = `${PHONE_ERROR} You entered ${form.mobile.length}.`;
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email';
    if (!form.checkIn) e.checkIn = stay ? 'Select a check-in date' : 'Select a trekking date';
    if (stay && !form.checkOut) e.checkOut = 'Select a check-out date';
    else if (stay && form.checkIn && form.checkOut <= form.checkIn) e.checkOut = 'Check-out must be after check-in';
    if (stay && !stayGuests) e.rooms = 'Please add at least one room';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const message = () => buildBookingMessage({
    name: form.name, phone: form.mobile, email: form.email, plan: form.plan,
    selection: form.selection, guests: form.trekkers,
    checkIn: form.checkIn, checkOut: stay ? form.checkOut : '',
    campfire: form.campfire, meals: form.meals, notes: form.requests,
  });

  const submitWhatsApp = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const url = whatsappUrl(message());
    if (url) { window.open(url, '_blank', 'noopener,noreferrer'); setNotice(null); }
    else if (contact.email) sendEmail();
    else if (contact.phone) setNotice(`WhatsApp enquiries are coming soon. Please call us on ${contact.phone} to book.`);
    else setNotice('Online enquiries will be available soon. The contact number has not been configured yet.');
  };

  const sendEmail = () => {
    if (!validate()) return;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Booking enquiry: ${form.name}`)}&body=${encodeURIComponent(message().replace(/[*_]/g, ''))}`;
  };

  const field = (k, label, props = {}) => (
    <div className={props.wrap ?? ''}>
      <label htmlFor={k} className="label">{label}</label>
      <input id={k} value={form[k]} onChange={set(k)} className={`field ${errors[k] ? 'border-red-400' : ''}`} aria-invalid={Boolean(errors[k])} {...props.input} />
      {errors[k] && <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-red-600"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{errors[k]}</p>}
    </div>
  );
  return (
    <section id="booking" className="section-y relative overflow-hidden bg-forest-950">
      <div className="absolute inset-0 opacity-30">
        <Picture name="praveengudil_snriseviews" alt="" sizes="100vw" className="contents" imgClassName="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-forest-950 via-forest-950/90 to-forest-900/70" />

      <div className="container-x relative grid gap-12 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-2">
          <p className="eyebrow text-forest-300"><Fold text="Book your stay" /></p>
          <Heading text="Plan your Nilgiris getaway" className="mt-4 font-display text-4xl leading-[1.05] text-white sm:text-5xl lg:text-6xl" />
          <Subtitle
            text="Choose your room and dates to see your price instantly. We'll prepare a WhatsApp message with all your booking details, so you just tap send."
            className="mt-6 text-lg leading-relaxed text-white/70"
          />
          <Reveal delay={0.24} className="mt-10 space-y-3">
            <button onClick={() => openAssistant()} className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-white transition hover:bg-white/10">
              <MessageCircle className="h-5 w-5 text-forest-300" />
              <span>Prefer to chat? <span className="text-white/60">Book step by step with our assistant</span></span>
            </button>
            {telUrl() && (
              <a href={telUrl()} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-white transition hover:bg-white/10">
                <Phone className="h-5 w-5 text-forest-300" /> <span>{contact.phone}</span>
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-white transition hover:bg-white/10">
                <Mail className="h-5 w-5 text-forest-300" /> <span>{contact.email}</span>
              </a>
            )}
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-3">
          <form onSubmit={submitWhatsApp} noValidate className="rounded-[2rem] bg-ivory p-6 shadow-2xl sm:p-10">
            {/* Package */}
            <fieldset className="mb-6">
              <legend className="label">What would you like to book?</legend>
              <div className="grid grid-cols-3 gap-2">
                {PLANS.map((p) => (
                  <label key={p.id} className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm font-medium transition ${
                    form.plan === p.id ? 'border-forest-700 bg-forest-800 text-white' : 'border-forest-900/15 bg-white text-charcoal/75 hover:border-forest-600'}`}>
                    <input type="radio" name="plan" value={p.id} checked={form.plan === p.id} onChange={set('plan')} className="sr-only" />
                    {p.label}
                    {p.id !== 'room' && addOns.trekking.price ? <span className="mt-0.5 block text-[11px] opacity-70">+{inr(addOns.trekking.price)}/person</span> : null}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              {field('name', 'Guest name', { input: { autoComplete: 'name', placeholder: 'Your full name', maxLength: 60 } })}
              {field('mobile', 'Mobile number', { input: { type: 'tel', autoComplete: 'tel-national', inputMode: 'numeric', pattern: '[0-9]{10}', placeholder: '10-digit mobile number' } })}
              {field('email', 'Email address', { wrap: 'sm:col-span-2', input: { type: 'email', autoComplete: 'email', placeholder: 'you@example.com (optional)' } })}
              {field('checkIn', stay ? 'Check-in date' : 'Trekking date', { wrap: stay ? '' : 'sm:col-span-2', input: { type: 'date', min: today() } })}
              {stay && field('checkOut', 'Check-out date', { input: { type: 'date', min: form.checkIn ? addDays(form.checkIn, 1) : today() } })}
              {stay ? (
                <div className="sm:col-span-2">
                  <p className="label">Rooms & guests <span className="normal-case tracking-normal text-charcoal/45">(choose one or more)</span></p>
                  <div className="space-y-2">
                    {roomCategories.map((c) => {
                      const g = form.selection[c.id] || 0;
                      return (
                        <div key={c.id} className={`flex flex-wrap items-center gap-3 rounded-xl border bg-white px-4 py-3 transition ${g ? 'border-forest-700 ring-1 ring-forest-700' : 'border-forest-900/15'}`}>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-charcoal">{c.name}</p>
                            <p className="text-xs text-charcoal/55">{inr(c.perPerson)} per person / night</p>
                          </div>
                          {g ? (
                            <div className="flex items-center gap-2">
                              <button type="button" onClick={() => setRoomGuests(c.id, g - 1)} aria-label={`Fewer guests in ${c.name}`} className="rounded-lg bg-forest-50 p-2 text-forest-800 hover:bg-forest-100"><Minus className="h-4 w-4" /></button>
                              <span className="w-16 text-center text-sm font-semibold tabular-nums">{g} guest{g > 1 ? 's' : ''}</span>
                              <button type="button" onClick={() => setRoomGuests(c.id, g + 1)} aria-label={`More guests in ${c.name}`} className="rounded-lg bg-forest-50 p-2 text-forest-800 hover:bg-forest-100"><Plus className="h-4 w-4" /></button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => setRoomGuests(c.id, 2)} className="rounded-full border border-forest-800/25 px-4 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-800 hover:text-white">
                              Add room
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {errors.rooms && <p className="mt-1 text-xs text-red-600">{errors.rooms}</p>}
                  {stayGuests > 0 && <p className="mt-2 text-xs text-charcoal/55">{stayGuests} guest{stayGuests > 1 ? 's' : ''} in total. Children count as guests.</p>}
                </div>
              ) : (
                <div className="sm:col-span-2">
                  <label htmlFor="trekkers" className="label">Number of trekkers</label>
                  <select id="trekkers" value={form.trekkers} onChange={set('trekkers')} className="field">
                    {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              )}
              {stay && (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm sm:col-span-2">
                  <input type="checkbox" checked={form.campfire} onChange={set('campfire')} className="h-4 w-4 accent-forest-700" />
                  <span>Add a campfire evening <span className="text-charcoal/55">(+{inr(addOns.campfire.price)} {addOnUnit(addOns.campfire)})</span></span>
                </label>
              )}
              {stay && (
                <fieldset className="sm:col-span-2">
                  <legend className="label">Meals <span className="normal-case tracking-normal text-charcoal/45">(optional, tick the meals you'd like)</span></legend>
                  <MealPicker value={form.meals} onChange={(meals) => setForm((f) => ({ ...f, meals }))} />
                </fieldset>
              )}
              <div className="sm:col-span-2">
                <label htmlFor="requests" className="label">Special requests</label>
                <textarea id="requests" rows={3} value={form.requests} onChange={set('requests')} className="field resize-none"
                  placeholder="Extra cot, arrival time, sightseeing help…" />
              </div>
            </div>

            {/* Live price estimate */}
            <div className="mt-6 rounded-2xl bg-forest-50 p-5">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">Estimated price</p>
                <p className="font-display text-3xl font-medium text-forest-900 tabular-nums">{quote.total ? inr(quote.total) : '–'}</p>
              </div>
              {quote.lines.length > 0 ? (
                <ul className="mt-3 space-y-1 border-t border-forest-900/10 pt-3 text-sm">
                  {quote.lines.map((l) => (
                    <li key={l.label} className="flex justify-between gap-4 text-charcoal/70">
                      <span>{l.label} <span className="text-charcoal/45">· {l.detail}</span></span>
                      <span className="shrink-0 tabular-nums">{inr(l.amount)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-charcoal/55">{stay ? 'Add rooms and choose your dates to see the price.' : 'Trekking charges are confirmed on WhatsApp.'}</p>
              )}
              <p className="mt-3 text-[11px] text-charcoal/50">
                Room rates are per person per night. Meals are not included and are charged separately.
                Children are counted as guests; the cottage will confirm any child rates. Final price is confirmed on WhatsApp.
              </p>
            </div>

            <AnimatePresence>
              {notice && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="submit" className="btn-whatsapp flex-1 py-3.5">
                <WhatsAppIcon className="h-5 w-5" /> Send booking on WhatsApp
              </button>
              {contact.email && (
                <button type="button" onClick={sendEmail} className="btn-outline py-3.5"><Send className="h-4 w-4" /> Email instead</button>
              )}
            </div>
            <p className="mt-4 text-center text-xs text-charcoal/50">This is an enquiry, not a confirmed booking. We'll reply with availability.</p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
