export const ASSETS = {
  logo: '/src/assets/images/sangla_floating_brush_stroke_1798276704123.jpg',
  hero: '/assets/aistudio/Screenshot_2026-12-26_012136_7e7d6f60.png',
  paints: '/src/assets/images/happilac_paint_buckets_1798272138425.jpg',
  motorsDrums: '/src/assets/images/product_water_motors_drums_1798270271995.jpg',
  taps: '/src/assets/images/product_fancy_taps_1798270270323.jpg',
  showers: '/src/assets/images/product_fancy_showers_1798270273091.jpg',
  doorHardware: '/src/assets/images/product_door_kundiya_stands_1798270273839.jpg',
  steelWireRacks: '/src/assets/images/product_fridge_jali_1798270273073.jpg',
  ironDoors: '/src/assets/images/cat_iron_steel_doors_1798270906001.jpg',
  fabrication: '/src/assets/images/cat_custom_fabrication_1798270904403.jpg',
  fabRawFrame: '/src/assets/images/cat_fab_raw_frame_1798270906786.jpg',
  metalSheetsPipes: '/src/assets/images/cat_metal_sheets_pipes_1798270903900.jpg',
  kitchenHardware: '/src/assets/images/cat_kitchen_hardware_1798270906854.jpg',
  shopExterior: '/assets/aistudio/image_161c96c3.png',
  shopInterior: '/assets/aistudio/image_987e03ed.png',
  shopMapPin: '/assets/aistudio/image_c03c02a3.png',
  showroomFull: '/src/assets/images/sangla_hero_products_display_1798275704170.jpg',
  showroomLuxury: '/src/assets/images/sangla_hero_clean_1798274535514.jpg',
  industrialHardware: '/src/assets/images/hero_industrial_hardware_1798270905207.jpg',
} as const;

export const REVIEW_SUMMARY = {
  rating: 4.0,
  totalReviews: 219,
  bars: [
    { stars: 5, widthPct: 100 },
    { stars: 4, widthPct: 39 },
    { stars: 3, widthPct: 26 },
    { stars: 2, widthPct: 10 },
    { stars: 1, widthPct: 18 },
  ],
} as const;

export interface CustomerReview {
  id: string;
  author: string;
  category: string;
  rating: number;
  text: string;
  isSample?: boolean;
}

export const DEFAULT_CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Happilac Paints Buyer',
    category: 'Paints & Drums',
    rating: 5,
    text: 'Original Happilac Weather Shield drums, interior emulsions, and shade guidance available in one shop.',
    isSample: true,
  },
  {
    id: 'rev-2',
    author: 'Door & Hardware Customer',
    category: 'Locks, Handles & Stands',
    rating: 4,
    text: 'Wide range of door kundiya, heavy mortise locks, hydraulic closers, and modern handle designs.',
    isSample: true,
  },
  {
    id: 'rev-3',
    author: 'Sanitary & Fittings Buyer',
    category: 'Taps & Showers',
    rating: 4,
    text: 'Stylish basin mixers, swan-neck kitchen taps, overhead rain showers, and brass fittings in stock.',
    isSample: true,
  },
  {
    id: 'rev-4',
    author: 'Custom Fabrication Client',
    category: 'Fridge Jali & Steelwork',
    rating: 5,
    text: 'Made-to-measure fridge wire racks (jali), iron doors, and welded gates finished to exact dimensions.',
    isSample: true,
  },
  {
    id: 'rev-5',
    author: 'Construction Contractor',
    category: 'Motors, Tanks & Pipes',
    rating: 4,
    text: 'Convenient one-stop store in Hajiabad, Faisalabad for water motors, drums, steel sheets, and hardware.',
    isSample: true,
  },
];

export interface StoreProfile {
  storeName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  cityRegion: string;
  hoursWeekdays: string;
  hoursSunday: string;
  mapsQuery: string;
}

export const DEFAULT_STORE_PROFILE: StoreProfile = {
  storeName: 'Sangla Paint & Hardware Store',
  tagline: 'Authorized Happilac Paints · Hardware · Steel · Custom Fabrication',
  phone: '0308-7205588',
  whatsappNumber: '923087205588',
  email: 'contact@sanglapaint.com',
  address: 'Hajiabad',
  cityRegion: 'Faisalabad, Pakistan',
  hoursWeekdays: 'Mon – Sat · 9:00 AM – 8:00 PM',
  hoursSunday: 'Sunday · By Appointment / Closed',
  mapsQuery: 'Sangla Paint & Hardware Store, Hajiabad, Faisalabad',
};

