# CookNote_khawla_aicha

Application mobile de recettes, liste de courses et carnet de cuisine pour étudiants.
Projet du module **Cross Platform React Native** — binôme **Aicha & Khawla**.

- **Type de projet :** React Native **CLI** 
- **Navigation :** React Navigation (choix adapté à un projet React Native CLI nu sans Expo, avec typage strict via `ParamList`, piles imbriquées, onglets et modale native via `react-native-screens`)
- **État / persistance :** Zustand + MMKV 
- **100 % local :** aucun backend, aucun appel réseau

## Installation et lancement

```bash
npm install
npx react-native start        
npx react-native run-android  # dans un 2e terminal, émulateur ou appareil connect
```

Autres commandes : `npm test` (tests unitaires), `npx tsc --noEmit` (vérification TypeScript), `npm run lint`.

## Architecture

```
assets/data/recipes.json   catalogue de 20 recettes (5 catégories)
src/
├── components/            atoms / molecules / organisms / templates (AppLayout)
├── screens/
├── navigation/
├── repositories/          recipeRepository.ts (seul accès au catalogue) + errors.ts
├── store/                 stores Zustand + adaptateur MMKV
├── hooks/  theme/
├── types/                 Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry
└── utils/                 guards.ts, scaleQuantity.ts, validators.ts
```

L'alias `@/` pointe vers `src/` (tsconfig `paths`, Babel `module-resolver`, Jest `moduleNameMapper`).

Règle d'architecture : les écrans n'accèdent jamais directement au JSON ni à MMKV ; ils passent par les stores, qui passent par le repository ou le middleware `persist`.

## Répartition des tâches

| Tâche | Responsable | Partie | Branche |
|---|---|---|---|
| 1 | Aicha | Architecture et données | `feature/architecture-data` |
| 2 | Khawla | Design et navigation | `feature/design-navigation` |
| 3 | Aicha | Authentification et découverte | `feature/auth-discovery` |
| 4 | Khawla | Gestion des recettes | `feature/recipe-management` |
| 5 | Aicha | Liste de courses et persistance | `feature/shopping-persistence` |
| 6 | Khawla | Carnet et fonctionnalités natives | `feature/journal-profile-native` |


