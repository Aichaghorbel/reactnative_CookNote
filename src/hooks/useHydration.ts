import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useShoppingStore } from '@/store/useShoppingStore';

// Tous les stores persistés dans MMKV.
const persisted = [
  useAuthStore.persist,
  useFavoritesStore.persist,
  useRecipesStore.persist,
  useShoppingStore.persist,
  useJournalStore.persist,
  useSettingsStore.persist,
];

const allHydrated = (): boolean => persisted.every(p => p.hasHydrated());

/**
 * `true` quand tous les stores ont été relus depuis MMKV.
 * Le bootsplash ne doit être masqué qu'à partir de ce moment.
 */
export function useHydration(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);

  useEffect(() => {
    const unsubscribers = persisted.map(p =>
      p.onFinishHydration(() => setHydrated(allHydrated())),
    );
    setHydrated(allHydrated());
    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, []);

  return hydrated;
}
