"use client";

import { useRecentlyViewedStore } from "@/stores/recently-viewed.store";
import { ProductCard } from "@/components/products/product-card";

export function RecentlyViewedSection() {
  const items = useRecentlyViewedStore((s) => s.items);

  if (items.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Recently Viewed
          </h2>
          <p className="text-xs text-muted-foreground">
            Pick up right where you left off
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.slice(0, 4).map((product) => (
          <ProductCard key={product.productId} product={product} />
        ))}
      </div>
    </section>
  );
}
