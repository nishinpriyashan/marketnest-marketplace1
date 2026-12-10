import { describe, expect, it } from "vitest";
import {
  buildProductSlugAndKeywords,
  canSellerTransitionOrder,
  computeNextStock,
} from "@/lib/utilities/seller-guards";
import { sellerProductSchema } from "@/lib/validations/seller";

describe("seller guards and inventory", () => {
  it("prevents negative inventory on stock adjustments", () => {
    expect(computeNextStock(10, -4)).toBe(6);
    expect(computeNextStock(5, 10)).toBe(15);
    expect(() => computeNextStock(3, -5)).toThrow(/negative inventory/);
  });

  it("blocks seller fulfillment before admin payment approval", () => {
    const blocked = canSellerTransitionOrder(
      "PENDING_PAYMENT",
      "PENDING_VERIFICATION",
      "PACKED"
    );
    expect(blocked.allowed).toBe(false);

    const allowed = canSellerTransitionOrder(
      "PAYMENT_APPROVED",
      "APPROVED",
      "PACKED"
    );
    expect(allowed.allowed).toBe(true);
  });

  it("validates seller product input and generates search keywords", () => {
    const parsed = sellerProductSchema.safeParse({
      title: "Ceylon Mechanical Keyboard",
      description: "Compact wireless mechanical keyboard with RGB backlight.",
      categoryId: "electronics",
      brand: "Keychron",
      sku: "KC-K2-RGB",
      price: 28500,
      discountType: "percentage",
      discountValue: 10,
      stock: 15,
    });
    expect(parsed.success).toBe(true);

    const { slug, searchKeywords } = buildProductSlugAndKeywords(
      "Ceylon Mechanical Keyboard",
      "Keychron",
      "electronics"
    );
    expect(slug).toMatch(/^ceylon-mechanical-keyboard-/);
    expect(searchKeywords).toContain("keychron");
    expect(searchKeywords).toContain("electronics");
  });
});
