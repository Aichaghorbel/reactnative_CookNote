## Tâche 6 — Carnet de cuisine, Profil & Fonctionnalités natives (`feature/journal-profile-native`)



### Ce qui a été implémenté

#### 1. Store Zustand du carnet (`src/store/useJournalStore.ts`)
- Types métier `JournalEntry`, `Rating` (`1 | 2 | 3 | 4 | 5`) et `JournalEntryInput` (`Omit<JournalEntry, 'id'>`) dans `src/types/journal.ts`.
- Données persistées dans **MMKV** et **strictement isolées par utilisateur** (`byUser: Record<string, JournalEntry[]>`).
- Actions : `addEntry`, `updateEntryRating`, `removeEntry`, `clearUserEntries`.
- Sélecteurs typés et valeurs dérivées : `selectJournalEntries`, `selectJournalEntryById`, `selectJournalCount`, `selectAverageRating`.

#### 2. Écrans Carnet de cuisine (`JournalStack`)
- **`JournalScreen.tsx`** : liste des entrées réalisées (`JournalEntryCard` avec photo, titre, étoiles, note `/5`, date et commentaire), résumé global (`Plats réalisés` + `Note moy.`), état vide avec appel à l'action et bouton `+` dans l'en-tête.
- **`JournalNewEntryScreen.tsx`** : création d'une entrée (recette choisie dans la liste ou via **Scanner QR** avec 2 boutons symétriques `Choisir` / `Scanner QR`, photo caméra ou galerie, date du jour, étoiles jaunes dynamiques sans cadre `1–5` et commentaire) avec validation inline.
- **`JournalEntryDetailScreen.tsx`** : consultation de la photo, date, catégorie, note modifiable en direct via `RatingStars`, commentaire, bouton **`Voir la recette`** (navigation directe vers `RecipeDetail` dans `JournalStack`) et suppression avec confirmation (et nettoyage de la photo locale).
- Navigation retour sécurisée (`initialRouteName="JournalList"` + `BackHandler`) pour toujours revenir sur l'écran principal du Carnet.

#### 3. Photos caméra / galerie & persistance locale
- **`src/components/molecules/PhotoPicker.tsx`** : feuille de choix `Caméra` / `Galerie` (VisionCamera v4 + `react-native-image-picker`), intégrée dans le **Carnet** et le **Formulaire recette**.
- **`src/services/photoStorage.ts`** : copie systématique des images dans le dossier de documents de l'app (`DocumentDirectoryPath/cooknote-photos`) via `react-native-fs` pour rester affichables après redémarrage, et suppression propre à la suppression d'une entrée.
- Gestion du refus de permission caméra avec message clair et lien vers les réglages (`Linking.openSettings()`).

#### 4. Scan QR code, deep linking & partage
- **`src/utils/qrCode.ts`** : construction et validation stricte du format `cooknote://recipe/{id}`.
- **`src/screens/ScanScreen.tsx`** : scan QR hors ligne via VisionCamera v4 (`VisionCamera_enableCodeScanner=true` dans `android/gradle.properties` embarquant le modèle MLKit), gestion des permissions caméra (refus + lien réglages + nouvelle demande), vérification d'existence via `recipeRepository.getById` (`RecipeNotFoundError` gérée avec message clair et `Scanner à nouveau`), gestion de `onError` et `useIsFocused()`.
- **Deep linking natif** : `<intent-filter>` Android (`AndroidManifest.xml`, `launchMode="singleTask"`), schéma iOS (`Info.plist`) et configuration `linking` dans `RootNavigator.tsx` (avec mémorisation si le lien arrive avant la connexion).
- **`src/components/molecules/RecipeQrModal.tsx`** : modale de partage QR depuis Détail recette avec aperçu des informations et des ingrédients.

#### 5. Écran Profil, panneau latéral & simulation des erreurs
- **`src/components/organisms/ProfileDrawer.tsx`** : panneau latéral de profil ouvert depuis l'avatar présent dans l'en-tête des 4 onglets (fermeture par clic extérieur, bouton Retour Android ou raccourci).
- **`src/components/organisms/StatsPanel.tsx`** : statistiques avec icônes (`Favoris`, `Créées`, `Réalisées`, `Note moy.`).
- **`src/screens/ProfileScreen.tsx`** : identité, statistiques complètes (`recettes dispo.`, `courses cochées`), accès au scanner QR, raccourci Paramètres et déconnexion.
- **`src/store/useSettingsStore.ts` & `src/components/organisms/SettingsModal.tsx`** : thème **Clair / Sombre** (persisté) et interrupteur **« Simuler des erreurs »** (1 requête catalogue sur 3 échoue pour démontrer les états d'erreur et le bouton *Réessayer*).

#### 6. Icône personnalisée, bootsplash & démarrage
- **Icône adaptative Android** (`ic_launcher_foreground.xml`, `ic_launcher.xml`, `ic_launcher_round.xml`, `colors.xml`).
- **Bootsplash natif** (`BootTheme`, `RNBootSplash.init` dans `MainActivity.kt` **avant** `super.onCreate`), masqué uniquement après la réhydratation des 6 stores MMKV (`useHydration.ts` + `App.tsx` avec `StartupErrorBoundary`).


- **Fusion des ingrédients ** : vue `Par recette | Fusionnée` dans `ShoppingScreen.tsx` avec normalisation (`œ`/`oe`, singulier/pluriel, unités) dans `src/utils/groupByRecipe.ts`.
- **Tests unitaires & mocks Jest ** : mocks natifs dans `__mocks__/` et tests dans `__tests__/` (`useJournalStore`, `useSettingsStore`, `qrCode`, `mergeShoppingItems`).
- **Documentation** : `README.md` mis à jour pour l'ensemble du projet.

### Comment tester
```bat
npx tsc --noEmit
npm run lint
npm test
cd android
gradlew.bat assembleRelease
cd ..
