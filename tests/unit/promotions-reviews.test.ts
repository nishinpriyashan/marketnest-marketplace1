import { describe, expect, it } from "vitest";
import { promotionSchema, reviewSchema } from "@/lib/validations/promotions";

describe("reviews and promotions validation", () => {
  it("validates verified review input bounds", () => {
    expect(
      reviewSchema.safeParse({
        productId: "p1",
        orderId: "o1",
        rating: 5,
        title: "Great quality",
        comment: "Delivered fast in Colombo and works as described.",
      }).success
    ).toBe(true);

    expect(
      reviewSchema.safeParse({
        productId: "p1",
        orderId: "o1",
        rating: 6,
        title: "Bad",
        comment: "Too short",
      }).success
    ).toBe(false);
  });

  it("validates promotion creation payload", () => {
    expect(
      promotionSchema.safeParse({
        type: "COUPON",
        code: "AVURUDU10",
        title: "New Year Sale",
        discountType: "percentage",
        discountValue: 10,
      }).success
    ).toBe(true);
  });
});
