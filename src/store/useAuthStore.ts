import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AsyncStatus, PublicUser, User } from '@/types';
import { createId, hashPassword, verifyPassword } from '@/utils/password';
import { zustandStorage } from './storage';

export type RegisterInput = { name: string; email: string; password: string };
export type LoginInput = { email: string; password: string };

type AuthState = {
  users: User[];
  /** Session : identifiant de l'utilisateur connecté, ou `null`. */
  sessionUserId: string | null;
  status: AsyncStatus;
  error: string | null;
};

type AuthActions = {
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
  resetStatus: () => void;
};

export type AuthStore = AuthState & AuthActions;

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/** Laisse React afficher l'indicateur de chargement avant le calcul du hash. */
const nextFrame = (): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, 50));

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      users: [],
      sessionUserId: null,
      status: 'idle',
      error: null,

      async register({ name, email, password }) {
        if (get().status === 'loading') {
          return;
        }
        set({ status: 'loading', error: null });
        try {
          await nextFrame();
          const normalized = normalizeEmail(email);
          if (get().users.some(u => u.email === normalized)) {
            set({ status: 'error', error: 'Cet email est déjà utilisé.' });
            return;
          }
          const user: User = {
            id: createId(),
            name: name.trim(),
            email: normalized,
            passwordHash: hashPassword(password),
            createdAt: new Date().toISOString(),
          };
          set(state => ({
            users: [...state.users, user],
            sessionUserId: user.id,
            status: 'success',
          }));
        } catch {
          set({ status: 'error', error: "L'inscription a échoué. Réessayez." });
        }
      },

      async login({ email, password }) {
        if (get().status === 'loading') {
          return;
        }
        set({ status: 'loading', error: null });
        try {
          await nextFrame();
          const normalized = normalizeEmail(email);
          const user = get().users.find(u => u.email === normalized);
          if (!user || !verifyPassword(password, user.passwordHash)) {
            // Message volontairement générique : on ne dit pas si l'email existe.
            set({ status: 'error', error: 'Identifiants incorrects.' });
            return;
          }
          set({ sessionUserId: user.id, status: 'success' });
        } catch {
          set({ status: 'error', error: 'La connexion a échoué. Réessayez.' });
        }
      },

      logout() {
        set({ sessionUserId: null, status: 'idle', error: null });
      },

      resetStatus() {
        set({ status: 'idle', error: null });
      },
    }),
    {
      name: 'auth',
      storage: zustandStorage,
      // `status` et `error` sont temporaires : on ne les sauvegarde pas.
      partialize: ({ users, sessionUserId }) => ({ users, sessionUserId }),
    },
  ),
);

export const selectIsAuthenticated = (state: AuthStore): boolean =>
  state.sessionUserId !== null;

/** Utilisateur connecté, sans le hash. À lire avec `useShallow`. */
export const selectCurrentUser = (state: AuthStore): PublicUser | null => {
  const user = state.users.find(u => u.id === state.sessionUserId);
  if (!user) {
    return null;
  }
  const { id, name, email, createdAt } = user;
  return { id, name, email, createdAt };
};
