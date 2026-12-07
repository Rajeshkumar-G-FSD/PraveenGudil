/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PRAVEEN KUDIL COTTAGE — CENTRAL SITE CONFIGURATION
 * ─────────────────────────────────────────────────────────────────────────────
 *  Edit this one file to update property details, contact numbers, amenities,
 *  rooms & prices, destinations and distances. Nothing here should be guessed:
 *
 *  • Leave a value as `null` or '' until it is confirmed by the property owner.
 *    The website automatically hides anything that is empty.
 *  • Images refer to file names (without extension) inside
 *    public/images/original. After adding new photos run `npm run images`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Property ─────────────────────────────────────────────────────────────── */
export const property = {
  name: 'Praveen Kudil',
  fullName: 'Praveen Kudil Cottage',
  tagline: 'A cottage among the tea estates of Coonoor',
  locality: 'Coonoor',
  district: 'The Nilgiris',
  state: 'Tamil Nadu',
  country: 'India',
  postalCode: '643101',
  streetAddress:
    '569 H, Spring Hill Garden, Upper Manjial Estate, Kannimariamman Kovil Street, Acres Wild Farm Road',
  heroImage: 'praveengudil',
};

/* ── Contact (TODO: fill in — buttons stay hidden until these are set) ────── */
export const contact = {
  /** Phone number for the call button, international format, e.g. '+919876543210' */
  phone: '+91 94438 51424',
  /** WhatsApp number, digits only with country code, e.g. '919876543210' */
  whatsapp: '919443851424',
  email: '',
  /** Optional social links */
  instagram: '',
  facebook: '',
};

/* ── Location ─────────────────────────────────────────────────────────────── */
export const location = {
  /** Set verified GPS coordinates to pin the exact cottage on the map. */
  lat: 11.3391403,
  lng: 76.8053454,
  /** Used for the map and directions while lat/lng are not set. */
  mapsQuery: 'PRAVEEN KUDIL COTTAGE, Coonoor, Tamil Nadu 643101',
  /** The cottage's Google Maps listing (used by the "Get Directions" buttons). */
  directionsUrl:
    'https://www.google.com/maps/dir//PRAVEEN+KUDIL+COTTAGE,+569+H+spring+hill+garden+upper+manjial+esate+kannimariamman+kovil+street+Acres+wild+farm+road+coonoor+Kanni+mari+amman+kovil+street,+Coonoor,+Tamil+Nadu+643101/data=!4m8!4m7!1m0!1m5!1m1!1s0x3ba894bffa5cf453:0x4073584c4e35e212!2m2!1d76.8053454!2d11.3391403',
  /** Verified highlight from the property owner */
  railwayStation: { name: 'Coonoor Railway Station', distanceKm: 0.9 },
};

/* ── SEO ──────────────────────────────────────────────────────────────────── */
export const seo = {
  /** TODO: replace with the live domain (also update public/sitemap.xml & robots.txt) */
  siteUrl: 'https://praveenkudilcottage.com',
  title: 'Praveen Kudil Cottage | Family Cottage & Homestay in Coonoor, Nilgiris',
  description:
    'Praveen Kudil Cottage – a peaceful family cottage in Coonoor, just 900 m from Coonoor Railway Station. Tea-estate views, comfortable rooms and easy access to Coonoor and Ooty sightseeing.',
};

/* ── Amenities ────────────────────────────────────────────────────────────────
 *  `confirmed: true` → shown on the website. Only set true once the owner
 *  confirms. Items marked "seen in photos" are visible in the property photos;
 *  please still double-check them with the owner.
 *  Icons are names listed in src/data/amenityIcons.js (add more there)
 */
