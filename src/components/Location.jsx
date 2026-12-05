import { MapPin, Navigation, Phone, TrainFront } from 'lucide-react';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import { Fold, Heading } from './AnimatedText.jsx';
import { contact, coonoorDestinations, location, ootyDestinations, property } from '../data/siteConfig.js';
import { cottageDirectionsUrl, directionsUrl, formatDistance, fullAddress, mapEmbedUrl, telUrl } from '../data/helpers.js';

function NearbyList({ title, items, region }) {
  return (
    <div>
      <Heading as="h3" text={title} className="font-display text-2xl text-forest-950" />
      <ul className="mt-4 divide-y divide-forest-900/10">
        {items.map((d) => (
          <li key={d.id}>
            <a href={directionsUrl(d.name, region)} target="_blank" rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 py-3 text-sm">
              <span className="text-charcoal/80 transition group-hover:text-forest-700">{d.name}</span>
              <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-forest-700 tabular-nums">
                {formatDistance(d.distanceKm)}
                <Navigation className="h-3.5 w-3.5 text-forest-600 opacity-0 transition group-hover:opacity-100" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Location() {
  const station = location.railwayStation;

  return (
    <section id="contact" className="section-y bg-ivory">
      <div className="container-x">
        <SectionHeading eyebrow="Location & contact" title="Find us in Coonoor"
          intro="Tucked into the hills, yet minutes from the station and town — the perfect base for exploring Coonoor and Ooty." />

        <div className="grid gap-8 lg:grid-cols-5">
          <Reveal className="relative overflow-hidden rounded-[2rem] shadow-xl shadow-forest-950/10 ring-1 ring-forest-900/10 lg:col-span-3">
            <iframe
              title={`Map showing ${property.fullName}`}
              src={mapEmbedUrl()}
              className="h-[380px] w-full sm:h-[460px] lg:h-full lg:min-h-[520px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col gap-5 lg:col-span-2">
            <div className="rounded-[2rem] bg-forest-900 p-7 text-white">
              <MapPin className="h-6 w-6 text-forest-300" />
              <p className="mt-4 font-display text-2xl"><Fold text={property.fullName} /></p>
              <address className="mt-2 text-sm leading-relaxed not-italic text-white/75">{fullAddress()}</address>
              {contact.phone && (
                <a href={telUrl()} className="mt-4 flex items-center gap-2 text-white transition hover:text-forest-200">
                  <Phone className="h-4 w-4 text-forest-300" /> {contact.phone}
                </a>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={cottageDirectionsUrl()} target="_blank" rel="noopener noreferrer" className="btn-light">
                  <Navigation className="h-4 w-4" /> Get Directions
                </a>
                {contact.phone && (
                  <a href={telUrl()} className="btn border border-white/30 text-white hover:bg-white/10">
                    <Phone className="h-4 w-4" /> Call now
                  </a>
                )}
              </div>
            </div>
            {station?.distanceKm != null && (
              <div className="flex items-center gap-5 rounded-[2rem] border border-forest-900/10 bg-white p-7">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest-50">
                  <TrainFront className="h-6 w-6 text-forest-700" />
                </span>
                <div>
                  <p className="font-display text-3xl text-forest-900"><Fold text={formatDistance(station.distanceKm)} /></p>
                  <p className="text-sm text-charcoal/60"><Fold text={`to ${station.name}`} /></p>
                </div>
              </div>
            )}
          </Reveal>
        </div>

        <Reveal className="mt-14 grid gap-10 rounded-[2rem] bg-white p-7 ring-1 ring-forest-900/5 sm:p-10 md:grid-cols-2">
          <NearbyList title="Nearby in Coonoor" items={coonoorDestinations} region="Coonoor, Tamil Nadu" />
          <NearbyList title="Nearby in Ooty" items={ootyDestinations} region="Ooty, Tamil Nadu" />
          <p className="text-xs text-charcoal/50 md:col-span-2">
            Approximate driving distances from the cottage. Actual routes and travel times may vary.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
