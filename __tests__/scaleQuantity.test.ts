import {
  formatQuantity,
  scaleIngredients,
  scaleQuantity,
} from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('double une quantité quand le nombre de personnes double', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
  });

  it('gère les résultats décimaux', () => {
    expect(scaleQuantity(1, 2, 3)).toBe(1.5);
    expect(scaleQuantity(1, 3, 1)).toBe(0.33);
  });

  it('refuse un nombre de personnes nul ou négatif', () => {
    expect(() => scaleQuantity(100, 0, 2)).toThrow(RangeError);
    expect(() => scaleQuantity(100, 2, -1)).toThrow(RangeError);
  });

  it('recalcule toute une liste d’ingrédients sans la modifier', () => {
    const base = [{ name: 'Pâtes', quantity: 200, unit: 'g' }];
    const scaled = scaleIngredients(base, 2, 4);
    expect(scaled[0]?.quantity).toBe(400);
    expect(base[0]?.quantity).toBe(200);
  });

  it('formate avec une virgule', () => {
    expect(formatQuantity(1.5)).toBe('1,5');
    expect(formatQuantity(2)).toBe('2');
  });
});
