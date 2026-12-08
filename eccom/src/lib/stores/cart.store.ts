"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  ownerUserId: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  resetCartSession: () => void;
  setItems: (items: CartItem[], ownerUserId?: string | null) => void;
}

function isSameLine(
  item: CartItem,
  productId: string,
  variant?: string,
): boolean {
  return (
    item.productId === productId &&
    (item.variant ?? "") === (variant ?? "")
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      ownerUserId: null,
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      addItem: (incoming) =>
        set((state) => {
          const maxStock = Math.max(0, incoming.stock);
          if (maxStock <= 0) {
            return state;
          }

          const qtyToAdd = Math.max(1, incoming.quantity ?? 1);
          const existingIndex = state.items.findIndex((item) =>
            isSameLine(item, incoming.productId, incoming.variant),
          );

          if (existingIndex >= 0) {
            const nextItems = [...state.items];
            const current = nextItems[existingIndex];
            const effectiveStock = Math.max(1, maxStock || current.stock);
            nextItems[existingIndex] = {
              ...current,
              stock: effectiveStock,
              quantity: Math.min(effectiveStock, current.quantity + qtyToAdd),
            };
            return { items: nextItems };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                slug: incoming.slug,
                price: incoming.price,
                image: incoming.image,
                variant: incoming.variant,
                stock: maxStock,
                quantity: Math.min(maxStock, qtyToAdd),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !isSameLine(item, productId, variant),
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (!isSameLine(item, productId, variant)) return item;
            const maxAllowed = Math.max(1, item.stock);
            return {
              ...item,
              quantity: Math.min(maxAllowed, item.quantity + 1),
            };
          }),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) =>
            isSameLine(item, productId, variant)
              ? { ...item, quantity: Math.max(1, item.quantity - 1) }
              : item,
          ),
        })),
      clearCart: () => set({ items: [] }),
      resetCartSession: () => set({ items: [], ownerUserId: null }),
      setItems: (items, ownerUserId) =>
        set((state) => ({
          items,
          ownerUserId:
            ownerUserId === undefined ? state.ownerUserId : ownerUserId,
        })),
    }),
    {
      name: "eccom-cart-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        items: state.items,
        ownerUserId: state.ownerUserId,
      }),
    },
  ),
);