export type ProductCategoryId =
  | 'all'
  | 'paints-drums'
  | 'iron-steel'
  | 'custom-fab'
  | 'doors-designs'
  | 'handles-knobs'
  | 'locks-hinges'
  | 'taps-faucets'
  | 'bathroom-acc'
  | 'kitchen-hw'
  | 'sheets-pipes';

export interface ProductCategory {
  id: Exclude<ProductCategoryId, 'all'>;
  number: string;
  title: string;
  description: string;
  image: string;
  objectPosition?: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'paints-drums',
    number: '01',
    title: 'Happilac Paints & Paint Drums',
    description: 'Authorized Happilac exterior weather shields, silk emulsions, gloss enamels, brushes, rollers, and full 16L paint drums.',
    image: ASSETS.paints,
    objectPosition: 'center center',
  },
  {
    id: 'iron-steel',
    number: '02',
    title: 'Iron & Steel Products',
    description: 'Heavy-gauge iron bars, custom wire racks, refrigerator shelves, frames, and durable steel fittings.',
    image: ASSETS.steelWireRacks,
    objectPosition: 'center center',
  },
  {
    id: 'custom-fab',
    number: '03',
    title: 'Custom Metal Fabrication',
    description: 'Precision welding, custom steel gates, grills, staircases, commercial racks, and made-to-order ironwork.',
    image: ASSETS.fabrication,
    objectPosition: 'center center',
  },
  {
    id: 'doors-designs',
    number: '04',
    title: 'Stylish Doors & Designs',
    description: 'Architectural laser-cut iron doors, reinforced steel security doors, and bespoke powder-coated finishes.',
    image: ASSETS.ironDoors,
    objectPosition: 'center center',
  },
  {
    id: 'handles-knobs',
    number: '05',
    title: 'Door Handles & Knobs',
    description: 'Showroom collections of matte black, brushed gold, brass, and chrome pull handles and cabinet knobs.',
    image: ASSETS.shopInterior,
    objectPosition: 'center center',
  },
  {
    id: 'locks-hinges',
    number: '06',
    title: 'Locks & Hinges',
    description: 'Heavy-duty mortise locks, sliding tower bolt latches, hydraulic door closers, magnetic stoppers, and hinges.',
    image: ASSETS.doorHardware,
    objectPosition: 'center center',
  },
  {
    id: 'taps-faucets',
    number: '07',
    title: 'Taps & Faucets',
    description: 'Waterfall basin mixers, tall rose gold pillar taps, swan-neck kitchen mixers, and solid brass bib cocks.',
    image: ASSETS.taps,
    objectPosition: 'center center',
  },
  {
    id: 'bathroom-acc',
    number: '08',
    title: 'Bathroom Accessories',
    description: 'Overhead rain shower sets, concealed thermostatic mixers, stainless Muslim showers, and drainage traps.',
    image: ASSETS.showers,
    objectPosition: 'center center',
  },
  {
    id: 'kitchen-hw',
    number: '09',
    title: 'Kitchen Hardware',
    description: 'Anodized edge pulls, soft-close concealed hinges, high-arc sink faucets, and built-in steel wire baskets.',
    image: ASSETS.kitchenHardware,
    objectPosition: 'center center',
  },
  {
    id: 'sheets-pipes',
    number: '10',
    title: 'Metal Sheets & Pipes',
    description: 'Brushed stainless steel sheets, hollow square iron tubing, galvanized round pipes, and solid steel flats.',
    image: ASSETS.metalSheetsPipes,
    objectPosition: 'center center',
  },
];

