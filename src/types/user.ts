export interface User {
  id: string;
  name: string;
  email: string;
  /** Hash du mot de passe : le mot de passe n'est jamais stocké en clair. */
  passwordHash: string;
  createdAt: string;
}

/** Utilisateur sans donnée sensible, exposé aux écrans. */
export type PublicUser = Omit<User, 'passwordHash'>;

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
