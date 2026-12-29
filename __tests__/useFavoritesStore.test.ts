import {
  selectFavoriteCount,
  selectFavoriteIds,
  selectIsFavorite,
  useFavoritesStore,
} from '@/store/useFavoritesStore';

beforeEach(() => useFavoritesStore.setState({ byUser: {} }));

it('ajoute et retire un favori avec toggleFavorite', () => {
  const store = useFavoritesStore.getState();

  store.toggleFavorite('u1', 'r-001');
  expect(selectFavoriteIds('u1')(useFavoritesStore.getState())).toEqual(['r-001']);
  expect(selectIsFavorite('u1', 'r-001')(useFavoritesStore.getState())).toBe(true);
  expect(selectFavoriteCount('u1')(useFavoritesStore.getState())).toBe(1);

  store.toggleFavorite('u1', 'r-001');
  expect(selectFavoriteIds('u1')(useFavoritesStore.getState())).toEqual([]);
  expect(selectIsFavorite('u1', 'r-001')(useFavoritesStore.getState())).toBe(false);
  expect(selectFavoriteCount('u1')(useFavoritesStore.getState())).toBe(0);
});

it('sépare strictement les favoris par utilisateur', () => {
  const store = useFavoritesStore.getState();

  store.toggleFavorite('u1', 'r-001');
  store.toggleFavorite('u2', 'r-002');

  expect(selectFavoriteIds('u1')(useFavoritesStore.getState())).toEqual(['r-001']);
  expect(selectFavoriteIds('u2')(useFavoritesStore.getState())).toEqual(['r-002']);
  expect(selectIsFavorite('u1', 'r-002')(useFavoritesStore.getState())).toBe(false);
  expect(selectFavoriteIds(null)(useFavoritesStore.getState())).toEqual([]);
});

it('retire un favori précis ou vide les favoris d’un utilisateur', () => {
  const store = useFavoritesStore.getState();
  store.toggleFavorite('u1', 'r-001');
  store.toggleFavorite('u1', 'r-002');
  store.toggleFavorite('u2', 'r-003');

  store.removeFavorite('u1', 'r-001');
  expect(selectFavoriteIds('u1')(useFavoritesStore.getState())).toEqual(['r-002']);

  store.clearUserFavorites('u1');
  expect(selectFavoriteIds('u1')(useFavoritesStore.getState())).toEqual([]);
  expect(selectFavoriteIds('u2')(useFavoritesStore.getState())).toEqual(['r-003']);
});
