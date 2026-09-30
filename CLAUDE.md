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
│       ├── core/                      services singletons, guards, interceptors HTTP
│       ├── shared/                    composants/pipes/directives réutilisables
│       ├── layout/                    header, footer, structure générale
│       └── features/                  un dossier par fonctionnalité métier (carte, voyages, itineraires)
├── backend/                           Spring Boot (Maven)
│   └── src/main/java/com/travelquest/
│       ├── controller/  service/  repository/  model/  dto/  mapper/  config/  exception/
└── docs/
    ├── SPECIFICATIONS.md              vision produit + feuille de route macro
    └── USER_STORIES.md                backlog détaillé, suivi étape par étape
```

## Conventions

- **Backend** : un contrôleur ne contient pas de logique métier (déléguée au service) ; les documents Mongo (`model`) ne sont jamais exposés directement par l'API, on passe par des `dto` + `mapper`. Les erreurs métier sont gérées via `@RestControllerAdvice` (réponse `{ "message": "…" }`).
- **Frontend** : un composant par dossier de feature, communication avec l'API via des services Angular dédiés (ex. `TripService`), pas d'appel HTTP direct depuis un composant.
- **API** : préfixe `/api`, ressources au pluriel (`/api/trips`, `/api/trips/{id}/steps`).
- **Tests** : chaque règle métier non triviale (ex. validation de dates) a un test dédié. Un test d'intégration backend couvre au moins le chemin nominal de chaque contrôleur.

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
npx ng serve                                  # démarrer le serveur de dev (port 4200)
npx ng build                                  # build de production
npx ng test --watch=false --browsers=ChromeHeadless   # lancer les tests une fois
```

**Prérequis locaux** : MongoDB doit tourner sur `localhost:27017` (voir `backend/src/main/resources/application.yml`).

## Méthode de travail

On avance **user story par user story** (voir `docs/USER_STORIES.md`), dans l'ordre du backlog. Chaque US est implémentée puis testée manuellement avant de passer à la suivante — ne pas anticiper les US suivantes sans validation.
