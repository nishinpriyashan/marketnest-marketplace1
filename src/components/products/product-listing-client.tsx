"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { getCategoryConfig } from "@/constants/categories-config";
import { DEV_SEED_STORES } from "@/constants/dev-seed";
import { listProducts, type PaginatedProductsResult } from "@/services/catalog.service";
import { formatCurrency } from "@/lib/utilities/currency";
import type { ProductFilterParams } from "@/types/marketplace";
import { CategoryHero } from "@/components/categories/CategoryHero";
import { CategoryQuickLinks } from "@/components/categories/CategoryQuickLinks";
import { CategoryPromoBanner } from "@/components/categories/CategoryPromoBanner";
import { ProductCard } from "@/components/products/product-card";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProductListingClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [brand, setBrand] = useState(searchParams.get("brand") || "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minRating, setMinRating] = useState(searchParams.get("rating") || "");
  const [inStockOnly, setInStockOnly] = useState(
    searchParams.get("inStock") === "true"
  );
  const [sort, setSort] = useState<ProductFilterParams["sort"]>(
    (searchParams.get("sort") as ProductFilterParams["sort"]) || "popular"
  );
  const [page, setPage] = useState(Number(searchParams.get("page") || "1"));
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [result, setResult] = useState<PaginatedProductsResult | null>(null);

  const queryText = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category");
  const urlStore = searchParams.get("store");
  const urlFlash = searchParams.get("flash") === "true";

  const activeCategory = urlCategory || "all";
  const activeStoreId = urlStore || "all";
  const activeFlashOnly = urlFlash;

  const categoryConfig = getCategoryConfig(activeCategory);

  function updateUrlParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "all" || value === "false") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    setPage(1);
    router.push(qs ? `/products?${qs}` : "/products");
  }

  useEffect(() => {
    let active = true;
    const fetchCatalog = async () => {
      const res = await listProducts({
        query: queryText || undefined,
        category: activeCategory !== "all" ? activeCategory : undefined,
        brand: brand !== "all" ? brand : undefined,
        storeId: activeStoreId !== "all" ? activeStoreId : undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        minRating: minRating ? Number(minRating) : undefined,
        inStockOnly,
        flashDealsOnly: activeFlashOnly,
        sort,
        page,
        pageSize: 8,
      });
      if (active) {
        setResult(res);
      }
    };
    void fetchCatalog();
    return () => {
      active = false;
    };
  }, [
    queryText,
    activeCategory,
    brand,
    activeStoreId,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    activeFlashOnly,
    sort,
    page,
  ]);

  function resetFilters() {
    setBrand("all");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setInStockOnly(false);
    setSort("popular");
    setPage(1);
    router.push("/products");
  }

  const filterPanel = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold flex items-center gap-2">
          <Filter className="h-4 w-4 text-primary" /> Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs text-primary hover:underline"
        >
          Reset All
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase text-muted-foreground">
          Category
        </label>
        <select
          value={activeCategory}
          onChange={(e) => updateUrlParam("category", e.target.value)}
          className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-sm"
        >
          <option value="all">All Categories</option>
          {INITIAL_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase text-muted-foreground">
          Price Range (LKR)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
          />
          <Input
            type="number"
            min={0}
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase text-muted-foreground">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            setPage(1);
          }}
          className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-sm"
        >
          <option value="all">All Brands</option>
          {(result?.availableBrands || []).map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase text-muted-foreground">
          Seller Store
        </label>
        <select
          value={activeStoreId}
          onChange={(e) => updateUrlParam("store", e.target.value)}
          className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-sm"
        >
          <option value="all">All Verified Stores</option>
          {DEV_SEED_STORES.map((s) => (
            <option key={s.storeId} value={s.storeId}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase text-muted-foreground">
          Minimum Rating
        </label>
        <select
          value={minRating}
          onChange={(e) => {
            setMinRating(e.target.value);
            setPage(1);
          }}
          className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-sm"
        >
          <option value="">Any Rating</option>
          <option value="4.5">4.5 Stars &amp; Up</option>
          <option value="4">4.0 Stars &amp; Up</option>
          <option value="3">3.0 Stars &amp; Up</option>
        </select>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-border">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            className="rounded border-border"
          />
          In Stock Only
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
          <input
            type="checkbox"
            checked={activeFlashOnly}
            onChange={(e) =>
              updateUrlParam("flash", e.target.checked ? "true" : null)
            }
            className="rounded border-border"
          />
          Flash Deals Only
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-8">
      {/* Category-Specific 3D Hero */}
      <CategoryHero config={categoryConfig} />

      {/* Category Quick Subcategories */}
      <CategoryQuickLinks config={categoryConfig} />

      {/* Listing Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-3.5 shadow-2xs">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {queryText
              ? `Search results for "${queryText}"`
              : activeFlashOnly
              ? "Flash Deals"
              : categoryConfig.name}
          </h2>
          <p className="text-xs text-muted-foreground">
            {result ? `${result.total} verified products found` : "Loading catalog..."}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>

          <div className="hidden sm:inline-flex rounded-lg border border-border p-0.5 bg-secondary/40">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-md p-1.5 ${
                viewMode === "grid"
                  ? "bg-card text-primary shadow-2xs"
                  : "text-muted-foreground"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-md p-1.5 ${
                viewMode === "list"
                  ? "bg-card text-primary shadow-2xs"
                  : "text-muted-foreground"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as ProductFilterParams["sort"])
            }
            className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-medium"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-border bg-card p-5 h-fit sticky top-36 shadow-2xs">
          {filterPanel}
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 w-80 max-w-full bg-card h-full p-5 overflow-y-auto shadow-xl">
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1 text-muted-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
            </div>
          </div>
        )}

        {/* Product Grid / List */}
        <div className="lg:col-span-9 space-y-8">
          {!result ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : result.items.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3">
              <p className="text-lg font-semibold">No products match your filters</p>
              <p className="text-sm text-muted-foreground">
                Try clearing some filters or searching with different keywords.
              </p>
              <Button onClick={resetFilters}>Clear Filters</Button>
            </div>
          ) : (
            <>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {result.items.map((product) => (
                    <ProductCard key={product.productId} product={product} />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {result.items.map((p) => (
                    <Link
                      key={p.productId}
                      href={`/products/${p.slug}`}
                      className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all"
                    >
                      <div className="h-36 w-full sm:w-40 shrink-0 rounded-xl overflow-hidden bg-secondary">
                        {p.images[0] && (
                          <img
                            src={p.images[0]}
                            alt={p.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{p.storeName}</span>
                            <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                              <Star className="h-3 w-3 fill-amber-400" />
                              {p.ratingAvg.toFixed(1)}
                            </span>
                          </div>
                          <h3 className="text-base font-bold mt-1">{p.title}</h3>
                        </div>
                        <div className="flex items-center justify-between pt-3">
                          <span className="text-lg font-bold text-primary">
                            {formatCurrency(p.effectivePrice)}
                          </span>
                          <Badge variant={p.stock > 0 ? "success" : "destructive"}>
                            {p.stock > 0 ? `In Stock (${p.stock})` : "Out of Stock"}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {result.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-muted-foreground px-2">
                    Page {result.page} of {result.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= result.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Category Promotional Banner */}
          <CategoryPromoBanner config={categoryConfig} />
        </div>
      </div>
    </div>
  );
}
