import {
  selectUserRecipeById,
  selectUserRecipeCount,
  selectUserRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import type { RecipeFormValues } from '@/types';

const sampleValues: RecipeFormValues = {
  title: '  Omelette aux herbes  ',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 10,
  servings: 2,
  image: '',
  ingredients: [
    { name: '  Œufs ', quantity: 3, unit: ' pcs ' },
    { name: 'Ciboulette', quantity: 1, unit: 'botte' },
  ],
  steps: ['  Battre les œufs  ', '   ', 'Cuire 3 min'],
};

beforeEach(() =>
  useRecipesStore.setState({
    userRecipesByUser: {},
    detail: { status: 'idle', data: null, error: null, key: null },
  }),
);

it('crée une recette personnelle en nettoyant les espaces et étapes vides', () => {
  const created = useRecipesStore.getState().addUserRecipe('u1', sampleValues);

  expect(created.id).toMatch(/^custom-/);
  expect(created.title).toBe('Omelette aux herbes');
  expect(created.ingredients[0]).toEqual({ name: 'Œufs', quantity: 3, unit: 'pcs' });
  expect(created.steps).toEqual(['Battre les œufs', 'Cuire 3 min']);
  expect(selectUserRecipeCount('u1')(useRecipesStore.getState())).toBe(1);
});

it('modifie partiellement une recette personnelle (RecipeUpdate)', () => {
  const created = useRecipesStore.getState().addUserRecipe('u1', sampleValues);
  useRecipesStore
    .getState()
    .updateUserRecipe('u1', created.id, { title: 'Omelette express', durationMin: 7 });

  const updated = selectUserRecipeById('u1', created.id)(useRecipesStore.getState());
  expect(updated?.title).toBe('Omelette express');
  expect(updated?.durationMin).toBe(7);
  expect(updated?.servings).toBe(2);
});

it('isole et supprime les recettes par utilisateur', () => {
  const r1 = useRecipesStore.getState().addUserRecipe('u1', sampleValues);
  useRecipesStore.getState().addUserRecipe('u2', { ...sampleValues, title: 'Crêpes' });

  expect(selectUserRecipes('u1')(useRecipesStore.getState())).toHaveLength(1);
  expect(selectUserRecipes('u2')(useRecipesStore.getState())).toHaveLength(1);

  useRecipesStore.getState().deleteUserRecipe('u1', r1.id);
  expect(selectUserRecipes('u1')(useRecipesStore.getState())).toHaveLength(0);
  expect(selectUserRecipes('u2')(useRecipesStore.getState())).toHaveLength(1);
});

it('charge une recette personnelle dans detail sans erreur du repository', async () => {
  const created = useRecipesStore.getState().addUserRecipe('u1', sampleValues);
  await useRecipesStore.getState().loadRecipe(created.id, 'u1');

  const { detail } = useRecipesStore.getState();
  expect(detail.status).toBe('success');
  expect(detail.data?.id).toBe(created.id);
});
