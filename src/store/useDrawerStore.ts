import { create } from 'zustand';

type DrawerStore = {
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

/** État temporaire du panneau latéral de profil (jamais persisté). */
export const useDrawerStore = create<DrawerStore>()(set => ({
  isOpen: false,
  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),
}));
