import { useState } from 'react';
import { motion } from 'framer-motion';
import RoomCard from './RoomCard.jsx';
import Lightbox from './Lightbox.jsx';
import SectionHeading from './SectionHeading.jsx';
import { staggerParent } from './Reveal.jsx';
import { Flame, Footprints, Utensils } from 'lucide-react';
import Reveal from './Reveal.jsx';
import { addOns, mealsIncluded, rooms } from '../data/siteConfig.js';
import { inr, openAssistant } from '../data/booking.js';

export default function Rooms({ onSelectRoom }) {
  const [gallery, setGallery] = useState(null); // { room, index }

  const images = gallery?.room.images.map((image, k) => ({ image, alt: `${gallery.room.name} – photo ${k + 1}` })) ?? [];

  const checkAvailability = (room) => {
    onSelectRoom?.(room.name);
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="rooms" className="section-y bg-forest-50/60">
      <div className="container-x">
        <SectionHeading
          eyebrow="Rooms & accommodation"
          title="Rooms for couples, families & friends"
          intro="Thoughtfully kept rooms with warm wooden furniture, comfortable beds and views of the hills. Tap any photo to see the full gallery."
        />
        <motion.div
          className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} onOpenGallery={(r, index) => setGallery({ room: r, index })} onCheckAvailability={checkAvailability} />
          ))}
        </motion.div>

        <Reveal className="mt-12 grid gap-4 rounded-[1.75rem] bg-forest-900 p-6 text-white sm:grid-cols-3 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Utensils className="h-5 w-5" /></span>
            <div><p className="font-semibold">{mealsIncluded} included</p><p className="text-sm text-white/65">With every room, per person per night</p></div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Footprints className="h-5 w-5" /></span>
            <div><p className="font-semibold">Trekking · {inr(addOns.trekking.price)}</p><p className="text-sm text-white/65">Per {addOns.trekking.per}</p></div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Flame className="h-5 w-5" /></span>
            <div><p className="font-semibold">Campfire · {inr(addOns.campfire.price)}</p><p className="text-sm text-white/65">{addOns.campfire.per === 'person' ? 'Per person' : 'One price for the whole group'}</p></div>
          </div>
          <button onClick={() => openAssistant()} className="btn bg-white text-forest-900 hover:bg-forest-100 sm:col-span-3 sm:justify-self-start">
            Get an instant price on WhatsApp
          </button>
        </Reveal>
      </div>

      <Lightbox
        images={images}
        index={gallery?.index ?? null}
        onClose={() => setGallery(null)}
        onChange={(index) => setGallery((g) => ({ ...g, index }))}
      />
    </section>
  );
}
