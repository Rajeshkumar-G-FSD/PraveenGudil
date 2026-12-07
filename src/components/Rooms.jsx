import { useState } from 'react';
import RoomCard from './RoomCard.jsx';
import Lightbox from './Lightbox.jsx';
import SectionHeading from './SectionHeading.jsx';
import { Flame, Footprints, Utensils } from 'lucide-react';
import Reveal from './Reveal.jsx';
import MealMenu from './MealMenu.jsx';
import { addOns, rooms } from '../data/siteConfig.js';
import { Fold } from './AnimatedText.jsx';
import { inr, openAssistant } from '../data/booking.js';

export default function Rooms({ onSelectRoom }) {
  const [gallery, setGallery] = useState(null); // { room, index }

  const images = gallery?.room.images.map((image, k) => ({ image, alt: `${gallery.room.name} – photo ${k + 1}` })) ?? [];

  const checkAvailability = (room) => {
    onSelectRoom?.(room.name);
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="rooms" className="section-y overflow-x-clip bg-forest-50/60">
      <div className="container-x">
        <SectionHeading
          eyebrow="Rooms & accommodation"
          title="Rooms for couples, families & friends"
          intro="Thoughtfully kept rooms with warm wooden furniture, comfortable beds and views of the hills. Tap any photo to see the full gallery."
        />
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room, index) => (
            <RoomCard key={room.id} room={room} index={index} onOpenGallery={(r, index) => setGallery({ room: r, index })} onCheckAvailability={checkAvailability} />
          ))}
        </div>

        <Reveal className="mt-12 grid gap-4 rounded-[1.75rem] bg-forest-900 p-6 text-white sm:grid-cols-3 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Utensils className="h-5 w-5" /></span>
            <div><p className="font-semibold"><Fold text="Breakfast, Lunch, Snacks & Dinner" /></p><p className="text-sm text-white/65">Available on request, not included in the room rate</p></div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Footprints className="h-5 w-5" /></span>
            <div><p className="font-semibold"><Fold text={addOns.trekking.price ? `Trekking · ${inr(addOns.trekking.price)}` : 'Guided trekking'} /></p><p className="text-sm text-white/65">{addOns.trekking.price ? `Per ${addOns.trekking.per}` : 'Tea-estate trails around Coonoor'}</p></div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Flame className="h-5 w-5" /></span>
            <div><p className="font-semibold"><Fold text={`Campfire · ${inr(addOns.campfire.price)}`} /></p><p className="text-sm text-white/65">{addOns.campfire.per === 'person' ? 'Per person' : 'One price for the whole group'}</p></div>
          </div>
          <button onClick={() => openAssistant()} className="btn bg-white text-forest-900 hover:bg-forest-100 sm:col-span-3 sm:justify-self-start">
            Get an instant price on WhatsApp
          </button>
        </Reveal>

        <MealMenu />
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
