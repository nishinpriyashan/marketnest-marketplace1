import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Car,
  Cpu,
  Dumbbell,
  Flame,
  Gamepad2,
  Heart,
  Laptop,
  RotateCcw,
  ShieldCheck,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sofa,
  Sparkles,
  Star,
  Store,
  Truck,
  UserCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { listFeaturedStores, listProducts } from "@/services/catalog.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";
import { CinematicHero } from "@/components/storefront/hero-3d";
import { FlashCountdown } from "@/components/storefront/flash-countdown";
import { MotionReveal } from "@/components/storefront/motion-reveal";
import { RecentlyViewedSection } from "@/components/storefront/recently-viewed-section";
import { NewsletterSection } from "@/components/storefront/newsletter-section";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Cpu,
  Smartphone,
  Laptop,
  Shirt,
  UserCheck,
  Sparkles,
  Sofa,
  Heart,
  Dumbbell,
  BookOpen,
  Gamepad2,
  ShoppingBasket,
  Car,
};

// End of current promotional cycle (2026-12-31T23:59:59+05:30)
const FLASH_PROMO_EXPIRES_AT = "2026-12-31T23:59:59+05:30";

export default async function StorefrontHomePage() {
  const [allRes, flashRes, stores] = await Promise.all([
    listProducts({ sort: "popular", pageSize: 12 }),
    listProducts({ flashDealsOnly: true, pageSize: 4 }),
    listFeaturedStores(),
  ]);

  const trendingProducts = allRes.items.filter((p) => p.isTrending).slice(0, 4);
  const bestSellingProducts = allRes.items.slice(0, 4);
  const recommendedProducts = [...allRes.items].reverse().slice(0, 4);

  const laptopShowcaseImg = "/images/hero/showcase-laptops.webp";
  const sofaShowcaseImg = "/images/hero/showcase-living.webp";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-16">
      {/* 1. Cinematic 3D Hero */}
      <CinematicHero />

      {/* 2. Trust & Service Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
            <RotateCcw className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs md:text-sm font-semibold">Easy Returns</p>
            <p className="text-[11px] text-muted-foreground">7-day hassle-free policy</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs md:text-sm font-semibold">Verified Sellers</p>
            <p className="text-[11px] text-muted-foreground">Admin-approved stores</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs md:text-sm font-semibold">Islandwide Delivery</p>
            <p className="text-[11px] text-muted-foreground">Across all 25 districts</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-accent">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs md:text-sm font-semibold">Same-Day Dispatch</p>
            <p className="text-[11px] text-muted-foreground">Verified orders before 2 PM</p>
          </div>
        </div>
      </section>

      {/* 3. Premium Category Showcase */}
      <MotionReveal className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Shop by Category
            </h2>
            <p className="text-xs text-muted-foreground">
              Browse across {INITIAL_CATEGORIES.length} curated marketplace departments
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
          {INITIAL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon] || Cpu;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className={`group flex flex-col items-center justify-center rounded-2xl p-4 text-center border border-border/60 hover:border-primary/40 hover:-translate-y-1 hover:shadow-lg transition-all ${cat.tintClass}`}
              >
                <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/95 text-navy shadow-2xs group-hover:scale-110 group-hover:text-primary transition-all">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold text-foreground line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </MotionReveal>

      {/* 4. Flash Deals with Real Expiration Countdown */}
      <MotionReveal className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card border border-border/80 px-5 py-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                Flash Deals
              </h2>
              <p className="text-xs text-muted-foreground">
                Limited-time LKR price drops from verified sellers
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <FlashCountdown expiresAtIso={FLASH_PROMO_EXPIRES_AT} />
            <Link
              href="/products?flash=true"
              className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              All Deals <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {flashRes.items.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      </MotionReveal>

      {/* 5. Editorial Product Showcase Band */}
      <MotionReveal className="grid gap-5 md:grid-cols-2">
        <div className="group relative overflow-hidden rounded-3xl bg-navy text-white p-8 flex items-center justify-between gap-4 shadow-md">
          <div className="space-y-2.5 z-10 max-w-xs">
            <Badge variant="default">Next-Gen Computing</Badge>
            <h3 className="text-2xl font-bold tracking-tight">
              Creator OLED Ultrabooks
            </h3>
            <p className="text-xs text-slate-300">
              High-refresh displays &amp; official Sri Lanka hardware warranties.
            </p>
            <Link href="/products?category=computers-laptops" className="inline-block pt-1">
              <Button size="sm" className="rounded-full bg-white text-navy hover:bg-slate-100">
                Explore Laptops <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {laptopShowcaseImg && (
            <div className="h-36 w-36 shrink-0 rounded-2xl overflow-hidden border border-white/15 group-hover:scale-105 transition-transform duration-500">
              <img src={laptopShowcaseImg} alt="Creator Laptops" className="h-full w-full object-cover" />
            </div>
          )}
        </div>

        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-200 via-slate-100 to-blue-50 p-8 flex items-center justify-between gap-4 border border-border/80 shadow-xs">
          <div className="space-y-2.5 z-10 max-w-xs">
            <Badge variant="accent">Modern Living</Badge>
            <h3 className="text-2xl font-bold tracking-tight text-navy">
              Handcrafted Teak &amp; Velvet
            </h3>
            <p className="text-xs text-slate-600">
              Artisan furniture crafted in Kandy with white-glove delivery.
            </p>
            <Link href="/products?category=home-living" className="inline-block pt-1">
              <Button size="sm" variant="navy" className="rounded-full">
                Shop Living <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {sofaShowcaseImg && (
            <div className="h-36 w-36 shrink-0 rounded-2xl overflow-hidden border border-white shadow-md group-hover:scale-105 transition-transform duration-500">
              <img src={sofaShowcaseImg} alt="Modern Living" className="h-full w-full object-cover" />
            </div>
          )}
        </div>
      </MotionReveal>

      {/* 6. Trending Products */}
      <MotionReveal className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Trending Products
            </h2>
            <p className="text-xs text-muted-foreground">
              Most-viewed items across Sri Lanka this week
            </p>
          </div>
          <Link
            href="/products?sort=popular"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            Shop Trending <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {trendingProducts.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      </MotionReveal>

      {/* 7. Best-Selling Products */}
      <MotionReveal className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Best-Selling Products
          </h2>
          <Link
            href="/products?sort=popular"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            See Best Sellers <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {bestSellingProducts.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      </MotionReveal>

      {/* 8. Featured Sellers */}
      <MotionReveal className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Featured Stores
            </h2>
            <p className="text-xs text-muted-foreground">
              Trusted Sri Lankan businesses verified by MarketNest
            </p>
          </div>
          <Link
            href="/seller/register"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Open Your Store →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stores.map((store) => (
            <Link
              key={store.storeId}
              href={`/products?store=${store.storeId}`}
              className="group rounded-2xl border border-border/80 bg-card p-5 hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                {store.logoUrl ? (
                  <img
                    src={store.logoUrl}
                    alt={store.name}
                    className="h-11 w-11 rounded-xl object-cover border border-border"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white font-bold group-hover:bg-primary transition-colors">
                    <Store className="h-5 w-5" />
                  </div>
                )}
                {store.isVerified && (
                  <Badge variant="success" className="gap-1">
                    <BadgeCheck className="h-3 w-3" /> Verified
                  </Badge>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {store.name}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                  {store.description}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {store.ratingAvg.toFixed(1)} ({store.ratingCount})
                </span>
                <span>
                  {store.productCount} products • {store.city}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </MotionReveal>

      {/* 9. Recommended Products */}
      <MotionReveal className="space-y-5">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">
          Recommended For You
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {recommendedProducts.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      </MotionReveal>

      {/* 10. Recently Viewed */}
      <RecentlyViewedSection />

      {/* 11. Newsletter */}
      <NewsletterSection />
    </div>
  );
}
