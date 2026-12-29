## Authentification et découverte (Tâche 3 — Aicha)

Branche : `feature/auth-discovery`

### Fonctionnalités

- **Inscription et connexion** locales, sans serveur.
- **Validation des formulaires** champ par champ : nom, email, mot de passe (8 caractères minimum) et confirmation. Un email déjà utilisé est refusé.
- **Mots de passe hashés** : PBKDF2-SHA256, sel aléatoire et 100 000 itérations (`react-native-quick-crypto`). Le mot de passe en clair n'est jamais stocké.
- **Session** conservée après le redémarrage de l'application, avec déconnexion depuis le Profil.
- **Écran Découvrir** : recette du jour (avec « Une autre recette ») et grille des catégories.
- **Recherche** par titre et ingrédients, avec un debounce de 400 ms et des filtres par difficulté et durée.
- **États** chargement, liste vide et erreur avec « Réessayer ».

### Organisation du code

| Rôle | Fichiers (dans `src/`) |
|---|---|
| Écrans d'authentification | `screens/LoginScreen.tsx`, `screens/RegisterScreen.tsx` |
| Écrans de découverte | `screens/DiscoverScreen.tsx`, `screens/CategoryScreen.tsx` |
| Stores Zustand | `store/useAuthStore.ts`, `store/useRecipesStore.ts` (catalogue) |
| Hashage et validation | `utils/password.ts`, `utils/validators.ts` |
| Hooks | `hooks/useDebounce.ts`, `hooks/useHydration.ts` |

### Choix techniques

- **Zustand + MMKV** : seuls les comptes et la session sont persistés (`partialize`). Les états temporaires `status` et `error` ne le sont pas.
- **Flux public / privé** : la navigation dépend de `sessionUserId`.
- **Couche d'accès aux données** : les écrans passent par le store, qui appelle `recipeRepository`. Ils ne lisent jamais directement le JSON.
- **Requêtes concurrentes** : une réponse de recherche ancienne ne remplace pas une plus récente.
- **Message de connexion générique** (« Identifiants incorrects ») : il n'indique pas si l'email existe.

### Lancement et tests

```bash
npm install
npx react-native start
npx react-native run-android   # dans un second terminal
npx jest useAuthStore          # tests d'authentification
```

### Limites

L'authentification est entièrement locale. Une personne ayant accès au stockage du téléphone pourrait lire ou modifier les comptes : elle ne remplace pas une authentification côté serveur.
