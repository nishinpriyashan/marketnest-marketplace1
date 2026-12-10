import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/stores/cart.store";

describe("cart store", () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  it("adds items, clamps quantity to maxStock, and removes items", () => {
    const store = useCartStore.getState();
    store.addItem({
      productId: "p1",
      variantId: null,
      sellerId: "s1",
      storeName: "Test Store",
      title: "Test Product",
      slug: "test-product",
      imageUrl: null,
      unitPrice: 1500,
      originalPrice: 2000,
      quantity: 2,
      maxStock: 3,
    });

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0]!.quantity).toBe(2);

    // Adding 5 more should clamp to maxStock (3)
    useCartStore.getState().addItem({
      productId: "p1",
      variantId: null,
      sellerId: "s1",
      storeName: "Test Store",
      title: "Test Product",
      slug: "test-product",
      imageUrl: null,
      unitPrice: 1500,
      originalPrice: 2000,
      quantity: 5,
      maxStock: 3,
    });
    expect(useCartStore.getState().items[0]!.quantity).toBe(3);

    useCartStore.getState().removeItem("p1", null);
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
