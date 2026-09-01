// src/lib/storageKeys.ts
export const StorageKeys = {
  CART: "@app:cart",
  FAVORITES: "@app:favorites",
  ONBOARDING: "@app:onboarding_seen",
  THEME: "@app:theme",
  LANGUAGE: "@app:language",
  RECENT_SEARCHES: "@app:recent_searches",
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];