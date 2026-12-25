import recipesJson from '../assets/data/recipes.json';
import {
  RecipeDataError,
  RecipeNotFoundError,
  SimulatedRepositoryError,
  configureRecipeRepository,
  parseRecipes,
  recipeRepository,
} from '@/repositories';
import { CATEGORIES } from '@/types';
import { isRecipe } from '@/utils/guards';

beforeEach(() => {
  configureRecipeRepository({
    minDelayMs: 0,
    maxDelayMs: 0,
    simulateErrors: false,
  });
});

describe('catalogue JSON', () => {
  it('contient au moins 20 recettes valides dans 5 catégories', () => {
    const raw: unknown = recipesJson;
    expect(Array.isArray(raw) && raw.length >= 20).toBe(true);
    expect(parseRecipes(raw).every(isRecipe)).toBe(true);
    const used = new Set(parseRecipes(raw).map(r => r.category));
    expect(used.size).toBe(CATEGORIES.length);
  });

  it('rejette une recette invalide ou un doublon', () => {
    expect(() => parseRecipes('nope')).toThrow(RecipeDataError);
    expect(() => parseRecipes([{ id: 'x' }])).toThrow(RecipeDataError);
    const [first] = parseRecipes(recipesJson);
    expect(() => parseRecipes([first, first])).toThrow(RecipeDataError);
  });
});

describe('recipeRepository', () => {
  it('getAll renvoie tout le catalogue', async () => {
    expect((await recipeRepository.getAll()).length).toBe(recipesJson.length);
  });

  it('getById renvoie la recette demandée', async () => {
    expect((await recipeRepository.getById('r-001')).title).toBe(
      'Pâtes au thon',
    );
  });

  it('getById lève RecipeNotFoundError pour un id inconnu', async () => {
    const promise = recipeRepository.getById('r-999');
    await expect(promise).rejects.toBeInstanceOf(RecipeNotFoundError);
    await expect(promise).rejects.toMatchObject({ recipeId: 'r-999' });
  });

  it('getByCategory filtre par catégorie', async () => {
    const plats = await recipeRepository.getByCategory('plat');
    expect(plats.length).toBeGreaterThan(0);
    expect(plats.every(r => r.category === 'plat')).toBe(true);
  });

  it('search trouve par titre et par ingrédient, sans accents', async () => {
    const byTitle = await recipeRepository.search('crepes');
    expect(byTitle.some(r => r.title === 'Crêpes')).toBe(true);
    const byIngredient = await recipeRepository.search('avocat');
    expect(byIngredient.some(r => r.id === 'r-015')).toBe(true);
  });

  it('getRandom peut exclure la recette courante', async () => {
    for (let i = 0; i < 10; i++) {
      expect((await recipeRepository.getRandom('r-001')).id).not.toBe('r-001');
    }
  });

  it('le mode « Simuler des erreurs » fait échouer 1 requête sur 3', async () => {
    configureRecipeRepository({ simulateErrors: true });
    const results = await Promise.allSettled([
      recipeRepository.getAll(),
      recipeRepository.getAll(),
      recipeRepository.getAll(),
    ]);
    const failures = results.filter(r => r.status === 'rejected');
    expect(failures).toHaveLength(1);
    expect(
      failures[0]?.status === 'rejected' && failures[0].reason,
    ).toBeInstanceOf(SimulatedRepositoryError);
  });
});
