export interface BrandConfig {
  name: string;
  tagline: string;
  description: string;
  defaultCountry: string;
  defaultCurrency: "LKR" | "USD";
  locale: string;
  supportEmail: string;
  supportPhone: string;
  orderPrefix: string;
}

/**
 * Centralized brand and regional configuration.
 * Updating values here or via environment variables rebrands the entire marketplace
 * without modifying application logic.
 */
export const brandConfig: BrandConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "MarketNest",
  tagline:
    process.env.NEXT_PUBLIC_BRAND_TAGLINE ||
    "Everything You Need, All in One Marketplace.",
  description:
    "Sri Lanka's modern multi-vendor online marketplace connecting trusted sellers with shoppers nationwide.",
  defaultCountry: process.env.NEXT_PUBLIC_DEFAULT_COUNTRY || "LK",
  defaultCurrency:
    (process.env.NEXT_PUBLIC_DEFAULT_CURRENCY as "LKR" | "USD") || "LKR",
  locale: "en-LK",
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@marketnest.example",
  supportPhone:
    process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+94 11 000 0000",
  orderPrefix: "MN",
};
