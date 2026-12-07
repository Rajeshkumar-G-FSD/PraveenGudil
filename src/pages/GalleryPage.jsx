import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ChevronRight, Expand, Hand, Images } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Picture from '../components/Picture.jsx';
import InfiniteMenu from '../components/InfiniteMenu.jsx';
import Lightbox from '../components/Lightbox.jsx';
import Footer from '../components/Footer.jsx';
import ScrollToTop from '../components/ScrollToTop.jsx';
import FloatingContact from '../components/FloatingContact.jsx';
import BookingAssistant from '../components/BookingAssistant.jsx';
import { Fold, Heading, Subtitle } from '../components/AnimatedText.jsx';
import { galleryCollections, property } from '../data/siteConfig.js';
import { galleryPhotos } from '../data/galleryPhotos.js';

const BASE = import.meta.env.BASE_URL;
const ease = [0.22, 1, 0.36, 1];

/** /gallery — every cottage photo on a spinning 3D sphere, plus a photo grid. */
export default function GalleryPage() {
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState(null); // { list, index }

  useEffect(() => {
    document.title = `Photo Gallery | ${property.fullName}, Coonoor`;
    window.scrollTo(0, 0);
  }, []);

  // New array only when the filter changes, so the sphere reloads just then
  const items = useMemo(
    () => (filter === 'all' ? galleryPhotos : galleryPhotos.filter((p) => p.collectionId === filter)),
    [filter],
  );
  const view = (list, photo) => setLightbox({ list, index: Math.max(0, list.findIndex((p) => p.name === photo.name)) });
  const lightboxImages = (lightbox?.list ?? []).map((p) => ({ image: p.name, alt: p.title }));

  return (
    <>
      <Navbar page="gallery" />
      <main>
        {/* ── Hero: the cottage's main view ── */}
        <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-forest-950 text-white">
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.18, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 2.4, ease }}
          >
            <Picture name={property.heroImage} alt={`${property.fullName} — main view`} sizes="100vw" priority
              className="contents" imgClassName="h-full w-full object-cover" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/45 to-forest-950/20" />

          <div className="container-x relative pb-20 pt-40 sm:pb-24">
            <motion.nav aria-label="Breadcrumb" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8, ease }}
              className="mb-6 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.3em] text-white/60">
              <a href={BASE} className="hover:text-white">Home</a>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white">Gallery</span>
            </motion.nav>
            <p className="eyebrow text-forest-300"><Fold text="Photo gallery" trigger="mount" /></p>
            <Heading as="h1" text={property.fullName} className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] sm:text-7xl lg:text-8xl" />
            <Subtitle
              text="A cottage among the tea estates of Coonoor. Spin through every room, view and corner of the cottage."
              className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75"
            />
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8, ease }}
              className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#photo-sphere" className="btn bg-white text-forest-900 hover:bg-forest-100">
                <Images className="h-4 w-4" /> Explore the photos
              </a>
              <span className="text-sm text-white/60">{galleryPhotos.length} photos · {galleryCollections.length} collections</span>
            </motion.div>
          </div>

          <motion.a href="#photo-sphere" aria-label="Scroll to the photos"
            className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-white/60 hover:text-white sm:block"
            animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.2 }}>
            <ArrowDown className="h-5 w-5" />
          </motion.a>
        </section>

        {/* ── 3D photo sphere ── */}
        <section id="photo-sphere" className="relative scroll-mt-16 bg-[#0b0a0d] pt-20 text-white sm:pt-24">
          <div className="container-x">
            <p className="eyebrow text-forest-300"><Fold text="Spin the cottage" /></p>
            <Heading text="Every corner, in one sphere" className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl" />
            <p className="mt-4 flex items-center gap-2 text-sm text-white/55">
              <Hand className="h-4 w-4" /> Drag to spin · tap a photo to bring it forward · tap the arrow to view it full screen
            </p>
            <a href={`${BASE}galleryview`} className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-white/80 underline-offset-4 hover:text-white hover:underline">
              <Expand className="h-4 w-4" /> Open the full-screen view
            </a>
            <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter photos">
              {[{ id: 'all', name: 'All photos' }, ...galleryCollections].map((c) => (
                <button key={c.id} type="button" onClick={() => setFilter(c.id)} aria-pressed={filter === c.id}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    filter === c.id ? 'border-white bg-white text-forest-950' : 'border-white/20 text-white/75 hover:border-white/60 hover:text-white'}`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="gallery-sphere relative mt-6 h-[min(82svh,760px)] min-h-[480px]">
            <InfiniteMenu
              items={items}
              count={160}
              tileSize={0.63}
              roundness={0.2}
              zoom={1.65}
              pullBack={1}
              stretch={0.6}
              inertia={0.6}
              autoplay={3}
              grayscale
              dim={0.5}
              intro
              showInfo
              theme="dark"
              accentColor="#ffffff"
              onItemClick={(photo) => view(items, photo)}
            />
          </div>
        </section>

        {/* ── All photos as a grid (also for devices without 3D support) ── */}
        <section className="section-y bg-ivory">
          <div className="container-x">
            <p className="eyebrow"><Fold text="All photos" /></p>
            <Heading text="Browse the collection" className="mt-4 font-display text-4xl leading-[1.05] text-forest-900 sm:text-5xl" />
            <div className="mt-10 columns-2 gap-4 sm:columns-3 lg:columns-4">
              {galleryPhotos.map((p, i) => (
                <motion.button
                  key={p.name}
                  type="button"
                  onClick={() => view(galleryPhotos, p)}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: '-40px' }}
                  transition={{ duration: 0.7, delay: (i % 4) * 0.06, ease }}
                  className="group relative mb-4 block w-full overflow-hidden rounded-2xl text-left"
                  aria-label={`View ${p.title}`}
                >
                  <Picture name={p.name} alt={p.title} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" reveal
                    className="contents" imgClassName="w-full transition duration-700 group-hover:scale-105" />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-sm font-medium text-white opacity-0 transition group-hover:opacity-100">
                    {p.title}
                  </span>
                </motion.button>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap gap-3">
              <a href={`${BASE}#rooms`} className="btn-primary">See rooms & prices</a>
              <a href={`${BASE}#booking`} className="btn-outline">Book your stay</a>
            </div>
          </div>
        </section>
      </main>
      <Footer page="gallery" />
      <ScrollToTop />
      <FloatingContact />
      <BookingAssistant />

      <Lightbox
        images={lightboxImages}
        index={lightbox?.index ?? null}
        onClose={() => setLightbox(null)}
        onChange={(index) => setLightbox((l) => ({ ...l, index }))}
      />
    </>
  );
}
