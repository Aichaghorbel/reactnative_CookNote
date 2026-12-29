## Liste de courses et persistance (Tâche 5 — Aicha)

Branche : `feature/shopping-persistence`

### Fonctionnalités

- **Ajout des ingrédients** depuis une recette, avec les quantités calculées pour le nombre de personnes choisi.
- **Liste regroupée par recette** (`SectionList`).
- **Cocher, supprimer** un article, supprimer les articles cochés ou tout vider, avec confirmation.
- **Compteur** « x / y articles achetés ».
- **Persistance** de la liste après le redémarrage de l'application.
- **Séparation par utilisateur** : chaque compte a sa propre liste.

### Organisation du code

| Rôle | Fichiers |
|---|---|
| Adaptateur MMKV | `src/store/storage.ts` |
| Store des courses | `src/store/useShoppingStore.ts` |
| Écran et ligne d'article | `src/screens/ShoppingScreen.tsx`, `src/components/molecules/ShoppingRow.tsx` |
| Regroupement | `src/utils/groupByRecipe.ts` |
| Réhydratation | `src/hooks/useHydration.ts`, `App.tsx` |
| Tests | `__tests__/useShoppingStore.test.ts` |

### Choix techniques

- **Middleware `persist`** avec MMKV : la liste est enregistrée automatiquement.
- **`byUser`** : les articles sont rangés par identifiant de compte.
- **Compteur dérivé** : il est calculé à partir des articles, jamais enregistré.
- **Pas de doublons** : ajouter de nouveau une recette remplace ses articles.
- **Réhydratation** : l'application attend la relecture de tous les stores avant de s'afficher.



Ils vérifient l'ajout sans doublons, le regroupement, les suppressions, la séparation des utilisateurs et la persistance.

### Reste à faire

Le bootsplash sera installé avec la Tâche 6. Il devra être masqué après la réhydratation.
