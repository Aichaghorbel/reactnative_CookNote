import { create } from 'zustand';

export type DialogButton = {
  text: string;
  style?: 'cancel' | 'destructive';
  onPress?: () => void;
};

export type Dialog = {
  title: string;
  message: string;
  buttons: readonly DialogButton[];
};

type DialogStore = {
  /** Fenêtre affichée, ou `null`. Temporaire : jamais sauvegardée. */
  dialog: Dialog | null;
  close: () => void;
};

export const useDialogStore = create<DialogStore>()(set => ({
  dialog: null,
  close: () => set({ dialog: null }),
}));

/** Remplace `Alert.alert` avec une fenêtre au design de CookNote. */
export const showDialog = (
  title: string,
  message: string,
  buttons: readonly DialogButton[] = [{ text: 'OK' }],
): void => useDialogStore.setState({ dialog: { title, message, buttons } });