import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JournalEntry, JournalEntryInput } from '@/types';
import { zustandStorage } from './storage';

const EMPTY_ENTRIES: readonly JournalEntry[] = [];

type JournalState = {
  /** Entrées du carnet, isolées par identifiant de compte. */
  byUser: Record<string, JournalEntry[]>;
};

type JournalActions = {
  addEntry: (userId: string, input: JournalEntryInput) => JournalEntry;
  updateEntryRating: (
    userId: string,
    entryId: string,
    rating: JournalEntry['rating'],
  ) => void;
  removeEntry: (userId: string, entryId: string) => void;
  clearUserEntries: (userId: string) => void;
};

export type JournalStore = JournalState & JournalActions;

const createEntryId = (): string =>
  `journal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useJournalStore = create<JournalStore>()(
  persist(
    set => ({
      byUser: {},

      addEntry(userId, input) {
        const entry: JournalEntry = {
          id: createEntryId(),
          recipeId: input.recipeId,
          photoUri: input.photoUri,
          date: input.date,
          rating: input.rating,
          comment: input.comment.trim(),
        };
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: [entry, ...(state.byUser[userId] ?? [])],
          },
        }));
        return entry;
      },

      updateEntryRating(userId, entryId, rating) {
        set(state => {
          const current = state.byUser[userId];
          if (!current) {
            return state;
          }
          return {
            byUser: {
              ...state.byUser,
              [userId]: current.map(entry =>
                entry.id === entryId ? { ...entry, rating } : entry,
              ),
            },
          };
        });
      },

      removeEntry(userId, entryId) {
        set(state => {
          const current = state.byUser[userId];
          if (!current) {
            return state;
          }
          return {
            byUser: {
              ...state.byUser,
              [userId]: current.filter(entry => entry.id !== entryId),
            },
          };
        });
      },

      clearUserEntries(userId) {
        set(state => {
          if (!(userId in state.byUser)) {
            return state;
          }
          const next = { ...state.byUser };
          delete next[userId];
          return { byUser: next };
        });
      },
    }),
    {
      name: 'journal',
      storage: zustandStorage,
    },
  ),
);

export const selectJournalEntries =
  (userId: string | null) =>
  (state: JournalStore): readonly JournalEntry[] =>
    userId ? state.byUser[userId] ?? EMPTY_ENTRIES : EMPTY_ENTRIES;

export const selectJournalEntryById =
  (userId: string | null, entryId: string) =>
  (state: JournalStore): JournalEntry | undefined =>
    userId
      ? (state.byUser[userId] ?? []).find(entry => entry.id === entryId)
      : undefined;

/** Nombre total de plats réalisés (valeur dérivée). */
export const selectJournalCount =
  (userId: string | null) =>
  (state: JournalStore): number =>
    userId ? state.byUser[userId]?.length ?? 0 : 0;

/** Note moyenne des entrées du carnet (valeur dérivée). */
export const selectAverageRating =
  (userId: string | null) =>
  (state: JournalStore): number | null => {
    const entries = selectJournalEntries(userId)(state);
    if (entries.length === 0) {
      return null;
    }
    const sum = entries.reduce((total, entry) => total + entry.rating, 0);
    return sum / entries.length;
  };
