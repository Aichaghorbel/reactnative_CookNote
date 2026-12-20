export const CATEGORIES = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

/** Libellés affichés à l'utilisateur : une entrée par catégorie (exhaustif). */
export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  'petit-dejeuner': 'Petits-déjeuners',
  snack: 'Snacks',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
}

/** Valeurs du formulaire de création / modification d'une recette. */
export type RecipeFormValues = Omit<Recipe, 'id'>;

/** Modification partielle d'une recette personnelle. */
export type RecipeUpdate = Partial<RecipeFormValues>;
