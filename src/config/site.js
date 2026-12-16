// ─────────────────────────────────────────────────────────────
// CENTRAL CONFIGURATION — edit business info, content and asset paths here.
// Items marked `verify: true` came from the existing website and need
// owner sign-off before being treated as binding claims.
// ─────────────────────────────────────────────────────────────

export const business = {
  name: 'JL Sand Suppliers',
  city: 'Hyderabad',
  region: 'Telangana',
  since: 2009,
  phoneDisplay: '+91 76749 34373',
  phoneE164: '+917674934373',
  whatsapp: '917674934373',
  email: 'njlsandsupplyers@gmail.com', // as listed on current site — verify
  hours: '7 AM – 9 PM, all days', // as listed on current site — verify
  domain: 'https://jlsandsuppliers.com',
}

export const telLink = `tel:${business.phoneE164}`
export const waBase = `https://wa.me/${business.whatsapp}`

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/lorry-delivery', label: 'Lorry Delivery' },
  { to: '/prices', label: 'Prices' },
  { to: '/services', label: 'Services' },
  { to: '/delivery-areas', label: 'Areas' },
  { to: '/about', label: 'About' },
  { to: '/reviews-faq', label: 'Reviews & FAQ' },
  { to: '/contact', label: 'Contact' },
]

// Swap in real files at these paths — the site detects them automatically.
export const assets = {
  models: {
    miningDumpTruck: '/assets/models/mining-dump-truck.glb',
    lorry10: '/assets/models/sand-lorry-10wheel.glb',
    tipper14: '/assets/models/tipper-14wheel.glb',
    bulk20: '/assets/models/bulk-transport-truck.glb',
    excavator: '/assets/models/excavator.glb',
    wheelLoader: '/assets/models/wheel-loader.glb',
  },
  environment: '/assets/environments/quarry-daylight.hdr',
  textures: {
    riverSand: '/assets/textures/river-sand.webp',
    aggregate: '/assets/textures/aggregate.webp',
  },
  truckFallback: '/assets/images/truck-fallback.webp',
}

// Material swatch palettes used by the procedural textures until photos are supplied.
export const products = [
  {
    slug: 'river-sand',
    category: 'sand',
    name: 'River Sand',
    short: 'Natural river sand for plastering, RCC, concrete and masonry.',
    description:
      'Natural river sand supplied by the lorry load for residential and commercial construction. Choose fine sand for plastering work or coarse sand for concrete and RCC.',
    grades: ['Fine river sand', 'Coarse river sand', 'Washed / graded (on request)'],
    applications: ['Wall and ceiling plastering', 'RCC slabs, columns and beams', 'Concrete mixing', 'Brick masonry'],
    unit: 'per lorry',
    swatch: { base: '#cfae7c', grains: ['#e2c79b', '#b38f5c', '#a07a4a', '#efdcb8'], size: 1.2, type: 'sand' },
  },
  {
    slug: 'm-sand',
    category: 'sand',
    name: 'M Sand / Robo Sand',
    short: 'Manufactured granite sand in concrete and plastering grades.',
    description:
      'Manufactured sand produced by crushing granite, offered in concrete and plastering grades — a consistent alternative to river sand for many structural and finishing applications.',
    grades: ['Concrete grade M Sand', 'Plastering grade P Sand'],
    applications: ['Concrete and RCC', 'Plastering', 'Foundations', 'Block work'],
    unit: 'per tonne',
    swatch: { base: '#8f8a83', grains: ['#a8a39b', '#6f6a64', '#c2bdb4', '#7b746b'], size: 1.3, type: 'sand' },
  },
  {
    slug: 'aggregates',
    category: 'aggregates',
    name: 'Aggregates / Jelly',
    short: 'Crushed granite in 10 mm, 20 mm and 40 mm sizes.',
    description:
      'Crushed granite aggregates (jelly) for concrete and base work. Select the size that matches your work — your rate depends on size, quantity and delivery distance.',
    grades: ['10 mm — fine concrete & tile work', '20 mm — slabs, columns, beams, footings', '40 mm — PCC, foundations, road base'],
    applications: ['Structural concrete', 'PCC and foundations', 'Drainage and road base', 'Mass concrete'],
    unit: 'per lorry',
    swatch: { base: '#6e6c6a', grains: ['#8d8a86', '#55524f', '#a7a39d', '#3f3d3b'], size: 7, type: 'stone' },
  },
  {
    slug: 'red-bricks',
    category: 'bricks',
    name: 'Red Bricks',
    short: 'Karimnagar first-class, wire-cut and second-class red clay bricks.',
    description:
      'Red clay bricks for houses, apartments, compound walls and partitions. First-class Karimnagar bricks for load-bearing or visible masonry, wire-cut for clean exposed edges, and second-class for economical partition work.',
    grades: ['Karimnagar first-class', 'Wire-cut bricks', 'Second-class bricks'],
    applications: ['House construction', 'Compound and boundary walls', 'Partition walls', 'Exposed masonry'],
    unit: 'per 1,000 bricks',
    swatch: { base: '#9c4a2c', grains: ['#b55a36', '#7e3a22', '#c46d47'], size: 0, type: 'brick' },
  },
  {
    slug: 'kankara',
    category: 'aggregates',
    name: 'Kankara',
    short: 'Construction-grade gravel for site filling, sub-base and levelling.',
    description:
      'Natural construction gravel used for site filling, sub-base preparation and levelling before construction begins.',
    grades: ['Construction grade', 'Filling grade'],
    applications: ['Site filling', 'Sub-base preparation', 'Levelling', 'General works'],
    unit: 'per lorry',
    swatch: { base: '#a6865f', grains: ['#c4a57e', '#7f6444', '#d8c09c', '#5f4a33'], size: 4, type: 'stone' },
  },
  {
    slug: 'crusher-dust',
    category: 'aggregates',
    name: 'Crusher Dust',
    short: 'Fine crushed-stone powder for fill, levelling and paver bedding.',
    description:
      'Fine crushed-stone dust left from aggregate production, commonly used for filling, levelling and bedding layers.',
    grades: ['Standard crusher dust'],
    applications: ['Filling and levelling', 'Bedding layers', 'Sub-base blending'],
    unit: 'per lorry',
    swatch: { base: '#a29d95', grains: ['#bab5ad', '#8a857d', '#cfcac2'], size: 0.8, type: 'sand' },
  },
]

