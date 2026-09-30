# TravelQuest — Contexte technique

Application de préparation de voyages sous forme de carte interactive.

## Stack

- **Frontend** : Angular 20 (standalone components, pas de `NgModule`), Leaflet pour la carte, CSS (pas de préprocesseur), TypeScript strict.
- **Backend** : Spring Boot 3.4.1, Java 21, architecture en couches (`controller` / `service` / `repository` / `model` / `dto` / `mapper`).
- **Base de données** : MongoDB (Spring Data MongoDB).
- **Tests** : JUnit 5 + Mockito côté backend, Karma/Jasmine côté frontend.
- **Gestion de version** : Git, monorepo (`frontend/`, `backend/`, `docs/`).

## Arborescence

```
TravelQuest/
├── frontend/                          Angular 20 (généré via `ng new`, assets statiques dans public/)
│   └── src/app/
│       ├── core/
│       │   ├── models/                interfaces des entités partagées (ex. Trip)
│       │   ├── services/              services singletons (ex. TripService), guards, interceptors HTTP
│       ├── shared/                    composants/pipes/directives réutilisables
│       ├── layout/                    header, footer, structure générale
│       └── features/                  un dossier par fonctionnalité métier
│           ├── voyages/               page principale : panneau latéral (liste/formulaire) + <app-carte>
│           └── carte/                 composant carte Leaflet, réutilisé dans la page voyages
├── backend/                           Spring Boot (Maven)
│   └── src/main/java/com/travelquest/
│       ├── controller/  service/  repository/  model/  dto/  mapper/  config/  exception/
├── docker-compose.yml                 MongoDB en local pour le développement
└── docs/
    ├── SPECIFICATIONS.md              vision produit + feuille de route macro
    └── USER_STORIES.md                backlog détaillé, suivi étape par étape
```

## Conventions

