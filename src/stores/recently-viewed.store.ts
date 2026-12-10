"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductSummary } from "@/types/marketplace";

interface RecentlyViewedState {
  items: ProductSummary[];
  recentSearches: string[];
  recordView: (product: ProductSummary) => void;
  recordSearch: (term: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],
      recentSearches: [],
      recordView: (product) =>
        set((state) => {
          const filtered = state.items.filter(
            (i) => i.productId !== product.productId
          );
          return { items: [product, ...filtered].slice(0, 8) };
        }),
      recordSearch: (term) =>
        set((state) => {
          const clean = term.trim();
          if (!clean) return state;
          const filtered = state.recentSearches.filter(
            (s) => s.toLowerCase() !== clean.toLowerCase()
          );
          return { recentSearches: [clean, ...filtered].slice(0, 6) };
        }),
    }),
    { name: "marketnest-recently-viewed" }
  )
);
