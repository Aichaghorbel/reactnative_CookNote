import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

/** `true` quand la session a été relue depuis MMKV. */
export function useHydration(): boolean {
  const [hydrated, setHydrated] = useState(() => useAuthStore.persist.hasHydrated());

  useEffect(() => {
    const unsubscribe = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useAuthStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  return hydrated;
}
