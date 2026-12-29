import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ingredient, ShoppingItem } from '@/types';
import { zustandStorage } from './storage';

const EMPTY_ITEMS: readonly ShoppingItem[] = [];

export type ShoppingRecipe = {
  id: string;
  title: string;
  /** Quantités déjà recalculées pour le nombre de personnes choisi. */
  ingredients: readonly Ingredient[];
};

type ShoppingState = {
  /** Listes de courses, isolées par identifiant de compte. */
  byUser: Record<string, ShoppingItem[]>;
};

type ShoppingActions = {
  addRecipe: (userId: string, recipe: ShoppingRecipe) => void;
  toggleItem: (userId: string, itemId: string) => void;
  toggleItems: (userId: string, itemIds: readonly string[]) => void;
  removeItem: (userId: string, itemId: string) => void;
  removeItems: (userId: string, itemIds: readonly string[]) => void;
  removeChecked: (userId: string) => void;
  clear: (userId: string) => void;
};

export type ShoppingStore = ShoppingState & ShoppingActions;

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    set => {
      /** Modifie la liste d'un seul utilisateur, sans toucher aux autres. */
      const update = (
        userId: string,
        change: (items: ShoppingItem[]) => ShoppingItem[],
      ) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: change(state.byUser[userId] ?? []),
          },
        }));

      return {
        byUser: {},

        // Ajouter de nouveau une recette remplace ses articles : pas de doublons.
        addRecipe(userId, recipe) {
          update(userId, items => {
            const added = recipe.ingredients.map((ingredient, index) => {
              const id = `${recipe.id}:${index}`;
              const previous = items.find(item => item.id === id);
              return {
                id,
                recipeId: recipe.id,
                recipeTitle: recipe.title,
                name: ingredient.name,
                quantity: ingredient.quantity,
                unit: ingredient.unit,
                // Reste coché seulement si l'article n'a pas changé.
                checked:
                  previous !== undefined &&
                  previous.checked &&
                  previous.name === ingredient.name &&
                  previous.unit === ingredient.unit &&
                  previous.quantity === ingredient.quantity,
              };
            });
            return [
              ...items.filter(item => item.recipeId !== recipe.id),
              ...added,
            ];
          });
        },

        toggleItem(userId, itemId) {
          update(userId, items =>
            items.map(item =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          );
        },

        toggleItems(userId, itemIds) {
          const target = new Set(itemIds);
          update(userId, items => {
            const matching = items.filter(item => target.has(item.id));
            const nextChecked = !matching.every(item => item.checked);
            return items.map(item =>
              target.has(item.id) ? { ...item, checked: nextChecked } : item,
            );
          });
        },

        removeItem(userId, itemId) {
          update(userId, items => items.filter(item => item.id !== itemId));
        },

        removeItems(userId, itemIds) {
          const target = new Set(itemIds);
          update(userId, items => items.filter(item => !target.has(item.id)));
        },

        removeChecked(userId) {
          update(userId, items => items.filter(item => !item.checked));
        },

        clear(userId) {
          update(userId, () => []);
        },
      };
    },
    {
      name: 'shopping',
      storage: zustandStorage,
    },
  ),
);

export const selectShoppingItems =
  (userId: string | null) =>
  (state: ShoppingStore): readonly ShoppingItem[] =>
    userId ? state.byUser[userId] ?? EMPTY_ITEMS : EMPTY_ITEMS;

/** Compteur dérivé « x / y ». À lire avec `useShallow`. */
export const selectShoppingProgress =
  (userId: string | null) =>
  (state: ShoppingStore): { checked: number; total: number } => {
    const items = selectShoppingItems(userId)(state);
    return {
      checked: items.reduce((sum, item) => sum + (item.checked ? 1 : 0), 0),
      total: items.length,
    };
  };
