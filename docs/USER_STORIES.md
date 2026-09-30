# TravelQuest — Backlog des user stories

On avance étape par étape : chaque US est développée puis testée manuellement avant de passer à la suivante.

---

## Étape 1 – Carte et voyages

### US-01 · Afficher la carte
**En tant que** voyageur, **je veux** voir une carte du monde **afin de** repérer mes destinations.

Critères d'acceptation :
- La carte Leaflet occupe l'essentiel de l'écran, centrée sur l'Europe
- Je peux zoomer et me déplacer
- Le titre « TravelQuest » apparaît dans un bandeau en haut

### US-02 · Créer un voyage
**En tant que** voyageur, **je veux** créer un voyage avec un nom et des dates **afin d'**organiser mes projets.

Critères d'acceptation :
- **Back** : `POST /api/trips` enregistre un voyage dans MongoDB et renvoie `201` avec le voyage créé
- **Back** : le nom est obligatoire ; la date de fin ne peut pas être avant la date de début (sinon `400` avec un message clair)
- **Front** : un bouton « Nouveau voyage » ouvre un formulaire (nom, date de début, date de fin) avec les mêmes validations
- Le voyage apparaît dans la liste après création

### US-03 · Lister et sélectionner mes voyages
**En tant que** voyageur, **je veux** voir la liste de mes voyages et en choisir un **afin de** travailler dessus.

Critères d'acceptation :
- **Back** : `GET /api/trips` renvoie tous les voyages ; `GET /api/trips/{id}` renvoie un voyage (ou `404`)
- **Front** : la liste s'affiche à gauche de la carte au chargement de la page
- Le voyage sélectionné est mis en évidence
- Si aucun voyage n'est sélectionné, un message invite à en créer ou en choisir un
- Les appels HTTP passent par un service Angular dédié (`TripService`)

### US-04 · Supprimer un voyage
**En tant que** voyageur, **je veux** supprimer un voyage **afin de** faire le ménage.

Critères d'acceptation :
- **Back** : `DELETE /api/trips/{id}` renvoie `204`
- **Front** : une confirmation est demandée avant la suppression
- Le voyage disparaît de la liste

---

## Étape 2 – Les étapes sur la carte

### US-05 · Ajouter une étape en cliquant sur la carte
**En tant que** voyageur, **je veux** cliquer sur la carte pour ajouter une étape **afin de** définir mon itinéraire.

Critères d'acceptation :
- **Back** : `POST /api/trips/{id}/steps` ajoute une étape (nom obligatoire, note facultative, lat, lng)
- **Front** : un clic sur la carte ouvre un formulaire (nom, note)
- Un marqueur apparaît à l'endroit cliqué et l'étape s'ajoute à la liste des étapes du voyage

### US-06 · Voir le détail d'une étape
**En tant que** voyageur, **je veux** cliquer sur un marqueur **afin de** voir le nom et la note de l'étape.

Critères d'acceptation :
- Une popup affiche le nom, la note et le numéro de l'étape (1, 2, 3…)
- Quand je change de voyage sélectionné, la carte n'affiche que les étapes de ce voyage

### US-07 · Tracer l'itinéraire
**En tant que** voyageur, **je veux** voir une ligne reliant mes étapes dans l'ordre **afin de** visualiser mon parcours.

Critères d'acceptation :
- Une ligne relie les étapes dans l'ordre de la liste
- La carte se recentre pour afficher toutes les étapes du voyage sélectionné

### US-08 · Supprimer une étape
**En tant que** voyageur, **je veux** supprimer une étape **afin de** corriger mon itinéraire.

Critères d'acceptation :
- **Back** : `DELETE /api/trips/{tripId}/steps/{stepId}` renvoie `204`
- **Front** : un bouton « Supprimer » dans la liste et dans la popup
- Le marqueur et la ligne se mettent à jour immédiatement

---

## Étape 3 – Qualité

### US-09 · Gérer les erreurs proprement
**En tant que** voyageur, **je veux** un message compréhensible quand quelque chose échoue **afin de** savoir quoi faire.

Critères d'acceptation :
- **Back** : un `@RestControllerAdvice` renvoie les erreurs au format `{ "message": "…" }`
- **Front** : si le back ne répond pas, un bandeau « Serveur indisponible » s'affiche au lieu d'une page cassée

### US-10 · Écrire des tests
**En tant que** développeuse, **je veux** des tests automatiques **afin de** modifier le code sans peur de tout casser.

Critères d'acceptation :
- **Back** : tests unitaires du `TripService` (JUnit 5 + Mockito), dont la règle sur les dates
- **Back** : un test d'intégration du controller (`@WebMvcTest` ou Testcontainers MongoDB)
- **Front** : un test du `TripService` Angular
- `mvn test` et `ng test` passent


### US-11 · Modifier un voyage ou une étape
- **Back** : `PUT /api/trips/{id}` et `PUT /api/trips/{tripId}/steps/{stepId}`
- **Front** : un bouton « Modifier » réutilise le formulaire de création
---

### US-12 · Rechercher un lieu
**En tant que** voyageur, **je veux** taper le nom d'une ville **afin de** centrer la carte dessus.
- Utiliser l'API gratuite Nominatim (OpenStreetMap) depuis le front
- Un bouton « Ajouter comme étape » sur le résultat

## Suivi d'avancement

| US | Statut |
|----|--------|
| US-01 | ✅ fait |
| US-02 | ✅ fait |
| US-03 | ✅ fait |
| US-04 | ✅ fait |
| US-05 | ✅ fait |
| US-06 | ✅ fait |
| US-07 | ✅ fait |
| US-08 | ✅ fait |
| US-09 | ✅ fait |
| US-10 | ✅ fait |
| US-11 | ✅ fait |
| US-12 | ✅ fait |
