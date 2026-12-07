"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { CartItem } from "@/types";

let cartSyncPaused = false;

export function setCartSyncPaused(paused: boolean) {
  cartSyncPaused = paused;
}

function serializeCartSnapshot(items: CartItem[]): string {
  return items
    .map((item) => `${item.productId}::${item.variant ?? ""}::${item.quantity}`)
    .sort()
    .join("|");
}

/**
 * Keeps Zustand cart & wishlist synchronized with MongoDB when authenticated.
 * - On login: merges localStorage guest cart into DB cart and replaces Zustand with server result.
 * - While logged in: saves every Zustand cart mutation to DB (/api/cart).
 * - On logout: clears local Zustand cart while DB cart remains preserved.
 */
export function StoreSyncController() {
  const { data: session, status } = useSession();
  const hasHydratedCart = useCartStore((state) => state._hasHydrated);
  const hasHydratedWishlist = useWishlistStore((state) => state._hasHydrated);
  const cartItems = useCartStore((state) => state.items);

  const syncedUserIdRef = useRef<string | null>(null);
  const readyUserIdRef = useRef<string | null>(null);
  const prevStatusRef = useRef<string>(status);
  const lastSyncedSnapshotRef = useRef<string | null>(null);

  useEffect(() => {
    if (cartSyncPaused || !hasHydratedCart || !hasHydratedWishlist) return;

    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = status;

    if (status === "unauthenticated") {
      const currentOwner = useCartStore.getState().ownerUserId;
      if (
        (prevStatus === "authenticated" && syncedUserIdRef.current) ||
        currentOwner !== null
      ) {
        syncedUserIdRef.current = null;
        readyUserIdRef.current = null;
        lastSyncedSnapshotRef.current = null;
        useCartStore.getState().resetCartSession();
        useWishlistStore.getState().clear();
      }
      return;
    }

    if (status === "authenticated" && session?.user?.id) {
      const userId = session.user.id;
      if (syncedUserIdRef.current === userId) return;

      syncedUserIdRef.current = userId;
      readyUserIdRef.current = null;
      const { items: localItems, ownerUserId } = useCartStore.getState();
      const guestWishlist = useWishlistStore.getState().productIds;

      // Only merge guest items when persisted cart has no authenticated owner yet.
      const cartSyncPromise =
        ownerUserId === null
          ? fetch("/api/cart", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode: "merge",
                items: localItems.map((item) => ({
                  productId: item.productId,
                  variant: item.variant,
                  quantity: item.quantity,
                })),
              }),
            })
          : fetch("/api/cart");

      cartSyncPromise
        .then((res) =>
          res.ok ? (res.json() as Promise<{ items?: CartItem[] }>) : null,
        )
        .then((data) => {
          if (data?.items) {
            lastSyncedSnapshotRef.current = serializeCartSnapshot(data.items);
            readyUserIdRef.current = userId;
            useCartStore.getState().setItems(data.items, userId);
          } else {
            lastSyncedSnapshotRef.current = serializeCartSnapshot(
              useCartStore.getState().items,
            );
            readyUserIdRef.current = userId;
          }
        })
        .catch(() => {
          lastSyncedSnapshotRef.current = serializeCartSnapshot(
            useCartStore.getState().items,
          );
          readyUserIdRef.current = userId;
        });

      fetch("/api/wishlist", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: guestWishlist }),
      })
        .then((res) =>
          res.ok ? (res.json() as Promise<{ wishlist?: string[] }>) : null,
        )
        .then((data) => {
          if (data?.wishlist) {
            useWishlistStore.getState().setItems(data.wishlist);
          }
        })
        .catch(() => {});
    }
  }, [status, session?.user?.id, hasHydratedCart, hasHydratedWishlist]);

  useEffect(() => {
    if (
      cartSyncPaused ||
      status !== "authenticated" ||
      !session?.user?.id ||
      !hasHydratedCart ||
      readyUserIdRef.current !== session.user.id ||
      useCartStore.getState().ownerUserId !== session.user.id
    ) {
      return;
    }

    const nextSnapshot = serializeCartSnapshot(cartItems);
    if (nextSnapshot === lastSyncedSnapshotRef.current) {
      return;
    }
    lastSyncedSnapshotRef.current = nextSnapshot;

    fetch("/api/cart", {
      method: "PUT",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        items: cartItems.map((item) => ({
          productId: item.productId,
          variant: item.variant,
          quantity: item.quantity,
        })),
      }),
    }).catch(() => {});
  }, [cartItems, status, session?.user?.id, hasHydratedCart]);

  return null;
}
