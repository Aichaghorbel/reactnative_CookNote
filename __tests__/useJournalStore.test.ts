import { storage } from '@/store/storage';
import {
  selectAverageRating,
  selectJournalCount,
  selectJournalEntries,
  useJournalStore,
} from '@/store/useJournalStore';

const sampleEntry = {
  recipeId: 'r-001',
  photoUri: 'file:///mock-documents/cooknote-photos/p1.jpg',
  date: '2026-12-29T10:00:00.000Z',
  rating: 4 as const,
  comment: '  Très bon plat étudiant !  ',
};

beforeEach(() => useJournalStore.setState({ byUser: {} }));

it('ajoute, nettoie et supprime des entrées du carnet', () => {
  const store = useJournalStore.getState();
  const created = store.addEntry('u1', sampleEntry);

  expect(created.id).toMatch(/^journal-/);
  expect(created.comment).toBe('Très bon plat étudiant !');
  expect(selectJournalCount('u1')(useJournalStore.getState())).toBe(1);

  store.removeEntry('u1', created.id);
  expect(selectJournalEntries('u1')(useJournalStore.getState())).toEqual([]);
});

it('calcule la note moyenne dérivée par utilisateur', () => {
  const store = useJournalStore.getState();
  expect(selectAverageRating('u1')(useJournalStore.getState())).toBeNull();

  store.addEntry('u1', { ...sampleEntry, rating: 4 });
  store.addEntry('u1', { ...sampleEntry, rating: 5 });
  expect(selectAverageRating('u1')(useJournalStore.getState())).toBe(4.5);
  expect(selectAverageRating('u2')(useJournalStore.getState())).toBeNull();
});

it('sépare les entrées entre deux comptes', () => {
  const store = useJournalStore.getState();
  store.addEntry('u1', sampleEntry);
  store.addEntry('u2', { ...sampleEntry, recipeId: 'r-002' });

  store.clearUserEntries('u1');
  expect(selectJournalCount('u1')(useJournalStore.getState())).toBe(0);
  expect(selectJournalCount('u2')(useJournalStore.getState())).toBe(1);
});

it('met à jour la note d’une entrée et recalcule la moyenne', () => {
  const store = useJournalStore.getState();
  const created = store.addEntry('u1', { ...sampleEntry, rating: 2 });
  expect(selectAverageRating('u1')(useJournalStore.getState())).toBe(2);

  store.updateEntryRating('u1', created.id, 5);
  expect(selectAverageRating('u1')(useJournalStore.getState())).toBe(5);
});

it('retrouve les entrées après un redémarrage (persist + MMKV)', async () => {
  useJournalStore.getState().addEntry('u1', sampleEntry);
  const saved = storage.getString('journal');
  expect(saved).toContain('r-001');

  useJournalStore.setState({ byUser: {} });
  storage.set('journal', saved ?? '');
  await useJournalStore.persist.rehydrate();

  expect(selectJournalCount('u1')(useJournalStore.getState())).toBe(1);
  expect(selectAverageRating('u1')(useJournalStore.getState())).toBe(4);
});
