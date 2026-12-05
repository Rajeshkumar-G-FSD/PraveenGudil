import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { MapPin, TrainFront, Trees, Mountain } from 'lucide-react';
import Picture from './Picture.jsx';
import Reveal from './Reveal.jsx';
import { location, property } from '../data/siteConfig.js';
import { formatDistance } from '../data/helpers.js';

export default function About() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 50]);
  const station = location.railwayStation;

  return (
    <section id="about" ref={ref} className="section-y overflow-hidden bg-ivory">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        {/* Images with parallax */}
        <div className="relative order-2 h-[460px] sm:h-[560px] lg:order-1">
          <motion.div style={{ y: y1 }} className="absolute top-0 left-0 h-[78%] w-[78%] overflow-hidden rounded-[2rem] shadow-2xl shadow-forest-950/20">
            <Picture name="praveengudil_viewfrom_esate" alt="Praveen Gudil Cottage seen across the tea estate"
              sizes="(min-width:1024px) 40vw, 80vw" className="contents" imgClassName="h-full w-full object-cover" />
          </motion.div>
          <motion.div style={{ y: y2 }} className="absolute right-0 bottom-0 h-[52%] w-[52%] overflow-hidden rounded-[1.5rem] border-[6px] border-ivory shadow-xl">
            <Picture name="praveengudil_terrace_view_top" alt="Terrace with views of the Nilgiri hills"
              sizes="(min-width:1024px) 26vw, 50vw" className="contents" imgClassName="h-full w-full object-cover" />
          </motion.div>
          {station?.distanceKm != null && (
            <Reveal delay={0.3} className="absolute bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-forest-900 px-5 py-4 text-white shadow-xl sm:left-8">
              <TrainFront className="h-7 w-7 text-forest-200" />
              <div>
                <p className="font-display text-3xl leading-none">{formatDistance(station.distanceKm)}</p>
                <p className="mt-1 text-[11px] uppercase tracking-widest text-white/70">to {station.name}</p>
              </div>
            </Reveal>
          )}
        </div>

        {/* Copy */}
        <div className="order-1 lg:order-2">
          <Reveal><p className="eyebrow">About the cottage</p></Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-4 font-display text-4xl leading-[1.05] font-medium text-forest-950 sm:text-5xl lg:text-6xl">
              Your Peaceful Escape <br className="hidden sm:block" /> in the <em className="text-forest-600">Nilgiris</em>
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 text-lg leading-relaxed text-charcoal/70">
              Experience the beauty of Coonoor at {property.fullName}. Enjoy the refreshing mountain air, peaceful
              surroundings and easy access to popular sightseeing destinations.
            </p>
          </Reveal>
          {station?.distanceKm != null && (
            <Reveal delay={0.22}>
              <p className="mt-4 leading-relaxed text-charcoal/70">
                Arriving by the heritage toy train? {station.name} is just{' '}
                <strong className="font-semibold text-forest-800">{Math.round(station.distanceKm * 1000)} metres</strong> from the
                cottage — perfect for a relaxed, car-free start to your holiday.
              </p>
            </Reveal>
          )}

          <Reveal delay={0.3}>
            <ul className="mt-10 grid gap-5 sm:grid-cols-3">
              {[
                { icon: TrainFront, title: 'Near the station', text: `${formatDistance(station.distanceKm)} to Coonoor Railway Station` },
                { icon: Trees, title: 'Tea-estate setting', text: 'Surrounded by green tea gardens' },
                { icon: Mountain, title: 'Hill views', text: 'Sunrise over the Nilgiri ranges' },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl border border-forest-900/10 bg-white p-5">
                  <Icon className="h-6 w-6 text-forest-600" strokeWidth={1.6} />
                  <p className="mt-3 text-sm font-semibold text-forest-950">{title}</p>
                  <p className="mt-1 text-sm text-charcoal/60">{text}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.38} className="mt-10 flex flex-wrap gap-3">
            <a href="#rooms" className="btn-primary">View rooms</a>
            <a href="#contact" className="btn-outline"><MapPin className="h-4 w-4" /> Location</a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
