import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";

export interface CategoryPageConfig {
  id: string;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  gradientClass: string;
  accentColor: string;
  heroImage: string | null;
  subcategories: Array<{ label: string; query: string }>;
  promoTitle: string;
  promoSubtitle: string;
}

const DEFAULT_IMG = DEV_SEED_PRODUCTS[0]?.images[0] || null;
const SOFA_IMG = DEV_SEED_PRODUCTS[1]?.images[0] || null;
const LAPTOP_IMG = DEV_SEED_PRODUCTS[2]?.images[0] || null;
const HEADPHONES_IMG = DEV_SEED_PRODUCTS[3]?.images[0] || null;
const SHIRT_IMG = DEV_SEED_PRODUCTS[4]?.images[0] || null;
const SERUM_IMG = DEV_SEED_PRODUCTS[5]?.images[0] || null;
const SHOES_IMG = DEV_SEED_PRODUCTS[6]?.images[0] || null;
const DRESS_IMG = DEV_SEED_PRODUCTS[7]?.images[0] || null;

export const CATEGORY_CONFIGS: Record<string, CategoryPageConfig> = {
  all: {
    id: "all",
    name: "All Marketplace Products",
    eyebrow: "MarketNest Catalog",
    headline: "Everything You Need, All in One Marketplace.",
    description:
      "Explore verified Sri Lankan sellers across electronics, fashion, living, and everyday essentials.",
    gradientClass: "from-[#060d1f] via-[#101828] to-[#14213d]",
    accentColor: "#2563eb",
    heroImage: HEADPHONES_IMG,
    subcategories: [
      { label: "Electronics", query: "category=electronics" },
      { label: "Mobile Phones", query: "category=mobile-phones" },
      { label: "Laptops", query: "category=computers-laptops" },
      { label: "Home & Living", query: "category=home-living" },
    ],
    promoTitle: "Verified Sri Lankan Sellers",
    promoSubtitle: "Every order is protected by admin-verified bank-transfer receipts.",
  },
  electronics: {
    id: "electronics",
    name: "Electronics",
    eyebrow: "Future-Ready Audio & Tech",
    headline: "Immersive Sound & Smart Devices.",
    description:
      "Noise-canceling headphones, wireless audio, cameras, and smart home accessories with official warranty.",
    gradientClass: "from-[#070b19] via-[#111c3a] to-[#1e1b4b]",
    accentColor: "#3b82f6",
    heroImage: HEADPHONES_IMG,
    subcategories: [
      { label: "ANC Headphones", query: "q=Headphones" },
      { label: "Smartphones", query: "category=mobile-phones" },
      { label: "Creator Laptops", query: "category=computers-laptops" },
      { label: "Flash Tech Deals", query: "flash=true" },
    ],
    promoTitle: "StudioPulse Audio Collection",
    promoSubtitle: "Crystal-clear ANC and 30-hour battery life for work & travel.",
  },
  "mobile-phones": {
    id: "mobile-phones",
    name: "Mobile Phones",
    eyebrow: "Flagship 5G Smartphones",
    headline: "Next-Generation Mobile Power.",
    description:
      "Unlocked flagship phones with Pro camera systems and fast islandwide courier delivery.",
    gradientClass: "from-[#090d16] via-[#14213d] to-[#27160c]",
    accentColor: "#ff8a00",
    heroImage: DEFAULT_IMG,
    subcategories: [
      { label: "5G Flagships", query: "category=mobile-phones" },
      { label: "Apple Devices", query: "brand=Apple" },
      { label: "Audio & Earbuds", query: "category=electronics" },
      { label: "Top Rated", query: "rating=4.5" },
    ],
    promoTitle: "ProMax 17 Pro Series",
    promoSubtitle: "Aerospace titanium build with 12-month hardware warranty.",
  },
  "computers-laptops": {
    id: "computers-laptops",
    name: "Computers & Laptops",
    eyebrow: "Creator & Developer Workstations",
    headline: "Built for Speed, Clarity & Flow.",
    description:
      "Ultra-thin OLED creator laptops, high-performance workstations, and accessories.",
    gradientClass: "from-[#071024] via-[#0f172a] to-[#1e3a8a]",
    accentColor: "#2563eb",
    heroImage: LAPTOP_IMG,
    subcategories: [
      { label: "OLED Ultrabooks", query: "category=computers-laptops" },
      { label: "ASUS Series", query: "brand=ASUS" },
      { label: "Audio Gear", query: "category=electronics" },
      { label: "In Stock Now", query: "inStock=true" },
    ],
    promoTitle: "Work & Creator Setup",
    promoSubtitle: "Express 1–2 day Colombo & islandwide courier dispatch.",
  },
  fashion: {
    id: "fashion",
    name: "Fashion",
    eyebrow: "Contemporary Style",
    headline: "Effortless Tropical Tailoring.",
    description:
      "Breathable linens, modern silhouettes, and curated footwear from Sri Lankan designers.",
    gradientClass: "from-[#141b2d] via-[#1f2937] to-[#312e81]",
    accentColor: "#ec4899",
    heroImage: SHIRT_IMG,
    subcategories: [
      { label: "Men's Fashion", query: "category=mens-fashion" },
      { label: "Women's Fashion", query: "category=womens-fashion" },
      { label: "Running & Sport", query: "category=sports-outdoors" },
      { label: "Lanka Style", query: "store=store-lanka-style" },
    ],
    promoTitle: "Island-Crafted Apparel",
    promoSubtitle: "Pre-washed pure linen and breathable cottons.",
  },
  "mens-fashion": {
    id: "mens-fashion",
    name: "Men's Fashion",
    eyebrow: "Men's Wardrobe",
    headline: "Refined Everyday Essentials.",
    description: "Tailored pure linen shirts, casualwear, and modern menswear.",
    gradientClass: "from-[#0f172a] via-[#1e293b] to-[#334155]",
    accentColor: "#38bdf8",
    heroImage: SHIRT_IMG,
    subcategories: [
      { label: "Linen Shirts", query: "category=mens-fashion" },
      { label: "Footwear", query: "category=sports-outdoors" },
      { label: "All Fashion", query: "category=fashion" },
    ],
    promoTitle: "20% Off Linen Collection",
    promoSubtitle: "Designed for Sri Lanka's tropical climate.",
  },
  "womens-fashion": {
    id: "womens-fashion",
    name: "Women's Fashion",
    eyebrow: "Women's Collection",
    headline: "Modern Silhouettes & Grace.",
    description: "Wrap midi dresses, breathable fabrics, and curated seasonal pieces.",
    gradientClass: "from-[#2d1228] via-[#1e1b4b] to-[#101828]",
    accentColor: "#f472b6",
    heroImage: DRESS_IMG,
    subcategories: [
      { label: "Dresses", query: "category=womens-fashion" },
      { label: "Beauty & Care", query: "category=beauty-personal-care" },
      { label: "All Fashion", query: "category=fashion" },
    ],
    promoTitle: "Colombo Summer Edit",
    promoSubtitle: "Light, breathable weaves with islandwide delivery.",
  },
  "home-living": {
    id: "home-living",
    name: "Home & Living",
    eyebrow: "Modern Interior Studio",
    headline: "Redefine Comfort with Timeless Living.",
    description:
      "Handcrafted kiln-dried teak furniture, velvet sofas, and architectural home pieces.",
    gradientClass: "from-[#101828] via-[#1e3a8a] to-[#0f172a]",
    accentColor: "#ff8a00",
    heroImage: SOFA_IMG,
    subcategories: [
      { label: "Sofas & Seating", query: "category=home-living" },
      { label: "Kandy Living Studio", query: "store=store-kandy-living" },
      { label: "Flash Deals", query: "flash=true" },
    ],
    promoTitle: "Kandy Teak & Velvet Craft",
    promoSubtitle: "White-glove delivery directly from Kandy artisans.",
  },
  "beauty-personal-care": {
    id: "beauty-personal-care",
    name: "Beauty & Personal Care",
    eyebrow: "Ceylon Botanicals",
    headline: "Pure Radiance, Naturally Formulated.",
    description:
      "Dermatologist-tested Vitamin C serums, botanical skincare, and daily wellness.",
    gradientClass: "from-[#06281e] via-[#0f172a] to-[#14213d]",
    accentColor: "#10b981",
    heroImage: SERUM_IMG,
    subcategories: [
      { label: "Serums & Skincare", query: "category=beauty-personal-care" },
      { label: "Serendib Wellness", query: "store=store-serendib-care" },
    ],
    promoTitle: "Ceylon Green Tea & Vitamin C",
    promoSubtitle: "Authentic local skincare formulations.",
  },
  "sports-outdoors": {
    id: "sports-outdoors",
    name: "Sports & Outdoors",
    eyebrow: "Performance Gear",
    headline: "Engineered for Every Mile.",
    description: "Cushioned road-running shoes, fitness gear, and outdoor essentials.",
    gradientClass: "from-[#082f49] via-[#101828] to-[#14213d]",
    accentColor: "#0ea5e9",
    heroImage: SHOES_IMG,
    subcategories: [
      { label: "Running Shoes", query: "category=sports-outdoors" },
      { label: "In Stock", query: "inStock=true" },
    ],
    promoTitle: "AeroStride Cushion Series",
    promoSubtitle: "Lightweight mesh & responsive foam cushioning.",
  },
};

export function getCategoryConfig(categoryId: string): CategoryPageConfig {
  const existing = CATEGORY_CONFIGS[categoryId];
  if (existing) return existing;

  const formattedName = categoryId
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    id: categoryId,
    name: formattedName,
    eyebrow: "MarketNest Department",
    headline: `Explore ${formattedName}.`,
    description: `Shop curated ${formattedName.toLowerCase()} products from verified Sri Lankan sellers.`,
    gradientClass: "from-[#0b1222] via-[#101828] to-[#14213d]",
    accentColor: "#2563eb",
    heroImage: DEFAULT_IMG,
    subcategories: [
      { label: "All Products", query: "" },
      { label: "Flash Deals", query: "flash=true" },
    ],
    promoTitle: `Verified ${formattedName} Sellers`,
    promoSubtitle: "Protected by MarketNest manual payment verification.",
  };
}
