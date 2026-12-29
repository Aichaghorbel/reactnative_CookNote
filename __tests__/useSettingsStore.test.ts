import {
  SimulatedRepositoryError,
  configureRecipeRepository,
  recipeRepository,
} from '@/repositories';
import { useSettingsStore } from '@/store/useSettingsStore';

beforeEach(() => {
  configureRecipeRepository({
    minDelayMs: 0,
    maxDelayMs: 0,
    simulateErrors: false,
  });
  useSettingsStore.setState({ simulateErrors: false });
});

it('active et désactive le mode « Simuler des erreurs » du repository', async () => {
  useSettingsStore.getState().setSimulateErrors(true);
  expect(useSettingsStore.getState().simulateErrors).toBe(true);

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

  useSettingsStore.getState().setSimulateErrors(false);
  const okResults = await Promise.allSettled([
    recipeRepository.getAll(),
    recipeRepository.getAll(),
    recipeRepository.getAll(),
  ]);
  expect(okResults.every(r => r.status === 'fulfilled')).toBe(true);
});
