import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useFavoritesStore = create(
  persist(
    (set) => ({
      favoriteIds: [],
      ownerId: null,
      toggleFavorite: (id) => set((state) => ({
        favoriteIds: state.favoriteIds.includes(id)
          ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
          : [...state.favoriteIds, id],
      })),
      removeFavorite: (id) => set((state) => ({
        favoriteIds: state.favoriteIds.filter((favoriteId) => favoriteId !== id),
      })),
      setForOwner: (ownerId, favoriteIds) => set({
        ownerId,
        favoriteIds: [...new Set(favoriteIds)],
      }),
      clearAccountFavorites: () => set({ ownerId: null, favoriteIds: [] }),
    }),
    {
      name: 'bloom-joy-favorites',
      version: 2,
      partialize: (state) => ({ favoriteIds: state.favoriteIds, ownerId: state.ownerId }),
      migrate: (persistedState) => ({ ...persistedState, ownerId: persistedState?.ownerId || null }),
    }
  )
);
