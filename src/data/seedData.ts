import { CreatorAccount, InquiryOrder, Product, ShopSettings } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_select_shop_1796889266225.jpg';

export const STUDIO_IMAGE_PRESETS = [
  {
    label: '2027 Moon Wall Calendar',
    url: '/src/assets/images/calendar_lunar_almanac_1796889266301.jpg',
  },
  {
    label: 'Olive Desk Calendar',
    url: '/src/assets/images/calendar_botanical_desk_1796889268949.jpg',
  },
  {
    label: 'Coastal Wave Painting',
    url: '/src/assets/images/painting_tide_study_1796889268659.jpg',
  },
  {
    label: 'Ceramic Vase Painting',
    url: '/src/assets/images/painting_vessel_study_1796889270240.jpg',
  },
  {
    label: 'Linen Hardcover Book',
    url: '/src/assets/images/book_monograph_volume_1796889270140.jpg',
  },
  {
    label: 'Pocket Book Cover Design',
    url: 'typographic-specimen',
  },
];

export const INITIAL_CREATORS: CreatorAccount[] = [
  {
    id: 'creator-elena',
    name: 'Elena Vance',
    studioName: 'Elena Studio',
    email: 'elena@example.com',
    passcode: 'ARTIST2026',
    specialty: 'Original Paintings',
    active: true,
  },
  {
    id: 'creator-davies',
    name: 'A. H. Davies',
    studioName: 'Davies Shelf & Press',
    email: 'davies@example.com',
    passcode: 'PRESS2026',
    specialty: 'Calendars & Personal Books',
    active: true,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-lunar-2027',
    title: '2027 Moon Wall Calendar',
    artistName: 'Davies Shelf & Press',
    creatorId: 'creator-davies',
    category: 'Calendars',
    price: 1850,
    editionLabel: 'New · Handmade (200 made)',
    dimensions: '32 × 46 cm',
    medium: 'Thick cotton paper + brass clip',
    description:
      '12 monthly wall sheets showing moon phases. Printed on thick cotton paper and comes with a solid brass clip for easy hanging.',
    imageUrl: '/src/assets/images/calendar_lunar_almanac_1796889266301.jpg',
    status: 'published',
    isUniqueOriginal: false,
    createdAt: '2026-11-12T09:00:00Z',
    updatedAt: '2026-11-12T09:00:00Z',
  },
  {
    id: 'prod-north-sea-tide',
    title: 'Coastal Wave Painting (Original)',
    artistName: 'Elena Vance',
    creatorId: 'creator-elena',
    category: 'Paintings',
    price: 28000,
    editionLabel: '1 of 1 Original Painting',
    dimensions: '45 × 35 cm (With Frame)',
    medium: 'Acrylic & charcoal on linen + wood frame',
    description:
      'One-of-a-kind hand-painted ocean scene in soft blue, white, and charcoal. Ready to hang in a natural wood frame.',
    imageUrl: '/src/assets/images/painting_tide_study_1796889268659.jpg',
    status: 'published',
    isUniqueOriginal: true,
    createdAt: '2026-11-18T14:30:00Z',
    updatedAt: '2026-11-18T14:30:00Z',
  },
  {
    id: 'prod-texture-tone-book',
    title: 'Texture & Tone Art Book',
    artistName: 'A. H. Davies',
    creatorId: 'creator-davies',
    category: 'Books',
    price: 3200,
    editionLabel: 'Personal Collection · Like New',
    dimensions: '21 × 28 cm · 224 pages',
    medium: 'Cloth hardcover book',
    description:
      'Hardcover photography and design book from my personal shelf. Clean pages, linen cover, and no marks inside.',
    imageUrl: '/src/assets/images/book_monograph_volume_1796889270140.jpg',
    status: 'published',
    isUniqueOriginal: false,
    createdAt: '2026-11-22T11:15:00Z',
    updatedAt: '2026-11-22T11:15:00Z',
  },
  {
    id: 'prod-olive-desk-cal',
    title: 'Olive Desk Calendar + Wood Stand',
    artistName: 'Davies Shelf & Press',
    creatorId: 'creator-davies',
    category: 'Calendars',
    price: 2400,
    editionLabel: 'New · Handmade',
    dimensions: '14 × 19 cm (With Stand)',
    medium: '12 paper cards + walnut wood block',
    description:
      '12 monthly cards with botanical ink drawings, resting on a solid dark walnut wood stand for your desk or table.',
    imageUrl: '/src/assets/images/calendar_botanical_desk_1796889268949.jpg',
    status: 'published',
    isUniqueOriginal: false,
    createdAt: '2026-11-25T16:00:00Z',
    updatedAt: '2026-11-25T16:00:00Z',
  },
  {
    id: 'prod-vessel-olive',
    title: 'Ceramic Vase & Olive Painting',
    artistName: 'Elena Vance',
    creatorId: 'creator-elena',
    category: 'Paintings',
    price: 18500,
    editionLabel: '1 of 1 Original Painting',
    dimensions: '28 × 36 cm (Unframed)',
    medium: 'Gouache & charcoal on cotton paper',
    description:
      'Hand-painted still life of a ceramic pot and olive branch on handmade rough-edge paper. Ships flat in a protective sleeve.',
    imageUrl: '/src/assets/images/painting_vessel_study_1796889270240.jpg',
    status: 'published',
    isUniqueOriginal: true,
    createdAt: '2026-11-29T10:20:00Z',
    updatedAt: '2026-11-29T10:20:00Z',
  },
  {
    id: 'prod-quiet-forms-book',
    title: 'Quiet Spaces Pocket Book (Vol. 2)',
    artistName: 'A. H. Davies',
    creatorId: 'creator-davies',
    category: 'Books',
    price: 1450,
    editionLabel: 'New · Limited (300 copies)',
    dimensions: '17 × 24 cm · 96 pages',
    medium: 'Softcover sewn book',
    description:
      'Easy-to-carry pocket book filled with short essays, sketches, and print design notes. Opens flat on your desk.',
    imageUrl: 'typographic-specimen',
    status: 'published',
    isUniqueOriginal: false,
    createdAt: '2026-12-01T08:45:00Z',
    updatedAt: '2026-12-01T08:45:00Z',
  },
  {
    id: 'prod-pending-study',
    title: 'Winter Stone Study (Original)',
    artistName: 'Elena Vance',
    creatorId: 'creator-elena',
    category: 'Paintings',
    price: 16000,
    editionLabel: '1 of 1 Original Painting',
    dimensions: '24 × 32 cm (Unframed)',
    medium: 'Charcoal & chalk paint on cotton paper',
    description:
      'Small hand-painted study of winter light on stone. Waiting for admin approval before going live.',
    imageUrl: '/src/assets/images/painting_vessel_study_1796889270240.jpg',
    status: 'pending',
    isUniqueOriginal: true,
    createdAt: '2026-12-08T15:10:00Z',
    updatedAt: '2026-12-08T15:10:00Z',
  },
];

