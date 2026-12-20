import type { RecipeFormValues } from '@/types';
import {
  hasErrors,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateRecipeForm,
} from '@/utils/validators';

const validForm: RecipeFormValues = {
  title: 'Omelette',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 10,
  servings: 1,
  image: '',
  ingredients: [{ name: 'Œufs', quantity: 3, unit: 'pièce' }],
  steps: ['Battre les œufs.'],
};

describe('validators', () => {
  it('valide les emails', () => {
    expect(validateEmail('a@b.com')).toBeNull();
    expect(validateEmail('pas-un-email')).not.toBeNull();
  });

  it('exige 8 caractères minimum pour le mot de passe', () => {
    expect(validatePassword('1234567')).not.toBeNull();
    expect(validatePassword('12345678')).toBeNull();
  });

  it('compare mot de passe et confirmation', () => {
    expect(validatePasswordConfirmation('abc', 'abc')).toBeNull();
    expect(validatePasswordConfirmation('abc', 'abd')).not.toBeNull();
  });

  it('accepte un formulaire de recette valide', () => {
    expect(hasErrors(validateRecipeForm(validForm))).toBe(false);
  });

  it('exige au moins 1 ingrédient et 1 étape', () => {
    const errors = validateRecipeForm({
      ...validForm,
      ingredients: [],
      steps: ['  '],
    });
    expect(errors.ingredients).toBeDefined();
    expect(errors.steps).toBeDefined();
  });

  it('refuse une quantité nulle ou négative', () => {
    const errors = validateRecipeForm({
      ...validForm,
      ingredients: [{ name: 'Sel', quantity: 0, unit: 'g' }],
    });
    expect(errors.ingredients).toBeDefined();
  });
});
