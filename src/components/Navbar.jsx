import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import useScrolled from '../hooks/useScrolled.js';
import useLockBody from '../hooks/useLockBody.js';
import useActiveSection from '../hooks/useActiveSection.js';
import { property } from '../data/siteConfig.js';
import Logo from './Logo.jsx';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'explore-coonoor', label: 'Explore Coonoor' },
  { id: 'explore-ooty', label: 'Explore Ooty' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
];
const IDS = [...NAV_ITEMS.map((n) => n.id), 'booking'];
const BASE = import.meta.env.BASE_URL;

/**
 * page: 'home' (links scroll to sections) or 'gallery' (the /gallery page:
 * links go back to the home page sections, "Gallery" stays on /gallery).
 */
export const linkFor = (page, id) => (page === 'home' ? `#${id}` : id === 'gallery' ? `${BASE}gallery` : `${BASE}#${id}`);

export default function Navbar({ page = 'home' }) {
  const scrolled = useScrolled(60);
  const [open, setOpen] = useState(false);
  const spied = useActiveSection(IDS);
  const active = page === 'home' ? spied : 'gallery';
  useLockBody(open);

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-cinematic ${
          scrolled ? 'bg-forest-950/90 py-3 shadow-lg shadow-black/10 backdrop-blur-xl' : 'bg-transparent py-5'
        }`}
      >
        <nav className="container-x flex items-center justify-between gap-6" aria-label="Main">
          <a href={linkFor(page, 'home')} className="group flex items-center gap-3 text-white" aria-label={`${property.name} home`}>
            <Logo size={52} alt="" className={`shadow-lg shadow-black/25 transition-all duration-500 group-hover:scale-105 ${scrolled ? '!h-11 !w-11' : ''}`} />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[1.6rem] font-semibold tracking-wide sm:text-[1.75rem]">{property.name}</span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.42em] text-white/60">Cottage · Coonoor</span>
            </span>
          </a>

          <ul className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={linkFor(page, item.id)}
                  className={`relative rounded-full px-3 py-2 text-[13px] font-medium tracking-wide transition-colors ${
                    active === item.id ? 'text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.label}
                  {active === item.id && (
                    <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-white" />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <a href={linkFor(page, 'booking')} className="btn hidden bg-white px-5 py-2.5 text-forest-900 hover:bg-forest-100 sm:inline-flex">
              Book Now
            </a>
            <button
              onClick={() => setOpen(true)}
              className="rounded-full p-2 text-white transition hover:bg-white/10 xl:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-forest-950 xl:hidden"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x flex items-center justify-between py-5">
              <span className="flex items-center gap-3 font-display text-2xl text-white"><Logo size={44} alt="" /> {property.name}</span>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-white hover:bg-white/10" aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <motion.ul
              className="container-x mt-6 flex flex-1 flex-col gap-1 overflow-y-auto"
              initial="hidden" animate="show"
              variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.25 } } }}
            >
              {[...NAV_ITEMS, { id: 'booking', label: 'Book Now' }].map((item) => (
                <motion.li key={item.id} variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0 } }}>
                  <a
                    href={linkFor(page, item.id)}
                    onClick={() => setOpen(false)}
                    className={`block border-b border-white/10 py-4 font-display text-3xl transition ${
                      active === item.id ? 'text-white' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
            <p className="container-x py-8 text-xs uppercase tracking-[0.35em] text-forest-300">Coonoor · The Nilgiris</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
