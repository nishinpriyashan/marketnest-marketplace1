"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductSummary } from "@/types/marketplace";

interface WishlistState {
  items: ProductSummary[];
  toggleItem: (product: ProductSummary) => boolean;
  hasItem: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (product) => {
        const exists = get().items.some(
          (i) => i.productId === product.productId
        );
        if (exists) {
          set((state) => ({
            items: state.items.filter((i) => i.productId !== product.productId),
          }));
          return false;
        }
        set((state) => ({
          items: [product, ...state.items],
        }));
        return true;
      },
      hasItem: (productId) =>
        get().items.some((i) => i.productId === productId),
      clearWishlist: () => set({ items: [] }),
    }),
    { name: "marketnest-wishlist" }
  )
);