- **Backend** : un contrôleur ne contient pas de logique métier (déléguée au service) ; les documents Mongo (`model`) ne sont jamais exposés directement par l'API, on passe par des `dto` + `mapper`. Les erreurs métier sont gérées via `@RestControllerAdvice` (réponse `{ "message": "…" }`).
- **Frontend** : un composant par dossier de feature, communication avec l'API via des services Angular dédiés (ex. `TripService`), pas d'appel HTTP direct depuis un composant.
- **API** : préfixe `/api`, ressources au pluriel (`/api/trips`, `/api/trips/{id}/steps`).
- **Appels HTTP en dev** : le frontend appelle des URLs relatives (`/api/trips`) ; `proxy.conf.json` (référencé dans `angular.json`) les redirige vers `http://localhost:8080`. Ne jamais coder l'URL absolue du backend dans un service Angular.
- **Étapes embarquées** : les `Step` d'un voyage sont stockées comme sous-document dans `Trip.steps` (pas de collection Mongo séparée). `TripResponse` renvoie toujours la liste complète des étapes. Toute modification des étapes passe par `TripService` qui relit puis resauvegarde le `Trip` entier.
- **Composant `Carte`** : purement présentationnel, piloté par `@Input() steps` (marqueurs, tracé et recentrage), `@Output() mapClick` (coordonnées du clic) et `@Output() deleteStep` (id de l'étape à supprimer, déclenché depuis le bouton de la popup). Il ne connaît pas la notion de "voyage sélectionné" — c'est `Voyages` qui porte cet état (y compris la confirmation avant suppression) et le lui transmet. À chaque changement de `steps`, la carte redessine marqueurs + tracé et se recentre automatiquement (`fitBounds`/`setView`).
- **Boutons injectés dans une popup Leaflet** : la popup est un descendant DOM du conteneur de la carte, donc un clic dessus remonte (bubbling) jusqu'au listener `click` du `L.Map` — toujours appeler `event.stopPropagation()` dans le handler du bouton, sinon l'action déclenche aussi le comportement du clic carte (ex. ouverture du formulaire de nouvelle étape).
- **Couleurs dans Leaflet** : les calques vectoriels (polyline, futurs cercles/formes) ne peuvent pas utiliser `var(--color-primary)` directement — lire la valeur calculée via `getComputedStyle(document.documentElement).getPropertyValue(...)` (voir `Carte.getThemeColor`) plutôt que dupliquer un code couleur en dur.
- **Éléments HTML par-dessus la carte** : Leaflet utilise des couches accélérées matériellement (tuiles, contrôles jusqu'à `z-index: 1000`) qui peuvent perturber l'empilement d'éléments superposés sans `z-index` explicite, même quand la spec CSS suggère que ce n'est pas nécessaire — bug déjà rencontré (US-05 : la modale d'ajout d'étape était présente dans le DOM mais invisible à l'écran). **Toujours donner un `z-index: 1000` (ou plus) à tout overlay/modale placé au-dessus de `<app-carte>`.**
- **Icônes de marqueurs Leaflet** : le bundler Angular casse la résolution des chemins relatifs par défaut de Leaflet. Les icônes sont copiées dans `public/leaflet/` et repointées explicitement via `L.Icon.Default.mergeOptions(...)` dans `carte.ts` — ne pas utiliser `L.marker(...)` ailleurs sans passer par ce composant, sous peine de retrouver des marqueurs cassés.
- **Tests** : chaque règle métier non triviale (ex. validation de dates) a un test dédié. Un test d'intégration backend couvre au moins le chemin nominal de chaque contrôleur.

## Charte graphique (design system)

Identité **sobre et automnale** (terracotta, ocre, brun, vert olive, fond crème), pensée pour que l'information soit facile à repérer. Tous les tokens sont définis en variables CSS dans `frontend/src/styles.css` (`:root`).

**Règle impérative : ne jamais coder une couleur, un espacement ou un rayon en dur dans un composant — toujours utiliser les variables ci-dessous (`var(--color-primary)`, etc.).**

### Couleurs

| Variable | Valeur | Usage |
|---|---|---|
| `--color-bg` | `#FAF6F0` | Fond général de l'application |
| `--color-surface` | `#FFFFFF` | Cartes, panneaux, formulaires |
| `--color-header-bg` | `#3B2A20` | Bandeau d'en-tête |
| `--color-header-text` | `#FAF6F0` | Texte sur le bandeau |
| `--color-text` | `#3B2A20` | Texte principal |
| `--color-text-muted` | `#7A6A5D` | Texte secondaire / indications |
| `--color-primary` | `#C1502D` | Actions principales (terracotta) |
| `--color-primary-hover` | `#A6421F` | Survol des actions principales |
| `--color-secondary` | `#D9A441` | Accents, mise en valeur (ocre) |
| `--color-accent` | `#6B7F58` | Confirmations, succès (vert olive) |
| `--color-danger` | `#B23A2E` | Suppression, erreurs |
| `--color-border` | `#E4D9C9` | Bordures, séparateurs |

### Typographie

- Police : **Inter** (Google Fonts, chargée dans `index.html`), fallback `system-ui, sans-serif`
- `--font-size-xl` (1.5rem) / `--font-weight-semibold` : titres de section
- `--font-size-lg` (1.25rem) / `--font-weight-semibold` : titres de bandeau, titres de carte
- `--font-size-base` (1rem) / `--font-weight-regular` : texte courant

### Espacements & forme

- Espacements : `--space-xs` (4px), `--space-sm` (8px), `--space-md` (16px), `--space-lg` (24px), `--space-xl` (32px)
- Rayons : `--radius-sm` (4px) pour les petits éléments, `--radius-md` (8px) pour cartes/boutons/formulaires
- Ombres : `--shadow-sm` (relief léger, ex. cartes de liste), `--shadow-md` (éléments flottants, ex. popups)

### Éléments déjà en place

- **Bandeau (`layout/header`)** : fond `--color-header-bg`, liseré `--color-secondary` en bas, icône + titre « TravelQuest ». Présent sur toutes les pages, à ne pas dupliquer.
- **Panneau latéral (`features/voyages`)** : fond `--color-surface`, largeur fixe 320px, bordure droite `--color-border`. Contient le bouton « Nouveau voyage » (`.btn.btn--primary`), le formulaire de création (`.trip-form`) et la liste des voyages. Classes `.btn`/`.btn--primary`/`.btn--ghost` réutilisables pour tout nouveau bouton.
- **Sélection dans une liste** : classe `.voyages__item--selected` (bordure `--color-primary` + `--shadow-sm`) — réutiliser ce pattern pour toute future liste sélectionnable (ex. étapes).
- **Message d'état vide au-dessus de la carte** : `.voyages__overlay`, carte flottante centrée (`pointer-events: none` pour ne pas bloquer l'interaction avec la carte en dessous) — réutilisable pour d'autres messages contextuels liés à la carte.
- **Action destructive** : classe `.voyages__delete` (texte/bordure `--color-danger`, fond `--color-danger` au survol) — réutiliser pour tout bouton de suppression. Confirmation obligatoire (`window.confirm`) avant toute suppression.
- **Modale par-dessus la carte** : `.voyages__modal-backdrop` (fond brun semi-transparent, `pointer-events` actif contrairement à l'overlay informatif) + `.voyages__modal` (carte `--color-surface`, `--shadow-md`) — réutiliser ce pattern pour toute saisie déclenchée depuis la carte (ex. formulaire de nouvelle étape).
- **Popups Leaflet** : stylées globalement dans `styles.css` (`.leaflet-popup-content-wrapper` etc.) car injectées hors de l'encapsulation Angular — étendre ces règles plutôt que d'en créer de nouvelles pour tout futur contenu de popup. Le bouton de suppression dans la popup (`.carte-popup__delete`) y est stylé de la même façon.
- **Liste des étapes du voyage sélectionné** : `.voyages__steps` dans le panneau latéral, sous la liste des voyages. Réutilise `.voyages__item-row` et `.voyages__delete` pour la cohérence avec la liste des voyages.

## Commandes utiles

**Backend** (depuis `backend/`) :
```
mvn compile          # compiler
mvn test             # lancer les tests JUnit/Mockito
mvn spring-boot:run  # démarrer l'API (port 8080)
```

**Frontend** (depuis `frontend/`) :
```
npm install                                   # installer les dépendances
npx ng serve                                  # démarrer le serveur de dev (port 4200, proxy /api vers le back inclus)
npx ng build                                  # build de production
npx ng test --watch=false --browsers=ChromeHeadless   # lancer les tests une fois
```

**Base de données** (depuis la racine) :
```
docker compose up -d     # démarrer MongoDB (localhost:27017, données persistées dans un volume Docker)
docker compose down      # arrêter MongoDB
```

MongoDB doit tourner avant de démarrer le backend (voir `backend/src/main/resources/application.yml`).

## Méthode de travail

On avance **user story par user story** (voir `docs/USER_STORIES.md`), dans l'ordre du backlog. Chaque US est implémentée puis testée manuellement avant de passer à la suivante — ne pas anticiper les US suivantes sans validation.