export const INITIAL_INQUIRIES: InquiryOrder[] = [
  {
    id: 'OM-2026-1041',
    buyerName: 'Sita Gurung',
    buyerEmail: 'sita.gurung@example.com',
    buyerPhone: '+977 9841-550192',
    shippingAddress: 'Jhamsikhel, Lalitpur, Kathmandu Valley',
    paymentPreference: 'Bank Transfer + 1:1 Inquiry',
    items: [
      {
        productId: 'prod-north-sea-tide',
        title: 'Coastal Wave Painting (Original)',
        artistName: 'Elena Vance',
        price: 28000,
        quantity: 1,
        imageUrl: '/src/assets/images/painting_tide_study_1796889268659.jpg',
      },
    ],
    subtotal: 28000,
    status: 'Awaiting Transfer',
    transferReference: 'Waiting for bank transfer',
    createdAt: '2026-12-07T18:20:00Z',
    messages: [
      {
        id: 'msg-1',
        senderRole: 'buyer',
        senderName: 'Sita Gurung',
        text: 'Hi! Is the wood frame included with the Coastal Wave Painting, and can you deliver inside Lalitpur?',
        createdAt: '2026-12-07T18:20:00Z',
      },
      {
        id: 'msg-2',
        senderRole: 'curator',
        senderName: 'Shop Admin',
        text: 'Yes, the natural wood frame is included and ready to hang. We have reserved it for 48 hours and deliver free within Kathmandu & Lalitpur.',
        createdAt: '2026-12-07T19:05:00Z',
      },
    ],
  },
  {
    id: 'OM-2026-1042',
    buyerName: 'Aarav Shrestha',
    buyerEmail: 'aarav.s@example.com',
    buyerPhone: '+977 9801-224810',
    shippingAddress: 'Lazimpat, Ward 2, Kathmandu',
    paymentPreference: '1:1 Inquiry First',
    items: [
      {
        productId: 'prod-lunar-2027',
        title: '2027 Moon Wall Calendar',
        artistName: 'Davies Shelf & Press',
        price: 1850,
        quantity: 2,
        imageUrl: '/src/assets/images/calendar_lunar_almanac_1796889266301.jpg',
      },
      {
        productId: 'prod-texture-tone-book',
        title: 'Texture & Tone Art Book',
        artistName: 'A. H. Davies',
        price: 3200,
        quantity: 1,
        imageUrl: '/src/assets/images/book_monograph_volume_1796889270140.jpg',
      },
    ],
    subtotal: 6900,
    status: 'New Inquiry',
    createdAt: '2026-12-09T11:40:00Z',
    messages: [
      {
        id: 'msg-3',
        senderRole: 'buyer',
        senderName: 'Aarav Shrestha',
        text: 'Hello! I want two calendars as gifts and the art book. Can you gift-wrap them before I send the bank transfer?',
        createdAt: '2026-12-09T11:40:00Z',
      },
    ],
  },
];

export const INITIAL_SETTINGS: ShopSettings = {
  shopName: 'Own & Made',
  operatingMode: 'curated_artists',
  curatorEmail: 'hello@ownandmade.com',
  bankConfig: {
    bankName: 'Nabil Bank Ltd.',
    accountHolder: 'Own & Made Store',
    accountNumber: '01201017504821',
    swiftOrRouting: 'Kathmandu Main Branch · SWIFT: NARBNPKA',
    paymentWindowHours: 48,
    instructions:
      'Write your Order Code (e.g. OM-2026-1041) in the bank transfer remarks. Once we confirm payment, we pack and ship within 2 business days.',
  },
};
