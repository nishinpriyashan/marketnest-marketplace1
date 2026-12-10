export const USER_ROLES = ["customer", "seller", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "suspended", "pending"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "PAYMENT_APPROVED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "NOT_SUBMITTED",
  "PENDING_VERIFICATION",
  "APPROVED",
  "REJECTED",
  "REFUND_PENDING",
  "REFUNDED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ["BANK_TRANSFER", "BANK_DEPOSIT"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface InitialCategorySeed {
  id: string;
  name: string;
  slug: string;
  icon: string;
  tintClass: string;
  sortOrder: number;
}

export const INITIAL_CATEGORIES: InitialCategorySeed[] = [
  { id: "electronics", name: "Electronics", slug: "electronics", icon: "Cpu", tintClass: "bg-purple-50", sortOrder: 1 },
  { id: "mobile-phones", name: "Mobile Phones", slug: "mobile-phones", icon: "Smartphone", tintClass: "bg-rose-50", sortOrder: 2 },
  { id: "computers-laptops", name: "Computers & Laptops", slug: "computers-laptops", icon: "Laptop", tintClass: "bg-blue-50", sortOrder: 3 },
  { id: "fashion", name: "Fashion", slug: "fashion", icon: "Shirt", tintClass: "bg-pink-50", sortOrder: 4 },
  { id: "mens-fashion", name: "Men's Fashion", slug: "mens-fashion", icon: "UserCheck", tintClass: "bg-slate-100", sortOrder: 5 },
  { id: "womens-fashion", name: "Women's Fashion", slug: "womens-fashion", icon: "Sparkles", tintClass: "bg-fuchsia-50", sortOrder: 6 },
  { id: "home-living", name: "Home & Living", slug: "home-living", icon: "Sofa", tintClass: "bg-amber-50", sortOrder: 7 },
  { id: "beauty-personal-care", name: "Beauty & Personal Care", slug: "beauty-personal-care", icon: "Heart", tintClass: "bg-emerald-50", sortOrder: 8 },
  { id: "sports-outdoors", name: "Sports & Outdoors", slug: "sports-outdoors", icon: "Dumbbell", tintClass: "bg-cyan-50", sortOrder: 9 },
  { id: "books-stationery", name: "Books & Stationery", slug: "books-stationery", icon: "BookOpen", tintClass: "bg-indigo-50", sortOrder: 10 },
  { id: "toys-games", name: "Toys & Games", slug: "toys-games", icon: "Gamepad2", tintClass: "bg-orange-50", sortOrder: 11 },
  { id: "grocery", name: "Grocery", slug: "grocery", icon: "ShoppingBasket", tintClass: "bg-lime-50", sortOrder: 12 },
  { id: "automotive-accessories", name: "Automotive Accessories", slug: "automotive-accessories", icon: "Car", tintClass: "bg-yellow-50", sortOrder: 13 },
];
