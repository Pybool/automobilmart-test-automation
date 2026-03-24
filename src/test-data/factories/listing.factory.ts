// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type BrandSlug =
  | 'bmw'
  | 'mercedes-benz'
  | 'lexus'
  | 'toyota'
  | 'honda'
  | 'audi'
  | 'tesla'
  | 'porsche'
  | 'ford'
  | 'rivian'
  | 'cadillac';


export interface BrandDetails {
  name: string;
  images: string[];
}

export interface HistoryEntry {
  date: string;
  event: string;
}

export interface Document {
  name: string;
  type: 'report' | 'pdf' | 'image';
}

export interface MediaItem {
  url: string;
  caption: string;
}

export interface InstallmentOptions {
  allowablePeriods: number[];
  downPaymentPercent?: number;
}

export interface Listing {
  slug: string;
  vin?: string;
  make: string;
  modelName: string;
  year: number;
  price: number;
  mileage: number;
  transmission: string;
  engine: string;
  color: string;
  sellerPhone: string;
  location: string;
  description: string;
  imageUrl: string;
  mediaGallery: MediaItem[];
  features: string[];
  documents: Document[];
  history: HistoryEntry[];
  commonIssues: string[];
  specificIssues: string[];
  availableUnits: number;
  isAvailable: boolean;
  isAHotDeal: boolean;
  isNewArrival: boolean;
  onHomePageCarousel: boolean;
  installmentOptions: InstallmentOptions;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers (mirror the logic from mock-data.ts)
// ─────────────────────────────────────────────────────────────────────────────

const createSlug = (make: string, model: string, year: number, engine: string): string =>
  `${make}-${model}-${year}-${engine}`
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '-');

const VIN_CHARS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';

const BRAND_WMI: Record<string, string[]> = {
  'mercedes benz': ['WDD', 'WDB', '4JG'],
  'mercedes-benz': ['WDD', 'WDB', '4JG'],
  toyota:          ['JT2', 'JT3'],
  bmw:             ['WBA', 'WBS'],
  lexus:           ['JTJ', 'JTH'],
  honda:           ['JHM', '1HG'],
  ford:            ['1FA', '1FM', '1FT'],
  tesla:           ['5YJ'],
  porsche:         ['WP0', 'WP1'],
  rivian:          ['7FC'],
  cadillac:        ['1GY'],
};

const generateVIN = (make: string): string => {
  const key      = make.toLowerCase().trim();
  const prefixes = BRAND_WMI[key] ?? ['XXX'];
  const prefix   = prefixes[Math.floor(Math.random() * prefixes.length)];
  let vin        = prefix;
  while (vin.length < 17) {
    vin += VIN_CHARS.charAt(Math.floor(Math.random() * VIN_CHARS.length));
  }
  return `${vin.slice(0, 3)}${vin.slice(3, 8)}${vin.slice(8, 13)}${vin.slice(13)}`;
};

