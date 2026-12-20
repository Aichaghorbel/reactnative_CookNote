/**
 * Erreur typée levée par `getById` quand l'identifiant n'existe pas
 * (par exemple lors du scan d'un QR code inconnu).
 */
export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
    Object.setPrototypeOf(this, RecipeNotFoundError.prototype);
  }
}

/** Le fichier JSON du catalogue ne respecte pas le format attendu. */
export class RecipeDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RecipeDataError';
    Object.setPrototypeOf(this, RecipeDataError.prototype);
  }
}

/** Échec volontaire du mode de développement « Simuler des erreurs ». */
export class SimulatedRepositoryError extends Error {
  constructor() {
    super('Erreur simulée : la requête a échoué, veuillez réessayer.');
    this.name = 'SimulatedRepositoryError';
    Object.setPrototypeOf(this, SimulatedRepositoryError.prototype);
  }
}
