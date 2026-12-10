import { describe, expect, it } from "vitest";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import {
  canAccessAdminDashboard,
  canAccessSellerDashboard,
  isValidRoleAssignment,
} from "@/lib/permissions/rbac";
import { calculateMultiVendorCheckout } from "@/lib/utilities/checkout-calculator";
import {
  canReviewPayment,
  canSubmitReceipt,
  validateReceiptFile,
} from "@/lib/utilities/payment-guards";
import {
  canSellerTransitionOrder,
  computeNextStock,
} from "@/lib/utilities/seller-guards";
import type { ProductDetail } from "@/types/marketplace";

describe("Security Controls & Authorization", () => {
  it("blocks customers and sellers from admin dashboard and role assignment", () => {
    expect(
      canAccessAdminDashboard({ role: "customer", status: "active" })
    ).toBe(false);
    expect(
      canAccessAdminDashboard({ role: "seller", status: "active" })
    ).toBe(false);
    expect(isValidRoleAssignment("customer", "admin")).toBe(false);
    expect(isValidRoleAssignment("seller", "admin")).toBe(false);
  });

  it("blocks suspended sellers from accessing seller dashboard", () => {
    expect(
      canAccessSellerDashboard({ role: "seller", status: "suspended" })
    ).toBe(false);
  });

  it("prevents client-side price manipulation during checkout calculation", () => {
    const catalog = new Map<string, ProductDetail>();
    const product = DEV_SEED_PRODUCTS[0]!;
    catalog.set(product.productId, product);

    // Client sends only productId & quantity; server computes authoritative effectivePrice
    const result = calculateMultiVendorCheckout(
      [{ productId: product.productId, quantity: 1 }],
      catalog
    );
    expect(result.grandSubtotal).toBe(product.effectivePrice);
  });

  it("blocks sellers from shipping unpaid orders", () => {
    const res = canSellerTransitionOrder(
      "PAYMENT_REVIEW",
      "PENDING_VERIFICATION",
      "SHIPPED"
    );
    expect(res.allowed).toBe(false);
  });

  it("rejects invalid receipt file types, oversized files, and non-admin approvals", () => {
    expect(validateReceiptFile("text/html", 1024).valid).toBe(false);
    expect(validateReceiptFile("image/png", 10 * 1024 * 1024).valid).toBe(false);
    expect(canSubmitReceipt("APPROVED").allowed).toBe(false);
    expect(canReviewPayment("customer", "PENDING_VERIFICATION").allowed).toBe(false);
    expect(canReviewPayment("seller", "PENDING_VERIFICATION").allowed).toBe(false);
  });

  it("prevents negative inventory stock adjustments", () => {
    expect(() => computeNextStock(2, -3)).toThrow(/negative inventory/);
  });
});
