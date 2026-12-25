import { useEffect, useState } from 'react';

/** Renvoie `value` seulement après `delayMs` sans changement. */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Nettoyage : une nouvelle frappe annule le minuteur précédent.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