export interface CatalogProduct {
  id: string;
  code: string;
  name: string;
  category: Exclude<ProductCategoryId, 'all'>;
  summary: string;
  description: string;
  material: string;
  finishes: string[];
  dimensions: string;
  availability: 'In Stock' | 'Made to Order' | 'Multiple Sizes';
  image: string;
  objectPosition?: string;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'prod-01',
    code: 'PT-16L',
    name: 'Happilac Weather Shield Paint Drum (16L)',
    category: 'paints-drums',
    summary: 'Weatherproof Happilac exterior coating in 16L drums & shade matching.',
    description: 'Original Happilac exterior acrylic emulsion engineered for harsh sun, rain, and dust resistance. Available in full 16-liter drums, 4-liter gallons, and custom tinted shades.',
    material: 'Pure Acrylic Emulsion',
    finishes: ['Matte Smooth', 'Low Sheen', 'Custom Tinted'],
    dimensions: '16 Litre Drum / 3.64L Gallon',
    availability: 'In Stock',
    image: ASSETS.paints,
    objectPosition: 'center center',
  },
  {
    id: 'prod-03',
    code: 'IR-WRK',
    name: 'Custom Steel Wire Racks & Fridge Jali',
    category: 'iron-steel',
    summary: 'PVC-coated & SS 304 wire shelves built to exact dimensions.',
    description: 'Reinforced heavy-gauge welded wire racks, deep freezer hanging baskets, and refrigerator shelf replacements fabricated in-house to match any brand or custom slot width.',
    material: 'SS 304 / PVC-Coated Steel',
    finishes: ['White PVC Coat', 'Brushed Stainless', 'Powder Coat'],
    dimensions: 'Custom Width × Depth',
    availability: 'Made to Order',
    image: ASSETS.steelWireRacks,
    objectPosition: 'center center',
  },
  {
    id: 'prod-04',
    code: 'IR-PMP',
    name: 'Water Motors, Tank Drums & Valve Kits',
    category: 'iron-steel',
    summary: 'Copper-winding pump motors beside heavy-duty storage drums.',
    description: 'Industrial-grade domestic monoblock water pumps paired with triple-layer UV overhead storage tanks, HDPE drums, and precision solid brass check valves and pressure gauges.',
    material: 'Cast Iron / Copper / HDPE',
    finishes: ['Metallic Blue', 'UV White', 'Industrial Blue'],
    dimensions: '0.5–1.5 HP · 200L–500L',
    availability: 'In Stock',
    image: ASSETS.motorsDrums,
    objectPosition: 'center center',
  },
  {
    id: 'prod-05',
    code: 'CF-GTE',
    name: 'Custom Welded Steel Gates & Grills',
    category: 'custom-fab',
    summary: 'Made-to-measure geometric security gates, railings & frames.',
    description: 'Built from customer sketches or site measurements by experienced metalworkers. Includes rust-inhibiting primer, smooth ground welds, and oven-baked matte or gloss coatings.',
    material: 'Heavy MS Square Tube & Plate',
    finishes: ['Matte Black', 'Charcoal Grey', 'Epoxy Primer'],
    dimensions: 'Built to Site Size',
    availability: 'Made to Order',
    image: ASSETS.fabrication,
    objectPosition: 'center center',
  },
  {
    id: 'prod-06',
    code: 'CF-FRM',
    name: 'Raw Structural Steel Door Frames',
    category: 'custom-fab',
    summary: 'Precision-clamped welded frames ready for coating or glazing.',
    description: 'Square-checked structural iron and steel door sub-frames engineered for maximum rigidity and seamless hinge mounting. Available unfinished or fully powder-coated.',
    material: 'Mild Steel Hollow Section',
    finishes: ['Raw Mill Finish', 'Red Oxide Primer', 'Matte Black'],
    dimensions: 'Standard & Oversized',
    availability: 'Made to Order',
    image: ASSETS.fabRawFrame,
    objectPosition: 'center center',
  },
  {
    id: 'prod-07',
    code: 'DR-LAS',
    name: 'Laser-Cut Architectural Steel Entrance Door',
    category: 'doors-designs',
    summary: 'Geometric matte black steel door with brushed brass pull bar.',
    description: 'Statement main entrance door uniting reinforced steel security construction with precision geometric openwork panels, insulated glass backing option, and full-height pull handle.',
    material: 'Heavy Gauge Steel & Brass',
    finishes: ['Matte Black', 'Anthracite', 'Bronze Accent'],
    dimensions: 'Custom Door Openings',
    availability: 'Made to Order',
    image: ASSETS.ironDoors,
    objectPosition: 'center center',
  },
  {
    id: 'prod-08',
    code: 'HD-SGN',
    name: 'Designer Pull Handles & Cabinet Knobs',
    category: 'handles-knobs',
    summary: 'Showroom wall selection in matte black, gold & mirror chrome.',
    description: 'Curated modern architectural handles matching our actual showroom display—ideal for main wooden doors, steel entrance doors, wardrobes, and luxury kitchen cabinetry.',
    material: 'Solid Zinc Alloy / SS / Brass',
    finishes: ['Matte Black', 'Brushed Gold', 'Chrome'],
    dimensions: '6", 8", 12", 18" & Pull Bars',
    availability: 'Multiple Sizes',
    image: ASSETS.shopInterior,
    objectPosition: 'center center',
  },
  {
    id: 'prod-09',
    code: 'LK-SET',
    name: 'Mortise Locks, Sliding Latches & Door Closers',
    category: 'locks-hinges',
    summary: 'Security bolts, hydraulic closers, magnetic stoppers & hinges.',
    description: 'Complete door hardware system covering solid SS sliding tower bolts, decorative brass latches, heavy-duty overhead hydraulic door closers, magnetic floor stoppers, and lever locks.',
    material: 'Stainless Steel 304 / Solid Brass',
    finishes: ['Satin Nickel', 'Antique Brass', 'Matte Black'],
    dimensions: '6"–12" Bolts · 45–85kg Closer',
    availability: 'In Stock',
    image: ASSETS.doorHardware,
    objectPosition: 'center center',
  },
  {
    id: 'prod-10',
    code: 'TP-WFL',
    name: 'Waterfall & Rose Gold Basin Mixers',
    category: 'taps-faucets',
    summary: 'Single-lever architectural basin taps with ceramic cartridges.',
    description: 'Contemporary spout geometry built over solid brass internal bodies for smooth hot-and-cold mixing, zero-drip ceramic sealing, and corrosion-resistant PVD surface finishes.',
    material: 'Lead-Free Solid Brass',
    finishes: ['Matte Black', 'Brushed Rose Gold', 'Mirror Chrome'],
    dimensions: 'Standard & Tall Bowl Mount',
    availability: 'In Stock',
    image: ASSETS.taps,
    objectPosition: 'center center',
  },
  {
    id: 'prod-12',
    code: 'BT-RNS',
    name: 'Overhead Rain Shower & Muslim Shower Sets',
    category: 'bathroom-acc',
    summary: '12" square rain heads, concealed mixers & SS bidet jets.',
    description: 'Turn any bathroom into a refined architectural retreat with ultra-thin matte black overhead rain showers, brushed gold concealed thermostatic valves, and solid steel Muslim showers.',
    material: 'Stainless Steel 304 / Brass',
    finishes: ['Matte Black', 'Brushed Gold', 'Brushed Steel'],
    dimensions: '10" / 12" Head · 1.2m Hose',
    availability: 'In Stock',
    image: ASSETS.showers,
    objectPosition: 'center center',
  },
  {
    id: 'prod-13',
    code: 'KT-HW1',
    name: 'Modern Kitchen Pulls, Hinges & Wire Baskets',
    category: 'kitchen-hw',
    summary: 'Anodized edge pulls, high-arc faucets & soft-close steel hinges.',
    description: 'Everything required to outfit a durable modern kitchen: slim matte-black profile handles, brushed steel high-arc sink faucets, hydraulic cabinet hinges, and rustproof dish baskets.',
    material: 'Anodized Aluminum & SS 304',
    finishes: ['Matte Black', 'Brushed Stainless'],
    dimensions: 'Multiple Modular Sizes',
    availability: 'Multiple Sizes',
    image: ASSETS.kitchenHardware,
    objectPosition: 'center center',
  },
  {
    id: 'prod-14',
    code: 'MS-SHP',
    name: 'Stainless Sheets, Square Tubes & GI Pipes',
    category: 'sheets-pipes',
    summary: 'Mill-grade brushed sheets, hollow sections, and structural flats.',
    description: 'Direct warehouse supply of brushed stainless steel sheets, black iron hollow square tubing, round galvanized pipes, and flat steel bars cut and bundled to project requirements.',
    material: 'SS 304 / MS / Galvanized Iron',
    finishes: ['Brushed Mill', 'Black Iron', 'Galvanized'],
    dimensions: 'Multiple Gauges & Lengths',
    availability: 'Multiple Sizes',
    image: ASSETS.metalSheetsPipes,
    objectPosition: 'center center',
  },
];