export const amenities = [
  { label: 'Car parking', icon: 'Car', confirmed: true, note: 'seen in photos' },
  { label: 'Hot water', icon: 'ShowerHead', confirmed: true, note: 'geyser seen in photos' },
  { label: 'Family accommodation', icon: 'Users', confirmed: true, note: 'family rooms' },
  { label: 'Mountain & tea-estate views', icon: 'Mountain', confirmed: true, note: 'seen in photos' },
  { label: 'Television', icon: 'Tv', confirmed: true, note: 'seen in room photos' },
  { label: 'Open-air terrace', icon: 'Sunrise', confirmed: true, note: 'seen in photos' },
  { label: 'Garden', icon: 'Flower2', confirmed: true, note: 'seen in photos' },
  { label: 'Outdoor gathering area', icon: 'Tent', confirmed: true, note: 'seen in photos' },
  { label: 'Attached bathrooms', icon: 'Bath', confirmed: true, note: 'seen in photos' },
  { label: 'Breakfast, Lunch, Evening Snacks and Dinner available', icon: 'Utensils', confirmed: true, note: 'owner menu' },
  { label: 'Campfire', icon: 'Flame', confirmed: true, note: 'owner pricing (add-on)' },
  { label: 'Guided trekking', icon: 'Footprints', confirmed: true, note: 'owner pricing (add-on)' },
  // ↓ Not yet confirmed — set to true once the owner confirms
  { label: 'Wi-Fi', icon: 'Wifi', confirmed: false },
  { label: 'Travel assistance', icon: 'Compass', confirmed: false },
  { label: 'Cab arrangements', icon: 'CarTaxiFront', confirmed: false },
  { label: 'Local sightseeing packages', icon: 'Map', confirmed: false },
];

/* ── Pricing ──────────────────────────────────────────────────────────────────
 *  Room rates are PER ROOM PER NIGHT (owner's price list). Meals are NOT included:
 *  guests tick the meals they want when booking (see `meals` below).
 *  Total stay = sum of each chosen room's price × nights.
 *  Each bookable room (`units`) has its own id: availability is stored per room
 *  in Firebase (see src/lib/availability.js and firestore.rules). The ids are
 *  saved in the database — do not rename them once bookings exist.
 *  Trekking: price: null → no charge is shown (owner's request).
 *  Campfire is one flat price for the group, once per booking.
 */

/* ── Meals ────────────────────────────────────────────────────────────────────
 *  Optional meals guests can tick when booking. Not complimentary, and not
 *  priced on the site: the cottage confirms meal charges on WhatsApp.
 *  `menu` is a sample from the owner; dishes change based on the date.
 *  A meal with several menus (e.g. Lunch) lists each as { title, items }.
 */
export const mealsNote = 'Menu items change based on the date of your stay.';

/** Booking terms, as given by the owner. Guests must accept them before sending a booking. */
export const terms = {
  title: 'Terms and Conditions',
  intro: 'As per the booking policy of Praveen Kudil, please note the following terms and conditions:',
  items: [
    { title: 'Booking Advance', text: '40% of the total room booking amount must be paid in advance to confirm the booking. The remaining 60% must be paid at the time of check-in.' },
    { title: 'Music', text: 'Music is allowed only until 10:00 PM (strictly).' },
    { title: 'Campfire', text: 'Campfire facilities are available at an additional cost.' },
    { title: 'Cancellation', text: 'No cancellations are allowed.' },
    { title: 'Advance Refund', text: 'The advance payment is non-refundable.' },
    { title: 'ID Proof', text: 'All guests must carry valid ID proof and present it at the time of check-in.' },
  ],
  closing: 'Thank you for choosing Praveen Kudil. We look forward to hosting you!',
};
export const meals = [
  { id: 'breakfast', name: 'Breakfast', icon: 'Coffee', menus: [
    { items: ['Poori & Masala', 'Ulundhu Vadai', 'Boiled Egg', 'Dosai with Chutney & Sambar', 'Tea & Coffee'] },
  ] },
  { id: 'lunch', name: 'Lunch', icon: 'Soup', menus: [
    { title: 'Day 1', items: ['Chicken Biryani', 'Chilli Chicken', 'Veg Biryani', 'Chilli Gobi', 'White Rice', 'Rasam', 'Raita', 'Ice Cream'] },
    { title: 'Day 2', items: ['Mushroom Biryani', 'Chilli Chicken', 'White Rice', 'Chilli Gobi', 'Rasam', 'Curd', 'Raita', 'Ice Cream'] },
  ] },
  { id: 'snacks', name: 'Evening Snacks', icon: 'CupSoda', menus: [
    { items: ['Onion Pakoda', 'Masala Tea', 'Coffee'] },
  ] },
  { id: 'dinner', name: 'Dinner', icon: 'UtensilsCrossed', menus: [
    { items: ['Chapathi with Boneless Chicken Gravy', 'Veg Fried Rice', 'Paneer Butter Masala', 'Chilli Chicken', 'Gulab Jamun'] },
  ] },
];

