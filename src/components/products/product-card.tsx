"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Eye, Heart, ShoppingCart, Star, Store } from "lucide-react";
import type { ProductSummary } from "@/types/marketplace";
import { formatCurrency } from "@/lib/utilities/currency";
import { useCartStore } from "@/stores/cart.store";
import { useWishlistStore } from "@/stores/wishlist.store";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: ProductSummary;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const { toggleItem, hasItem } = useWishlistStore();
  const { toast } = useToast();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isWishlisted = hasItem(product.productId);
  const hasDiscount =
    product.discountType !== "none" && product.effectivePrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.effectivePrice) / product.price) * 100)
    : 0;
  const inStock = product.stock > 0;

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5, ry: px * 5 });
  }

  function handleAddToCart() {
    if (!inStock) return;
    addItem({
      productId: product.productId,
      variantId: null,
      sellerId: product.sellerId,
      storeName: product.storeName,
      title: product.title,
      slug: product.slug,
      imageUrl: product.images[0] || null,
      unitPrice: product.effectivePrice,
      originalPrice: product.price,
      quantity: 1,
      maxStock: product.stock,
    });
    toast({
      title: "Added to cart",
      description: product.title,
    });
  }

  function handleToggleWishlist() {
    const added = toggleItem(product);
    toast({
      title: added ? "Saved to wishlist" : "Removed from wishlist",
      description: product.title,
    });
  }

  return (
    <div className="perspective-1000 h-full">
      <article
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="group flex h-full flex-col rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs hover:shadow-xl hover:border-primary/30 transition-all duration-200 will-change-transform"
      >
        <div className="relative aspect-[4/3] bg-secondary/30 overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block h-full w-full">
            {product.images[0] ? (
              <img
                src={product.images[0]}
                alt={product.title}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">
                No image
              </div>
            )}
          </Link>

          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            {hasDiscount && (
              <Badge variant="accent" className="shadow-sm font-bold">
                -{discountPct}%
              </Badge>
            )}
            {product.isFlashDeal && (
              <Badge variant="navy" className="shadow-sm text-[10px]">
                FLASH
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-foreground shadow-sm backdrop-blur-xs hover:scale-110 transition-all"
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted ? "fill-red-500 text-red-500" : "text-slate-600"
              }`}
            />
          </button>

          {/* Subtle Quick-View Pill on Hover */}
          <Link
            href={`/products/${product.slug}`}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 inline-flex items-center gap-1.5 rounded-full bg-navy/90 px-3.5 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-md"
          >
            <Eye className="h-3.5 w-3.5" /> Quick View
          </Link>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground mb-1.5">
            <span className="inline-flex items-center gap-1 truncate font-medium">
              <Store className="h-3 w-3 shrink-0 text-primary" />
              {product.storeName}
              <BadgeCheck className="h-3 w-3 shrink-0 text-emerald-600" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] text-amber-700 font-semibold shrink-0">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.ratingAvg.toFixed(1)}
              <span className="text-amber-600/80">({product.reviewCount})</span>
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem]"
          >
            {product.title}
          </Link>

          <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
            <span className="text-lg font-bold tracking-tight text-primary">
              {formatCurrency(product.effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px]">
            <span
              className={`font-medium ${
                inStock ? "text-emerald-600" : "text-destructive"
              }`}
            >
              {inStock ? `In Stock (${product.stock})` : "Out of Stock"}
            </span>
            <span className="text-muted-foreground">{product.soldCount} sold</span>
          </div>

          <div className="mt-auto pt-3.5">
            <Button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock}
              size="sm"
              className="w-full rounded-xl font-semibold shadow-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {inStock ? "Add to Cart" : "Sold Out"}
            </Button>
          </div>
        </div>
      </article>
    </div>
  );
}
