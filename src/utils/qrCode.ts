const RECIPE_QR_PREFIX = 'cooknote://recipe/';

/**
 * Extrait l'identifiant de recette depuis un QR code au format
 * `cooknote://recipe/{id}`. Renvoie `null` si le contenu est invalide.
 */
export const parseRecipeQrCode = (raw: string | undefined): string | null => {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed.toLowerCase().startsWith(RECIPE_QR_PREFIX)) {
    return null;
  }
  const idPart = trimmed.slice(RECIPE_QR_PREFIX.length).split(/[?#]/)[0] ?? '';
  const cleaned = idPart.trim();
  if (cleaned.length === 0 || cleaned.includes('/')) {
    return null;
  }
  return cleaned;
};

/** Construit l'URI de partage QR d'une recette. */
export const buildRecipeQrValue = (recipeId: string): string =>
  `${RECIPE_QR_PREFIX}${recipeId.trim()}`;
