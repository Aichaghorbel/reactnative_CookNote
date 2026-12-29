# CookNote — Recettes, liste de courses et carnet de cuisine

Application mobile **100 % locale** (aucun backend, aucun `fetch`/`axios`) destinée aux étudiants cuisinant avec un petit budget. Le catalogue est embarqué en JSON et toutes les données utilisateur (comptes, session, favoris, recettes personnelles, liste de courses, carnet, thème, réglages) sont persistées sur l'appareil avec **MMKV**.

## Choix techniques

- **Type de projet : React Native CLI** (`react-native 0.89.1`, `react 19.3.0`, Node `>= 22.11.0`) — choisi pour maîtriser la configuration native Android/iOS (VisionCamera, BootSplash, icône adaptative, MMKV, Quick Crypto).
- **Navigation : React Navigation v7** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) — choisi pour le typage strict des `ParamList`, les Stacks imbriqués dans des onglets, le flux public/privé conditionné par la session et l'écran de scan QR ouvert en modale (`presentation: 'modal'`).
- **TypeScript strict** (`typescript ^6.0.3`) : `strict: true`, `noUncheckedIndexedAccess: true`, alias `@/* -> ./src/*`, aucun `any` ni `@ts-ignore`.
- **État & persistance** : **Zustand v5** (`zustand ^5.1.1`) avec middleware `persist` et adaptateur **MMKV** (`react-native-mmkv ^3.3.3`) + **React Context** (`ThemeContext`) pour le thème clair/sombre persisté.
- **Sécurité locale** : hachage PBKDF2-SHA256 salé des mots de passe via `react-native-quick-crypto`.
- **Natif** : `react-native-vision-camera` (v4, prise de photo + scan QR), `react-native-image-picker` (galerie), `react-native-fs` (copie persistante des photos dans le dossier documents de l'app), `react-native-bootsplash` (masqué après réhydratation), `react-native-qrcode-svg` + `react-native-svg` (partage QR).

---

## Architecture du projet

```text
assets/
  data/recipes.json         # Catalogue local (28 recettes, 5 catégories)
src/
  components/
    atoms/                  # Button, Text, Input, Badge, Chip, Spinner
    molecules/              # SearchBar, RecipeCard, RatingStars, PasswordInput,
                            # FormField, SegmentedControl, ShoppingRow,
                            # StatusView, PhotoPicker, JournalEntryCard, RecipeQrModal
    organisms/              # Header, RecipeList, CategoryGrid, RecipeFilters,
                            # StatsPanel, ProfileDrawer, SettingsModal, DialogHost
    templates/              # AppLayout (zone sûre, clavier, header, footer, scroll)
  hooks/                    # useDebounce, useHydration
  i18n/                     # Textes centralisés de l'application (français)
  navigation/               # RootNavigator, AuthStack, AppTabs, types.ts
  repositories/             # recipeRepository.ts (seul point d'accès au JSON), errors.ts
  screens/                  # Login, Register, Discover, Category, RecipeDetail,
                            # MyRecipes, RecipeForm, Shopping, Journal,
                            # JournalNewEntry, JournalEntryDetail, Scan, Profile
  services/                 # photoStorage.ts (persistance locale des photos)
  store/                    # storage.ts (adaptateur MMKV) + 6 stores Zustand persistés
  theme/                    # tokens.ts (palette framboise-corail clair/sombre), ThemeContext
  types/                    # Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry
  utils/                    # guards.ts (isRecipe), validators.ts, scaleQuantity.ts,
                            # password.ts, groupByRecipe.ts, qrCode.ts
__mocks__/                  # Mocks Jest des modules natifs
__tests__/                  # Tests unitaires (stores, repository, validators, utils)
```

---

## Couches de données & Zustand

Aucun écran n'accède directement au JSON ni à MMKV : les écrans passent par les **stores Zustand**, qui délèguent au **`recipeRepository`** (Promises avec délai simulé `300–800 ms` et erreur typée `RecipeNotFoundError`) ou au middleware **`persist`** (`createJSONStorage`).

| Store | Rôle | Persistance & isolation |
| --- | --- | --- |
| `useAuthStore` | Comptes locaux, session, inscription/connexion/déconnexion async (`status: 'idle' \| 'loading' \| 'success' \| 'error'`), mots de passe hashés | MMKV |
| `useRecipesStore` | Catalogue (`getAll`, `getById`, `getByCategory`, `search`, `getRandom`) et CRUD des recettes personnelles (`Omit<Recipe, 'id'>` / `Partial<...>`) | Recettes perso persistées par `userId` (`partialize`) |
| `useFavoritesStore` | Favoris par utilisateur + sélecteur `selectFavoriteCount` | MMKV, isolé par `userId` |
| `useShoppingStore` | Liste de courses par utilisateur, ajout/recalcul depuis une recette, cocher/supprimer/vider, compteur dérivé `selectShoppingProgress` | MMKV, isolé par `userId` |
| `useJournalStore` | Entrées du carnet (recette, photo persistée, date, note 1–5, commentaire) + note moyenne dérivée `selectAverageRating` | MMKV, isolé par `userId` |
| `useSettingsStore` | Réglage de développement **« Simuler des erreurs »** (1 requête catalogue sur 3 échoue) | MMKV |

**Réhydratation** : [useHydration.ts](src/hooks/useHydration.ts) surveille `hasHydrated()` et `onFinishHydration()` sur les 6 stores persistés. [App.tsx](App.tsx) ne masque le bootsplash (`BootSplash.hide({ fade: true })`) qu'une fois tous les stores réhydratés.

---

## Fonctionnalités réalisées

### Partie publique
- **Inscription** : validation champ par champ, unicité de l'email, mot de passe hashé (PBKDF2-SHA256 salé).
- **Connexion** : message d'erreur générique, bouton œil pour afficher/masquer le mot de passe.
- Redirection directe vers la partie privée lorsqu'une session est déjà active.

### Partie privée — 4 onglets + modale + profil
- **Découvrir** (`DiscoverList → Category → RecipeDetail`) : salutation personnalisée, *Recette du jour* avec tirage aléatoire, grille 2 colonnes des 5 catégories (`Entrées`, `Plats`, `Desserts`, `Petits-déjeuners`, `Snacks`), recherche avec debounce (`400 ms`) sur titre et ingrédients, filtres par difficulté et tranches de durée disjointes (`≤ 15 min`, `16–30 min`, `31–60 min`, `> 60 min`), états chargement / vide / erreur + *Réessayer*.
- **Détail recette** : photo ou visuel de catégorie, sélecteur de personnes (`1–8`) recalculant les quantités à l'affichage (`scaleIngredients` + `formatQuantity`), onglets `Ingrédients | Préparation`, favori (`♥`/`♡`), ajout à la liste de courses, partage par **QR code (Bonus X1)** et actions *Modifier / Supprimer* pour les recettes personnelles.
- **Mes recettes** (`MyRecipesList → RecipeForm → RecipeDetail`) : segments `Favoris | Créées`, création/modification avec listes dynamiques d'ingrédients et d'étapes (réorganisation `↑`/`↓`), choix de photo (caméra ou galerie), validation complète, suppression avec confirmation.
- **Courses** : `SectionList` regroupée par recette **et vue fusionnée (Bonus X2)** additionnant les ingrédients identiques, barre de progression, compteur dérivé `x / y articles achetés`, cocher/décocher, retirer les cochés, tout vider.
- **Carnet** (`JournalList → JournalNewEntry → JournalEntryDetail`) : photo (caméra VisionCamera ou galerie) copiée dans les documents de l'app pour persister après redémarrage, choix de recette par liste **ou par scan QR** (`cooknote://recipe/{id}` avec erreur claire si inconnue), gestion du refus de permission caméra avec lien vers les réglages, date, étoiles jaunes dynamiques sans cadre (`1–5`) et commentaire.
- **Profil & panneau latéral** : avatar présent dans l'en-tête des 4 onglets ouvrant le panneau latéral fixe (`ProfileDrawer`, fermeture par clic à l'extérieur / bouton Retour / raccourci), écran `Profile` avec statistiques dynamiques (`favoris`, `créées`, `réalisées`, `note moyenne`, `recettes dispo.`, `courses cochées`), déconnexion.
- **Paramètres (`⚙️`)** : `SettingsModal` contenant le **thème clair / sombre** (persisté via `ThemeContext` + MMKV) et l'interrupteur **« Simuler des erreurs »** (1 requête sur 3 échoue pour démontrer les états d'erreur et le bouton *Réessayer*).

