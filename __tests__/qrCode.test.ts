import { buildRecipeQrValue, parseRecipeQrCode } from '@/utils/qrCode';

it('extrait un identifiant valide depuis cooknote://recipe/{id}', () => {
  expect(parseRecipeQrCode('cooknote://recipe/r-001')).toBe('r-001');
  expect(parseRecipeQrCode('  cooknote://recipe/custom-123  ')).toBe(
    'custom-123',
  );
  expect(parseRecipeQrCode('COOKNOTE://RECIPE/r-021?source=qr')).toBe('r-021');
});

it('rejette les QR codes invalides ou vides', () => {
  expect(parseRecipeQrCode(undefined)).toBeNull();
  expect(parseRecipeQrCode('')).toBeNull();
  expect(parseRecipeQrCode('https://example.com/r-001')).toBeNull();
  expect(parseRecipeQrCode('cooknote://recipe/')).toBeNull();
  expect(parseRecipeQrCode('cooknote://recipe/a/b')).toBeNull();
});

it('construit un URI de partage compatible', () => {
  expect(parseRecipeQrCode(buildRecipeQrValue('r-015'))).toBe('r-015');
});
