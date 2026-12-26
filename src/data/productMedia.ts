import { CategoryId, InventoryItem } from '../types/store';

export const PRODUCT_IMAGES = {
  paints: '/src/assets/images/product_happilac_paints_1798270269575.jpg',
  motorsDrums: '/src/assets/images/product_water_motors_drums_1798270271995.jpg',
  taps: '/src/assets/images/product_fancy_taps_1798270270323.jpg',
  showers: '/src/assets/images/product_fancy_showers_1798270273091.jpg',
  doorsHardware: '/src/assets/images/product_door_kundiya_stands_1798270273839.jpg',
  fridgeJali: '/src/assets/images/product_fridge_jali_1798270273073.jpg',
  shopExterior: '/assets/aistudio/image_161c96c3.png',
  shopInterior: '/assets/aistudio/image_987e03ed.png',
} as const;

export interface ProductMediaMeta {
  src: string;
  objectPosition: string;
  alt: string;
}

export function getCategoryCoverImage(category: CategoryId): ProductMediaMeta {
  switch (category) {
    case 'paints':
      return {
        src: PRODUCT_IMAGES.paints,
        objectPosition: 'center center',
        alt: 'Paints, weather shield drums, emulsions, rollers and color swatches',
      };
    case 'motors-drums':
      return {
        src: PRODUCT_IMAGES.motorsDrums,
        objectPosition: 'center center',
        alt: 'Domestic copper water pump motor beside overhead tank drum and storage drum',
      };
    case 'taps-showers':
      return {
        src: PRODUCT_IMAGES.taps,
        objectPosition: 'center center',
        alt: 'Assorted designer bathroom and kitchen taps in matte black, rose gold, chrome and brass',
      };
    case 'doors-locks':
      return {
        src: PRODUCT_IMAGES.doorsHardware,
        objectPosition: 'center center',
        alt: 'Door kundiya, hydraulic door stands, magnetic stoppers, latches and mortise locks',
      };
    case 'fridge-jali':
      return {
        src: PRODUCT_IMAGES.fridgeJali,
        objectPosition: 'center center',
        alt: 'Custom-made PVC coated and stainless steel refrigerator wire shelves and freezer baskets',
      };
    case 'pipes-tools':
    default:
      return {
        src: PRODUCT_IMAGES.motorsDrums,
        objectPosition: '48% 72%',
        alt: 'Brass plumbing fittings, valves, and industrial hardware supplies',
      };
  }
}

