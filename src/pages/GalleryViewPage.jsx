import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Hand, LayoutGrid } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import InfiniteMenu from '../components/InfiniteMenu.jsx';
import Lightbox from '../components/Lightbox.jsx';
import { galleryCollections, property } from '../data/siteConfig.js';
import { galleryPhotos } from '../data/galleryPhotos.js';

const BASE = import.meta.env.BASE_URL;
const ease = [0.22, 1, 0.36, 1];

/** /galleryview — full-screen 3D photo sphere of every cottage photo. */
export default function GalleryViewPage() {
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState(null); // index within `items`

  useEffect(() => {
    document.title = `Gallery View | ${property.fullName}, Coonoor`;
  }, []);

  // New array only when the filter changes, so the sphere reloads just then
  const items = useMemo(
    () => (filter === 'all' ? galleryPhotos : galleryPhotos.filter((p) => p.collectionId === filter)),
    [filter],
  );
  const lightboxImages = items.map((p) => ({ image: p.name, alt: p.title }));

  return (
    <>
      <Navbar page="galleryview" />
      <main className="relative flex h-[100svh] min-h-[560px] flex-col overflow-hidden bg-[#0b0a0d] pt-20 text-white">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease }}
          className="container-x relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3"
        >
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter photos">
            {[{ id: 'all', name: 'All photos' }, ...galleryCollections].map((c) => (
              <button key={c.id} type="button" onClick={() => setFilter(c.id)} aria-pressed={filter === c.id}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  filter === c.id ? 'border-white bg-white text-forest-950' : 'border-white/20 text-white/75 hover:border-white/60 hover:text-white'}`}>
                {c.name}
              </button>
            ))}
          </div>
          <p className="hidden items-center gap-2 text-xs text-white/50 lg:flex">
            <Hand className="h-4 w-4" /> Drag to spin · tap a photo to bring it forward · tap the arrow for full screen
          </p>
        </motion.div>

        <div className="gallery-sphere relative min-h-0 flex-1">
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
            onItemClick={(photo) => setLightbox(Math.max(0, items.findIndex((p) => p.name === photo.name)))}
          />
        </div>

        <a href={`${BASE}gallery`}
          className="absolute bottom-5 left-5 z-10 hidden items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-xs font-medium text-white/80 backdrop-blur transition hover:border-white/60 hover:text-white sm:left-8 sm:inline-flex">
          <LayoutGrid className="h-4 w-4" /> All photos as a grid
        </a>
      </main>

      <Lightbox images={lightboxImages} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
    </>
  );
}
