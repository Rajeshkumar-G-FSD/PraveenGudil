/**
 * Every cottage photo for the /gallery page, built from galleryCollections in
 * siteConfig.js (each photo appears once, under its first collection).
 * Add a title here when you add a photo; otherwise "<Collection> · photo N" is used.
 */
import { galleryCollections } from './siteConfig.js';
import { imageUrl } from './helpers.js';

const TITLES = {
  praveengudil: 'The Cottage',
  praveengudil_viewfrom_esate: 'View from the Estate',
  praveengudil_nextone: 'Cottage & Gardens',
  praveengudil_secondhouse: 'The Second House',
  praveengudil_garden: 'Flower Garden',
  praveengudil_parking: 'Parking at the Door',
  praveengudil_sittingarea: 'Outdoor Sitting Area',
  'praveengudil_sttingarea-estateview': 'Sit-out with Estate View',
  praveengudil_stage: 'Outdoor Gathering Area',
  praveengudil_bedroom_terrace_glass: 'Glass Terrace Room',
  praveengudil_glassroom_view: 'Glass Room View',
  praveengudil_toproom_eatateview: 'Top Room · Estate View',
  praveengudil_couple_room_luxary: 'Luxury Couple Room',
  praveengudil_couple_luxary: 'Luxury Room Details',
  praveengudil_couple_room_extracot_luxary: 'Luxury Room · Extra Cot',
  praveengudil_couplesroom_extracot_luxary: 'Luxury Couple Room',
  praveengudil_famlilyroom_luxary: 'Luxury Family Room',
  praveengudil_familyroom_extracot_luxary: 'Family Room · Extra Cot',
  praveengudil_bedroom_extrabed: 'Room with Extra Bed',
  praveengudil_bedroom_couples: 'Couple Room',
  praveengudil_bedroom_couples_budget: 'Couple Room',
  praveengudil_coupleroom_budget: 'Cosy Couple Room',
  praveengudil_bedroom_family_budget: 'Family Room',
  praveengudil_bedroom_family_extracot_budget: 'Family Room · Extra Cot',
  praveengudil_bedroom: 'Bedroom',
  praveengudil_baculors_room: "Bachelor's Room",
  praveengudil_coupleroom_restroom: 'Attached Bathroom',
  praveengudil_bedroom_restroom: 'Attached Bathroom',
  praveengudil_terrace_view_top: 'Terrace View',
  praveengudil_terraceview: 'Terrace & Hills',
  praveengudil_mettupalamview_terrace: 'View towards Mettupalayam',
  praveengudil_estate_balconyview: 'Balcony over the Estate',
  praveengudil_livinghall_terrace: 'Living Hall & Terrace',
  praveengudil_famlilyroom_livingarea: 'Family Living Area',
  praveengudil_sunriseview: 'Sunrise over the Tea Slopes',
  praveengudil_snriseviews: 'Misty Sunrise',
  praveengudil_estate_view: 'Tea Estate View',
};

const seen = new Set();
/** [{ image (URL), name, title, description, collectionId }] */
export const galleryPhotos = galleryCollections.flatMap((c) =>
  c.images
    .filter((name) => !seen.has(name) && seen.add(name))
    .map((name, i) => ({
      name,
      image: imageUrl(name, 960),
      title: TITLES[name] ?? `${c.name} · photo ${i + 1}`,
      description: `${c.name} · ${c.location}`,
      collectionId: c.id,
    })),
);
