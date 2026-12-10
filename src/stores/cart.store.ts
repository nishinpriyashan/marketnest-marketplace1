"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types/marketplace";

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variantId: string | null) => void;
  updateQuantity: (
    productId: string,
    variantId: string | null,
    quantity: number
  ) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addItem: (incoming) =>
        set((state) => {
          const idx = state.items.findIndex(
            (i) =>
              i.productId === incoming.productId &&
              i.variantId === incoming.variantId
          );
          if (idx >= 0) {
            const updated = [...state.items];
            const existing = updated[idx]!;
            const nextQty = Math.min(
              existing.quantity + incoming.quantity,
              incoming.maxStock
            );
            updated[idx] = { ...existing, quantity: Math.max(1, nextQty) };
            return { items: updated, isDrawerOpen: true };
          }
          return {
            items: [
              ...state.items,
              {
                ...incoming,
                quantity: Math.min(
                  Math.max(1, incoming.quantity),
                  incoming.maxStock
                ),
              },
            ],
            isDrawerOpen: true,
          };
        }),
      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),
      updateQuantity: (productId, variantId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variantId === variantId
              ? {
                  ...i,
                  quantity: Math.min(Math.max(1, quantity), i.maxStock),
                }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "marketnest-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
