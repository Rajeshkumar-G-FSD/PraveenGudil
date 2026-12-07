import { useState } from 'react';
import { LockKeyhole, Mail, MapPin, Phone, ScrollText } from 'lucide-react';
import { NAV_ITEMS, linkFor } from './Navbar.jsx';
import Logo from './Logo.jsx';
import TermsModal from './TermsModal.jsx';
import { contact, coonoorDestinations, ootyDestinations, property } from '../data/siteConfig.js';
import { Fold } from './AnimatedText.jsx';
import { cottageDirectionsUrl, fullAddress, telUrl } from '../data/helpers.js';

export default function Footer({ page = 'home' }) {
  const [termsOpen, setTermsOpen] = useState(false);
  return (
    <footer className="bg-forest-950 pt-20 pb-10 text-white/70">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <Logo size={96} className="mb-5" />
            <p className="font-display text-3xl text-white"><Fold text={property.name} /></p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.4em] text-forest-300"><Fold text="Cottage · Coonoor" /></p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">{property.tagline}. A peaceful base for exploring Coonoor, Ooty and the Nilgiris.</p>
          </div>
          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white"><Fold text="Explore" /></p>
            <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
              {NAV_ITEMS.map((n) => <li key={n.id}><a href={linkFor(page, n.id)} className="transition hover:text-white">{n.label}</a></li>)}
              <li><a href={linkFor(page, 'booking')} className="transition hover:text-white">Book Now</a></li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white"><Fold text="Contact" /></p>
            <ul className="mt-5 space-y-3 text-sm">
              <li><a href={cottageDirectionsUrl()} target="_blank" rel="noopener noreferrer" className="flex gap-3 leading-relaxed hover:text-white"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-300" /> {fullAddress()}</a></li>
              {contact.phone && <li><a href={telUrl()} className="flex gap-3 hover:text-white"><Phone className="h-4 w-4 text-forest-300" /> {contact.phone}</a></li>}
              {contact.email && <li><a href={`mailto:${contact.email}`} className="flex gap-3 hover:text-white"><Mail className="h-4 w-4 text-forest-300" /> {contact.email}</a></li>}
            </ul>
          </div>
        </div>
        <details className="group mt-14 border-t border-white/10 pt-6 text-xs">
          <summary className="cursor-pointer list-none text-white/60 transition hover:text-white">
            Destination photo credits <span className="inline-block transition group-open:rotate-180">▾</span>
          </summary>
          <ul className="mt-4 grid gap-x-8 gap-y-1.5 text-white/50 sm:grid-cols-2 lg:grid-cols-3">
            {[...coonoorDestinations, ...ootyDestinations].filter((d) => d.credit).map((d) => (
              <li key={d.id}>
                {d.name}:{' '}
                <a href={d.credit.source} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-white">
                  {d.credit.author}
                </a>{' '}
                ({d.credit.license})
              </li>
            ))}
          </ul>
          <p className="mt-3 text-white/40">Photos from Wikimedia Commons, used under their Creative Commons / public-domain licences.</p>
        </details>
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-8 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} {property.fullName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>Coonoor · The Nilgiris · Tamil Nadu</p>
            <button type="button" onClick={() => setTermsOpen(true)} className="inline-flex items-center gap-1.5 text-white/60 transition hover:text-white">
              <ScrollText className="h-3.5 w-3.5" /> Terms & Conditions
            </button>
            <a href={`${import.meta.env.BASE_URL}admin`} rel="nofollow" className="inline-flex items-center gap-1.5 text-white/60 transition hover:text-white">
              <LockKeyhole className="h-3.5 w-3.5" /> Admin login
            </a>
          </div>
        </div>
      </div>
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </footer>
  );
}
