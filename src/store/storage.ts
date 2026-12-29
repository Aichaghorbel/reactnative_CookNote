import { MMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** Instance unique de MMKV. Seuls le stockage et le ThemeContext la manipulent. */
export const storage = new MMKV({ id: 'cooknote-storage' });

/** Adaptateur brut : `persist` attend une clé et une chaîne. */
const mmkvStateStorage: StateStorage = {
  getItem: name => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: name => storage.delete(name),
};

/** Sérialise l'état en JSON pour `persist`. */
export const zustandStorage = createJSONStorage(() => mmkvStateStorage);