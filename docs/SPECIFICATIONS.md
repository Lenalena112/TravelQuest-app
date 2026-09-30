# TravelQuest — Spécifications & feuille de route

## Vision

TravelQuest est une application permettant de **préparer des voyages sous forme de carte interactive** : visualiser un voyage, ses étapes et ses points d'intérêt sur une carte, et organiser un itinéraire.

Le périmètre fonctionnel détaillé est défini dans le backlog de user stories : voir [`USER_STORIES.md`](./USER_STORIES.md).

## Stack technique

| Composant | Choix |
|---|---|
| Frontend | Angular 20 (standalone, feature-based), Leaflet |
| Backend | Spring Boot 3.4.1, Java 21, architecture en couches |
| Base de données | MongoDB |
| Tests backend | JUnit 5, Mockito |
| Gestion de version | Git (monorepo) |

## Feuille de route

### Infrastructure
- [x] Structurer les dossiers du projet (frontend / backend / docs)
- [x] Initialiser Git (dépôt local, `.gitignore`)
- [x] Initialiser Maven (`pom.xml`, Java 21, Spring Boot, dépendances Web/MongoDB/Validation/Test)
- [x] Initialiser le frontend Angular 20 (`ng new`, Leaflet installé)
- [x] Mettre en place MongoDB en local (Docker, `docker-compose.yml`)
- [x] Configurer CORS entre le frontend (Angular dev server) et le backend (+ proxy `/api` en dev)

### Fonctionnel
Le développement fonctionnel suit désormais le backlog détaillé dans [`USER_STORIES.md`](./USER_STORIES.md), traité user story par user story avec validation manuelle à chaque étape.

### Qualité & mise en production (après le backlog fonctionnel)
- [ ] Dockeriser l'application (backend + MongoDB, éventuellement frontend)
- [ ] Mettre en place une intégration continue (build + tests automatiques)
- [ ] Déploiement

## Suivi

Ce document est mis à jour au fil de l'avancement. Les cases cochées reflètent ce qui est fait.
