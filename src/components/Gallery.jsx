import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Images, Pause, Play } from 'lucide-react';
import Picture from './Picture.jsx';
import Lightbox from './Lightbox.jsx';
import useSwipe from '../hooks/useSwipe.js';
import { galleryCollections } from '../data/siteConfig.js';
import { hasImage } from '../data/helpers.js';

const AUTOPLAY_MS = 7000;
const ease = [0.22, 1, 0.36, 1];

const collections = galleryCollections
  .map((c) => ({ ...c, images: c.images.filter(hasImage) }))
  .filter((c) => c.images.length);
const N = collections.length;
// Keeps inner swipes (card row, lightbox) from also changing the collection
const stop = (e) => e.stopPropagation();

export default function Gallery() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [lightbox, setLightbox] = useState(null); // index within active collection
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { amount: 0.4 });

  const next = useCallback(() => setActive((a) => (a + 1) % N), []);
  const prev = useCallback(() => setActive((a) => (a - 1 + N) % N), []);
  const swipe = useSwipe({ onNext: next, onPrev: prev, axis: 'x' });

  // Autoplay while the section is visible, playing, and the lightbox is closed
  useEffect(() => {
    if (!playing || !inView || lightbox != null || reduce) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, playing, inView, lightbox, reduce, next]);

  const current = collections[active];
  // Cards show the collections that come after the active one
  const upcoming = Array.from({ length: N - 1 }, (_, i) => collections[(active + 1 + i) % N]);
  const lightboxImages = current.images.map((image, i) => ({ image, alt: `${current.name}, photo ${i + 1}` }));

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-charcoal py-24 text-white lg:py-20"
      aria-roledescription="carousel"
      aria-label="Photo gallery"
      {...swipe}
    >
      {/* ── Background: active collection cover ── */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current.id}
          className="absolute inset-0 -z-10"
          initial={{ opacity: 0, scale: reduce ? 1 : 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.1, ease: 'easeInOut' }, scale: { duration: 6, ease: 'linear' } }}
        >
          <Picture
            name={current.images[0]}
            alt=""
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
            className="contents"
            imgClassName="h-full w-full object-cover"
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-[#1b2228]/55" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

      <div className="container-x grid w-full items-center gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] lg:gap-10">
        {/* ── Left: featured collection ── */}
        <div className="max-w-xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.35em] text-white/60">Gallery</p>
          <AnimatePresence mode="wait">
            <motion.div key={current.id} initial="hidden" animate="show" exit="exit">
              <motion.span
                className="block h-[3px] w-9 bg-white"
                variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 }, exit: { opacity: 0 } }}
                style={{ originX: 0 }}
                transition={{ duration: 0.6, ease }}
              />
              <motion.p
                className="mt-6 text-xl font-light text-white/90 sm:text-2xl"
                variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 } }}
                transition={{ duration: 0.6, ease, delay: 0.05 }}
              >
                {current.location}
              </motion.p>
              <h2 className="mt-2 font-condensed text-[clamp(3.6rem,9vw,8rem)] leading-[0.9] font-semibold uppercase tracking-tight">
                {current.name.split(' ').map((word, i) => (
                  <span key={word + i} className="block overflow-hidden pb-1">
                    <motion.span
                      className="block"
                      variants={{ hidden: { y: '105%' }, show: { y: 0 }, exit: { y: '-105%' } }}
                      transition={{ duration: 0.8, ease, delay: 0.1 + i * 0.08 }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </h2>
              <motion.p
                className="mt-6 max-w-md text-sm leading-7 text-white/80"
                variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0 } }}
                transition={{ duration: 0.6, ease, delay: 0.25 }}
              >
                {current.description}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-9 flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-sun text-white shadow-lg shadow-black/30 transition hover:scale-110"
            >
              {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
            </button>
            <button
              type="button"
              onClick={() => setLightbox(0)}
              className="flex h-12 items-center gap-2 rounded-full border border-white/70 px-8 text-[11px] font-semibold uppercase tracking-[0.15em] transition hover:border-white hover:bg-white hover:text-charcoal"
            >
              <Images className="h-4 w-4" />
              Explore {current.name}
              <span className="text-white/60">({current.images.length})</span>
            </button>
          </div>
        </div>

        {/* ── Right: upcoming collection cards + controls ── */}
        <div className="min-w-0 lg:-mr-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          <div onTouchStart={stop} onTouchEnd={stop} className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:gap-7 lg:overflow-visible lg:px-0">
            <AnimatePresence mode="popLayout" initial={false}>
              {upcoming.map((c) => (
                <motion.button
                  key={c.id}
                  layout
                  type="button"
                  onClick={() => setActive(collections.indexOf(c))}
                  initial={{ opacity: 0, x: 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.35 } }}
                  transition={{ duration: 0.8, ease }}
                  whileHover={{ y: -10 }}
                  aria-label={`Open ${c.name} gallery`}
                  className="group relative h-[300px] w-[200px] shrink-0 overflow-hidden rounded-2xl text-left shadow-2xl shadow-black/40 sm:h-[340px] sm:w-[220px] lg:h-[370px] lg:w-[240px]"
                >
                  <Picture
                    name={c.images[0]}
                    alt=""
                    sizes="260px"
                    className="contents"
                    imgClassName="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-cinematic group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-5">
                    <span className="block h-0.5 w-4 bg-white transition-all duration-500 group-hover:w-8" />
                    <span className="mt-3 block text-[13px] text-white/90">{c.location}</span>
                    <span className="mt-1.5 block font-condensed text-[1.9rem] leading-[1.02] font-medium uppercase">
                      {c.name.split(' ').map((w, i) => <span key={i} className="block">{w}</span>)}
                    </span>
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center gap-5 lg:pr-[max(3rem,calc((100vw-80rem)/2+3rem))]">
            {[
              { label: 'Previous collection', onClick: prev, Icon: ArrowLeft },
              { label: 'Next collection', onClick: next, Icon: ArrowRight },
            ].map(({ label, onClick, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                aria-label={label}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/60 transition hover:border-white hover:bg-white hover:text-charcoal sm:h-[4.5rem] sm:w-[4.5rem]"
              >
                <Icon className="h-5 w-5" />
              </button>
            ))}
            <div className="relative ml-3 h-0.5 flex-1 rounded-full bg-white/25">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-sun"
                initial={false}
                animate={{ width: `${((active + 1) / N) * 100}%` }}
                transition={{ duration: 0.8, ease }}
              />
            </div>
            <span className="font-condensed text-3xl font-medium tabular-nums sm:text-4xl" aria-live="polite">
              {String(active + 1).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      <div onTouchStart={stop} onTouchEnd={stop}>
        <Lightbox images={lightboxImages} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
      </div>
    </section>
  );
}
