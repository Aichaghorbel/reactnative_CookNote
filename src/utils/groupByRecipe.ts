import type { ShoppingItem } from '@/types';

export type ShoppingSection = {
  recipeId: string;
  title: string;
  data: ShoppingItem[];
};

export type MergedShoppingItem = {
  key: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  itemIds: string[];
  recipeTitles: string[];
  quantities: number[];
};

const normalizeKeyPart = (value: string): string =>
  value
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/([a-z0-9]{2,})s\b/g, '$1');

const normalizeUnit = (unit: string): string => {
  const normalized = normalizeKeyPart(unit);
  if (
    normalized === 'c. a s.' ||
    normalized === 'c. a s' ||
    normalized === 'cas' ||
    normalized === 'cs'
  ) {
    return 'c. a soupe';
  }
  if (
    normalized === 'c. a c.' ||
    normalized === 'c. a c' ||
    normalized === 'cac' ||
    normalized === 'cc'
  ) {
    return 'c. a cafe';
  }
  return normalized;
};

const roundQuantity = (value: number): number =>
  Math.round(value * 100) / 100;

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

/**
 * Fusionne les ingrédients identiques (même nom normalisé + même unité)
 * en additionnant leurs quantités.
 */
export const mergeShoppingItems = (
  items: readonly ShoppingItem[],
): MergedShoppingItem[] => {
  const merged = items.reduce<Record<string, MergedShoppingItem>>(
    (acc, item) => {
      const key = `${normalizeKeyPart(item.name)}__${normalizeUnit(item.unit)}`;
      const existing = acc[key];
      const itemQty = roundQuantity(item.quantity);
      if (!existing) {
        acc[key] = {
          key,
          name: item.name,
          quantity: itemQty,
          unit: item.unit,
          checked: item.checked,
          itemIds: [item.id],
          recipeTitles: [item.recipeTitle],
          quantities: [itemQty],
        };
        return acc;
      }

      existing.quantity = roundQuantity(existing.quantity + itemQty);
      existing.checked = existing.checked && item.checked;
      existing.itemIds.push(item.id);
      existing.quantities.push(itemQty);
      if (!existing.recipeTitles.includes(item.recipeTitle)) {
        existing.recipeTitles.push(item.recipeTitle);
      }
      return acc;
    },
    {},
  );

  return Object.values(merged).sort((a, b) =>
    a.name.localeCompare(b.name, 'fr'),
  );
};
