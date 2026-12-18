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


## Statistiques (Dashboards)

Ces routes alimentent les tableaux de bord.

- `GET /api/stats/owner` : Statistiques du propriétaire connecté (nombre de terrains, réservations en attente, confirmées, total) **(Owner uniquement)**
- `GET /api/stats/admin` : Statistiques globales de la plateforme (utilisateurs, clients, propriétaires, terrains, terrains en attente, réservations) **(Admin uniquement)**

## Utilisateurs (Admin)

- `GET /api/users` : Liste de tous les utilisateurs avec leurs rôles et statut actif/inactif **(Admin uniquement)**
- `PATCH /api/users/:id/status` : Activer ou désactiver un compte utilisateur. Body : `{ "is_active": 0 | 1 }` **(Admin uniquement)**

## Upload d'images

- Les images des terrains sont stockées dans `backend/uploads/` et servies via `GET /uploads/:filename`
- Format d'envoi : `multipart/form-data` avec un champ `image` (fichier)

## Comptes de test (après `node db/seed.js`)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | `admin@footbook.mg` | `admin123` |
| Propriétaire | `rakoto@footbook.mg` | `owner123` |
| Client | `rabe@footbook.mg` | `client123` |