// Filter groups on the Products page (labels only; derived from the existing product list).
export const productCategories = [
  { id: 'all', label: 'All materials' },
  { id: 'sand', label: 'Sand' },
  { id: 'aggregates', label: 'Aggregates & fill' },
  { id: 'bricks', label: 'Bricks' },
]

// Prices: leave `rate: null` until the owner supplies verified figures.
export const priceTabs = [
  { id: 'river-sand', label: 'River Sand', items: [
    { name: 'Fine river sand', unit: 'per lorry', rate: null },
    { name: 'Coarse river sand', unit: 'per lorry', rate: null },
  ] },
  { id: 'm-sand', label: 'M Sand', items: [
    { name: 'M Sand (concrete grade)', unit: 'per tonne', rate: null },
    { name: 'P Sand (plastering grade)', unit: 'per tonne', rate: null },
  ] },
  { id: 'aggregates', label: 'Aggregates', items: [
    { name: '10 mm aggregate', unit: 'per lorry', rate: null },
    { name: '20 mm aggregate', unit: 'per lorry', rate: null },
    { name: '40 mm aggregate', unit: 'per lorry', rate: null },
  ] },
  { id: 'red-bricks', label: 'Red Bricks', items: [
    { name: 'Karimnagar first-class', unit: 'per 1,000 bricks', rate: null },
    { name: 'Wire-cut bricks', unit: 'per 1,000 bricks', rate: null },
    { name: 'Second-class bricks', unit: 'per 1,000 bricks', rate: null },
  ] },
  { id: 'kankara', label: 'Kankara', items: [{ name: 'Kankara (filling grade)', unit: 'per lorry', rate: null }] },
  { id: 'crusher-dust', label: 'Crusher Dust', items: [{ name: 'Crusher dust', unit: 'per lorry', rate: null }] },
  { id: 'bulk', label: 'Bulk Orders', items: [
    { name: 'Project / multi-load supply (5+ loads)', unit: 'project quote', rate: null },
    { name: 'Apartment & builder scheduling', unit: 'project quote', rate: null },
  ] },
]

export const rateFactors = ['Material grade', 'Order quantity', 'Quarry availability', 'Transportation distance', 'Vehicle size']

// Capacities shown on the current website are hidden until confirmed by the owner.
export const SHOW_UNVERIFIED_CAPACITY = false
export const fleet = [
  { id: '10-wheel', name: '10-Wheel Lorry', axles: 3, uses: ['Individual house construction', 'Small sites and renovations', 'Single-material deliveries'], listedCapacity: 'Approx. 80–100 CFT (as listed on current site)' },
  { id: '14-wheel', name: '14-Wheel Lorry', axles: 4, uses: ['Medium projects', 'Contractor supply', 'Multi-day pours'], listedCapacity: 'Approx. 120–150 CFT (as listed on current site)' },
  { id: '20-ton', name: '20-Ton Bulk Transport', axles: 4, uses: ['Apartment projects', 'Large commercial sites', 'Scheduled bulk supply'], listedCapacity: '20-ton label (as listed on current site)' },
]

