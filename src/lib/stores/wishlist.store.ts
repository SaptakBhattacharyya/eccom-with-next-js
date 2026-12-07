"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  setItems: (productIds: string[]) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      add: (productId) =>
        set((state) =>
          state.productIds.includes(productId)
            ? state
            : { productIds: [...state.productIds, productId] },
        ),
      remove: (productId) =>
        set((state) => ({
          productIds: state.productIds.filter((id) => id !== productId),
        })),
      toggle: (productId) => {
        const exists = get().productIds.includes(productId);
        if (exists) {
          get().remove(productId);
          return false;
        }
        get().add(productId);
        return true;
      },
      isWishlisted: (productId) => get().productIds.includes(productId),
      setItems: (productIds) => set({ productIds: Array.from(new Set(productIds)) }),
      clear: () => set({ productIds: [] }),
    }),
    {
      name: "eccom-wishlist-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({ productIds: state.productIds }),
    },
  ),
);
