import type { ShoppingItem } from '@/types';
import { mergeShoppingItems } from '@/utils/groupByRecipe';

const makeItem = (overrides: Partial<ShoppingItem>): ShoppingItem => ({
  id: 'id-1',
  recipeId: 'r-001',
  recipeTitle: 'Pâtes au thon',
  name: 'Tomates',
  quantity: 2,
  unit: 'pièce',
  checked: false,
  ...overrides,
});

it('fusionne les ingrédients identiques sans tenir compte de la casse ni des accents', () => {
  const merged = mergeShoppingItems([
    makeItem({
      id: 'r-001:0',
      recipeId: 'r-001',
      recipeTitle: 'Pâtes',
      name: 'Oignon',
      quantity: 1,
      unit: 'pièce',
    }),
    makeItem({
      id: 'r-002:0',
      recipeId: 'r-002',
      recipeTitle: 'Chili',
      name: ' oignon ',
      quantity: 2,
      unit: 'piece',
    }),
    makeItem({
      id: 'r-003:0',
      recipeId: 'r-003',
      recipeTitle: 'Soupe',
      name: 'Carottes',
      quantity: 3,
      unit: 'pièce',
    }),
  ]);

  expect(merged).toHaveLength(2);
  const oignon = merged.find(item => item.name.toLowerCase().trim() === 'oignon');
  expect(oignon?.quantity).toBe(3);
  expect(oignon?.itemIds).toEqual(['r-001:0', 'r-002:0']);
  expect(oignon?.recipeTitles).toEqual(['Pâtes', 'Chili']);
});

it('garde séparés les ingrédients avec des unités différentes', () => {
  const merged = mergeShoppingItems([
    makeItem({ id: 'a', name: 'Tomates', quantity: 200, unit: 'g' }),
    makeItem({ id: 'b', name: 'Tomates', quantity: 2, unit: 'pièce' }),
  ]);

  expect(merged).toHaveLength(2);
});

it('marque un article fusionné comme coché uniquement si toutes ses occurrences le sont', () => {
  const partial = mergeShoppingItems([
    makeItem({ id: 'a', checked: true }),
    makeItem({ id: 'b', recipeId: 'r-002', checked: false }),
  ]);
  expect(partial[0]?.checked).toBe(false);

  const allChecked = mergeShoppingItems([
    makeItem({ id: 'a', checked: true }),
    makeItem({ id: 'b', recipeId: 'r-002', checked: true }),
  ]);
  expect(allChecked[0]?.checked).toBe(true);
});

it('fusionne les ligatures œ/oe et singulier/pluriel (Œuf, Œufs, oeufs)', () => {
  const merged = mergeShoppingItems([
    makeItem({ id: 'a', name: 'Œufs', quantity: 4, unit: 'pièce' }),
    makeItem({ id: 'b', recipeId: 'r-002', name: 'Œuf', quantity: 1, unit: 'pièces' }),
    makeItem({ id: 'c', recipeId: 'r-003', name: 'oeufs', quantity: 2, unit: 'piece' }),
  ]);

  expect(merged).toHaveLength(1);
  expect(merged[0]?.quantity).toBe(7);
  expect(merged[0]?.quantities).toEqual([4, 1, 2]);
});

it('fusionne les abréviations d’unités (c. à s. et c. à soupe)', () => {
  const merged = mergeShoppingItems([
    makeItem({ id: 'a', name: 'Huile', quantity: 2, unit: 'c. à soupe' }),
    makeItem({ id: 'b', recipeId: 'r-002', name: 'huile', quantity: 1, unit: 'c. à s.' }),
  ]);

  expect(merged).toHaveLength(1);
  expect(merged[0]?.quantity).toBe(3);
});
