## Tâche 4 — Gestion des recettes (`feature/recipe-management`)

 
**Stack :** React Native CLI (`0.89.1`) · TypeScript strict (`strict` + `noUncheckedIndexedAccess`, sans `any`) · Zustand + MMKV · React Navigation v7

### Ce qui a été implémenté

#### 1. Stores Zustand persistés & isolés par utilisateur
- **`src/store/useFavoritesStore.ts`** : gestion des favoris par compte (`byUser: Record<string, string[]>`), persistée dans MMKV via `zustandStorage`.
  - Actions : `toggleFavorite`, `removeFavorite`, `clearUserFavorites`.
  - Sélecteurs typés : `selectFavoriteIds`, `selectIsFavorite`, `selectFavoriteCount` (valeur dérivée).
- **`src/store/useRecipesStore.ts`** : chargement du catalogue (`loadCatalog()` via `recipeRepository.getAll()`) et CRUD complet des recettes personnelles isolées par utilisateur (`userRecipesByUser`, seul champ persisté via `partialize`).
  - Actions : `addUserRecipe` (`RecipeFormValues = Omit<Recipe, 'id'>`), `updateUserRecipe` (`RecipeUpdate = Partial<RecipeFormValues>`), `deleteUserRecipe`.
  - `loadRecipe(id, userId)` résout d’abord les recettes personnelles avant d’interroger le catalogue JSON.
  - Sélecteurs : `selectUserRecipes`, `selectUserRecipeById`, `selectUserRecipeCount`.

#### 2. Écran Détail recette (`src/screens/RecipeDetailScreen.tsx`)
- Visuel hero pleine largeur (photo `Image` si URI valide, sinon bannière avec emblème de catégorie), bouton retour flottant `‹` et badge catégorie.
- Carte titre en relief avec bandeau **3 indicateurs** (`Temps`, `Niveau`, `Portions` en direct).
- Onglets **`Ingrédients (N)` | `Préparation (N)`** via `SegmentedControl`.
- **Recalcul dynamique des quantités** : sélecteur `− | N | +` de `1` à `8` personnes (`scaleIngredients` + `formatQuantity`, `useMemo`), sans modifier la recette source, avec lien **`Rétablir`** vers le nombre d’origine.
- **Préparation** en timeline verticale numérotée.
- Barre d’actions fixe en bas : bouton **Ajouter aux courses** *(alerte d’attente en vue du branchement de `useShoppingStore` — Tâche 5)*, bouton **Favori (`♥` / `♡`)** et actions **Modifier / Supprimer** (avec confirmation `Alert`) pour les recettes personnelles.

#### 3. Écran Mes recettes (`src/screens/MyRecipesScreen.tsx`)
- **`SegmentedControl`** avec compteurs en direct : **`Favoris (x)`** et **`Créées (x)`**.
- Bouton **`+`** dans le header pour créer une nouvelle recette.
- **Favoris** : résolution des favoris du catalogue **et** des recettes personnelles, états chargement / erreur + `Réessayer` / vide + redirection vers `Découvrir`, et retrait rapide via icône cœur dans chaque carte.
- **Créées** : boutons **Modifier** et **Supprimer** (confirmation `Alert` + nettoyage automatique des favoris).

#### 4. Formulaire dynamique création / modification (`src/screens/RecipeFormScreen.tsx`)
- Formulaire unique pour créer ou modifier une recette (`route.params?.recipeId`).
- 4 sections numérotées : **Essentiel** (titre + catégories), **Paramètres** (difficulté, durée, personnes `1–8`), **Ingrédients dynamiques** (ajouter/supprimer, quantité décimale, raccourcis d’unités `g`, `ml`, `boîte`, `c. à s.`, `pièce`), **Étapes dynamiques** (timeline, ajouter/supprimer et réorganiser `↑` / `↓`).
- Validation complète via `validateRecipeForm` / `hasErrors` (`@/utils/validators`) avec messages d’erreur inline et résumé en direct dans le footer fixe.

#### 5. Catalogue & filtres (`assets/data/recipes.json`, `RecipeFilters.tsx`)
- Catalogue enrichi de **20 à 28 recettes** (`r-021` à `r-028`) pour alimenter les filtres **`Difficile`** (5 recettes) et **`≤ 15 min`** (13 recettes).
- Tranches de durée **strictement séparées** (`≤ 15 min`, `16–30 min`, `31–60 min`, `> 60 min`) sans chevauchement, affichées dans une barre horizontale épurée (`Tout` + séparateurs verticaux).

#### 6. Design system & améliorations UI
- Nouvelle palette clair/sombre framboise-corail (`#E11D48` / `#FB7185`) dans `src/theme/tokens.ts`.
- `AppLayout` enrichi des props optionnelles `footer` et `noPadding`.
- `Button` : nouvelle variante `danger`.
- `Chip` : mode `compact` et ombre subtile active/inactive.
- `RecipeCard` : emoji de catégorie, badge `Perso`, slots `rightAction` et `footer`.
- `PasswordInput` : icône œil géométrique (remplace « Afficher / Masquer »).
- `SearchBar` : icône `🔍` et bouton `×` intégré.
- `Header` : bouton retour icône `‹` sans texte.
- `CategoryGrid` : correction de la 5ᵉ tuile impaire (`Snacks`) et chevrons sur toutes les tuiles.
- `DiscoverScreen` : avatar utilisateur circulaire (`K`), salutation personnalisée et carte vedette « Recette du jour ».
- `ProfileScreen` : carte d’identité utilisateur et `StatsPanel` branché aux vrais compteurs (favoris, recettes créées).
- `LoginScreen` / `RegisterScreen` : mise en page modernisée en cartes.
- `AppTabs` : barre d’onglets plus lisible avec respect de la zone sûre Android (`useSafeAreaInsets`).



### Comment tester
```cmd
npx tsc --noEmit
npm run lint
npm test
cd android
gradlew.bat assembleRelease
cd ..
```


### Règles Git respectées
Commits atomiques au format **Conventional Commits** sur `feature/recipe-management`. À fusionner dans `main` via **Pull Request → Create a merge commit** (sans squash, en conservant la branche).
