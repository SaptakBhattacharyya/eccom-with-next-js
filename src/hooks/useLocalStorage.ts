"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const LOCAL_STORAGE_EVENT = "eccom:local-storage";

function subscribeToKey(key: string, onStoreChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === key) {
      onStoreChange();
    }
  };

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<{ key: string }>;
    if (customEvent.detail?.key === key) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LOCAL_STORAGE_EVENT, handleCustom);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LOCAL_STORAGE_EVENT, handleCustom);
  };
}

/**
 * Hydration-safe hook for reading and persisting JSON-serializable state in localStorage.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): readonly [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeToKey(key, onStoreChange),
    [key],
  );

  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);

  const rawValue = useSyncExternalStore(subscribe, getSnapshot, () => null);

  const storedValue = useMemo<T>(() => {
    if (rawValue === null) {
      return initialValue;
    }

    try {
      return JSON.parse(rawValue) as T;
    } catch {
      return initialValue;
    }
  }, [rawValue, initialValue]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      const nextValue =
        typeof value === "function"
          ? (value as (prev: T) => T)(storedValue)
          : value;

      try {
        window.localStorage.setItem(key, JSON.stringify(nextValue));
        window.dispatchEvent(
          new CustomEvent(LOCAL_STORAGE_EVENT, { detail: { key } }),
        );
      } catch {
        // Ignore storage quota or private browsing errors cleanly.
      }
    },
    [key, storedValue],
  );

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      window.dispatchEvent(
        new CustomEvent(LOCAL_STORAGE_EVENT, { detail: { key } }),
      );
    } catch {
      // Ignore storage access errors cleanly.
    }
  }, [key]);

  return [storedValue, setValue, removeValue] as const;
}
