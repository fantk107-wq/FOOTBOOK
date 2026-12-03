# Documentation de l'API FootBook

L'API tourne par défaut sur `http://localhost:3000`.

## Authentification
- `POST /api/auth/register` : Inscription (name, email, password, phone, role).
- `POST /api/auth/login` : Connexion (email, password). Renvoie un token JWT.

## Terrains
- `GET /api/terrains` : Liste des terrains approuvés (public).
- `GET /api/terrains/:id` : Détails d'un terrain (public).
- `GET /api/terrains/:id/slots?date=YYYY-MM-DD` : Créneaux disponibles pour une date (public).
- `POST /api/terrains` : Créer un terrain (Owner).
- `GET /api/terrains/owner/my` : Liste des terrains du propriétaire connecté (Owner).
- `POST /api/terrains/:id/schedules` : Définir les horaires (Owner).
- `GET /api/terrains/admin/all` : Voir tous les terrains (Admin).
- `PATCH /api/terrains/:id/status` : Approuver/Désactiver un terrain (Admin).

## Réservations
- `POST /api/reservations` : Réserver un créneau (Client).
- `GET /api/reservations/my` : Historique des réservations du client (Client).
- `GET /api/reservations/owner` : Réservations reçues par le propriétaire (Owner).
- `PATCH /api/reservations/:id/confirm` : Confirmer une réservation (Owner).
- `PATCH /api/reservations/:id/reject` : Refuser une réservation (Owner).
- `PATCH /api/reservations/:id/cancel` : Annuler une réservation (Client/Owner).