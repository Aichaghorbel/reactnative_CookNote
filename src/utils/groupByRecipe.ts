import type { ShoppingItem } from '@/types';

export type ShoppingSection = {
  recipeId: string;
  title: string;
  data: ShoppingItem[];
};

/** Regroupe les articles par recette, dans l'ordre d'ajout (pour `SectionList`). */
export const groupByRecipe = (
  items: readonly ShoppingItem[],
): ShoppingSection[] =>
  Object.values(
    items.reduce<Record<string, ShoppingSection>>((sections, item) => {
      const section = sections[item.recipeId] ?? {
        recipeId: item.recipeId,
        title: item.recipeTitle,
        data: [],
      };
      section.data.push(item);
      sections[item.recipeId] = section;
      return sections;
    }, {}),
  );
