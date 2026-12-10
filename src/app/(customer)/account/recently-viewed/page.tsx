"use client";

import { useRecentlyViewedStore } from "@/stores/recently-viewed.store";
import { ProductCard } from "@/components/products/product-card";

export default function AccountRecentlyViewedPage() {
  const items = useRecentlyViewedStore((s) => s.items);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Recently Viewed</h1>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Products you view will appear here.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((p) => (
            <ProductCard key={p.productId} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
