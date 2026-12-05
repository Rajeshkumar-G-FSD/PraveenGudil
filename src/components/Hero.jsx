import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Picture from './Picture.jsx';
import useSwipe from '../hooks/useSwipe.js';
import { heroSlides, property } from '../data/siteConfig.js';
import { hasImage, imageUrl } from '../data/helpers.js';

const AUTOPLAY_MS = 6000;
const ease = [0.22, 1, 0.36, 1];

const slides = heroSlides.filter((s) => hasImage(s.image));
const N = slides.length;

/** Signed shortest distance from the active slide to slide i around the wheel. */
const ringOffset = (i, active) => {
  let k = (i - active + N) % N;
  if (k > N / 2) k -= N;
  return k;
};

/*
 * Wheel geometry: the active circle sits in the middle, furthest right;
 * the others curve away up and down to the left (an arc bulging right).
 * Index = distance from the active circle.
 */
const ARC_X = [0, -34, -112, -190];
const ARC_Y = [0, 176, 330, 450];
const ACTIVE_SIZE = 184;
const SIZE = 138;

export default function Hero({ ready }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const wheelRef = useRef(null);
  const wheelLock = useRef(0);

  const go = useCallback((i) => setActive(((i % N) + N) % N), []);
  const next = useCallback(() => setActive((a) => (a + 1) % N), []);
  const prev = useCallback(() => setActive((a) => (a - 1 + N) % N), []);

  // Autoplay every 6 s; restarts after every manual change
  useEffect(() => {
    if (paused || !ready) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, paused, ready, next]);

  // Mouse wheel over the circles (non-passive so the page doesn't scroll)
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLock.current < 700 || Math.abs(e.deltaY) < 8) return;
      wheelLock.current = now;
      e.deltaY > 0 ? next() : prev();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [next, prev]);

  // Preload the next background
  useEffect(() => {
    const img = new Image();
    img.src = imageUrl(slides[(active + 1) % N].image, 1600);
  }, [active]);

  const swipe = useSwipe({ onNext: next, onPrev: prev, axis: 'x' });
  const wheelSwipe = useSwipe({ onNext: next, onPrev: prev, axis: 'y' });

  // Scroll parallax
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%']);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const slide = slides[active];

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-forest-950"
      aria-roledescription="carousel"
      aria-label="Discover Praveen Gudil Cottage"
      {...swipe}
    >
      <h1 className="sr-only">
        {property.fullName}, a family cottage in Coonoor near Coonoor Railway Station, The Nilgiris
      </h1>

      {/* ── Full-screen background: crossfade + slow cinematic zoom ── */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: reduce ? 1 : 1.12 }}
            animate={{ opacity: 1, scale: reduce ? 1 : 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.4, ease: 'easeInOut' }, scale: { duration: 7.5, ease: 'linear' } }}
          >
            <Picture
              name={slide.image}
              alt={`${slide.name}: ${slide.type}`}
              sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
              priority={active === 0}
              className="contents"
              imgClassName="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Soft gradients only where text sits (nav on top, labels on the right) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[55%] bg-gradient-to-l from-black/35 via-black/10 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/50 to-transparent md:hidden" />

      {/* ── Desktop: curved wheel of category circles ── */}
      <motion.div
        ref={wheelRef}
        style={{ opacity: fade }}
        className="absolute inset-y-0 right-0 z-10 hidden w-[620px] md:block"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        {...wheelSwipe}
      >
        <div className="absolute top-1/2 right-[150px] origin-right lg:right-[195px] [@media(max-height:960px)]:scale-[0.86] [@media(max-height:800px)]:scale-[0.74] [@media(max-height:700px)]:scale-[0.64]">
          {slides.map((s, i) => {
            const k = ringOffset(i, active);
            const a = Math.min(Math.abs(k), 3);
            const isActive = k === 0;
            const size = isActive ? ACTIVE_SIZE : SIZE;
            return (
              <motion.button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${s.name}`}
                aria-current={isActive}
                className="group absolute top-0 right-0 flex -translate-y-1/2 translate-x-1/2 items-center justify-center"
                style={{ width: ACTIVE_SIZE, height: ACTIVE_SIZE, zIndex: 10 - a }}
                initial={false}
                animate={{ x: ARC_X[a], y: Math.sign(k) * ARC_Y[a], opacity: a > 2 ? 0 : 1 }}
                transition={{ duration: 0.9, ease }}
              >
                <motion.span
                  className="relative block"
                  animate={{ width: size, height: size }}
                  transition={{ duration: 0.85, ease }}
                >
                  {/* translucent outer ring on the active circle */}
                  <motion.span
                    className="absolute -inset-[11px] rounded-full border-[9px] border-white/30 backdrop-blur-[2px]"
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, scale: isActive ? 1 : 0.9 }}
                    transition={{ duration: 0.6, ease }}
                  />
                  <span className="absolute inset-0 overflow-hidden rounded-full shadow-2xl shadow-black/40 ring-1 ring-white/25">
                    <Picture
                      name={s.image}
                      alt=""
                      sizes="220px"
                      className="contents"
                      imgClassName="h-full w-full object-cover transition-transform duration-700 ease-cinematic group-hover:scale-110"
                    />
                  </span>

                  {/* Label beside the circle */}
                  <span
                    className={`pointer-events-none absolute top-1/2 right-full flex -translate-y-1/2 flex-col items-end text-right whitespace-nowrap [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] ${
                      isActive ? 'mr-9' : 'mr-5'
                    }`}
                  >
                    <span className="font-script text-[1.7rem] leading-none text-white lg:text-[1.9rem]">{s.name}</span>
                    <span className="mt-1.5 text-[15px] font-medium text-white/90">{s.type}</span>
                  </span>
                </motion.span>
              </motion.button>
            );
          })}
        </div>

        {/* Vertical pagination dots */}
        <div
          className="absolute top-1/2 right-6 flex -translate-y-1/2 flex-col items-center gap-3.5 lg:right-12"
          role="tablist"
          aria-label="Choose a view"
        >
          {slides.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === active}
              aria-label={s.name}
              onClick={() => go(i)}
              className="flex h-4 w-4 items-center justify-center"
            >
              <motion.span
                className="block rounded-full bg-white"
                animate={{ width: i === active ? 12 : 8, height: i === active ? 12 : 8, opacity: i === active ? 1 : 0.5 }}
                transition={{ duration: 0.4, ease }}
              />
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Mobile: active label + circle strip ── */}
      <div
        className="absolute inset-x-0 bottom-6 z-10 md:hidden"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="mb-4 px-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease }}
            aria-live="polite"
          >
            <p className="font-script text-3xl text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.5)]">{slide.name}</p>
            <p className="mt-1 text-sm text-white/85">{slide.type}</p>
          </motion.div>
        </AnimatePresence>
        <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pr-20 pl-5 pb-1">
          {slides.map((s, i) => (
            <button key={s.id} onClick={() => go(i)} aria-label={`Show ${s.name}`} className="shrink-0 p-1">
              <motion.span
                className={`block overflow-hidden rounded-full ${
                  i === active ? 'ring-[5px] ring-white/40' : 'opacity-80 ring-1 ring-white/50'
                }`}
                animate={{ width: i === active ? 66 : 50, height: i === active ? 66 : 50 }}
                transition={{ duration: 0.5, ease }}
              >
                <Picture name={s.image} alt="" sizes="90px" className="contents" imgClassName="h-full w-full object-cover" />
              </motion.span>
            </button>
          ))}
        </div>
        <div className="mx-5 mt-3 h-px bg-white/20">
          <motion.div
            key={active}
            className="h-px bg-white"
            initial={{ width: '0%' }}
            animate={{ width: paused ? '0%' : '100%' }}
            transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
          />
        </div>
      </div>
    </section>
  );
}
