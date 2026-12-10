import type {
  ProductDetail,
  ProductReview,
  StoreSummary,
} from "@/types/marketplace";

type ProductArtworkKind =
  | "phone"
  | "sofa"
  | "laptop"
  | "headphones"
  | "shirt"
  | "serum"
  | "shoes"
  | "dress";

/**
 * Generates crisp, studio-lit SVG product illustrations so development seed items
 * look like real editorial studio photography without external network dependencies.
 */
function makeProductSvg(
  kind: ProductArtworkKind,
  bgStart: string,
  bgEnd: string,
  accent: string
): string {
  const shapes: Record<ProductArtworkKind, string> = {
    phone: `
      <defs>
        <radialGradient id="g" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${bgEnd}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="300" cy="290" r="220" fill="url(#g)"/>
      <rect x="195" y="95" width="210" height="410" rx="38" fill="#18181b" stroke="#52525b" stroke-width="4"/>
      <rect x="205" y="105" width="190" height="390" rx="32" fill="#ea580c"/>
      <rect x="218" y="122" width="108" height="108" rx="24" fill="#c2410c" stroke="#fdba74" stroke-width="2" stroke-opacity="0.4"/>
      <circle cx="248" cy="152" r="20" fill="#09090b" stroke="#27272a" stroke-width="4"/>
      <circle cx="248" cy="152" r="9" fill="#1d4ed8" fill-opacity="0.7"/>
      <circle cx="248" cy="202" r="20" fill="#09090b" stroke="#27272a" stroke-width="4"/>
      <circle cx="248" cy="202" r="9" fill="#1d4ed8" fill-opacity="0.7"/>
      <circle cx="296" cy="177" r="20" fill="#09090b" stroke="#27272a" stroke-width="4"/>
      <circle cx="296" cy="177" r="9" fill="#1d4ed8" fill-opacity="0.7"/>
      <circle cx="304" cy="140" r="7" fill="#fef08a"/>
    `,
    sofa: `
      <ellipse cx="300" cy="435" rx="210" ry="22" fill="#0f172a" fill-opacity="0.12"/>
      <rect x="105" y="210" width="390" height="150" rx="28" fill="#1e3a8a"/>
      <rect x="90" y="265" width="60" height="120" rx="18" fill="#172554"/>
      <rect x="450" y="265" width="60" height="120" rx="18" fill="#172554"/>
      <rect x="135" y="315" width="330" height="70" rx="14" fill="#1d4ed8"/>
      <rect x="145" y="235" width="150" height="80" rx="14" fill="#2563eb" fill-opacity="0.65"/>
      <rect x="305" y="235" width="150" height="80" rx="14" fill="#2563eb" fill-opacity="0.65"/>
      <rect x="160" y="255" width="70" height="55" rx="10" fill="#d97706" transform="rotate(-10 195 282)"/>
      <rect x="125" y="385" width="16" height="42" rx="4" fill="#92400e"/>
      <rect x="459" y="385" width="16" height="42" rx="4" fill="#92400e"/>
    `,
    laptop: `
      <ellipse cx="300" cy="440" rx="220" ry="18" fill="#0f172a" fill-opacity="0.14"/>
      <rect x="130" y="155" width="340" height="220" rx="16" fill="#0f172a"/>
      <rect x="144" y="169" width="312" height="192" rx="8" fill="url(#screenGrad)"/>
      <defs>
        <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b82f6"/>
          <stop offset="50%" stop-color="#6366f1"/>
          <stop offset="100%" stop-color="#f97316"/>
        </linearGradient>
      </defs>
      <circle cx="300" cy="265" r="52" fill="#ffffff" fill-opacity="0.22"/>
      <path d="M95 380 L505 380 L535 415 C538 422 532 428 522 428 L78 428 C68 428 62 422 65 415 Z" fill="#cbd5e1"/>
      <rect x="255" y="394" width="90" height="14" rx="4" fill="#94a3b8"/>
    `,
    headphones: `
      <ellipse cx="300" cy="455" rx="150" ry="16" fill="#0f172a" fill-opacity="0.12"/>
      <path d="M165 300 C165 170 435 170 435 300" fill="none" stroke="#1e293b" stroke-width="26" stroke-linecap="round"/>
      <path d="M180 285 C180 185 420 185 420 285" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-opacity="0.45"/>
      <rect x="135" y="280" width="58" height="125" rx="28" fill="#0f172a"/>
      <rect x="155" y="295" width="38" height="95" rx="18" fill="#334155"/>
      <rect x="407" y="280" width="58" height="125" rx="28" fill="#0f172a"/>
      <rect x="407" y="295" width="38" height="95" rx="18" fill="#334155"/>
    `,
    shirt: `
      <ellipse cx="300" cy="470" rx="150" ry="16" fill="#0f172a" fill-opacity="0.1"/>
      <path d="M210 135 L255 120 L300 148 L345 120 L390 135 L465 200 L425 255 L390 225 L390 450 L210 450 L210 225 L175 255 L135 200 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
      <path d="M255 120 L300 170 L345 120" fill="none" stroke="#94a3b8" stroke-width="4"/>
      <line x1="300" y1="170" x2="300" y2="450" stroke="#e2e8f0" stroke-width="3"/>
      <circle cx="300" cy="210" r="4" fill="#64748b"/>
      <circle cx="300" cy="260" r="4" fill="#64748b"/>
      <circle cx="300" cy="310" r="4" fill="#64748b"/>
      <circle cx="300" cy="360" r="4" fill="#64748b"/>
    `,
    serum: `
      <ellipse cx="300" cy="465" rx="110" ry="15" fill="#0f172a" fill-opacity="0.12"/>
      <rect x="276" y="110" width="48" height="58" rx="18" fill="#0f172a"/>
      <rect x="260" y="160" width="80" height="36" rx="6" fill="#e2e8f0"/>
      <rect x="220" y="196" width="160" height="250" rx="28" fill="#f59e0b" fill-opacity="0.88" stroke="#d97706" stroke-width="4"/>
      <rect x="240" y="250" width="120" height="140" rx="12" fill="#ffffff" fill-opacity="0.92"/>
      <text x="300" y="315" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="800" fill="#047857">VIT-C</text>
      <text x="300" y="345" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#065f46">CEYLON GLOW</text>
    `,
    shoes: `
      <ellipse cx="300" cy="415" rx="195" ry="18" fill="#0f172a" fill-opacity="0.14"/>
      <path d="M120 350 C125 270 190 230 250 265 L315 215 C340 245 385 280 465 305 C490 315 495 350 480 375 L125 375 C115 375 115 362 120 350 Z" fill="#0284c7"/>
      <path d="M115 370 L485 370 C495 395 475 405 445 405 L130 405 C110 405 105 388 115 370 Z" fill="#ffffff"/>
      <path d="M240 295 L325 335" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
      <path d="M265 275 L350 315" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
    `,
    dress: `
      <ellipse cx="300" cy="480" rx="140" ry="14" fill="#0f172a" fill-opacity="0.1"/>
      <path d="M240 120 L265 120 L275 165 L325 165 L335 120 L360 120 L370 215 L445 455 L155 455 L230 215 Z" fill="#be185d"/>
      <path d="M230 225 L370 225 L370 242 L230 242 Z" fill="#9d174d"/>
      <circle cx="240" cy="310" r="10" fill="#fbcfe8" fill-opacity="0.7"/>
      <circle cx="330" cy="340" r="12" fill="#fbcfe8" fill-opacity="0.7"/>
      <circle cx="275" cy="395" r="11" fill="#fbcfe8" fill-opacity="0.7"/>
      <circle cx="360" cy="410" r="9" fill="#fbcfe8" fill-opacity="0.7"/>
    `,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#bg)"/>
    ${shapes[kind]}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Development-only seed stores.
 * Live production data is fetched from Firestore `stores`.
 */
export const DEV_SEED_STORES: StoreSummary[] = [
  {
    storeId: "store-ceylon-tech",
    sellerId: "seller-ceylon-tech",
    name: "Ceylon Tech Hub",
    slug: "ceylon-tech-hub",
    description: "Authorized electronics, smartphones & computing gear in Colombo 03.",
    city: "Colombo",
    logoUrl: null,
    isVerified: true,
    isPublic: true,
    ratingAvg: 4.9,
    ratingCount: 412,
    productCount: 48,
  },
  {
    storeId: "store-kandy-living",
    sellerId: "seller-kandy-living",
    name: "Kandy Living Studio",
    slug: "kandy-living-studio",
    description: "Handcrafted solid-wood furniture, sofas & modern home decor.",
    city: "Kandy",
    logoUrl: "/images/stores/kandy-living.webp",
    isVerified: true,
    isPublic: true,
    ratingAvg: 4.8,
    ratingCount: 186,
    productCount: 32,
  },
  {
    storeId: "store-lanka-style",
    sellerId: "seller-lanka-style",
    name: "Lanka Style Collective",
    slug: "lanka-style-collective",
    description: "Contemporary men's & women's apparel, footwear & accessories.",
    city: "Galle",
    logoUrl: "/images/stores/lanka-style.jpg",
    isVerified: true,
    isPublic: true,
    ratingAvg: 4.7,
    ratingCount: 295,
    productCount: 74,
  },
  {
    storeId: "store-serendib-care",
    sellerId: "seller-serendib-care",
    name: "Serendib Wellness & Beauty",
    slug: "serendib-wellness-beauty",
    description: "Authentic skincare, Ceylon botanicals & personal care essentials.",
    city: "Negombo",
    logoUrl: "/images/stores/serendib-care.jpg",
    isVerified: true,
    isPublic: true,
    ratingAvg: 4.8,
    ratingCount: 154,
    productCount: 29,
  },
];

/**
 * Development-only seed catalog with LKR pricing.
 */
export const DEV_SEED_PRODUCTS: ProductDetail[] = [
  {
    productId: "prod-iphone-17-pro",
    sellerId: "seller-ceylon-tech",
    storeId: "store-ceylon-tech",
    storeName: "Ceylon Tech Hub",
    categoryId: "mobile-phones",
    categoryName: "Mobile Phones",
    title: "ProMax 17 Pro 5G Smartphone (256GB)",
    slug: "promax-17-pro-5g-256gb",
    brand: "Apple",
    sku: "CTH-IP17P-256",
    price: 425000,
    discountType: "percentage",
    discountValue: 10,
    effectivePrice: 382500,
    stock: 14,
    hasVariants: true,
    images: [
      "/images/products/promax-17-pro.jpg",
      "/images/products/promax-17-pro-2.webp",
    ],
    ratingAvg: 4.9,
    reviewCount: 84,
    soldCount: 210,
    isFlashDeal: true,
    isFeatured: true,
    isTrending: true,
    status: "active",
    description:
      "Flagship 5G smartphone featuring an aerospace-grade titanium frame, next-gen Pro camera system, and all-day battery life with official Sri Lanka warranty.",
    specifications: {
      Display: "6.3-inch Super Retina XDR 120Hz",
      Processor: "A19 Pro Chip",
      Camera: "48MP Triple Pro System",
      Warranty: "1 Year Hardware Warranty",
    },
    variants: [
      {
        variantId: "var-ip17-256-orange",
        sku: "CTH-IP17P-256-ORG",
        attributes: { Color: "Desert Orange", Storage: "256GB" },
        price: 425000,
        discountValue: 10,
        effectivePrice: 382500,
        stock: 8,
      },
      {
        variantId: "var-ip17-512-black",
        sku: "CTH-IP17P-512-BLK",
        attributes: { Color: "Space Black", Storage: "512GB" },
        price: 485000,
        discountValue: 10,
        effectivePrice: 436500,
        stock: 6,
      },
    ],
    deliveryEstimate: "1–3 business days (Colombo & Islandwide)",
    warrantyInfo: "12 Months Seller & Manufacturer Warranty",
  },
  {
    productId: "prod-nordic-sofa",
    sellerId: "seller-kandy-living",
    storeId: "store-kandy-living",
    storeName: "Kandy Living Studio",
    categoryId: "home-living",
    categoryName: "Home & Living",
    title: "Nordic Elegance 3-Seater Velvet Sofa",
    slug: "nordic-elegance-3-seater-sofa",
    brand: "Kandy Living",
    sku: "KLS-SOFA-3S",
    price: 145000,
    discountType: "fixed",
    discountValue: 20000,
    effectivePrice: 125000,
    stock: 6,
    hasVariants: true,
    images: ["/images/products/nordic-sofa.webp"],
    ratingAvg: 4.8,
    reviewCount: 41,
    soldCount: 68,
    isFlashDeal: true,
    isFeatured: true,
    isTrending: true,
    status: "active",
    description:
      "Handcrafted in Kandy using kiln-dried teak wood and stain-resistant deep navy upholstery. Designed for modern Sri Lankan living rooms.",
    specifications: {
      Material: "Kiln-dried Teak & Velvet Fabric",
      Dimensions: "210cm x 88cm x 82cm",
      Seating: "3 Adults",
    },
    variants: [
      {
        variantId: "var-sofa-navy",
        sku: "KLS-SOFA-NVY",
        attributes: { Color: "Deep Navy" },
        price: 145000,
        discountValue: 20000,
        effectivePrice: 125000,
        stock: 4,
      },
      {
        variantId: "var-sofa-charcoal",
        sku: "KLS-SOFA-CHR",
        attributes: { Color: "Charcoal Gray" },
        price: 145000,
        discountValue: 20000,
        effectivePrice: 125000,
        stock: 2,
      },
    ],
    deliveryEstimate: "3–5 business days (White-glove delivery)",
  },
  {
    productId: "prod-ultrabook-x14",
    sellerId: "seller-ceylon-tech",
    storeId: "store-ceylon-tech",
    storeName: "Ceylon Tech Hub",
    categoryId: "computers-laptops",
    categoryName: "Computers & Laptops",
    title: "ZenBook Pro 14 OLED Creator Laptop",
    slug: "zenbook-pro-14-oled-laptop",
    brand: "ASUS",
    sku: "CTH-ZB14-OLED",
    price: 365000,
    discountType: "percentage",
    discountValue: 12,
    effectivePrice: 321200,
    stock: 9,
    hasVariants: false,
    images: ["/images/products/zenbook-laptop.webp"],
    ratingAvg: 4.9,
    reviewCount: 53,
    soldCount: 95,
    isFlashDeal: true,
    isFeatured: true,
    status: "active",
    description:
      "Ultra-thin 14-inch 2.8K OLED laptop powered by 16GB LPDDR5X RAM and 1TB NVMe SSD for developers, designers, and students.",
    specifications: {
      Display: "14-inch 2.8K 120Hz OLED",
      RAM: "16GB LPDDR5X",
      Storage: "1TB PCIe 4.0 SSD",
      Weight: "1.28 kg",
    },
    variants: [],
    deliveryEstimate: "1–2 business days (Express Courier)",
  },
  {
    productId: "prod-anc-headphones",
    sellerId: "seller-ceylon-tech",
    storeId: "store-ceylon-tech",
    storeName: "Ceylon Tech Hub",
    categoryId: "electronics",
    categoryName: "Electronics",
    title: "StudioPulse Wireless ANC Headphones",
    slug: "studiopulse-wireless-anc-headphones",
    brand: "Sony",
    sku: "CTH-ANC-XM5",
    price: 89500,
    discountType: "percentage",
    discountValue: 15,
    effectivePrice: 76075,
    stock: 25,
    hasVariants: true,
    images: ["/images/products/anc-headphones.webp"],
    ratingAvg: 4.7,
    reviewCount: 112,
    soldCount: 340,
    isFlashDeal: true,
    isTrending: true,
    status: "active",
    description:
      "Industry-leading active noise cancellation, 30-hour battery life, and multipoint Bluetooth connectivity.",
    specifications: {
      Battery: "30 Hours (ANC On)",
      Charging: "USB-C Fast Charge",
      Bluetooth: "5.3 Multipoint",
    },
    variants: [
      {
        variantId: "var-anc-black",
        sku: "CTH-ANC-BLK",
        attributes: { Color: "Matte Black" },
        price: 89500,
        discountValue: 15,
        effectivePrice: 76075,
        stock: 15,
      },
      {
        variantId: "var-anc-silver",
        sku: "CTH-ANC-SLV",
        attributes: { Color: "Warm Silver" },
        price: 89500,
        discountValue: 15,
        effectivePrice: 76075,
        stock: 10,
      },
    ],
    deliveryEstimate: "1–3 business days",
  },
  {
    productId: "prod-linen-shirt",
    sellerId: "seller-lanka-style",
    storeId: "store-lanka-style",
    storeName: "Lanka Style Collective",
    categoryId: "mens-fashion",
    categoryName: "Men's Fashion",
    title: "Tropical Breathable Pure Linen Shirt",
    slug: "tropical-pure-linen-shirt",
    brand: "Lanka Style",
    sku: "LSC-LINEN-01",
    price: 6800,
    discountType: "percentage",
    discountValue: 20,
    effectivePrice: 5440,
    stock: 42,
    hasVariants: true,
    images: ["/images/products/linen-shirt.webp"],
    ratingAvg: 4.6,
    reviewCount: 67,
    soldCount: 280,
    isTrending: true,
    status: "active",
    description:
      "Tailored for Sri Lanka's tropical climate using 100% pre-washed European flax linen.",
    specifications: {
      Fabric: "100% Pure Linen",
      Fit: "Relaxed Tailored Fit",
      Care: "Machine Wash Cold",
    },
    variants: [
      {
        variantId: "var-linen-m",
        sku: "LSC-LINEN-M",
        attributes: { Size: "M", Color: "Sand White" },
        price: 6800,
        discountValue: 20,
        effectivePrice: 5440,
        stock: 18,
      },
      {
        variantId: "var-linen-l",
        sku: "LSC-LINEN-L",
        attributes: { Size: "L", Color: "Ocean Navy" },
        price: 6800,
        discountValue: 20,
        effectivePrice: 5440,
        stock: 24,
      },
    ],
    deliveryEstimate: "2–4 business days",
  },
  {
    productId: "prod-ceylon-glow-serum",
    sellerId: "seller-serendib-care",
    storeId: "store-serendib-care",
    storeName: "Serendib Wellness & Beauty",
    categoryId: "beauty-personal-care",
    categoryName: "Beauty & Personal Care",
    title: "Ceylon Botanical Vitamin C Glow Serum (30ml)",
    slug: "ceylon-botanical-vitamin-c-serum",
    brand: "Serendib Care",
    sku: "SWB-VITC-30",
    price: 4950,
    discountType: "fixed",
    discountValue: 750,
    effectivePrice: 4200,
    stock: 65,
    hasVariants: false,
    images: ["/images/products/vitamin-c-serum.webp"],
    ratingAvg: 4.9,
    reviewCount: 138,
    soldCount: 520,
    isFeatured: true,
    isTrending: true,
    status: "active",
    description:
      "Dermatologist-tested brightening serum enriched with stabilized Vitamin C and Ceylon green tea antioxidants.",
    specifications: {
      Volume: "30 ml",
      SkinType: "All Skin Types",
      Origin: "Made in Sri Lanka",
    },
    variants: [],
    deliveryEstimate: "1–3 business days",
  },
  {
    productId: "prod-running-shoes",
    sellerId: "seller-lanka-style",
    storeId: "store-lanka-style",
    storeName: "Lanka Style Collective",
    categoryId: "sports-outdoors",
    categoryName: "Sports & Outdoors",
    title: "AeroStride Cushion Running Shoes",
    slug: "aerostride-cushion-running-shoes",
    brand: "AeroStride",
    sku: "LSC-RUN-42",
    price: 18500,
    discountType: "percentage",
    discountValue: 15,
    effectivePrice: 15725,
    stock: 19,
    hasVariants: true,
    images: ["/images/products/running-shoes.jpg"],
    ratingAvg: 4.7,
    reviewCount: 49,
    soldCount: 145,
    status: "active",
    description:
      "Lightweight engineered mesh upper with responsive foam cushioning for daily road runs.",
    specifications: {
      Weight: "245g",
      Drop: "8mm",
      Outsole: "High-abrasion Rubber",
    },
    variants: [
      {
        variantId: "var-shoe-41",
        sku: "LSC-RUN-41",
        attributes: { Size: "EU 41", Color: "Cobalt Blue" },
        price: 18500,
        discountValue: 15,
        effectivePrice: 15725,
        stock: 9,
      },
      {
        variantId: "var-shoe-43",
        sku: "LSC-RUN-43",
        attributes: { Size: "EU 43", Color: "Cobalt Blue" },
        price: 18500,
        discountValue: 15,
        effectivePrice: 15725,
        stock: 10,
      },
    ],
    deliveryEstimate: "2–4 business days",
  },
  {
    productId: "prod-floral-maxi-dress",
    sellerId: "seller-lanka-style",
    storeId: "store-lanka-style",
    storeName: "Lanka Style Collective",
    categoryId: "womens-fashion",
    categoryName: "Women's Fashion",
    title: "Colombo Summer Wrap Midi Dress",
    slug: "colombo-summer-wrap-midi-dress",
    brand: "Lanka Style",
    sku: "LSC-WMN-08",
    price: 8200,
    discountType: "none",
    discountValue: 0,
    effectivePrice: 8200,
    stock: 22,
    hasVariants: false,
    images: ["/images/products/summer-midi-dress.webp"],
    ratingAvg: 4.8,
    reviewCount: 34,
    soldCount: 118,
    isFeatured: true,
    status: "active",
    description:
      "Flowy rayon-cotton blend wrap dress with adjustable waist tie and side pockets.",
    specifications: {
      Fabric: "Rayon Cotton Blend",
      Length: "Midi",
    },
    variants: [],
    deliveryEstimate: "2–4 business days",
  },
];

export const DEV_SEED_REVIEWS: ProductReview[] = [
  {
    reviewId: "rev-1",
    productId: "prod-iphone-17-pro",
    customerName: "Kasun Perera",
    rating: 5,
    title: "Genuine sealed unit & fast Colombo delivery",
    comment:
      "Uploaded the bank transfer receipt in the morning, verified within an hour, and received the phone the next afternoon. Highly recommended!",
    isVerifiedPurchase: true,
    createdAt: "2026-11-28",
  },
  {
    reviewId: "rev-2",
    productId: "prod-iphone-17-pro",
    customerName: "Dilani Jayawardena",
    rating: 5,
    title: "Camera quality is unreal",
    comment: "Desert Orange looks even better in person. Seller packed it securely.",
    isVerifiedPurchase: true,
    createdAt: "2026-12-02",
  },
  {
    reviewId: "rev-3",
    productId: "prod-nordic-sofa",
    customerName: "Nimal Fernando",
    rating: 5,
    title: "Solid teak build",
    comment: "Very comfortable and looks great in our living room.",
    isVerifiedPurchase: true,
    createdAt: "2026-11-20",
  },
];
