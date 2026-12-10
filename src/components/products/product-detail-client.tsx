"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  Heart,
  Landmark,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from "lucide-react";
import type {
  ProductDetail,
  ProductReview,
  ProductSummary,
} from "@/types/marketplace";
import { formatCurrency } from "@/lib/utilities/currency";
import { useCartStore } from "@/stores/cart.store";
import { useWishlistStore } from "@/stores/wishlist.store";
import { useRecentlyViewedStore } from "@/stores/recently-viewed.store";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";

interface ProductDetailClientProps {
  product: ProductDetail;
  reviews: ProductReview[];
  relatedProducts: ProductSummary[];
}

export function ProductDetailClient({
  product,
  reviews,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.variantId || null
  );
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const { toggleItem, hasItem } = useWishlistStore();
  const recordView = useRecentlyViewedStore((s) => s.recordView);
  const { toast } = useToast();

  useEffect(() => {
    recordView(product);
  }, [product, recordView]);

  const activeVariant =
    product.variants.find((v) => v.variantId === selectedVariantId) || null;

  const activePrice = activeVariant
    ? activeVariant.effectivePrice
    : product.effectivePrice;
  const activeOriginalPrice = activeVariant
    ? activeVariant.price
    : product.price;
  const activeStock = activeVariant ? activeVariant.stock : product.stock;
  const activeSku = activeVariant ? activeVariant.sku : product.sku;
  const variantLabel = activeVariant
    ? Object.values(activeVariant.attributes).join(" / ")
    : null;

  const hasDiscount = activePrice < activeOriginalPrice;
  const discountPct = hasDiscount
    ? Math.round(
        ((activeOriginalPrice - activePrice) / activeOriginalPrice) * 100
      )
    : 0;
  const isWishlisted = hasItem(product.productId);

  function addCurrentToCart() {
    if (activeStock <= 0) return;
    addItem({
      productId: product.productId,
      variantId: activeVariant?.variantId || null,
      variantLabel,
      sellerId: product.sellerId,
      storeName: product.storeName,
      title: product.title,
      slug: product.slug,
      imageUrl: product.images[0] || null,
      unitPrice: activePrice,
      originalPrice: activeOriginalPrice,
      quantity,
      maxStock: activeStock,
    });
    toast({
      title: "Added to cart",
      description: `${quantity} × ${product.title}`,
    });
  }

  function handleBuyNow() {
    addCurrentToCart();
    router.push("/checkout");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground flex items-center gap-2">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href={`/products?category=${product.categoryId}`} className="hover:text-foreground">
          {product.categoryName || product.categoryId}
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate">{product.title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="group aspect-square overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            {product.images[selectedImage] ? (
              <img
                src={product.images[selectedImage]}
                alt={product.title}
                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-zoom-in"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                No image
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImage === idx
                      ? "border-primary"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.title} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {product.brand && <Badge variant="outline">{product.brand}</Badge>}
              <Link
                href={`/products?store=${product.storeId}`}
                className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
              >
                <Store className="h-3.5 w-3.5" />
                {product.storeName}
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
              </Link>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                <Star className="h-4 w-4 fill-amber-400" />
                {product.ratingAvg.toFixed(1)}
              </span>
              <span>({product.reviewCount} reviews)</span>
              <span>•</span>
              <span>{product.soldCount} sold</span>
              <span>•</span>
              <span>SKU: {activeSku}</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="rounded-2xl bg-secondary/60 p-4 space-y-1">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(activePrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatCurrency(activeOriginalPrice)}
                  </span>
                  <Badge variant="accent">Save {discountPct}%</Badge>
                </>
              )}
            </div>
            <p
              className={`text-xs font-medium ${
                activeStock > 0 ? "text-emerald-600" : "text-destructive"
              }`}
            >
              {activeStock > 0
                ? `In Stock — ${activeStock} units available`
                : "Currently Out of Stock"}
            </p>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Select Option
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const label = Object.values(variant.attributes).join(" • ");
                  const isSelected = variant.variantId === selectedVariantId;
                  return (
                    <button
                      key={variant.variantId}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.variantId);
                        setQuantity(1);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-muted-foreground hover:text-foreground"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))
                }
                className="p-3 text-muted-foreground hover:text-foreground"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              type="button"
              size="lg"
              disabled={activeStock <= 0}
              onClick={addCurrentToCart}
              className="flex-1 min-w-[160px]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </Button>

            <Button
              type="button"
              variant="accent"
              size="lg"
              disabled={activeStock <= 0}
              onClick={handleBuyNow}
              className="flex-1 min-w-[140px]"
            >
              Buy Now
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Toggle wishlist"
              onClick={() => {
                const added = toggleItem(product);
                toast({
                  title: added ? "Saved to wishlist" : "Removed from wishlist",
                  description: product.title,
                });
              }}
            >
              <Heart
                className={`h-4 w-4 ${
                  isWishlisted ? "fill-red-500 text-red-500" : ""
                }`}
              />
            </Button>
          </div>

          {/* Delivery & Payment Info */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-primary shrink-0" />
              <span>
                <strong>Delivery:</strong> {product.deliveryEstimate}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Landmark className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Payment:</strong> Bank Transfer / Bank Deposit (Admin-Verified Receipt)
              </span>
            </div>
          </div>

          {/* Description & Specifications */}
          <div className="space-y-4 pt-2 border-t border-border">
            <div>
              <h2 className="text-base font-semibold mb-1.5">Description</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {Object.keys(product.specifications).length > 0 && (
              <div>
                <h2 className="text-base font-semibold mb-2">Specifications</h2>
                <div className="rounded-xl border border-border overflow-hidden">
                  <table className="w-full text-xs">
                    <tbody className="divide-y divide-border">
                      {Object.entries(product.specifications).map(([k, v]) => (
                        <tr key={k}>
                          <th className="bg-secondary/50 px-4 py-2.5 text-left font-semibold w-1/3">
                            {k}
                          </th>
                          <td className="px-4 py-2.5 text-muted-foreground">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="space-y-4 pt-6 border-t border-border">
        <h2 className="text-xl font-bold">
          Customer Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No reviews yet. Verified purchasers can review this product after delivery.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev.reviewId}
                className="rounded-2xl border border-border bg-card p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{rev.customerName}</span>
                  {rev.isVerifiedPurchase && (
                    <Badge variant="success">Verified Purchase</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                  ))}
                  <span className="text-xs text-muted-foreground ml-2">
                    {rev.createdAt}
                  </span>
                </div>
                <p className="text-sm font-medium">{rev.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-border">
          <h2 className="text-xl font-bold">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
