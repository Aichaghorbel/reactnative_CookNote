import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { configureRecipeRepository } from '@/repositories';
import { zustandStorage } from './storage';

type SettingsState = {
  /** Mode développement : fait échouer 1 requête sur 3 dans recipeRepository. */
  simulateErrors: boolean;
};

type SettingsActions = {
  setSimulateErrors: (enabled: boolean) => void;
};

export type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    set => ({
      simulateErrors: false,

      setSimulateErrors(enabled) {
        configureRecipeRepository({ simulateErrors: enabled });
        set({ simulateErrors: enabled });
      },
    }),
    {
      name: 'settings',
      storage: zustandStorage,
      onRehydrateStorage: () => state => {
        if (state) {
          configureRecipeRepository({ simulateErrors: state.simulateErrors });
        }
      },
    },
  ),
);