export function getProductImageMeta(item: Pick<InventoryItem, 'category' | 'subCategory' | 'name' | 'finish'>): ProductMediaMeta {
  const name = item.name.toLowerCase();
  const sub = item.subCategory.toLowerCase();
  const finish = (item.finish ?? '').toLowerCase();

  if (item.category === 'paints') {
    if (name.includes('weather shield') || sub.includes('exterior')) {
      return { src: PRODUCT_IMAGES.paints, objectPosition: '72% 55%', alt: item.name };
    }
    if (name.includes('emulsion') || sub.includes('interior')) {
      return { src: PRODUCT_IMAGES.paints, objectPosition: '22% 62%', alt: item.name };
    }
    if (name.includes('enamel') || name.includes('putty')) {
      return { src: PRODUCT_IMAGES.paints, objectPosition: '42% 66%', alt: item.name };
    }
    if (name.includes('roller') || name.includes('brush')) {
      return { src: PRODUCT_IMAGES.paints, objectPosition: '88% 65%', alt: item.name };
    }
    return { src: PRODUCT_IMAGES.paints, objectPosition: 'center center', alt: item.name };
  }

  if (item.category === 'motors-drums') {
    if (sub.includes('drum') || name.includes('tank')) {
      return { src: PRODUCT_IMAGES.motorsDrums, objectPosition: '70% 50%', alt: item.name };
    }
    if (name.includes('pressure') || name.includes('valve')) {
      return { src: PRODUCT_IMAGES.motorsDrums, objectPosition: '56% 74%', alt: item.name };
    }
    return { src: PRODUCT_IMAGES.motorsDrums, objectPosition: '24% 62%', alt: item.name };
  }

  if (item.category === 'taps-showers') {
    if (sub.includes('fancy shower') || name.includes('rain shower')) {
      return { src: PRODUCT_IMAGES.showers, objectPosition: '36% 36%', alt: item.name };
    }
    if (sub.includes('muslim')) {
      return { src: PRODUCT_IMAGES.showers, objectPosition: '78% 60%', alt: item.name };
    }
    if (name.includes('waterfall') || (finish.includes('black') && sub.includes('basin'))) {
      return { src: PRODUCT_IMAGES.taps, objectPosition: '15% 65%', alt: item.name };
    }
    if (finish.includes('rose gold') || name.includes('tall')) {
      return { src: PRODUCT_IMAGES.taps, objectPosition: '35% 52%', alt: item.name };
    }
    if (sub.includes('sink') || name.includes('swan')) {
      return { src: PRODUCT_IMAGES.taps, objectPosition: '58% 48%', alt: item.name };
    }
    if (sub.includes('bib') || sub.includes('valve')) {
      return { src: PRODUCT_IMAGES.taps, objectPosition: '86% 62%', alt: item.name };
    }
    return { src: PRODUCT_IMAGES.taps, objectPosition: 'center center', alt: item.name };
  }

  if (item.category === 'doors-locks') {
    if (sub.includes('handle') || sub.includes('pull')) {
      return { src: PRODUCT_IMAGES.shopInterior, objectPosition: 'center center', alt: item.name };
    }
    if (sub.includes('kundi') || sub.includes('latch')) {
      return {
        src: PRODUCT_IMAGES.doorsHardware,
        objectPosition: finish.includes('gold') || finish.includes('brass') ? '24% 50%' : '10% 50%',
        alt: item.name,
      };
    }
    if (name.includes('hydraulic')) {
      return { src: PRODUCT_IMAGES.doorsHardware, objectPosition: '42% 50%', alt: item.name };
    }
    if (name.includes('magnetic') || name.includes('dome')) {
      return { src: PRODUCT_IMAGES.doorsHardware, objectPosition: '58% 50%', alt: item.name };
    }
    if (name.includes('kick')) {
      return { src: PRODUCT_IMAGES.doorsHardware, objectPosition: '73% 50%', alt: item.name };
    }
    if (sub.includes('lock')) {
      return { src: PRODUCT_IMAGES.doorsHardware, objectPosition: '90% 50%', alt: item.name };
    }
    return { src: PRODUCT_IMAGES.doorsHardware, objectPosition: 'center center', alt: item.name };
  }

  if (item.category === 'fridge-jali') {
    if (name.includes('stainless') || name.includes('partition')) {
      return { src: PRODUCT_IMAGES.fridgeJali, objectPosition: '52% 52%', alt: item.name };
    }
    if (name.includes('basket') || name.includes('hanging')) {
      return { src: PRODUCT_IMAGES.fridgeJali, objectPosition: '82% 52%', alt: item.name };
    }
    if (name.includes('roll') || sub.includes('raw')) {
      return { src: PRODUCT_IMAGES.fridgeJali, objectPosition: '52% 48%', alt: item.name };
    }
    return { src: PRODUCT_IMAGES.fridgeJali, objectPosition: '22% 52%', alt: item.name };
  }

  // pipes-tools
  return { src: PRODUCT_IMAGES.motorsDrums, objectPosition: '56% 74%', alt: item.name };
}

export interface PaintShade {
  code: string;
  name: string;
  hex: string;
  family: 'Neutrals' | 'Blues & Greys' | 'Warm Earth';
  recommendedLine: string;
}

export const PAINT_SHADES: PaintShade[] = [
  { code: 'HP-101', name: 'Silk Off-White', hex: '#F4F1EA', family: 'Neutrals', recommendedLine: 'Plastic Emulsion / Weather Shield' },
  { code: 'HP-108', name: 'Antique Ivory', hex: '#EDE4D3', family: 'Neutrals', recommendedLine: 'Plastic Emulsion' },
  { code: 'HP-204', name: 'Sandstone Cream', hex: '#DFD2BE', family: 'Warm Earth', recommendedLine: 'Weather Shield Exterior' },
  { code: 'HP-219', name: 'Warm Clay', hex: '#C69F83', family: 'Warm Earth', recommendedLine: 'Luxury Silk Emulsion' },
  { code: 'HP-231', name: 'Terracotta Dusk', hex: '#AE765E', family: 'Warm Earth', recommendedLine: 'Weather Shield Accent' },
  { code: 'HP-302', name: 'Dove Mist Grey', hex: '#D4D9DF', family: 'Blues & Greys', recommendedLine: 'Plastic Emulsion' },
  { code: 'HP-314', name: 'Architectural Slate', hex: '#8894A4', family: 'Blues & Greys', recommendedLine: 'Weather Shield Exterior' },
  { code: 'HP-329', name: 'Royal Happilac Indigo', hex: '#242B7A', family: 'Blues & Greys', recommendedLine: 'Synthetic Gloss Enamel' },
];
