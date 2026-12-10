import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProductReviews,
  listProducts,
} from "@/services/catalog.service";
import { ProductDetailClient } from "@/components/products/product-detail-client";

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [reviews, relatedRes] = await Promise.all([
    getProductReviews(product.productId),
    listProducts({ category: product.categoryId, pageSize: 5 }),
  ]);

  const relatedProducts = relatedRes.items
    .filter((p) => p.productId !== product.productId)
    .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      reviews={reviews}
      relatedProducts={relatedProducts}
    />
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-muted-foreground">
          Loading product details...
        </div>
      }
    >
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