export const roomCategories = [
  { id: 'terrace', name: 'Terrace', image: 'praveengudil_bedroom_terrace_glass', blurb: 'Glass-walled terrace rooms with hill views',
    units: [
      { id: 'terrace-a', name: 'Terrace A', price: 3500 },
      { id: 'terrace-b', name: 'Terrace B', price: 3000 },
    ] },
  { id: 'luxury', name: 'Luxury', image: 'praveengudil_couple_room_luxary', blurb: 'Luxury couple & family rooms',
    units: ['A', 'B', 'C', 'D'].map((l) => ({ id: `luxury-${l.toLowerCase()}`, name: `Luxury ${l}`, price: 2500 })) },
  { id: 'couple', name: 'Couple Rooms', image: 'praveengudil_bedroom_couples_budget', blurb: 'Comfortable rooms for couples',
    units: ['A', 'B', 'C', 'D', 'E', 'F'].map((l) => ({ id: `couple-${l.toLowerCase()}`, name: `Couple ${l}`, price: 2500 })) },
];

/** Every bookable room, flattened: { id, name, price, categoryId, categoryName } */
export const bookableRooms = roomCategories.flatMap((c) =>
  c.units.map((u) => ({ ...u, categoryId: c.id, categoryName: c.name })));

export const addOns = {
  trekking: { name: 'Trekking', price: null, per: 'person' },
  // Flat price for the whole booking, whatever the group size
  campfire: { name: 'Campfire', price: 999, per: 'group' },
};

/* ── Rooms ────────────────────────────────────────────────────────────────────
 *  category: id from roomCategories above (sets the price shown), null → "Price on request"
 *  guests: number, or null → hidden
 */
export const rooms = [
  {
    id: 'glass-terrace',
    name: 'Glass Terrace Room',
    summary: 'Wide glass windows framing the hills, with a cosy sitting area and wooden floors.',
    images: ['praveengudil_bedroom_terrace_glass', 'praveengudil_glassroom_view', 'praveengudil_toproom_eatateview', 'praveengudil_livinghall_terrace'],
    guests: null,
    bed: 'Double bed',
    facilities: ['Hill views', 'Sitting area', 'Television'],
    category: 'terrace',
  },
  {
    id: 'luxury-couple',
    name: 'Luxury Couple Room',
    summary: 'A warm, well-appointed room with carved wooden furniture — ideal for couples.',
    images: ['praveengudil_couple_room_luxary', 'praveengudil_couple_luxary', 'praveengudil_couple_room_extracot_luxary', 'praveengudil_couplesroom_extracot_luxary', 'praveengudil_coupleroom_restroom'],
    guests: null,
    bed: 'Double bed · extra cot available',
    facilities: ['Attached bathroom', 'Television', 'Wardrobe'],
    category: 'luxury',
  },
  {
    id: 'luxury-family',
    name: 'Luxury Family Room',
    summary: 'Spacious room for families, with room for an extra cot and access to a shared living area.',
    images: ['praveengudil_famlilyroom_luxary', 'praveengudil_familyroom_extracot_luxary', 'praveengudil_bedroom_extrabed', 'praveengudil_famlilyroom_livingarea'],
    guests: null,
    bed: 'Double bed + single bed / extra cot',
    facilities: ['Attached bathroom', 'Television', 'Living area'],
    category: 'luxury',
  },
  {
    id: 'budget-couple',
    name: 'Budget Couple Room',
    summary: 'Comfortable, bright and great value for couples exploring Coonoor.',
    images: ['praveengudil_bedroom_couples_budget', 'praveengudil_bedroom_couples', 'praveengudil_coupleroom_budget', 'praveengudil_bedroom_restroom'],
    guests: null,
    bed: 'Double bed',
    facilities: ['Attached bathroom', 'Hot water'],
    category: 'couple',
  },
  {
    id: 'budget-family',
    name: 'Budget Family Room',
    summary: 'A practical family room with extra bedding — close to the railway station and town.',
    images: ['praveengudil_bedroom_family_extracot_budget', 'praveengudil_bedroom_family_budget', 'praveengudil_bedroom'],
    guests: null,
    bed: 'Double bed + extra cot',
    facilities: ['Attached bathroom', 'Hot water'],
    category: null, // TODO: not in the owner's latest price list
  },
  {
    id: 'bachelors',
    name: "Bachelor's Room",
    summary: 'A simple, clean room for friends and solo travellers.',
    images: ['praveengudil_baculors_room'],
    guests: null,
    bed: 'Double bed + single bed',
    facilities: ['Attached bathroom'],
    category: null, // TODO: not in the owner's latest price list
  },
];