export const services = [
  { title: 'Residential construction supply', text: 'Sand, aggregates and bricks for independent houses, from foundation to plastering.' },
  { title: 'Commercial construction supply', text: 'Material supply for offices, shops and commercial buildings on your schedule.' },
  { title: 'Apartment project supply', text: 'Planned multi-load deliveries for multi-storey residential developments.' },
  { title: 'Bulk sand transportation', text: 'Lorry-load sand transport for projects that need volume and continuity.' },
  { title: 'Builder & contractor supply', text: 'Repeat supply for builders and contractors with grade-specific enquiries.' },
  { title: 'Road construction material', text: 'Aggregates, kankara and crusher dust for sub-base and road works.' },
  { title: 'Foundation & RCC material', text: 'Coarse sand, M sand and 20 mm / 40 mm aggregates for structural work.' },
  { title: 'Construction site delivery', text: 'Direct-to-site delivery across Hyderabad, Secunderabad and Cyberabad.' },
]

// Delivery-area list (from current site). Matching an area is not a delivery guarantee.
export const areas = [
  'Kukatpally', 'Miyapur', 'Gachibowli', 'Madhapur', 'Kondapur', 'Bachupally',
  'Ameerpet', 'Banjara Hills', 'Jubilee Hills', 'Secunderabad', 'Begumpet', 'KPHB', 'Chanda Nagar',
]

// Approved answers only. `answer: null` shows a "ask us directly" prompt instead of an invented answer.
export const faqs = [
  { q: 'What is the river sand rate per lorry in Hyderabad?', a: 'River sand rates change with grade, quarry availability, quantity and delivery distance. Call or WhatsApp us with your area and requirement for today\'s rate.' },
  { q: 'What is the M Sand rate per tonne?', a: 'M Sand is quoted per tonne and depends on grade (concrete or plastering), quantity and distance. Ask us for today\'s rate.' },
  { q: 'Is same-day delivery available?', a: 'The existing company website advertises same-day and next-day delivery. Contact us to confirm availability for your location and load.' },
  { q: 'What lorry sizes are available?', a: 'Enquire about 10-wheel, 14-wheel and bulk transport options. Confirm capacity and site access before booking.' },
  { q: 'Which sand should I choose — river sand or M Sand?', a: 'River sand and manufactured sand can both be suitable depending on grading and the application. Confirm the specification with your engineer.' },
  { q: 'Which sand is suitable for plastering?', a: 'Use sand graded for plastering, such as fine river sand or suitable P Sand. Confirm grading before ordering.' },
  { q: 'Which sand should I use for concrete and RCC?', a: 'Use sand and aggregates meeting the concrete mix design and engineer-approved grading requirements.' },
  { q: 'How do I book a lorry?', a: 'Send your name, delivery area, material, approximate quantity and preferred date via the quote form or WhatsApp. We confirm price, vehicle and timing with you directly — a booking is confirmed only after we reply.' },
  { q: 'Do you supply bulk orders for projects?', a: 'Yes — we take enquiries for multi-load and project supply. Share your project location, materials and schedule for a project-specific quote.' },
  { q: 'Do you deliver to my area?', a: 'We serve Hyderabad, Secunderabad and Cyberabad. Search your area on the Delivery Areas page and send us an availability enquiry — we confirm each delivery individually.' },
  { q: 'How much material do I need for my construction?', a: 'Quantity depends on dimensions, mix design and wastage. Share your measurements and consult your engineer before confirming the order.' },
  { q: 'How are transportation charges calculated?', a: 'Transport depends mainly on distance to your site and vehicle size. It is included in the quote we send you.' },
  { q: 'What aggregate sizes are available?', a: '10 mm, 20 mm and 40 mm crushed granite aggregates, plus crusher dust.' },
  { q: 'Which bricks do you supply?', a: 'Karimnagar first-class, wire-cut and second-class red bricks. Bricks are quoted per 1,000.' },
]

// Testimonials published on the company's reference website; summaries, not verbatim quotes.
export const reviewSummary = { rating: 4.8, count: 312, platforms: ['Google', 'Justdial', 'Facebook'] }
export const publishedReviews = [
  { name: 'Ramesh Reddy', role: 'Civil Contractor', area: 'Secunderabad', source: 'Google', text: '"The IS 383 river sand quality is excellent and the lorry always arrives on time. Honest loading and proper delivery receipts make my job easier. JL Sand Suppliers is my go-to for every project."' },
  { name: 'Sunita Verma', role: 'Homeowner', area: 'Kukatpally', source: 'Justdial', text: '"Same-day delivery, clean material and very competitive pricing. The sand was washed and ready for plastering. Highly recommend JL Sand Suppliers for home construction."' },
  { name: 'Vijay Kumar', role: 'Developer', area: 'Kompally', source: 'Facebook', text: '"Reliable bulk delivery for our apartment project with consistent quality across every load. Multiple-lorry scheduling was handled smoothly. Great partner for large construction sites."' },
]

export const deliverySteps = ['Material Selection', 'Loading', 'Transportation', 'Site Delivery', 'Unloading']

export const lorryOptions = ['10-Wheel Lorry', '14-Wheel Lorry', '20-Ton Bulk Transport', 'Not sure']
export const materialOptions = ['River Sand', 'M Sand / Robo Sand', 'Aggregates / Jelly', 'Red Bricks', 'Kankara', 'Crusher Dust', 'Mixed / Multiple']
