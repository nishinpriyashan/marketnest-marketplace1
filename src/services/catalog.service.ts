import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { DEV_SEED_PRODUCTS, DEV_SEED_REVIEWS, DEV_SEED_STORES } from "@/constants/dev-seed";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { getFirebaseServices, isFirebaseConfigured } from "@/lib/firebase/client";
import type {
  ProductDetail,
  ProductFilterParams,
  ProductReview,
  ProductSummary,
  StoreSummary,
} from "@/types/marketplace";

export interface PaginatedProductsResult {
  items: ProductSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableBrands: string[];
}

function applyFiltersAndSort(
  products: ProductSummary[],
  params: ProductFilterParams
): PaginatedProductsResult {
  let filtered = products.filter((p) => p.status === "active");

  if (params.query) {
    const q = params.query.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        p.storeName.toLowerCase().includes(q) ||
        p.categoryId.toLowerCase().includes(q)
    );
  }

  if (params.category && params.category !== "all") {
    filtered = filtered.filter((p) => p.categoryId === params.category);
  }

  if (params.brand && params.brand !== "all") {
    filtered = filtered.filter(
      (p) => p.brand?.toLowerCase() === params.brand?.toLowerCase()
    );
  }

  if (params.storeId && params.storeId !== "all") {
    filtered = filtered.filter((p) => p.storeId === params.storeId);
  }

  if (typeof params.minPrice === "number") {
    filtered = filtered.filter((p) => p.effectivePrice >= params.minPrice!);
  }

  if (typeof params.maxPrice === "number") {
    filtered = filtered.filter((p) => p.effectivePrice <= params.maxPrice!);
  }

  if (typeof params.minRating === "number") {
    filtered = filtered.filter((p) => p.ratingAvg >= params.minRating!);
  }

  if (params.inStockOnly) {
    filtered = filtered.filter((p) => p.stock > 0);
  }

  if (params.flashDealsOnly) {
    filtered = filtered.filter((p) => p.isFlashDeal);
  }

  const availableBrands = Array.from(
    new Set(filtered.map((p) => p.brand).filter((b): b is string => Boolean(b)))
  ).sort();

  const sort = params.sort || "popular";
  filtered.sort((a, b) => {
    if (sort === "price_asc") return a.effectivePrice - b.effectivePrice;
    if (sort === "price_desc") return b.effectivePrice - a.effectivePrice;
    if (sort === "newest") return b.productId.localeCompare(a.productId);
    return b.soldCount - a.soldCount;
  });

  const pageSize = params.pageSize || 12;
  const page = Math.max(1, params.page || 1);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    availableBrands,
  };
}

/**
 * Fetches marketplace products from Firestore when configured,
 * falling back to development seed data when Firebase keys are not yet set.
 */
export async function listProducts(
  params: ProductFilterParams = {}
): Promise<PaginatedProductsResult> {
  if (typeof window === "undefined" || !isFirebaseConfigured()) {
    return applyFiltersAndSort(DEV_SEED_PRODUCTS, params);
  }

  try {
    const { db } = getFirebaseServices();
    const q = query(
      collection(db, "products"),
      where("status", "==", "active"),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return applyFiltersAndSort(DEV_SEED_PRODUCTS, params);
    }
    const docs = snap.docs.map((d) => d.data() as ProductSummary);
    return applyFiltersAndSort(docs, params);
  } catch {
    return applyFiltersAndSort(DEV_SEED_PRODUCTS, params);
  }
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDetail | null> {
  if (typeof window !== "undefined" && isFirebaseConfigured()) {
    try {
      const { db } = getFirebaseServices();
      const q = query(
        collection(db, "products"),
        where("slug", "==", slug),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs[0]!.data() as ProductDetail;
      }
    } catch {
      // Fallback below
    }
  }
  return DEV_SEED_PRODUCTS.find((p) => p.slug === slug) || null;
}

export async function getProductReviews(
  productId: string
): Promise<ProductReview[]> {
  return DEV_SEED_REVIEWS.filter((r) => r.productId === productId);
}

export async function listFeaturedStores(): Promise<StoreSummary[]> {
  if (typeof window !== "undefined" && isFirebaseConfigured()) {
    try {
      const { db } = getFirebaseServices();
      const q = query(
        collection(db, "stores"),
        where("isPublic", "==", true),
        limit(8)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as StoreSummary);
      }
    } catch {
      // Fallback below
    }
  }
  return DEV_SEED_STORES;
}

export function getSearchSuggestions(term: string): {
  products: ProductSummary[];
  categories: typeof INITIAL_CATEGORIES;
} {
  const q = term.trim().toLowerCase();
  if (!q) {
    return { products: [], categories: [] };
  }
  const products = DEV_SEED_PRODUCTS.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q))
  ).slice(0, 5);

  const categories = INITIAL_CATEGORIES.filter((c) =>
    c.name.toLowerCase().includes(q)
  ).slice(0, 3);

  return { products, categories };
}
