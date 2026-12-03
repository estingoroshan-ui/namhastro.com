export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  detailedDescription?: string;
  regularPricePaise: number;
  salePricePaise: number;
  stockQuantity: number;
  coverImageUrl: string;
  material?: string;
  origin?: string;
  isFeatured?: boolean;
  category?: { name: string; slug: string };
  rating?: number;
  reviewsCount?: number;
}

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  { id: "pcat-all", name: "All Items", slug: "all", description: "All consecrated spiritual items" },
  { id: "pcat-1", name: "Rudraksha", slug: "rudraksha", description: "Authentic Nepali & Indonesian beads" },
  { id: "pcat-2", name: "Gemstones", slug: "gemstones", description: "Govt Lab-certified Jyotish gemstones" },
  { id: "pcat-3", name: "Gemstone Rings", slug: "gemstone-rings", description: "Pure silver & gold planetary rings" },
  { id: "pcat-4", name: "Spiritual Bracelets", slug: "spiritual-bracelets", description: "Healing crystal wrist energy malas" },
  { id: "pcat-5", name: "Rudraksha Mala", slug: "rudraksha-mala", description: "108+1 japa & meditation malas" },
  { id: "pcat-6", name: "Crystal Products", slug: "crystal-products", description: "Sphatik, amethyst & quartz pyamids" },
  { id: "pcat-7", name: "Yantra", slug: "yantra", description: "Sacred copper & gold geometrical plates" },
  { id: "pcat-8", name: "Kavach", slug: "kavach", description: "Protective talismans and energized pendants" },
  { id: "pcat-9", name: "Puja Samagri", slug: "puja-samagri", description: "Pure cow ghee, havan herbs & gangajal" },
  { id: "pcat-10", name: "Religious Idols", slug: "religious-idols", description: "Ashtadhatu & brass consecrated murtis" },
  { id: "pcat-11", name: "Spiritual Books", slug: "spiritual-books", description: "Vedic scriptures & astrology classics" },
  { id: "pcat-12", name: "Incense and Dhoop", slug: "incense-and-dhoop", description: "Natural organic agarbatti & guggul" },
  { id: "pcat-13", name: "Brass Puja Accessories", slug: "brass-puja-accessories", description: "Panchpatra, shankha stand & thalis" },
  { id: "pcat-14", name: "Diya and Lamps", slug: "diya-and-lamps", description: "Akhand jyot deepams & brass lamps" },
  { id: "pcat-15", name: "Spiritual Gift Hampers", slug: "spiritual-gift-hampers", description: "Festive celebration collections" },
  { id: "pcat-16", name: "Festival Products", slug: "festival-products", description: "Diwali, Navratri & seasonal essentials" }
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-01",
    name: "Original 5 Mukhi Nepali Rudraksha Mala (108+1 Beads)",
    slug: "5-mukhi-nepali-rudraksha-mala",
    sku: "RUD-5M-NEP-108",
    shortDescription: "Authentic, high-vibrational collector Nepal beads strung in pure silver capping. Lab certified with X-ray certificate.",
    detailedDescription: "Consecrated during Pradosham at Kashi. Promotes mental focus, cardiovascular equilibrium, stress reduction, and spiritual depth.",
    regularPricePaise: 450000,
    salePricePaise: 350000,
    stockQuantity: 18,
    coverImageUrl: "/images/store-rudraksha.svg",
    material: "Natural Nepali Elaeocarpus Ganitrus & 925 Pure Silver",
    origin: "Nepal",
    isFeatured: true,
    category: { name: "Rudraksha Mala", slug: "rudraksha-mala" },
    rating: 4.9,
    reviewsCount: 142
  },
  {
    id: "prod-02",
    name: "Natural Yellow Sapphire (Pukhraj) 5.25 Carat - Ceylon Untreated",
    slug: "natural-yellow-sapphire-ceylon",
    sku: "GEM-PUK-CEY-525",
    shortDescription: "100% Natural, unheated, eye-clean Ceylon Jupiter gemstone. Complete with IGI / GTL Govt Laboratory Certificate.",
    detailedDescription: "Auspicious for academic excellence, wisdom, marital harmony, and financial prosperity. Consecrated with Brihaspati Beej Mantra.",
    regularPricePaise: 3850000,
    salePricePaise: 3200000,
    stockQuantity: 5,
    coverImageUrl: "/images/store-gemstone.jpg",
    material: "Natural Corundum",
    origin: "Ratnapura, Sri Lanka",
    isFeatured: true,
    category: { name: "Gemstones", slug: "gemstones" },
    rating: 5.0,
    reviewsCount: 88
  },
  {
    id: "prod-03",
    name: "Energized 3D Meru Sri Yantra in Pure Panchdhatu",
    slug: "energized-meru-sri-yantra",
    sku: "YAN-SRI-MERU-01",
    shortDescription: "Geometric pyramidal Sri Chakra sculpted per Vedic Tantra scriptures. Plated in 24K gold foil with protective acrylic casing.",
    detailedDescription: "Invocates Goddess Mahalakshmi and Sri Lalita Tripurasundari into residence and commercial spaces. Radiates positive cosmic vastu energy.",
    regularPricePaise: 650000,
    salePricePaise: 499900,
    stockQuantity: 12,
    coverImageUrl: "/images/puja-grah-shanti.svg",
    material: "Panchdhatu with 24K Gold Plating",
    origin: "Varanasi, India",
    isFeatured: true,
    category: { name: "Yantra", slug: "yantra" },
    rating: 4.8,
    reviewsCount: 64
  },
  {
    id: "prod-04",
    name: "Natural 1 Mukhi Round Kaju/Half Moon Nepali Rudraksha",
    slug: "1-mukhi-nepali-rudraksha",
    sku: "RUD-1M-NEP-KJU",
    shortDescription: "The supreme manifestation of Lord Shiva. Consecrated collector bead encased in a solid silver Om pendant.",
    detailedDescription: "Extremely rare collector bead bringing enlightenment, supreme detachment, inner tranquility and resolution of all major life obstacles.",
    regularPricePaise: 2500000,
    salePricePaise: 1899900,
    stockQuantity: 4,
    coverImageUrl: "/images/store-rudraksha.svg",
    material: "Wild Nepali Rudraksha & Silver",
    origin: "Nepal",
    isFeatured: true,
    category: { name: "Rudraksha", slug: "rudraksha" },
    rating: 4.95,
    reviewsCount: 52
  },
  {
    id: "prod-05",
    name: "Natural Blue Sapphire (Neelam) 4.15 Carat - Ceylon Certified",
    slug: "natural-blue-sapphire-ceylon",
    sku: "GEM-NEL-CEY-415",
    shortDescription: "Royal deep cornflower blue Saturn gemstone. Certified untreated with zero glass filling or thermal enhancements.",
    detailedDescription: "Rapidly rewards hard work, provides discipline, protects against hidden adversaries, and accelerates professional breakthroughs.",
    regularPricePaise: 5500000,
    salePricePaise: 4500000,
    stockQuantity: 3,
    coverImageUrl: "/images/store-gemstone.jpg",
    material: "Natural Untreated Corundum",
    origin: "Sri Lanka",
    isFeatured: false,
    category: { name: "Gemstones", slug: "gemstones" },
    rating: 4.9,
    reviewsCount: 39
  },
  {
    id: "prod-06",
    name: "Sacred Ashtadhatu Consecrated Brass Laddu Gopal Murti",
    slug: "ashtadhatu-laddu-gopal-murti",
    sku: "IDL-GOP-ASH-03",
    shortDescription: "Hand-carved holy idol of Baal Krishna made from traditional eight-metal alloy (Ashtadhatu). Consecrated in Vrindavan.",
    detailedDescription: "Brings pure unconditional love, joyful peace, and maternal fulfillment to the household. Comes with traditional poshak and flute.",
    regularPricePaise: 350000,
    salePricePaise: 280000,
    stockQuantity: 15,
    coverImageUrl: "/images/banner-1.jpg",
    material: "Ashtadhatu (8 Sacred Metals)",
    origin: "Vrindavan, India",
    isFeatured: false,
    category: { name: "Religious Idols", slug: "religious-idols" },
    rating: 4.85,
    reviewsCount: 77
  }
];