### Bonus réalisés
- **X1** : génération d'un QR code de partage de recette (`react-native-qrcode-svg`) avec aperçu des détails.
- **X2** : fusion des ingrédients identiques dans la liste de courses (normalisation `œ`/`oe`, singulier/pluriel, unités).
- **X4** : tests unitaires Jest (`useAuthStore`, `useFavoritesStore`, `useRecipesStore`, `useShoppingStore`, `useJournalStore`, `useSettingsStore`, `recipeRepository`, `scaleQuantity`, `validators`, `qrCode`, `mergeShoppingItems`).

---

## Installation & lancement

### Prérequis
- **Node.js** `>= 22.11.0`
- **JDK** et **Android SDK** configurés (`ANDROID_HOME`, `adb` dans le `PATH`)
- Un appareil Android physique (débogage USB activé) ou un émulateur

### Installation
```bat
git clone <url-du-depot>
cd CookNote_khawla_aicha
npm install
```

### Lancement en développement (Android)
```bat
npx react-native start
```
Dans un second terminal :
```bat
npx react-native run-android
```

### Vérifications & tests
```bat
npx tsc --noEmit
npm run lint
npm test
```

### Génération de l'APK Release (Android)
```bat
cd android
gradlew.bat assembleRelease
cd ..
```
L'APK généré se trouve dans : `android/app/build/outputs/apk/release/app-release.apk`.

