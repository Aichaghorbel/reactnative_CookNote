import rawRecipes from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';
import {
  RecipeDataError,
  RecipeNotFoundError,
  SimulatedRepositoryError,
} from './errors';

/**
 * Seul point d'accès au catalogue de recettes.
 * Toutes les fonctions renvoient des Promises avec un délai simulé,
 * comme une vraie source de données distante.
 */

export interface RecipeRepositoryConfig {
  minDelayMs: number;
  maxDelayMs: number;
  /** Mode « Simuler des erreurs » : une requête sur trois échoue. */
  simulateErrors: boolean;
}

const config: RecipeRepositoryConfig = {
  minDelayMs: 300,
  maxDelayMs: 800,
  simulateErrors: false,
};

let requestCount = 0;

export const configureRecipeRepository = (
  partial: Partial<RecipeRepositoryConfig>,
): void => {
  Object.assign(config, partial);
  requestCount = 0;
};

/** Valide le JSON importé : toute recette invalide ou doublon est refusé. */
export const parseRecipes = (raw: unknown): Recipe[] => {
  if (!Array.isArray(raw)) {
    throw new RecipeDataError('Le catalogue doit être un tableau de recettes.');
  }
  const ids = new Set<string>();
  const recipes: Recipe[] = [];
  raw.forEach((item: unknown, index: number) => {
    if (!isRecipe(item)) {
      throw new RecipeDataError(`Recette invalide à l'index ${index}.`);
    }
    if (ids.has(item.id)) {
      throw new RecipeDataError(`Identifiant en double : ${item.id}.`);
    }
    ids.add(item.id);
    recipes.push(item);
  });
  return recipes;
};

let catalog: Recipe[] | null = null;

const loadCatalog = (): Recipe[] => {
  if (catalog === null) {
    const raw: unknown = rawRecipes;
    catalog = parseRecipes(raw);
  }
  return catalog;
};

const wait = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

const simulateLatencyAndFailure = async (): Promise<void> => {
  // Numéro capturé avant l'attente : des requêtes simultanées restent distinctes.
  requestCount += 1;
  const requestNumber = requestCount;
  const { minDelayMs, maxDelayMs } = config;
  const delay =
    minDelayMs + Math.random() * Math.max(0, maxDelayMs - minDelayMs);
  await wait(delay);
  if (config.simulateErrors && requestNumber % 3 === 0) {
    throw new SimulatedRepositoryError();
  }
};

/** Minuscules et sans accents, pour une recherche tolérante. */
const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const recipeRepository = {
  async getAll(): Promise<Recipe[]> {
    await simulateLatencyAndFailure();
    return [...loadCatalog()];
  },

  async getById(id: string): Promise<Recipe> {
    await simulateLatencyAndFailure();
    const recipe = loadCatalog().find(r => r.id === id);
    if (recipe === undefined) {
      throw new RecipeNotFoundError(id);
    }
    return recipe;
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateLatencyAndFailure();
    return loadCatalog().filter(r => r.category === category);
  },

  /** Recherche sur le titre et sur les noms d'ingrédients. */
  async search(text: string): Promise<Recipe[]> {
    await simulateLatencyAndFailure();
    const query = normalize(text);
    if (query.length === 0) {
      return [...loadCatalog()];
    }
    return loadCatalog().filter(
      r =>
        normalize(r.title).includes(query) ||
        r.ingredients.some(i => normalize(i.name).includes(query)),
    );
  },

  /** Recette au hasard ; `excludeId` permet d'en tirer une autre. */
  async getRandom(excludeId?: string): Promise<Recipe> {
    await simulateLatencyAndFailure();
    const candidates = loadCatalog().filter(r => r.id !== excludeId);
    const pool = candidates.length > 0 ? candidates : loadCatalog();
    const recipe = pool[Math.floor(Math.random() * pool.length)];
    if (recipe === undefined) {
      throw new RecipeDataError('Le catalogue est vide.');
    }
    return recipe;
  },
};
