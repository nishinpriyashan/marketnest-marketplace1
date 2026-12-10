import { listProducts } from "@/services/catalog.service";
import { FlashDealsHero } from "@/components/promotions/FlashDealsHero";
import { ProductCard } from "@/components/products/product-card";
import { MotionReveal } from "@/components/storefront/motion-reveal";

const FLASH_PROMO_EXPIRES_AT = "2026-12-31T23:59:59+05:30";

export const metadata = {
  title: "Flash Deals",
};

export default async function FlashDealsPage() {
  const [flashRes, allRes] = await Promise.all([
    listProducts({ flashDealsOnly: true, pageSize: 12 }),
    listProducts({ sort: "popular", pageSize: 20 }),
  ]);

  const biggestDiscounts = [...allRes.items]
    .filter((p) => p.effectivePrice < p.price)
    .sort((a, b) => {
      const pctA = (a.price - a.effectivePrice) / a.price;
      const pctB = (b.price - b.effectivePrice) / b.price;
      return pctB - pctA;
    })
    .slice(0, 4);

  const techDeals = allRes.items
    .filter((p) =>
      ["electronics", "mobile-phones", "computers-laptops"].includes(p.categoryId)
    )
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-14">
      <FlashDealsHero expiresAtIso={FLASH_PROMO_EXPIRES_AT} />

      <MotionReveal id-anchor="ending-soon" className="space-y-5">
        <div id="ending-soon">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Ending Soon ({flashRes.items.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Active flash-deal items with limited stock remaining
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {flashRes.items.map((p) => {
            const pctClaimed = Math.min(92, Math.max(25, Math.round((p.soldCount / (p.soldCount + p.stock)) * 100)));
            return (
              <div key={p.productId} className="space-y-2">
                <ProductCard product={p} />
                <div className="px-1 space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent to-red-500"
                      style={{ width: `${pctClaimed}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground flex justify-between">
                    <span>{pctClaimed}% claimed</span>
                    <span>{p.stock} left</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </MotionReveal>

      <MotionReveal className="space-y-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Biggest Discounts
          </h2>
          <p className="text-xs text-muted-foreground">
            Highest percentage savings across the marketplace
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {biggestDiscounts.map((p) => (
            <ProductCard key={p.productId} product={p} />
          ))}
        </div>
      </MotionReveal>

      <MotionReveal className="space-y-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Electronics &amp; Tech Deals
          </h2>
          <p className="text-xs text-muted-foreground">
            Smartphones, laptops, and audio gear
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {techDeals.map((p) => (
            <ProductCard key={p.productId} product={p} />
          ))}
        </div>
      </MotionReveal>
    </div>
  );
}
