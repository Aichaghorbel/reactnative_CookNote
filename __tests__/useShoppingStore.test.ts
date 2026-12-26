import { storage } from '@/store/storage';
import {
  selectShoppingItems,
  selectShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import { groupByRecipe } from '@/utils/groupByRecipe';

const pasta = {
  id: 'r-001',
  title: 'Pâtes au thon',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
};
const salad = {
  id: 'r-002',
  title: 'Salade',
  ingredients: [{ name: 'Tomate', quantity: 2, unit: '' }],
};

const items = (userId: string) =>
  selectShoppingItems(userId)(useShoppingStore.getState());
const progress = (userId: string) =>
  selectShoppingProgress(userId)(useShoppingStore.getState());

beforeEach(() => useShoppingStore.setState({ byUser: {} }));

it('ajoute sans doublons et regroupe par recette', () => {
  const store = useShoppingStore.getState();
  store.addRecipe('u1', pasta);
  store.addRecipe('u1', salad);
  store.addRecipe('u1', pasta);

  expect(items('u1')).toHaveLength(3);
  expect(
    groupByRecipe(items('u1'))
      .map(s => s.data.length)
      .sort(),
  ).toEqual([1, 2]);
});

it('coche, compte et supprime les articles', () => {
  const store = useShoppingStore.getState();
  store.addRecipe('u1', pasta);
  store.toggleItem('u1', 'r-001:0');
  expect(progress('u1')).toEqual({ checked: 1, total: 2 });

  store.removeChecked('u1');
  expect(progress('u1')).toEqual({ checked: 0, total: 1 });

  store.removeItem('u1', 'r-001:1');
  expect(items('u1')).toEqual([]);
});

it('sépare les listes de deux utilisateurs', () => {
  const store = useShoppingStore.getState();
  store.addRecipe('u1', pasta);
  store.addRecipe('u2', salad);
  store.clear('u1');

  expect(items('u1')).toEqual([]);
  expect(items('u2')).toHaveLength(1);
});

it('retrouve la liste après un redémarrage (persist + MMKV)', async () => {
  useShoppingStore.getState().addRecipe('u1', pasta);
  useShoppingStore.getState().toggleItem('u1', 'r-001:0');
  const saved = storage.getString('shopping');
  expect(saved).toContain('Pâtes');

  // Simule la fermeture : mémoire vidée, puis disque restauré et relu.
  useShoppingStore.setState({ byUser: {} });
  storage.set('shopping', saved ?? '');
  await useShoppingStore.persist.rehydrate();

  expect(progress('u1')).toEqual({ checked: 1, total: 2 });
});
