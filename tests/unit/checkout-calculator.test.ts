import { describe, expect, it } from "vitest";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { calculateMultiVendorCheckout } from "@/lib/utilities/checkout-calculator";
import type { ProductDetail } from "@/types/marketplace";

function buildCatalogMap(): Map<string, ProductDetail> {
  const map = new Map<string, ProductDetail>();
  for (const p of DEV_SEED_PRODUCTS) {
    map.set(p.productId, p);
  }
  return map;
}

describe("calculateMultiVendorCheckout", () => {
  it("splits multi-vendor items into separate seller order groups with LKR totals", () => {
    const catalog = buildCatalogMap();
    const res = calculateMultiVendorCheckout(
      [
        { productId: "prod-ceylon-glow-serum", quantity: 2 }, // Serendib Care: 4200 * 2 = 8400 (< 25000 -> +450 delivery)
        { productId: "prod-ultrabook-x14", quantity: 1 }, // Ceylon Tech: 321200 (>= 25000 -> 0 delivery)
      ],
      catalog
    );

    expect(res.groups).toHaveLength(2);
    expect(res.grandSubtotal).toBe(8400 + 321200);
    expect(res.grandDeliveryFee).toBe(450);
    expect(res.grandTotal).toBe(8400 + 450 + 321200);
  });

  it("applies validated WELCOME5 coupon per seller group", () => {
    const catalog = buildCatalogMap();
    const res = calculateMultiVendorCheckout(
      [{ productId: "prod-ceylon-glow-serum", quantity: 1 }], // 4200
      catalog,
      "welcome5"
    );
    expect(res.grandDiscount).toBe(210); // 5% of 4200
    expect(res.grandTotal).toBe(4200 - 210 + 450);
  });

  it("throws when requested quantity exceeds available stock", () => {
    const catalog = buildCatalogMap();
    expect(() =>
      calculateMultiVendorCheckout(
        [{ productId: "prod-ultrabook-x14", quantity: 999 }],
        catalog
      )
    ).toThrow(/Insufficient stock/);
  });
});
