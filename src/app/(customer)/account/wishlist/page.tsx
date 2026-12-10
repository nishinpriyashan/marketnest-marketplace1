"use client";

import Link from "next/link";
import { useWishlistStore } from "@/stores/wishlist.store";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";

export default function AccountWishlistPage() {
  const { items } = useWishlistStore();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">My Wishlist</h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-3">
          <p className="text-sm text-muted-foreground">No saved items yet.</p>
          <Link href="/products">
            <Button>Browse Products</Button>
          </Link>
        </div>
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