const buildGallery = (url: string): MediaItem[] => [
  { url, caption: 'Exterior View 1' },
  { url, caption: 'Interior View'   },
  { url, caption: 'Side Profile'    },
  { url, caption: 'Rear Profile'    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Base data — first 10 cars from RAW_MOCK_CARS
// ─────────────────────────────────────────────────────────────────────────────

const STANDARD_FEATURES = [
  'Premium Sound System',
  'Heated Seats',
  'Navigation & Infotainment System',
  'Backup Camera',
  'Advanced Safety Suite',
];

const STANDARD_DOCUMENTS: Document[] = [
  { name: 'Vehicle History Report (CARFAX)', type: 'report' },
  { name: 'Original Window Sticker',         type: 'pdf'    },
];

type RawListing = Omit<Listing, 'slug' | 'mediaGallery'> & { imageUrl: string };

const RAW_LISTINGS: RawListing[] = [
  {
    vin: 'JTHBK1GG0R2000001',
    make: 'Lexus',
    modelName: 'Model ES',
    year: 2024,
    price: 89_990,
    mileage: 4_500,
    transmission: 'Automatic',
    engine: '3.5L V6 (268 HP)',
    color: 'Caviar Metallic',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://di-uploads-pod23.dealerinspire.com/newportlexus/uploads/2024/01/N2024-ES350-2.jpg',
    description: 'Lexus crafted the ES to combine luxurious comfort with modern performance, offering a smooth ride, refined cabin materials, and advanced technology that makes every journey feel exceptionally premium.',
    features: STANDARD_FEATURES,
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2024-03-01', event: 'First Registered Owner' },
      { date: '2024-10-15', event: '5K Mile Service Completed (Lexus Dealer)' },
    ],
    commonIssues: [
      'Infotainment touchpad sensitivity issues',
      'Fuel pump recall (on specific VIN ranges)',
      'Premature tire wear on factory Bridgestones',
    ],
    specificIssues: [
      'Small scratch on rear passenger door handle',
      'Passenger side floor mat missing',
    ],
    availableUnits: 11,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: '5YJSA1E68RF000002',
    make: 'Tesla',
    modelName: 'Model S Plaid',
    year: 2024,
    price: 89_990,
    mileage: 2_100,
    transmission: 'Automatic',
    engine: 'Tri-Motor All-Wheel Drive (1,020 HP)',
    color: 'Midnight Silver Metallic',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://d2q97jj8nilsnk.cloudfront.net/images/tesla-model-s-plaid-0-60-fastest-tesla.jpg',
    description: 'Tesla engineered the Model S Plaid to demonstrate what electric speed truly means, delivering unmatched acceleration, futuristic software capabilities, and a driving experience that pushes innovation forward.',
    features: [
      'Tri-Motor All-Wheel Drive',
      'Yoke Steering',
      '22-Speaker Audio',
      'Full Self-Driving Capability',
    ],
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2024-05-10', event: 'Delivery to Original Owner' },
      { date: '2024-09-05', event: 'Software Update 2024.32.1 Applied' },
    ],
    commonIssues: [
      'Panel gap inconsistencies',
      'Yoke steering wheel material peeling',
      'Half-shaft vibration under hard acceleration',
      'Phantom braking on Autopilot',
    ],
    specificIssues: [
      'Minor curb rash on front left wheel',
      'Rear trunk latch occasionally requires firm close',
    ],
    availableUnits: 16,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: 'WP0AF2A98RS000003',
    make: 'Porsche',
    modelName: '911 GT3 RS',
    year: 2024,
    price: 241_300,
    mileage: 850,
    transmission: 'Automatic',
    engine: '4.0L Naturally Aspirated Flat-6 (518 HP)',
    color: 'Python Green',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://hips.hearstapps.com/hmg-prod/images/2025-porsche-911-carrera-gts-112-68af3de20cb28.jpg?crop=0.559xw:0.470xh;0.312xw,0.233xh&resize=1200:*',
    description: 'Porsche designed the GT3 RS as a track-ready machine built for enthusiasts who crave precision.',
    features: STANDARD_FEATURES,
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2024-06-20', event: 'Delivered from Factory' },
      { date: '2024-10-01', event: 'Track Day Inspection (Official Porsche Center)' },
    ],
    commonIssues: [
      'Front radiator damage from road debris',
      'Center-lock wheel hub maintenance requirements',
      'Rough idle characteristic of race engine',
    ],
    specificIssues: [
      'Protective film peeling on splitter',
      'Brake pads at 60% life',
    ],
    availableUnits: 1,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: '1FA6P8CF8R5000004',
    make: 'Ford',
    modelName: 'Mustang Dark Horse',
    year: 2024,
    price: 59_270,
    mileage: 6_200,
    transmission: 'Automatic',
    engine: '5.0L Ti-VCT V8 (500 HP)',
    color: 'Blue Ember Metallic',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://www.mustangspecs.com/wp-content/uploads/2019/10/Ford-Mustang_EcoBoost-2015-1600-01-e1595600097670-1024x648.jpg',
    description: 'Ford introduced the Dark Horse as a bold evolution of the Mustang lineup.',
    features: STANDARD_FEATURES,
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2023-12-15', event: 'First Owner Registration' },
      { date: '2024-07-01', event: 'Oil Change and Tire Rotation' },
    ],
    commonIssues: [
      '10-speed harsh shifting when cold',
      'Sync 4 screen glitches',
      'Panel alignment issues',
    ],
    specificIssues: [
      'Stone chips on hood edge',
      'Clutch pedal slightly heavy',
    ],
    availableUnits: 8,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: 'JT2DB02A5R0000005',
    make: 'Toyota',
    modelName: 'GR Supra',
    year: 2024,
    price: 55_400,
    mileage: 8_500,
    transmission: 'Automatic',
    engine: '3.0L Inline-6 Turbo (382 HP)',
    color: 'Absolute Zero White',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://www.gtplanet.net/wp-content/uploads/2019/07/2020_Toyota_Track_Event-14.jpg',
    description: 'Toyota revived the GR Supra with a focus on driver engagement.',
    features: STANDARD_FEATURES,
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2023-01-15', event: 'First Registered Owner' },
      { date: '2024-03-22', event: '10K Mile Service Completed (Dealer)' },
      { date: '2024-08-01', event: 'Major Inspection & Detailing' },
    ],
    commonIssues: [
      'Severe wind buffeting',
      'Oil consumption characteristic',
      'Blind spot visibility issues',
    ],
    specificIssues: [
      'Wind deflectors not installed',
      'Seat leather minor creases',
    ],
    availableUnits: 7,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: '7FARW2H50RE000006',
    make: 'Rivian',
    modelName: 'R1S',
    year: 2024,
    price: 74_900,
    mileage: 12_000,
    transmission: 'Automatic',
    engine: 'Quad-Motor All-Wheel Drive (835 HP)',
    color: 'Launch Green',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://hips.hearstapps.com/hmg-prod/images/2024-rivian-r1s-101-656f7a8c2e297.jpeg',
    description: 'Rivian created the R1S to redefine electric adventure.',
    features: [
      'Quad-Motor AWD',
      'Air Suspension',
      'Camping Mode',
      'Adventure Gear Tunnel',
    ],
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2023-09-01', event: 'Original Delivery' },
      { date: '2024-04-10', event: 'Recall Service performed' },
    ],
    commonIssues: [
      'Front suspension creaks',
      'Vampire battery drain',
      'Wind noise at highway speeds',
    ],
    specificIssues: [
      'Liftgate slightly misaligned',
      'Camp speaker latch sticky',
    ],
    availableUnits: 8,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: 'WBS33AY06R0000007',
    make: 'BMW',
    modelName: 'M3 Competition',
    year: 2024,
    price: 76_000,
    mileage: 3_800,
    transmission: 'Automatic',
    engine: '3.0L Twin-Turbo Inline-6 (503 HP)',
    color: 'Isle of Man Green Metallic',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://media.drive.com.au/obj/tx_q:50,rs:auto:1920:1080:1/caradvice/private/24dcaeaa033eb3e8f9c693aeae44672d',
    description: 'BMW crafted the M3 Competition for enthusiasts seeking intensity.',
    features: STANDARD_FEATURES,
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2024-02-05', event: 'First Owner Registration' },
      { date: '2024-08-20', event: 'Break-in Service Completed' },
    ],
    commonIssues: [
      'Brake squeal',
      'Cooling system stone damage',
      'Harmon Kardon amplifier failure',
    ],
    specificIssues: [
      'Minor windshield chip (repaired)',
      'Cold brake squeak',
    ],
    availableUnits: 5,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: 'WP0ZZZ98ZPS000008',
    make: 'Porsche',
    modelName: 'Cayman GT4',
    year: 2023,
    price: 106_500,
    mileage: 9_900,
    transmission: 'Automatic',
    engine: '4.0L Naturally Aspirated Flat-6 (414 HP)',
    color: 'Black',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://moshammer.com/wp-content/uploads/2022/06/Moshammer_porsche_718_cayman_2.jpg.webp',
    description: 'Porsche engineered the Cayman GT4 for the purist.',
    features: [
      'Mid-Engine Layout',
      'Carbon Ceramic Brakes',
      'Fixed Rear Wing',
      'Lightweight Bucket Seats',
    ],
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2023-05-01', event: 'Original Owner Acquisition' },
      { date: '2024-01-15', event: 'Major Service and Fluid Change' },
    ],
    commonIssues: [
      'Strut tower failure',
      '2nd gear grind (rare)',
      'Soft paint chipping',
    ],
    specificIssues: [
      'Alcantara matting',
      'Splitter underside scrape',
    ],
    availableUnits: 18,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: 'WBY2Z2C58L7000009',
    make: 'BMW',
    modelName: 'i8',
    year: 2020,
    price: 147_500,
    mileage: 18_000,
    transmission: 'Automatic',
    engine: '1.5L Turbo I3 Plug-in Hybrid',
    color: 'Protonic Blue',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://i0.wp.com/terjebjornstad.com/no/wp-content/uploads/2024/01/bmw-i8-nonstop-1920x1280-1.jpg?ssl=1',
    description: 'BMW built the i8 as a futuristic hybrid sports car.',
    features: [
      'Plug-in Hybrid System',
      'Dihedral Doors',
      'Carbon Fiber Chassis',
      'Full Leather Interior',
    ],
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2020-08-01', event: 'Original Sale Date' },
      { date: '2023-06-10', event: 'High Voltage Battery Check' },
    ],
    commonIssues: [
      'AC Compressor noise',
      'Fuel pressure sensor faults',
      'Door strut weakness',
    ],
    specificIssues: [
      'Door strut weak in cold weather',
      'AC noisy at startup',
    ],
    availableUnits: 3,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },

  {
    vin: '1GYS4KKJ8SR000010',
    make: 'Cadillac',
    modelName: 'Escalade ESV',
    year: 2025,
    price: 407_500,
    mileage: 500,
    transmission: 'Automatic',
    engine: '6.2L V8 (420 HP)',
    color: 'Crystal White Tricoat',
    sellerPhone: '+234-812-714-8012',
    location: 'Abuja, FCT',
    imageUrl: 'https://di-uploads-pod38.dealerinspire.com/rickhendrickcadillacnorfolk/uploads/2024/11/mlp-img-ext-2025-escalade-esv.jpg',
    description: 'Cadillac elevated the Escalade ESV with commanding presence and advanced luxury.',
    features: [
      'Super Cruise',
      '38-inch OLED Display',
      'AKG Studio Reference Audio',
      'Third-Row Seating',
    ],
    documents: STANDARD_DOCUMENTS,
    history: [
      { date: '2025-01-05', event: 'New Vehicle Delivery' },
    ],
    commonIssues: [
      'Lifter failure on high mileage V8s',
      'OLED screen glitches',
      'Air suspension compressor failure',
    ],
    specificIssues: [
      'Infotainment needs occasional reboot',
      'Rear armrest stiff',
    ],
    availableUnits: 17,
    isAvailable: true,
    isAHotDeal: false,
    isNewArrival: false,
    onHomePageCarousel: false,
    installmentOptions: { allowablePeriods: [] },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// ListingFactory
// ─────────────────────────────────────────────────────────────────────────────

export class ListingFactory {

  // ── Brand catalogue ───────────────────────────────────────────────────────

  private readonly brands: Record<BrandSlug, BrandDetails> = {
    bmw: {
      name:   'BMW',
      images: ['src/test-data/images/bmw/logos/bmw-logo.png'],
    },
    'mercedes-benz': {
      name:   'Mercedes-Benz',
      images: ['src/test-data/images/mercedes-benz/logos/benz-logo.png'],
    },
    lexus: {
      name:   'Lexus',
      images: ['src/test-data/images/lexus/logos/lexus-logo.png'],
    },
    toyota: {
      name:   'Toyota',
      images: ['src/test-data/images/toyota/logos/toyota-logo.png'],
    },
    honda: {
      name:   'Honda',
      images: ['src/test-data/images/honda/logos/honda-logo.png'],
    },
    audi: {
      name:   'Audi',
      images: ['src/test-data/images/audi/logos/audi-logo.png'],
    },
    tesla: {
      name:   'Tesla',
      images: ['src/test-data/images/tesla/logos/tesla-logo.png'],
    },
    porsche: {
      name:   'Porsche',
      images: ['src/test-data/images/porsche/logos/porsche-logo.png'],
    },
    ford: {
      name:   'Ford',
      images: ['src/test-data/images/ford/logos/ford-logo.png'],
    },
    rivian: {
      name:   'Rivian',
      images: ['src/test-data/images/rivian/logos/rivian-logo.png'],
    },
    cadillac: {
      name:   'Cadillac',
      images: ['src/test-data/images/cadillac/logos/cadillac-logo.png'],
    },
  };

  // ── Pre-built listings (all 10 raw cars fully hydrated) ───────────────────

  private readonly listings: Listing[] = RAW_LISTINGS.map((raw) => ({
    ...raw,
    slug:         createSlug(raw.make, raw.modelName, raw.year, raw.engine),
    mediaGallery: buildGallery(raw.imageUrl),
  }));

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Return all 10 pre-built listings. */
  getAllListings(): Listing[] {
    return this.listings;
  }

  /** Return a single listing by zero-based index (0–9). */
  getListing(index: number): Listing {
    if (index < 0 || index >= this.listings.length) {
      throw new RangeError(
        `Index ${index} is out of range. Valid range: 0–${this.listings.length - 1}.`,
      );
    }
    return this.listings[index];
  }

  /** Return a single listing by slug. */
  getListingBySlug(slug: string): Listing | undefined {
    return this.listings.find((l) => l.slug === slug);
  }

  /** Return all listings for a given make (case-insensitive). */
  getListingsByMake(make: string): Listing[] {
    const lower = make.toLowerCase();
    return this.listings.filter((l) => l.make.toLowerCase() === lower);
  }

  /** Return a random listing. */
  randomListing(): Listing {
    return this.listings[Math.floor(Math.random() * this.listings.length)];
  }

  // ── Brand helpers ──────────────────────────────────────────────────────────

  getAllBrands(): Record<BrandSlug, BrandDetails> {
    return this.brands;
  }

  getBrandDetails(brand: BrandSlug): BrandDetails {
    return this.brands[brand];
  }

  randomlySelectBrand(): BrandSlug {
    const keys = Object.keys(this.brands) as BrandSlug[];
    return keys[Math.floor(Math.random() * keys.length)];
  }
}