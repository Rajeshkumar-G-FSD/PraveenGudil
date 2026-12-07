import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BedDouble, CalendarCheck, ChevronLeft, ChevronRight, Expand, Users, Check } from 'lucide-react';
import Picture from './Picture.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useSwipe from '../hooks/useSwipe.js';
import { whatsappUrl } from '../data/helpers.js';
import { categoryById, fromPrice, inr, openAssistant } from '../data/booking.js';
import { Fold, Subtitle } from './AnimatedText.jsx';

const ease = [0.22, 1, 0.36, 1];

/** Photos slide in from the right on "next" and from the left on "previous". */
const photoSlide = {
  enter: (dir) => ({ x: dir >= 0 ? '100%' : '-100%' }),
  center: { x: 0 },
  exit: (dir) => ({ x: dir >= 0 ? '-100%' : '100%' }),
};

export default function RoomCard({ room, index = 0, onOpenGallery, onCheckAvailability }) {
  const [[i, dir], setPhoto] = useState([0, 0]);
  const n = room.images.length;
  const next = () => setPhoto(([x]) => [(x + 1) % n, 1]);
  const prev = () => setPhoto(([x]) => [(x - 1 + n) % n, -1]);
  const setI = (j) => setPhoto(([x]) => [j, j >= x ? 1 : -1]);
  // Cards alternate: even ones slide in from the left, odd ones from the right
  const fromLeft = index % 2 === 0;
  const swipe = useSwipe({ onNext: next, onPrev: prev, axis: 'x' });
  const wa = whatsappUrl();
  const category = categoryById(room.category);

  return (
    <motion.article
      initial={{ opacity: 0, x: fromLeft ? -180 : 180, rotate: fromLeft ? -3 : 3 }}
      whileInView={{ opacity: 1, x: 0, rotate: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 1.2, ease: [0.33, 1, 0.68, 1], delay: (index % 3) * 0.1 }}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-sm ring-1 ring-forest-900/5 transition-shadow duration-500 hover:shadow-2xl hover:shadow-forest-950/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-forest-100" {...swipe}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.button
            key={room.images[i]}
            type="button"
            onClick={() => onOpenGallery(room, i)}
            className="absolute inset-0 block h-full w-full cursor-zoom-in"
            custom={dir}
            variants={photoSlide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.6, ease }}
            aria-label={`Open ${room.name} photos in full screen`}
          >
            <Picture name={room.images[i]} alt={`${room.name} – photo ${i + 1}`} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
              className="contents" imgClassName="h-full w-full object-cover transition-transform duration-[1.2s] ease-cinematic group-hover:scale-105" />
          </motion.button>
        </AnimatePresence>

        <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-black/40 p-2 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
          <Expand className="h-4 w-4" />
        </span>

        {n > 1 && (
          <>
            <button onClick={prev} aria-label="Previous photo" className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-white/85 p-2 text-forest-900 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={next} aria-label="Next photo" className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white/85 p-2 text-forest-900 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100">
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {room.images.map((img, j) => (
                <button key={img} onClick={() => setI(j)} aria-label={`Photo ${j + 1}`}
                  className={`h-1.5 rounded-full transition-all ${j === i ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-display text-2xl font-medium text-forest-950 sm:text-[1.7rem]"><Fold text={room.name} /></h3>
        <p className="mt-1 text-sm">
          {category ? (
            <>
              {category.units.some((u) => u.price !== fromPrice(category)) && <span className="text-charcoal/55">from </span>}
              <span className="font-display text-2xl font-medium text-forest-800"><Fold text={inr(fromPrice(category))} /></span>{' '}
              <span className="text-charcoal/55">per room / night</span>
            </>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-600">Price on request</span>
          )}
        </p>
        {category && (
          <p className="mt-1 text-xs font-medium text-forest-600"><Fold text="Room only · meals available on request" /></p>
        )}
        <Subtitle text={room.summary} className="mt-3 text-sm leading-relaxed text-charcoal/65" />

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-charcoal/75">
          {room.guests != null && (
            <span className="flex items-center gap-2"><Users className="h-4 w-4 text-forest-600" /> Up to {room.guests} guests</span>
          )}
          {room.bed && <span className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-forest-600" /> {room.bed}</span>}
        </div>

        {room.facilities?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {room.facilities.map((f) => (
              <li key={f} className="flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-xs text-forest-800">
                <Check className="h-3 w-3" /> {f}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <button onClick={() => onCheckAvailability(room)} className="btn-primary flex-1 px-4">
            <CalendarCheck className="h-4 w-4" /> Check Availability
          </button>
          {wa && (
            <button type="button" onClick={() => openAssistant({ categoryId: room.category })} className="btn-whatsapp px-4" aria-label={`Book ${room.name} on WhatsApp`}>
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
