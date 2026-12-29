## Tâche 2 — Design system & navigation (`feature/design-navigation`)

**Stack :** React Native CLI (`0.89.1`) · TypeScript strict (`strict` + `noUncheckedIndexedAccess`) · React Navigation v7 · MMKV

### Choix techniques

- **Projet React Native CLI**.
- **Navigation : React Navigation v7** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`) : choix adapté à un projet React Native CLI nu, offrant un typage strict via `ParamList`, des piles imbriquées, une barre d’onglets et des modales natives.
- **Persistance du thème :** `react-native-mmkv` via une instance unique partagée (`cooknote-storage`).

---

### Ce qui a été implémenté

#### 1. Thème clair / sombre & persistance
- **`src/theme/tokens.ts`** : `spacing`, `radius`, `typography`, `lightColors`, `darkColors` (`ThemeColors`), avec contraste accessible pour les badges (`onSuccess`, `onWarning`).
- **`src/theme/ThemeContext.tsx`** : `ThemeProvider` et hook `useTheme()` (lève une erreur hors provider), lecture paresseuse de la clé `theme.mode` dans MMKV, fallback sur le thème système (`useColorScheme`), `useMemo` / `useCallback`.
- **`src/store/storage.ts`** : instance unique MMKV (`cooknote-storage`) + adaptateur `zustandStorage` (`createJSONStorage`) prêt pour les stores Zustand.

#### 2. Design system — Atomic Design (`src/components/`)
Exports disponibles par niveau (`@/components/atoms`, `@/components/molecules`, `@/components/organisms`, `@/components/templates`) et en export global (`@/components`) :

- **Atomes (6) :** `Text`, `Button`, `Input`, `Badge`, `Chip`, `Spinner`
- **Molécules (7) :** `SearchBar`, `RatingStars`, `RecipeCard`, `PasswordInput`, `FormField`, `SegmentedControl`, `StatusView`
- **Organismes (5 ) :** `Header`, `RecipeList`, `CategoryGrid`, `RecipeFilters`, `StatsPanel`
- **Template (1) :** `AppLayout` (zone sûre via `useSafeAreaInsets` avec option `safeBottom`, `StatusBar` adaptative clair/sombre, slot `header`, `KeyboardAvoidingView`, mode `scrollable`).

#### 3. Navigation React Navigation (`src/navigation/`)
- **`types.ts`** : typage strict de tous les `ParamList` avec `NavigatorScreenParams` et `declare global` (`RootParamList`).
- **`RootNavigator.tsx`** : `NavigationContainer` synchronisé avec le thème clair/sombre + séparation **public / privé** conditionnée par `isAuthenticated` :
  - **Flux public (`AuthStack.tsx`) :** `Login` → `Register`
  - **Flux privé (`AppTabs.tsx`) :** 4 onglets avec piles imbriquées :
    - `Discover` : `DiscoverList` → `Category` → `RecipeDetail`
    - `MyRecipes` : `MyRecipesList` → `RecipeForm` → `RecipeDetail`
    - `Shopping` : écran direct
    - `Journal` : `JournalList` → `JournalNewEntry` → `JournalEntryDetail`
  - **Écrans racine privés :** `Profile` et `Scan` (`presentation: 'modal'`)

#### 4. Écrans & configuration Android
- **`src/screens/PlaceholderScreen.tsx`** & **`placeholders.tsx`** : écrans typés temporaires pour valider l’ensemble de la navigation (`safeBottom` activé sur `Login`, `Register` et `Scan`).
- **`src/screens/ProfileScreen.tsx`** : switch **Mode sombre** persisté via MMKV et bouton d’ouverture de la modale `Scan`.
- **`android/app/src/main/java/com/cooknote_khawla_aicha/MainActivity.kt`** : enregistrement de `RNScreensFragmentFactory` dans `onCreate` pour `react-native-screens`.
- **`android/app/src/main/AndroidManifest.xml`** : redimensionnement de la fenêtre à l’ouverture du clavier.

---

### État temporaire (en attendant la Tâche 3)
Dans `App.tsx`, `isAuthenticated` est temporairement fixé à `false` pour démarrer sur le flux public. Il sera branché à `useAuthStore` dans la **Tâche 3 (Authentification et découverte)**.

---

### Comment tester

1. **Vérifications statiques & tests :**
   ```cmd
   npx tsc --noEmit
   npm run lint
   npm test
   ```
2. **Lancement sur téléphone Android :**
   ```cmd
   npx react-native start
   # Dans un 2e terminal :
   npx react-native run-android --no-packager
   ```



