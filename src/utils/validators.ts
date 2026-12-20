import type { RecipeFormValues } from '@/types';

/** Un validateur renvoie un message d'erreur, ou `null` si la valeur est valide. */
export type ValidationError = string | null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;

export const validateName = (name: string): ValidationError =>
  name.trim().length < 2 ? 'Le nom doit contenir au moins 2 caractères.' : null;

export const validateEmail = (email: string): ValidationError =>
  EMAIL_REGEX.test(email.trim()) ? null : "L'adresse email est invalide.";

export const validatePassword = (password: string): ValidationError =>
  password.length < MIN_PASSWORD_LENGTH
    ? `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`
    : null;

export const validatePasswordConfirmation = (
  password: string,
  confirmation: string,
): ValidationError =>
  password === confirmation ? null : 'Les mots de passe ne correspondent pas.';

export type RecipeFormField =
  | 'title'
  | 'durationMin'
  | 'servings'
  | 'ingredients'
  | 'steps';

export type RecipeFormErrors = Partial<Record<RecipeFormField, string>>;

/** Valide le formulaire de recette ; un objet vide signifie « aucune erreur ». */
export const validateRecipeForm = (
  values: RecipeFormValues,
): RecipeFormErrors => {
  const errors: RecipeFormErrors = {};

  if (values.title.trim().length === 0) {
    errors.title = 'Le titre est obligatoire.';
  }
  if (!Number.isFinite(values.durationMin) || values.durationMin <= 0) {
    errors.durationMin = 'La durée doit être supérieure à 0.';
  }
  if (!Number.isFinite(values.servings) || values.servings <= 0) {
    errors.servings = 'Le nombre de personnes doit être supérieur à 0.';
  }

  if (values.ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.';
  } else if (
    values.ingredients.some(
      i =>
        i.name.trim().length === 0 ||
        !Number.isFinite(i.quantity) ||
        i.quantity <= 0,
    )
  ) {
    errors.ingredients =
      'Chaque ingrédient doit avoir un nom et une quantité supérieure à 0.';
  }

  if (values.steps.filter(step => step.trim().length > 0).length === 0) {
    errors.steps = 'Ajoutez au moins une étape.';
  }

  return errors;
};

export const hasErrors = (errors: RecipeFormErrors): boolean =>
  Object.keys(errors).length > 0;
