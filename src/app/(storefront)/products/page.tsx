import { Suspense } from "react";
import { ProductListingClient } from "@/components/products/product-listing-client";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";

export const metadata = {
  title: "Browse Products",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <ProductListingClient />
    </Suspense>
  );
}
