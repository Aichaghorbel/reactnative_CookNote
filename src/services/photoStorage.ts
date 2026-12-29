import RNFS from 'react-native-fs';

const PHOTOS_DIR = `${RNFS.DocumentDirectoryPath}/cooknote-photos`;

const ensurePhotosDir = async (): Promise<void> => {
  const exists = await RNFS.exists(PHOTOS_DIR);
  if (!exists) {
    await RNFS.mkdir(PHOTOS_DIR);
  }
};

const stripFileScheme = (uri: string): string =>
  uri.startsWith('file://') ? uri.slice('file://'.length) : uri;

const extractExtension = (uri: string): string => {
  const withoutQuery = uri.split('?')[0] ?? uri;
  const dotIndex = withoutQuery.lastIndexOf('.');
  if (dotIndex === -1) {
    return 'jpg';
  }
  const ext = withoutQuery.slice(dotIndex + 1).toLowerCase();
  if (ext === 'png' || ext === 'webp' || ext === 'jpeg' || ext === 'jpg') {
    return ext;
  }
  return 'jpg';
};

/**
 * Copie une photo temporaire (caméra ou galerie) dans le dossier de documents
 * persistant de l'application afin qu'elle reste affichable après redémarrage.
 */
export const persistPhoto = async (sourceUri: string): Promise<string> => {
  const trimmed = sourceUri.trim();
  if (trimmed.length === 0) {
    throw new Error('Chemin de photo invalide.');
  }

  // Si la photo est déjà stockée dans notre dossier persistant, on la conserve.
  if (trimmed.includes('/cooknote-photos/')) {
    return trimmed.startsWith('file://') ? trimmed : `file://${trimmed}`;
  }

  await ensurePhotosDir();
  const ext = extractExtension(trimmed);
  const fileName = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const destinationPath = `${PHOTOS_DIR}/${fileName}`;

  const sourcePath = trimmed.startsWith('content://')
    ? trimmed
    : stripFileScheme(trimmed);

  await RNFS.copyFile(sourcePath, destinationPath);
  return `file://${destinationPath}`;
};

/** Supprime une photo locale stockée dans le dossier persistant de l'app. */
export const deletePersistedPhoto = async (photoUri: string): Promise<void> => {
  if (!photoUri.includes('/cooknote-photos/')) {
    return;
  }
  const filePath = stripFileScheme(photoUri);
  const exists = await RNFS.exists(filePath);
  if (exists) {
    await RNFS.unlink(filePath);
  }
};
