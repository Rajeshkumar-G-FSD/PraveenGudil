import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CalendarDays, CheckCheck, Minus, Plus, RotateCcw, SendHorizontal, X } from 'lucide-react';
import Picture from './Picture.jsx';
import Logo from './Logo.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useKeyboard from '../hooks/useKeyboard.js';
import MealPicker from './MealPicker.jsx';
import { addOns, property, roomCategories } from '../data/siteConfig.js';
import { NAME_ERROR, PHONE_DIGITS, PHONE_ERROR, PHONE_LETTERS_ERROR, PHONE_MAX_ERROR, TRANSIENT_WARNINGS, cleanName, cleanPhone, isValidName, isValidPhone, nameHasInvalid, telUrl, whatsappUrl } from '../data/helpers.js';
import { PLANS, addOnUnit, buildBookingMessage, calcQuote, categoryById, describeMeals, describeSelection, fmtDate, inr, nightsBetween, selectionGuests } from '../data/booking.js';

/*
 * Guided booking chat. Conversation steps:
 * name → phone → rooms (one or more categories, guests in each) → plan (room / trekking / both)
 * → campfire (if staying) → meals (if staying) → dates → notes (optional) → summary → send to WhatsApp
 */

const ease = [0.22, 1, 0.36, 1];
const TYPING_MS = 650;
const todayISO = () => new Date().toISOString().slice(0, 10);
const addDays = (iso, d) => { const x = new Date(iso); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
const now = () => new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
let uid = 0;

const EMPTY = { name: '', phone: '', selection: {}, plan: '', campfire: false, meals: [], checkIn: '', checkOut: '', notes: '' };
const MAX_GUESTS = 30;
const TEXT_STEPS = { name: 'Type your name…', phone: 'Type your 10-digit mobile number…', notes: 'Type a message, or tap Skip…' };

export default function BookingAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState(null);
  const [typing, setTyping] = useState(false);
  const [data, setData] = useState(EMPTY);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [preselect, setPreselect] = useState(null);
  const [preselectApplied, setPreselectApplied] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Bot "types", then posts each line, then moves to `nextStep`. */
  const botSay = useCallback((lines, nextStep) => {
    setStep(null);
    setTyping(true);
    lines.forEach((text, i) => {
      later(() => {
        setMessages((m) => [...m, { id: ++uid, from: 'bot', text, time: now() }]);
        if (i === lines.length - 1) { setTyping(false); setStep(nextStep); }
      }, TYPING_MS * (i + 1));
    });
  }, []);

  const userSay = (text) => setMessages((m) => [...m, { id: ++uid, from: 'user', text, time: now() }]);

  const start = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMessages([]);
    setData(EMPTY);
    setPreselectApplied(false);
    setInput('');
    setError('');
    botSay([
      `Hi there! 👋 Welcome to ${property.fullName}, Coonoor.`,
      "I'll help you plan your stay and send the details to us on WhatsApp. May I know your name?",
    ], 'name');
  }, [botSay]);

  // Open from anywhere (e.g. room cards), optionally with a category preselected
  useEffect(() => {
    const onOpen = (e) => {
      setPreselect(e.detail?.categoryId ?? null);
      setOpen(true);
      setTeaser(false);
    };
    window.addEventListener('open-booking-assistant', onOpen);
    return () => window.removeEventListener('open-booking-assistant', onOpen);
  }, []);

  useEffect(() => { if (open && messages.length === 0 && !typing) start(); }, [open, messages.length, typing, start]);

  // Gentle one-time teaser bubble
  useEffect(() => {
    if (sessionStorage.getItem('pg-assistant-teased')) return;
    const t = setTimeout(() => { setTeaser(true); sessionStorage.setItem('pg-assistant-teased', '1'); }, 9000);
    return () => clearTimeout(t);
  }, []);

  // Keep the newest message in view
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, step]);

  useEffect(() => { if (open && TEXT_STEPS[step]) setTimeout(() => inputRef.current?.focus(), 50); }, [step, open]);

  // Typing warnings fade after 3 seconds
  useEffect(() => {
    if (!TRANSIENT_WARNINGS.has(error)) return undefined;
    const t = setTimeout(() => setError((cur) => (TRANSIENT_WARNINGS.has(cur) ? '' : cur)), 3000);
    return () => clearTimeout(t);
  }, [error]);

  useKeyboard(useMemo(() => ({ Escape: () => setOpen(false) }), []), open);

  /* ── Step handlers ── */
  const submitText = (e) => {
    e?.preventDefault();
    const v = input.trim();
    if (step === 'name') {
      if (v.length < 2) return setError('Please enter your name.');
      if (!isValidName(v)) return setError(NAME_ERROR);
      setData((d) => ({ ...d, name: v }));
      userSay(v);
      setInput(''); setError('');
      botSay([`Nice to meet you, ${v.split(' ')[0]}! 😊 What's your phone number? We'll use it to confirm your booking.`], 'phone');
    } else if (step === 'phone') {
      if (!isValidPhone(v)) return setError(`${PHONE_ERROR} You entered ${v.length}.`);
      setData((d) => ({ ...d, phone: v }));
      userSay(v);
      setInput(''); setError('');
      const pre = categoryById(preselect);
      if (pre && !preselectApplied) {
        setData((d) => ({ ...d, selection: { [pre.id]: 2 } }));
        setPreselectApplied(true);
      }
      botSay([
        'Thank you! Here are our rooms. Rates are per person per night (meals are extra; you can choose them in a moment). 🛏️',
        'Choose one or more rooms and set the number of guests for each.',
      ], 'room');
    } else if (step === 'notes') {
      finishNotes(v);
    }
  };

  const setRoomGuests = (catId, g) =>
    setData((d) => {
      const others = selectionGuests(d.selection) - (d.selection[catId] || 0);
      const value = Math.max(0, Math.min(g, MAX_GUESTS - others));
      const selection = { ...d.selection, [catId]: value };
      if (!value) delete selection[catId];
      return { ...d, selection };
    });

  const confirmRooms = () => {
    const total = selectionGuests(data.selection);
    if (!total) return setError('Please choose at least one room.');
    setError('');
    userSay(roomCategories
      .filter((c) => data.selection[c.id] > 0)
      .map((c) => `${c.name}: ${data.selection[c.id]} guest${data.selection[c.id] > 1 ? 's' : ''}`)
      .join('\n'));
    botSay([
      `Great! That's ${total} guest${total > 1 ? 's' : ''} in total. What would you like to book?${addOns.trekking.price ? ` Trekking is ${inr(addOns.trekking.price)} per person.` : ''}`,
    ], 'plan');
  };

  const choosePlan = (plan) => {
    setData((d) => ({ ...d, plan: plan.id, campfire: plan.id === 'trekking' ? false : d.campfire }));
    userSay(plan.label);
    if (plan.id === 'trekking') botSay([`Trekking for ${selectionGuests(data.selection)} guests. Which date would you like to go? 🥾`], 'dates');
    else botSay([`Would you like to add a campfire evening? 🔥 It's ${inr(addOns.campfire.price)} ${addOnUnit(addOns.campfire)}.`], 'campfire');
  };

  const chooseCampfire = (yes) => {
    setData((d) => ({ ...d, campfire: yes }));
    userSay(yes ? 'Yes, add a campfire' : 'No, thanks');
    botSay(['Which meals would you like? 🍽️ Meals are not included in the room rate. Tick any you want (the menu changes based on the date).'], 'meals');
  };

  const confirmMeals = () => {
    userSay(describeMeals(data.meals) || 'No meals, thanks');
    botSay(['Please choose your check-in and check-out dates.'], 'dates');
  };

  const confirmDates = () => {
    const stay = data.plan !== 'trekking';
    if (!data.checkIn) return setError(stay ? 'Please choose a check-in date.' : 'Please choose a date.');
    if (stay && (!data.checkOut || data.checkOut <= data.checkIn)) return setError('Check-out must be after check-in.');
    setError('');
    const n = nightsBetween(data.checkIn, data.checkOut);
    userSay(stay ? `${fmtDate(data.checkIn)} → ${fmtDate(data.checkOut)} (${n} night${n > 1 ? 's' : ''})` : fmtDate(data.checkIn));
    botSay(['Almost done! Anything else we should know, like your arrival time or special requests? (optional)'], 'notes');
  };

  const finishNotes = (text) => {
    setData((d) => ({ ...d, notes: text }));
    userSay(text || 'Skip');
    setInput('');
    botSay(["Here's your booking summary. Tap the button to send it to us on WhatsApp. ✅"], 'summary');
  };

  const send = () => {
    const url = whatsappUrl(buildBookingMessage({ ...data, guests: selectionGuests(data.selection) }));
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
    userSay('Send on WhatsApp');
    botSay([
      url
        ? "Opening WhatsApp… just tap send there and we'll confirm availability shortly. Thank you! 🙏"
        : 'WhatsApp is not available right now. Please call us to complete your booking.',
    ], 'done');
  };

  const nights = nightsBetween(data.checkIn, data.checkOut);
  const totalGuests = selectionGuests(data.selection);
  const quote = calcQuote({ ...data, guests: totalGuests, nights });
  const wa = whatsappUrl();

  return (
    <>
      {/* Teaser bubble */}
      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="fixed right-20 bottom-5 z-40 flex max-w-[240px] items-start gap-2 rounded-2xl rounded-br-sm bg-white p-3 pr-2 text-sm text-charcoal shadow-xl ring-1 ring-black/5 sm:right-24 sm:bottom-7"
          >
            <button onClick={() => { setOpen(true); setTeaser(false); }} className="text-left">
              <span className="font-semibold">Planning a trip?</span> Get a price and book on WhatsApp in a minute.
            </button>
            <button onClick={() => setTeaser(false)} aria-label="Dismiss" className="rounded-full p-0.5 text-charcoal/40 hover:text-charcoal"><X className="h-4 w-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Booking assistant"
            className="fixed inset-0 z-[75] flex flex-col overflow-hidden bg-[#efeae2] shadow-2xl sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(640px,calc(100svh-3rem))] sm:w-[390px] sm:rounded-3xl sm:ring-1 sm:ring-black/10"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.45, ease }}
            style={{ transformOrigin: 'bottom right' }}
          >
            {/* Header */}
            <header className="flex items-center gap-3 bg-[#0b5c46] px-4 py-3 text-white">
              <Logo size={40} alt="" className="bg-white" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{property.fullName}</p>
                <p className="text-xs text-white/75">{typing ? 'typing…' : 'Booking assistant · online'}</p>
              </div>
              <button onClick={start} aria-label="Start over" className="rounded-full p-2 hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </header>

            {/* Conversation */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-2 overflow-y-auto px-3 py-4"
              style={{ backgroundImage: 'radial-gradient(rgba(11,92,70,0.07) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
              aria-live="polite"
            >
              <p className="mx-auto mb-3 w-fit rounded-lg bg-[#fff5c4] px-3 py-1.5 text-center text-[11px] text-charcoal/70 shadow-sm">
                Your details are only sent when you tap “Send on WhatsApp”.
              </p>

              {messages.map((m) => <Bubble key={m.id} msg={m} />)}
              {typing && <Typing />}

              {/* Interactive widget for the current step */}
              <AnimatePresence mode="wait">
                {step && !typing && (
                  <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pt-1">
                    {step === 'room' && (
                      <div className="space-y-2">
                        {roomCategories.map((c) => {
                          const g = data.selection[c.id] || 0;
                          const on = g > 0;
                          return (
                            <div key={c.id} className={`rounded-xl bg-white p-2 pr-3 shadow-sm transition ${on ? 'ring-2 ring-[#0b5c46]' : 'ring-1 ring-black/5'}`}>
                              <div className="flex items-center gap-3">
                                <span className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                                  <Picture name={c.image} alt="" sizes="80px" className="contents" imgClassName="h-full w-full object-cover" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-semibold text-charcoal">{c.name}</span>
                                  <span className="block truncate text-xs text-charcoal/55">{c.blurb}</span>
                                  <span className="mt-1 block text-sm font-semibold text-[#0b5c46]">{inr(c.perPerson)} <span className="text-xs font-normal text-charcoal/55">/ person / night</span></span>
                                </span>
                                {!on && (
                                  <button onClick={() => setRoomGuests(c.id, 2)} aria-label={`Add ${c.name}`}
                                    className="rounded-full bg-[#0b5c46] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#094b39]">Add</button>
                                )}
                              </div>
                              {on && (
                                <div className="mt-2 flex items-center gap-2 border-t border-black/5 pt-2">
                                  <span className="text-xs text-charcoal/60">Guests</span>
                                  <button onClick={() => setRoomGuests(c.id, g - 1)} aria-label={`Fewer guests in ${c.name}`} className="ml-auto rounded-md bg-forest-50 p-1.5 text-[#0b5c46] hover:bg-forest-100"><Minus className="h-3.5 w-3.5" /></button>
                                  <span className="w-6 text-center text-sm font-semibold tabular-nums">{g}</span>
                                  <button onClick={() => setRoomGuests(c.id, g + 1)} aria-label={`More guests in ${c.name}`} className="rounded-md bg-forest-50 p-1.5 text-[#0b5c46] hover:bg-forest-100"><Plus className="h-3.5 w-3.5" /></button>
                                  <span className="w-24 text-right text-xs font-medium text-charcoal/70 tabular-nums">{inr(c.perPerson * g)}/night</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        <div className="flex items-center gap-3 rounded-xl bg-white p-2 pl-3 shadow-sm">
                          <span className="min-w-0 flex-1 text-xs text-charcoal/60">
                            {totalGuests ? (
                              <><span className="font-semibold text-charcoal">{totalGuests} guest{totalGuests > 1 ? 's' : ''}</span> · {inr(roomCategories.reduce((a, c) => a + c.perPerson * (data.selection[c.id] || 0), 0))} per night</>
                            ) : 'Add one or more rooms'}
                          </span>
                          <button onClick={confirmRooms} disabled={!totalGuests} className="rounded-lg bg-[#0b5c46] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094b39] disabled:opacity-40">Continue</button>
                        </div>
                        <p className="px-1 text-[11px] text-charcoal/55">Rates are for the room only; meals are extra. Tap − to 0 to remove a room.</p>
                      </div>
                    )}

                    {step === 'plan' && (
                      <Chips options={PLANS.map((p) => ({
                        key: p.id,
                        label: p.label,
                        hint: p.id === 'room' || !addOns.trekking.price ? null : `+${inr(addOns.trekking.price)}/person`,
                        onClick: () => choosePlan(p),
                      }))} />
                    )}

                    {step === 'campfire' && (
                      <Chips options={[
                        { key: 'y', label: 'Yes, add a campfire', hint: `+${inr(addOns.campfire.price)} ${addOnUnit(addOns.campfire)}`, onClick: () => chooseCampfire(true) },
                        { key: 'n', label: 'No, thanks', onClick: () => chooseCampfire(false) },
                      ]} />
                    )}

                    {step === 'meals' && (
                      <div className="space-y-2 rounded-xl bg-white/70 p-2 shadow-sm">
                        <MealPicker compact value={data.meals} onChange={(meals) => setData((d) => ({ ...d, meals }))} />
                        <button onClick={confirmMeals} className="w-full rounded-lg bg-[#0b5c46] py-2.5 text-sm font-semibold text-white hover:bg-[#094b39]">
                          {data.meals.length ? 'Continue' : 'Skip meals'}
                        </button>
                      </div>
                    )}

                    {step === 'dates' && (
                      <div className="space-y-2 rounded-xl bg-white p-3 shadow-sm">
                        <div className={`grid gap-2 ${data.plan === 'trekking' ? '' : 'grid-cols-2'}`}>
                          <DateField label={data.plan === 'trekking' ? 'Trekking date' : 'Check-in'} value={data.checkIn} min={todayISO()}
                            onChange={(v) => setData((d) => ({ ...d, checkIn: v, checkOut: d.checkOut && d.checkOut > v ? d.checkOut : addDays(v, 1) }))} />
                          {data.plan !== 'trekking' && (
                            <DateField label="Check-out" value={data.checkOut} min={data.checkIn ? addDays(data.checkIn, 1) : addDays(todayISO(), 1)}
                              onChange={(v) => setData((d) => ({ ...d, checkOut: v }))} />
                          )}
                        </div>
                        {data.plan !== 'trekking' && nights > 0 && (
                          <p className="text-xs text-charcoal/60">{nights} night{nights > 1 ? 's' : ''} · estimated {inr(quote.total)}</p>
                        )}
                        <button onClick={confirmDates} className="w-full rounded-lg bg-[#0b5c46] py-2.5 text-sm font-semibold text-white hover:bg-[#094b39]">Continue</button>
                      </div>
                    )}

                    {step === 'notes' && (
                      <Chips options={[{ key: 'skip', label: 'Skip', onClick: () => finishNotes('') }]} />
                    )}

                    {step === 'summary' && (
                      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
                        <div className="bg-forest-50 px-4 py-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#0b5c46]">Booking summary</p>
                        </div>
                        <dl className="space-y-1.5 px-4 py-3 text-[13px]">
                          <Row k="Name" v={data.name} />
                          <Row k="Phone" v={data.phone} />
                          <Row k="Package" v={PLANS.find((p) => p.id === data.plan)?.label} />
                          {data.plan !== 'trekking' && <Row k="Rooms" v={describeSelection(data.selection)} />}
                          <Row k="Guests" v={totalGuests} />
                          {data.plan !== 'trekking'
                            ? <Row k="Dates" v={`${fmtDate(data.checkIn)} → ${fmtDate(data.checkOut)} · ${nights}N`} />
                            : <Row k="Trek date" v={fmtDate(data.checkIn)} />}
                          {data.plan !== 'trekking' && <Row k="Campfire" v={data.campfire ? 'Yes' : 'No'} />}
                          {data.plan !== 'trekking' && <Row k="Meals" v={describeMeals(data.meals) || 'None'} />}
                          {data.notes && <Row k="Notes" v={data.notes} />}
                        </dl>
                        <div className="border-t border-black/5 px-4 py-3 text-[13px]">
                          {quote.lines.map((l) => (
                            <div key={l.label} className="flex justify-between gap-3 py-0.5">
                              <span className="text-charcoal/70">{l.label} <span className="block text-[11px] text-charcoal/45">{l.detail}</span></span>
                              <span className="font-medium tabular-nums">{inr(l.amount)}</span>
                            </div>
                          ))}
                          {quote.total > 0 && (
                            <div className="mt-2 flex justify-between border-t border-dashed border-black/10 pt-2 text-[15px] font-bold text-[#0b5c46]">
                              <span>Estimated total</span><span className="tabular-nums">{inr(quote.total)}</span>
                            </div>
                          )}
                          <p className="mt-1 text-[11px] text-charcoal/50">
                            {data.plan !== 'trekking' ? 'Room only; meal charges are extra. ' : ''}Final price confirmed on WhatsApp.
                          </p>
                        </div>
                        <div className="space-y-2 p-3 pt-0">
                          <button onClick={send} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1f8a4c] py-3 text-sm font-semibold text-white hover:bg-[#17703d]">
                            <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
                          </button>
                          <button onClick={start} className="w-full rounded-lg py-2 text-xs font-semibold text-charcoal/60 hover:text-charcoal">Start over</button>
                        </div>
                      </div>
                    )}

                    {step === 'done' && (
                      <Chips options={[
                        { key: 'again', label: 'Start a new booking', onClick: start },
                        ...(telUrl() ? [{ key: 'call', label: 'Call us instead', onClick: () => { window.location.href = telUrl(); } }] : []),
                      ]} />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Input bar */}
            <form onSubmit={submitText} className="border-t border-black/5 bg-[#f0f2f5] px-3 py-2.5">
              {error && <p role="alert" className="mb-1.5 flex items-center gap-1 px-2 text-xs text-red-600"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}</p>}
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const keep = (w) => setError((cur) => w ?? (TRANSIENT_WARNINGS.has(cur) ? cur : ''));
                    if (step === 'name') {
                      setInput(cleanName(raw));
                      keep(nameHasInvalid(raw) ? NAME_ERROR : undefined);
                    } else if (step === 'phone') {
                      const typedExtra = raw.replace(/\D/g, '').length > PHONE_DIGITS && input.length === PHONE_DIGITS;
                      if (!typedExtra) setInput(cleanPhone(raw));
                      keep(/[^\d\s+()-]/.test(raw) ? PHONE_LETTERS_ERROR : typedExtra ? PHONE_MAX_ERROR : undefined);
                    } else { setInput(raw); setError(''); }
                  }}
                  disabled={!TEXT_STEPS[step]}
                  type={step === 'phone' ? 'tel' : 'text'}
                  inputMode={step === 'phone' ? 'numeric' : 'text'}
                  maxLength={step === 'name' ? 60 : step === 'notes' ? 500 : undefined}
                  autoComplete={step === 'phone' ? 'tel-national' : step === 'name' ? 'name' : 'off'}
                  placeholder={TEXT_STEPS[step] ?? (typing ? 'Assistant is typing…' : 'Choose an option above')}
                  aria-label="Message"
                  className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-sm outline-none placeholder:text-charcoal/40 disabled:bg-white/60"
                />
                <button type="submit" disabled={!TEXT_STEPS[step] || !input.trim()} aria-label="Send"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b5c46] text-white transition disabled:opacity-40">
                  <SendHorizontal className="h-4 w-4" />
                </button>
              </div>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-charcoal/50 hover:text-[#0b5c46]">
                  <WhatsAppIcon className="h-3 w-3" /> Prefer to chat directly? Open WhatsApp
                </a>
              )}
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function Bubble({ msg }) {
  const bot = msg.from === 'bot';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25 }}
      className={`flex ${bot ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`max-w-[85%] rounded-xl px-3 py-2 text-[14px] leading-snug text-charcoal shadow-sm ${bot ? 'rounded-tl-sm bg-white' : 'rounded-tr-sm bg-[#d9fdd3]'}`}>
        <span className="whitespace-pre-line">{msg.text}</span>
        <span className="float-right mt-1.5 ml-3 flex items-center gap-1 text-[10px] text-charcoal/45">
          {msg.time}
          {!bot && <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" />}
        </span>
      </div>
    </motion.div>
  );
}

function Typing() {
  return (
    <div className="flex justify-start">
      <div className="flex gap-1 rounded-xl rounded-tl-sm bg-white px-4 py-3 shadow-sm" aria-label="Assistant is typing">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-2 w-2 rounded-full bg-charcoal/35"
            animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
        ))}
      </div>
    </div>
  );
}

function Chips({ options }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {options.map((o) => (
        <button key={o.key} onClick={o.onClick}
          className="rounded-full border border-[#0b5c46]/25 bg-white px-4 py-2 text-sm font-medium text-[#0b5c46] shadow-sm transition hover:bg-[#0b5c46] hover:text-white">
          {o.label}
          {o.hint && <span className="ml-1.5 text-xs opacity-70">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function DateField({ label, value, min, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal/55">
        <CalendarDays className="h-3 w-3" /> {label}
      </span>
      <input type="date" value={value} min={min} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-black/10 px-2.5 py-2 text-sm outline-none focus:border-[#0b5c46]" />
    </label>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 shrink-0 text-charcoal/50">{k}</dt>
      <dd className="min-w-0 flex-1 font-medium break-words text-charcoal">{v}</dd>
    </div>
  );
}
