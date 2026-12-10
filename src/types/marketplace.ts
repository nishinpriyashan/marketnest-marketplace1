import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
  UserStatus,
} from "@/constants/marketplace";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone: string | null;
  photoURL: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
}

export interface ProductVariant {
  variantId: string;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  discountValue: number;
  effectivePrice: number;
  stock: number;
  imageUrl?: string | null;
}

export interface ProductSummary {
  productId: string;
  sellerId: string;
  storeId: string;
  storeName: string;
  categoryId: string;
  categoryName?: string;
  title: string;
  slug: string;
  brand: string | null;
  sku: string;
  price: number;
  discountType: "none" | "percentage" | "fixed";
  discountValue: number;
  effectivePrice: number;
  stock: number;
  hasVariants: boolean;
  images: string[];
  ratingAvg: number;
  reviewCount: number;
  soldCount: number;
  isFlashDeal?: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  status: "draft" | "pending_review" | "active" | "archived" | "rejected";
}

export interface ProductDetail extends ProductSummary {
  description: string;
  specifications: Record<string, string>;
  variants: ProductVariant[];
  deliveryEstimate: string;
  warrantyInfo?: string;
}

export interface StoreSummary {
  storeId: string;
  sellerId: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  logoUrl: string | null;
  isVerified: boolean;
  isPublic: boolean;
  ratingAvg: number;
  ratingCount: number;
  productCount: number;
}

export interface ProductReview {
  reviewId: string;
  productId: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductFilterParams {
  query?: string;
  category?: string;
  brand?: string;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  flashDealsOnly?: boolean;
  sort?: "popular" | "price_asc" | "price_desc" | "newest";
  page?: number;
  pageSize?: number;
}

export interface CartItem {
  productId: string;
  variantId: string | null;
  variantLabel?: string | null;
  sellerId: string;
  storeName: string;
  title: string;
  slug: string;
  imageUrl: string | null;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  maxStock: number;
}

export interface ShippingAddress {
  addressId?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  district: string;
  postalCode: string;
}

export interface OrderSummary {
  orderId: string;
  orderNumber: string;
  checkoutGroupId: string;
  customerId: string;
  sellerId: string;
  storeId: string;
  storeName: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  itemCount: number;
}