export interface GalleryPhoto {
  id: string;
  title: string;
  category: string;
  src: string;
  objectPosition?: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { id: 'gal-12', title: 'Sangla Paint & Hardware Storefront', category: 'Showroom', src: ASSETS.shopExterior, objectPosition: '50% 42%' },
  { id: 'gal-showroom', title: 'Paint, Sanitary & Door Showroom', category: 'Showroom', src: ASSETS.showroomLuxury, objectPosition: 'center center' },
  { id: 'gal-industrial', title: 'Black Steel Door, Pipes & Welding Gear', category: 'Steel', src: ASSETS.industrialHardware, objectPosition: 'center center' },
  { id: 'gal-11', title: 'Motors, Overhead Tank Drums & Valves', category: 'Hardware', src: ASSETS.motorsDrums, objectPosition: 'center center' },
];

export const WHY_CHOOSE_ITEMS = [
  {
    number: '01',
    title: 'Wide Product Variety',
    description: 'From exterior paint drums and steel pipes to delicate designer handles and kitchen faucets—source every stage of construction in one visit.',
  },
  {
    number: '02',
    title: 'Multiple Designs Available',
    description: 'Explore modern matte black, brushed gold, rose gold, mirror chrome, and antique brass finishes across handles, taps, showers, and doors.',
  },
  {
    number: '03',
    title: 'Quality Materials',
    description: 'Dependable weather-shield coatings, pure copper pump windings, solid brass valve cores, and heavy-gauge stainless and mild steel stock.',
  },
  {
    number: '04',
    title: 'Custom Fabrication',
    description: 'Bring your measurements or sketch. Our fabrication team welds custom iron doors, gates, grills, steel frames, and wire racks to exact specs.',
  },
  {
    number: '05',
    title: 'Customer Satisfaction',
    description: 'Clear pricing guidance, honest finish recommendations, and dependable follow-through tailored for homeowners, builders, and contractors.',
  },
  {
    number: '06',
    title: 'Professional Service',
    description: 'Fast quote turnaround, careful material matching, and direct counter or WhatsApp assistance from first inquiry through final installation.',
  },
];

