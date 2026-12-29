import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { recipeRepository } from '@/repositories';
import type {
  AsyncStatus,
  Category,
  Recipe,
  RecipeFormValues,
  RecipeUpdate,
} from '@/types';
import { zustandStorage } from './storage';

type Request<T> = { status: AsyncStatus; data: T; error: string | null };

const EMPTY_RECIPES: readonly Recipe[] = [];

type RecipesState = {
  catalog: Request<Recipe[]>;
  daily: Request<Recipe | null>;
  category: Request<Recipe[]> & { key: Category | null };
  search: Request<Recipe[]>;
  detail: Request<Recipe | null> & { key: string | null };
  /** Recettes créées par l'utilisateur, isolées par identifiant de compte. */
  userRecipesByUser: Record<string, Recipe[]>;
};

type RecipesActions = {
  loadCatalog: () => Promise<void>;
  loadDailyRecipe: () => Promise<void>;
  loadCategory: (category: Category) => Promise<void>;
  searchRecipes: (text: string) => Promise<void>;
  loadRecipe: (id: string, userId?: string | null) => Promise<void>;
  addUserRecipe: (userId: string, values: RecipeFormValues) => Recipe;
  updateUserRecipe: (
    userId: string,
    recipeId: string,
    patch: RecipeUpdate,
  ) => void;
  deleteUserRecipe: (userId: string, recipeId: string) => void;
};

export type RecipesStore = RecipesState & RecipesActions;

const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Une erreur est survenue.';

const createRecipeId = (): string =>
  `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const sanitizeValues = (values: RecipeFormValues): RecipeFormValues => ({
  ...values,
  title: values.title.trim(),
  ingredients: values.ingredients.map(ingredient => ({
    name: ingredient.name.trim(),
    quantity: ingredient.quantity,
    unit: ingredient.unit.trim(),
  })),
  steps: values.steps.map(step => step.trim()).filter(step => step.length > 0),
});

// Numéro de la dernière requête : une réponse plus ancienne est ignorée.
let catalogRequest = 0;
let categoryRequest = 0;
let searchRequest = 0;
let detailRequest = 0;

export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => ({
      catalog: { status: 'idle', data: [], error: null },
      daily: { status: 'idle', data: null, error: null },
      category: { status: 'idle', data: [], error: null, key: null },
      search: { status: 'idle', data: [], error: null },
      detail: { status: 'idle', data: null, error: null, key: null },
      userRecipesByUser: {},

      async loadCatalog() {
        const request = ++catalogRequest;
        set(state => ({
          catalog: { ...state.catalog, status: 'loading', error: null },
        }));
        try {
          const data = await recipeRepository.getAll();
          if (request === catalogRequest) {
            set({ catalog: { status: 'success', data, error: null } });
          }
        } catch (error) {
          if (request === catalogRequest) {
            set(state => ({
              catalog: {
                ...state.catalog,
                status: 'error',
                error: toMessage(error),
              },
            }));
          }
        }
      },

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
            set({
              category: {
                status: 'error',
                data: [],
                error: toMessage(error),
                key,
              },
            });
          }
        }
      },

      async loadRecipe(key, userId) {
        const request = ++detailRequest;
        // Vérifie d'abord les recettes personnelles de l'utilisateur.
        if (userId) {
          const customRecipe = (get().userRecipesByUser[userId] ?? []).find(
            r => r.id === key,
          );
          if (customRecipe) {
            set({
              detail: { status: 'success', data: customRecipe, error: null, key },
            });
            return;
          }
        }

        set({ detail: { status: 'loading', data: null, error: null, key } });
        try {
          const data = await recipeRepository.getById(key);
          if (request === detailRequest) {
            set({ detail: { status: 'success', data, error: null, key } });
          }
        } catch (error) {
          if (request === detailRequest) {
            set({
              detail: {
                status: 'error',
                data: null,
                error: toMessage(error),
                key,
              },
            });
          }
        }
      },

      async searchRecipes(text) {
        const request = ++searchRequest;
        set(state => ({
          search: { ...state.search, status: 'loading', error: null },
        }));
        try {
          const data = await recipeRepository.search(text);
          if (request === searchRequest) {
            set({ search: { status: 'success', data, error: null } });
          }
        } catch (error) {
          if (request === searchRequest) {
            set({
              search: {
                status: 'error',
                data: [],
                error: toMessage(error),
              },
            });
          }
        }
      },

      addUserRecipe(userId, values) {
        const clean = sanitizeValues(values);
        const recipe: Recipe = { id: createRecipeId(), ...clean };
        set(state => ({
          userRecipesByUser: {
            ...state.userRecipesByUser,
            [userId]: [recipe, ...(state.userRecipesByUser[userId] ?? [])],
          },
        }));
        return recipe;
      },

      updateUserRecipe(userId, recipeId, patch) {
        set(state => {
          const current = state.userRecipesByUser[userId] ?? [];
          const next = current.map(recipe => {
            if (recipe.id !== recipeId) {
              return recipe;
            }
            const merged = sanitizeValues({
              title: patch.title ?? recipe.title,
              category: patch.category ?? recipe.category,
              difficulty: patch.difficulty ?? recipe.difficulty,
              durationMin: patch.durationMin ?? recipe.durationMin,
              servings: patch.servings ?? recipe.servings,
              image: patch.image ?? recipe.image,
              ingredients: patch.ingredients ?? recipe.ingredients,
              steps: patch.steps ?? recipe.steps,
            });
            return { id: recipe.id, ...merged };
          });
          const updatedRecipe = next.find(recipe => recipe.id === recipeId);

          return {
            userRecipesByUser: {
              ...state.userRecipesByUser,
              [userId]: next,
            },
            detail:
              updatedRecipe && state.detail.key === recipeId
                ? {
                    status: 'success',
                    data: updatedRecipe,
                    error: null,
                    key: recipeId,
                  }
                : state.detail,
          };
        });
      },

      deleteUserRecipe(userId, recipeId) {
        set(state => {
          const current = state.userRecipesByUser[userId] ?? [];
          const next = current.filter(recipe => recipe.id !== recipeId);
          return {
            userRecipesByUser: {
              ...state.userRecipesByUser,
              [userId]: next,
            },
            detail:
              state.detail.key === recipeId
                ? { status: 'idle', data: null, error: null, key: null }
                : state.detail,
          };
        });
      },
    }),
    {
      name: 'recipes',
      storage: zustandStorage,
      // Seules les recettes créées par les utilisateurs sont persistées.
      partialize: state => ({ userRecipesByUser: state.userRecipesByUser }),
    },
  ),
);

export const selectUserRecipes =
  (userId: string | null) =>
  (state: RecipesStore): readonly Recipe[] =>
    userId ? state.userRecipesByUser[userId] ?? EMPTY_RECIPES : EMPTY_RECIPES;

export const selectUserRecipeById =
  (userId: string | null, recipeId: string | undefined) =>
  (state: RecipesStore): Recipe | undefined =>
    userId && recipeId
      ? (state.userRecipesByUser[userId] ?? []).find(r => r.id === recipeId)
      : undefined;

export const selectUserRecipeCount =
  (userId: string | null) =>
  (state: RecipesStore): number =>
    userId ? state.userRecipesByUser[userId]?.length ?? 0 : 0;
