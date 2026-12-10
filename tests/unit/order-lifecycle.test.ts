import { describe, expect, it } from "vitest";
import {
  canCustomerCancelOrder,
  canCustomerRequestReturn,
} from "@/lib/utilities/order-lifecycle";

describe("order lifecycle guards", () => {
  it("allows cancellation before shipping and blocks after shipping", () => {
    expect(canCustomerCancelOrder("PENDING_PAYMENT").allowed).toBe(true);
    expect(canCustomerCancelOrder("PACKED").allowed).toBe(true);
    expect(canCustomerCancelOrder("SHIPPED").allowed).toBe(false);
    expect(canCustomerCancelOrder("DELIVERED").allowed).toBe(false);
  });

  it("allows return requests only for delivered orders", () => {
    expect(canCustomerRequestReturn("DELIVERED").allowed).toBe(true);
    expect(canCustomerRequestReturn("SHIPPED").allowed).toBe(false);
    expect(canCustomerRequestReturn("CANCELLED").allowed).toBe(false);
  });
});
