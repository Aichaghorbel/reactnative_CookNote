import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zustandStorage } from './storage';

const EMPTY_FAVORITES: readonly string[] = [];

type FavoritesState = {
  /** Identifiants de recettes favorites, isolés par utilisateur. */
  byUser: Record<string, string[]>;
};

type FavoritesActions = {
  toggleFavorite: (userId: string, recipeId: string) => void;
  removeFavorite: (userId: string, recipeId: string) => void;
  clearUserFavorites: (userId: string) => void;
};

export type FavoritesStore = FavoritesState & FavoritesActions;

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    set => ({
      byUser: {},

      toggleFavorite(userId, recipeId) {
        set(state => {
          const current = state.byUser[userId] ?? [];
          const exists = current.includes(recipeId);
          const next = exists
            ? current.filter(id => id !== recipeId)
            : [...current, recipeId];
          return {
            byUser: {
              ...state.byUser,
              [userId]: next,
            },
          };
        });
      },

      removeFavorite(userId, recipeId) {
        set(state => {
          const current = state.byUser[userId];
          if (!current || !current.includes(recipeId)) {
            return state;
          }
          return {
            byUser: {
              ...state.byUser,
              [userId]: current.filter(id => id !== recipeId),
            },
          };
        });
      },

      clearUserFavorites(userId) {
        set(state => {
          if (!(userId in state.byUser)) {
            return state;
          }
          const next = { ...state.byUser };
          delete next[userId];
          return { byUser: next };
        });
      },
    }),
    {
      name: 'favorites',
      storage: zustandStorage,
    },
  ),
);

export const selectFavoriteIds =
  (userId: string | null) =>
  (state: FavoritesStore): readonly string[] =>
    userId ? state.byUser[userId] ?? EMPTY_FAVORITES : EMPTY_FAVORITES;

export const selectIsFavorite =
  (userId: string | null, recipeId: string) =>
  (state: FavoritesStore): boolean =>
    Boolean(userId && state.byUser[userId]?.includes(recipeId));

export const selectFavoriteCount =
  (userId: string | null) =>
  (state: FavoritesStore): number =>
    userId ? state.byUser[userId]?.length ?? 0 : 0;
