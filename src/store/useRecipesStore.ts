import { create } from 'zustand';
import { recipeRepository } from '@/repositories';
import type { AsyncStatus, Category, Recipe } from '@/types';

type Request<T> = { status: AsyncStatus; data: T; error: string | null };

type RecipesState = {
  daily: Request<Recipe | null>;
  category: Request<Recipe[]> & { key: Category | null };
  search: Request<Recipe[]>;
  detail: Request<Recipe | null> & { key: string | null };
};

type RecipesActions = {
  loadDailyRecipe: () => Promise<void>;
  loadCategory: (category: Category) => Promise<void>;
  searchRecipes: (text: string) => Promise<void>;
  loadRecipe: (id: string) => Promise<void>;
};

export type RecipesStore = RecipesState & RecipesActions;

const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Une erreur est survenue.';

// Numéro de la dernière requête : une réponse plus ancienne est ignorée.
let categoryRequest = 0;
let searchRequest = 0;
let detailRequest = 0;

export const useRecipesStore = create<RecipesStore>()((set, get) => ({
  daily: { status: 'idle', data: null, error: null },
  category: { status: 'idle', data: [], error: null, key: null },
  search: { status: 'idle', data: [], error: null },
  detail: { status: 'idle', data: null, error: null, key: null },

  async loadDailyRecipe() {
    const { daily } = get();
    if (daily.status === 'loading') {
      return;
    }
    set({ daily: { ...daily, status: 'loading', error: null } });
    try {
      const recipe = await recipeRepository.getRandom(daily.data?.id);
      set({ daily: { status: 'success', data: recipe, error: null } });
    } catch (error) {
      set({ daily: { ...daily, status: 'error', error: toMessage(error) } });
    }
  },

  async loadCategory(key) {
    const request = ++categoryRequest;
    set({ category: { status: 'loading', data: [], error: null, key } });
    try {
      const data = await recipeRepository.getByCategory(key);
      if (request === categoryRequest) {
        set({ category: { status: 'success', data, error: null, key } });
      }
    } catch (error) {
      if (request === categoryRequest) {
        set({ category: { status: 'error', data: [], error: toMessage(error), key } });
      }
    }
  },

  async loadRecipe(key) {
    const request = ++detailRequest;
    set({ detail: { status: 'loading', data: null, error: null, key } });
    try {
      const data = await recipeRepository.getById(key);
      if (request === detailRequest) {
        set({ detail: { status: 'success', data, error: null, key } });
      }
    } catch (error) {
      if (request === detailRequest) {
        set({ detail: { status: 'error', data: null, error: toMessage(error), key } });
      }
    }
  },

  async searchRecipes(text) {
    const request = ++searchRequest;
    set(state => ({ search: { ...state.search, status: 'loading', error: null } }));
    try {
      const data = await recipeRepository.search(text);
      if (request === searchRequest) {
        set({ search: { status: 'success', data, error: null } });
      }
    } catch (error) {
      if (request === searchRequest) {
        set({ search: { status: 'error', data: [], error: toMessage(error) } });
      }
    }
  },
}));