export const QUICK_SERVICES = [
  {
    id: 'paints-drums' as const,
    title: 'Happilac Paints & Drums',
    subtitle: 'Weather shield, emulsions & tinting',
  },
  {
    id: 'taps-faucets' as const,
    title: 'Taps, Showers & Sanitary',
    subtitle: 'Fancy mixers, rain heads & valves',
  },
  {
    id: 'doors-designs' as const,
    title: 'Doors, Locks & Stands',
    subtitle: 'Kundiya, pull bars & door closers',
  },
  {
    id: 'iron-steel' as const,
    title: 'Custom Steel & Fridge Jali',
    subtitle: 'Made-to-measure wire racks & gates',
  },
];

export const STORE_FAQS = [
  {
    q: 'Do you sell original Happilac Paints in full drums and gallons?',
    a: 'Yes. As an authorized Happilac Paints dealer in Hajiabad, Faisalabad, we stock Weather Shield 16L drums, interior silk emulsions, gloss enamels, primers, brushes, rollers, and color shade guides.',
  },
  {
    q: 'Can you make custom fridge jali (wire racks) and iron doors to size?',
    a: 'Yes. Bring your measurements or a sample shelf to the shop or send them on WhatsApp (0308-7205588). Our workshop fabricates custom PVC-coated and stainless-steel fridge jali, gates, grills, and steel doors.',
  },
  {
    q: 'Do you supply water motors, overhead tanks, fancy taps, and door hardware?',
    a: 'Yes. We carry monoblock water pump motors, tank drums, brass valves, modern waterfall and kitchen faucets, overhead rain showers, Muslim showers, door locks, kundiya, hydraulic closers, and door stands.',
  },
  {
    q: 'How can I check current rates or place an order?',
    a: 'You can visit our store directly in Hajiabad, Faisalabad (Mon – Sat, 9:00 AM – 8:00 PM), call us at 0308-7205588, or message us on WhatsApp for quick pricing and wholesale contractor estimates.',
  },
];

export function buildWhatsAppUrl(rawNumber: string, message: string): string {
  const digits = rawNumber.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
