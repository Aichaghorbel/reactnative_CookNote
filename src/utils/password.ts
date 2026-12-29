import { pbkdf2Sync, randomBytes } from 'react-native-quick-crypto';

/**
 * Hachage des mots de passe (PBKDF2-SHA256 avec un sel aléatoire).
 * Format stocké : `sel:hash`. Le mot de passe en clair n'est jamais conservé.
 */
const ITERATIONS = 100_000;
const KEY_LENGTH = 32;

const derive = (password: string, salt: string): string =>
  pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, 'sha256').toString('hex');

export const createId = (): string => randomBytes(16).toString('hex');

export const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${derive(password, salt)}`;
};

export const verifyPassword = (password: string, stored: string): boolean => {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) {
    return false;
  }
  return derive(password, salt) === hash;
};