/* ── Destinations ─────────────────────────────────────────────────────────────
 *  distanceKm: approximate driving distance from the cottage, null → hidden.
 *              Coonoor Railway Station (0.9 km) is the owner's figure. Tiger Hill
 *              Cemetery (0.3 km) is a straight-line figure: the map has no road to
 *              it, so road routing is unreliable there — confirm with the owner. The others
 *              were calculated from the cottage's map location (11.33914, 76.80535)
 *              with OpenStreetMap + OSRM routing (Dec 2026).
 *  mapsQuery:  optional name for Google Maps directions (defaults to `name`).
 *  image:      a photo of the actual place (file name in public/images/original).
 *              null → a scenic photo of the cottage surroundings is shown instead.
 *  credit:     photographer + licence. The photos come from Wikimedia Commons
 *              under CC BY / CC BY-SA / CC0 licences, which require this credit
 *              to be shown (it appears in the details popup and the footer).
 */
export const coonoorDestinations = [
  { id: 'coonoor-railway-station', name: 'Coonoor Railway Station', type: 'Heritage railway station', distanceKm: 0.9, image: 'dest-coonoor-railway-station',
    credit: { author: 'RealinRear', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coonoor_Railway_Station_06.jpg' },
    description: 'The charming hill station on the Nilgiri Mountain Railway, just a short walk from the cottage — the gateway for toy-train journeys to Ooty and Mettupalayam.' },
  { id: 'sims-park', name: "Sim's Park", type: 'Botanical garden', distanceKm: 4.8, image: 'dest-sims-park',
    credit: { author: 'PJeganathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Sim%27s_Park,_Coonoor_JEG9192.jpg' },
    description: 'A terraced botanical garden on a valley slope, filled with rare trees, shrubs and seasonal flowers, and home to Coonoor’s annual fruit show.' },
  { id: 'catherine-falls', name: 'Catherine Falls', type: 'Waterfall near Kotagiri', distanceKm: 22, image: 'dest-catherine-falls',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Catherine_Falls,_Kotagiri,_Nilgiris,_Tamil_Nadu,_India.jpg' },
    description: 'A tall, two-tiered waterfall on the road towards Kotagiri, best viewed across the valley from Dolphin’s Nose.' },
  { id: 'dolphins-nose', name: "Dolphin's Nose", type: 'Mountain & valley viewpoint', distanceKm: 15, image: 'dest-dolphins-nose',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Dolphin%27s_Nose,_Coonoor,_Nilgiris_District,_Tamil_Nadu,_India.jpg' },
    description: 'A dramatic rock outcrop with sweeping views of deep valleys, misty ridges and Catherine Falls in the distance.' },
  { id: 'lambs-rock', name: "Lamb's Rock", type: 'Panoramic viewpoint', distanceKm: 8.2, image: 'dest-lambs-rock',
    credit: { author: 'Mrunmaikulkarni', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Rocky_Edges,_Lamb%27s_Rock,_Coonoor.jpg' },
    description: 'A cliff-edge viewpoint surrounded by forest and tea gardens, looking out over the plains far below.' },
  { id: 'highfield-tea-estate', name: 'Highfield Tea Estate', type: 'Tea plantation experience', distanceKm: 5.6, image: 'dest-highfield-tea-estate',
    credit: { author: 'Karthikeyangopinathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Highfield_Tea_Estate,_Coonoor.jpg' },
    description: 'Walk through a working tea estate and factory to see how Nilgiri tea is plucked, processed and tasted.' },
  { id: 'nilgiri-mountain-railway', name: 'Nilgiri Mountain Railway', type: 'Heritage toy train', distanceKm: 0.9, image: 'dest-nilgiri-mountain-railway',
    credit: { author: 'foundin_a_attic', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Train_(32917905920).jpg' },
    description: 'The UNESCO World Heritage toy train winding through tunnels, bridges and tea slopes between Mettupalayam, Coonoor and Ooty.' },
  { id: 'droog-fort', name: 'Droog Fort', type: 'Historic hilltop', distanceKm: 12, image: null,
    description: 'Ruins of an old hill fort reached by a scenic trek, rewarding visitors with wide views of the plains.' },
  { id: 'wellington', name: 'Wellington', type: 'Hill-station surroundings', distanceKm: 4.3, image: 'dest-wellington',
    credit: { author: 'RealinRear', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Wellington_Railway_Station_Nilgiris.jpg' },
    description: 'A neat, green cantonment town next to Coonoor, known for its colonial-era buildings and tree-lined roads.' },
  // TODO: no free photo of the museum was found — add one (image: 'dest-mrc-museum') when available
  { id: 'mrc-museum', name: 'MRC Museum', type: 'Madras Regiment museum, Wellington', distanceKm: 6.7, mapsQuery: 'Madras Regimental Centre Museum, Wellington', image: null,
    description: 'The museum of the Madras Regimental Centre in Wellington, displaying the history, uniforms, weapons and battle honours of one of the oldest regiments of the Indian Army.' },
  { id: 'tiger-hill-cemetery', name: 'Tiger Hill Cemetery', type: 'Colonial-era cemetery', distanceKm: 0.3, image: 'dest-tiger-hill-cemetery',
    credit: { author: 'PJeganathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Charles_McFarlane_Inglis_Tombstone_at_Tiger%27s_Hill_cemetery_Coonoor_20220130_152305.jpg' },
    description: 'A quiet, tree-shaded British-era cemetery on Tiger Hill, with old stone crosses and headstones dating back to the 1800s.' },
];

export const ootyDestinations = [
  { id: 'ooty-lake', name: 'Ooty Lake & Boat House', type: 'Lake & boating', distanceKm: 20, image: 'dest-ooty-lake',
    credit: { author: 'Rangan Datta Wiki', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boat_House,_Ooty_Lake.jpg' },
    description: 'A long, eucalyptus-fringed lake with boating, pony rides and a lively lakeside promenade.' },
  { id: 'ooty-botanical-garden', name: 'Government Botanical Garden', type: 'Botanical garden', distanceKm: 19, image: 'dest-ooty-botanical-garden',
    credit: { author: 'Adam Jones Adam63', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Botanical_Gardens_-_Ootacamund_(Ooty)_-_India_03.JPG' },
    description: 'Sprawling terraced lawns, glasshouses and exotic plants, and the venue of Ooty’s famous summer flower show.' },
  { id: 'ooty-rose-garden', name: 'Government Rose Garden', type: 'Rose garden', distanceKm: 18, image: 'dest-ooty-rose-garden',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Government_Rose_Garden,_Ooty,_Tamil_Nadu,_India.jpg' },
    description: 'Terraces of thousands of rose varieties in every colour, at their best in the summer months.' },
  { id: 'doddabetta-peak', name: 'Doddabetta Peak', type: 'Highest peak in the Nilgiris', distanceKm: 24, image: 'dest-doddabetta-peak',
    credit: { author: 'Baswameenakshi', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Doddabetta-Peak.jpg' },
    description: 'The highest point of the Nilgiris, with a telescope house and on clear days, views across the whole range.' },
  { id: 'tea-factory-museum', name: 'Tea Factory & Tea Museum', type: 'Tea experience', distanceKm: 21, image: 'dest-tea-factory-museum',
    credit: { author: 'AMALAN619', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Ooty-tea-factory.jpg' },
    description: 'See the journey from leaf to cup, learn about Nilgiri tea history, and taste freshly made teas.' },
  { id: 'pykara', name: 'Pykara Lake & Waterfalls', type: 'Lake & waterfall', distanceKm: 41, image: 'dest-pykara',
    credit: { author: 'Timothy A. Gonsalves', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boat_House_Reservoir_Pykara_Nilgiris_Aug25_A7CR_07389.jpg' },
    description: 'A serene lake for boating and a series of cascades set among grasslands and sholas.' },
  { id: 'emerald-lake', name: 'Emerald Lake', type: 'Lake', distanceKm: 41, image: 'dest-emerald-lake',
    credit: { author: 'AmirthaJawaharlal', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Ooty_Emerald_Lake_01.jpg' },
    description: 'A tranquil, green-blue lake ringed by tea gardens — beautiful at sunrise and sunset.' },
  { id: 'avalanche-lake', name: 'Avalanche Lake', type: 'Lake & forest', distanceKm: 38, image: 'dest-avalanche-lake',
    credit: { author: 'stonethestone', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Avalanche_lake_ooty_1.jpg' },
    description: 'An untouched lake in dense shola forest, surrounded by rolling hills and wildflowers.' },
  { id: 'pine-forest', name: 'Pine Forest', type: 'Forest walk', distanceKm: 27, image: 'dest-pine-forest',
    credit: { author: 'Raghavan G', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Pine_forest_Ooty.jpg' },
    description: 'Tall rows of pine trees on a gentle slope leading down to a lake — a favourite spot for walks and photographs.' },
  { id: 'wenlock-downs', name: 'Wenlock Downs (Shooting Point)', type: 'Grasslands', distanceKm: 34, image: 'dest-wenlock-downs',
    credit: { author: 'Rainer Halama', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Nilgiri_Biosphere_Reserve-Wenlock_Downs-WUS06098.jpg' },
    description: 'Open rolling grasslands and meadows made famous by countless film shoots.' },
  { id: 'ketti-valley', name: 'Ketti Valley Viewpoint', type: 'Valley viewpoint', distanceKm: 11, image: 'dest-ketti-valley',
    credit: { author: 'Timothy A. Gonsalves', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:SW_Ketti_Valley_Nilgiris_Jul25_A7CR_06125.jpg' },
    description: 'A wide view across one of the largest valleys of the region, dotted with villages and farmland.' },
  { id: 'mudumalai', name: 'Mudumalai Wildlife Sanctuary', type: 'Wildlife sanctuary', distanceKm: 85, image: 'dest-mudumalai',
    credit: { author: 'moorthygounder', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Mudumalai_forest_elephant.jpg' },
    description: 'Forests at the foot of the Nilgiris, home to elephants, deer, gaur and tigers — explore on a guided safari.' },
  { id: 'karnataka-siri-garden', name: 'Karnataka Park', type: 'Karnataka Siri Horticulture Garden', distanceKm: 23, mapsQuery: 'Karnataka Siri Horticulture Garden, Ooty', image: 'dest-karnataka-siri-garden',
    credit: { author: 'Vinayaraj', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Views_inside_Karnataka_Siri_Horticulture_Garden_Ooty_(10).jpg' },
    description: 'A landscaped garden in Ooty run by the Karnataka government, with sweeping lawns, a hedge maze, flower beds and a glasshouse.' },
];

/**
 * Scenic photos of the cottage surroundings, used for destinations that do not
 * yet have their own photo. Remove this fallback once real photos are added.
 */
export const scenicFallbacks = [
  'praveengudil_sunriseview',
  'praveengudil_estate_view',
  'praveengudil_snriseviews',
  'praveengudil_estate_balconyview',
];

/**
 * Hero carousel categories (right-hand circles). `image` = file name in
 * public/images/original; `link` = section the "Explore" button scrolls to.
 */
export const heroSlides = [
  { id: 'home-view', name: 'Home View', type: 'Praveen Kudil Cottage', image: 'praveengudil', link: '#about' },
  { id: 'rooms', name: 'Rooms', type: 'Couple & family rooms', image: 'praveengudil_bedroom_terrace_glass', link: '#rooms' },
  { id: 'balcony-view', name: 'Balcony View', type: 'Hills & tea estates', image: 'praveengudil_terrace_view_top', link: '#gallery' },
  { id: 'living-room', name: 'Living Room', type: 'Terrace living hall', image: 'praveengudil_livinghall_terrace', link: '#gallery' },
  // TODO: replace with a real trekking photo when available
  { id: 'trekking', name: 'Trekking', type: 'Tea-estate trails, Coonoor', image: 'praveengudil_sunriseview', link: '#explore-coonoor' },
];

/* ── Gallery ──────────────────────────────────────────────────────────────────
 *  Each collection is one card in the gallery slider. The first image is used
 *  as the cover / background. "Explore" opens all `images` in full screen.
 */
export const galleryCollections = [
  {
    id: 'home-view',
    name: 'Home View',
    location: 'Coonoor · The Nilgiris',
    description:
      'The cottage set among tall trees and tea gardens, with a flowering garden, an outdoor gathering area and parking at the door.',
    images: [
      'praveengudil', 'praveengudil_viewfrom_esate', 'praveengudil_nextone', 'praveengudil_secondhouse',
      'praveengudil_garden', 'praveengudil_parking', 'praveengudil_sittingarea',
      'praveengudil_sttingarea-estateview', 'praveengudil_stage',
    ],
  },
  {
    id: 'rooms',
    name: 'Rooms',
    location: 'Couple · Family · Friends',
    description:
      'Warm rooms with carved wooden furniture, comfortable beds and attached bathrooms, from budget stays to rooms with hill views.',
    images: [
      'praveengudil_bedroom_terrace_glass', 'praveengudil_glassroom_view', 'praveengudil_toproom_eatateview',
      'praveengudil_couple_room_luxary', 'praveengudil_couple_luxary', 'praveengudil_couple_room_extracot_luxary',
      'praveengudil_couplesroom_extracot_luxary', 'praveengudil_famlilyroom_luxary', 'praveengudil_familyroom_extracot_luxary',
      'praveengudil_bedroom_extrabed', 'praveengudil_bedroom_couples', 'praveengudil_bedroom_couples_budget',
      'praveengudil_coupleroom_budget', 'praveengudil_bedroom_family_budget', 'praveengudil_bedroom_family_extracot_budget',
      'praveengudil_bedroom', 'praveengudil_baculors_room', 'praveengudil_coupleroom_restroom', 'praveengudil_bedroom_restroom',
    ],
  },
  {
    id: 'balcony-view',
    name: 'Balcony View',
    location: 'Hills · Tea estates',
    description:
      'Glass-railed terraces and balconies looking out over the Nilgiri hills, the valley and the green tea estates below.',
    images: [
      'praveengudil_terrace_view_top', 'praveengudil_terraceview', 'praveengudil_mettupalamview_terrace',
      'praveengudil_estate_balconyview',
    ],
  },
  {
    id: 'living-room',
    name: 'Living Room',
    location: 'Living hall · Terrace',
    description:
      'Relaxed shared spaces to gather with family: a sunny living hall that opens onto the terrace, and a cosy dining and lounge area.',
    images: ['praveengudil_livinghall_terrace', 'praveengudil_famlilyroom_livingarea'],
  },
  {
    id: 'trekking',
    name: 'Trekking',
    location: 'Tea estates · Coonoor',
    description:
      'Misty sunrises over the tea slopes around the cottage, a beautiful start to walks and treks in the Coonoor hills.',
    // TODO: add real trekking photos when available
    images: ['praveengudil_sunriseview', 'praveengudil_snriseviews', 'praveengudil_estate_view', 'praveengudil_viewfrom_esate'],
  },
];