---

## Captures d'écran

> *À compléter avant la remise finale (ajouter les fichiers dans `docs/screenshots/`).*

| Écran | Aperçu |
| --- | --- |
| Connexion / Inscription | *à ajouter* |
| Découvrir & filtres | *à ajouter* |
| Détail recette & QR code | *à ajouter* |
| Mes recettes & formulaire | *à ajouter* |
| Liste de courses (`Par recette` / `Fusionnée`) | *à ajouter* |
| Carnet & scan QR | *à ajouter* |
| Panneau Profil & Paramètres | *à ajouter* |

---

## Répartition des tâches (binôme)

| Branche / Jalon | Responsable | Contenu principal |
| --- | --- | --- |
| Mise en place, Types, Données & Auth | Binôme (`Khawla` / `Aicha`) | Projet RN CLI, TS strict, `recipes.json`, `guards.ts`, `recipeRepository.ts`, `useAuthStore`, écrans Connexion/Inscription |
| Design system, Navigation & Thème | `Khawla` | `tokens.ts`, `ThemeContext`, atomes/molécules/organismes, `AppLayout`, React Navigation typé |
| Gestion des recettes (`feature/recipe-management`) | `Khawla` | `useFavoritesStore`, `useRecipesStore`, `RecipeDetailScreen`, `MyRecipesScreen`, `RecipeFormScreen`, filtres & catalogue enrichi |
| Liste de courses & persistance (`feature/shopping-persistence`) | `Aicha` | Adaptateur MMKV, `persist`, isolation par utilisateur, `useHydration`, `ShoppingScreen`, `useShoppingStore`, tests de persistance |
| Carnet, Natif, Profil & Bonus (`feature/journal-profile-native`) | `Khawla` / `Aicha` | `useJournalStore`, `PhotoPicker`, `photoStorage`, `ScanScreen`, `ProfileScreen`, `ProfileDrawer`, `SettingsModal`, icône adaptative, bootsplash, QR partage (X1), fusion courses (X2) |

---

## Conventions Git

- **Branches par fonctionnalité** conservées dans l'historique (fusionnées dans `main` via Merge / Pull Request sans squash global ni `push --force`).
- **Conventional Commits** : `feat:`, `fix:`, `refactor:`, `style:`, `test:`, `docs:`, `chore:`.
- `.gitignore` propre (pas de `node_modules/`, dossiers de build ni clés privées).
