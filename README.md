# ⚽ FOOTBOOK

**FootBook** est une application mobile (et un backend API) permettant de réserver des terrains de football. 
Ce projet a été développé dans le cadre d'un apprentissage complet du développement Full Stack (React Native / Node.js / SQLite).

## 🌟 Fonctionnalités principales

### 👤 Espace Client
- Création de compte et connexion sécurisée (JWT).
- Consultation des terrains disponibles.
- Choix d'une date via un calendrier.
- Réservation de créneaux fixes de 2 heures.
- Historique des réservations avec statuts (en attente, confirmée, refusée).

### 🏟️ Espace Propriétaire
- Création et gestion de ses propres terrains.
- Définition des horaires d'ouverture par jour de la semaine.
- Consultation des demandes de réservation.
- Acceptation ou refus des demandes.

### 🛡️ Espace Administrateur
- Supervision de tous les terrains.
- Validation (publication) des terrains en attente.
- Désactivation de terrains.

## 🛠️ Technologies utilisées

- **Frontend Mobile** : React Native, Expo, Expo Router.
- **Backend** : Node.js, Express.js.
- **Base de données** : SQLite (via `better-sqlite3`).
- **Sécurité** : bcryptjs (hachage), JSON Web Token (JWT).
- **Outils** : Git, GitHub, VS Code, Postman, DB Browser for SQLite.

## 📂 Structure du projet

```text
FOOTBOOK/
├── backend/          # Serveur Node.js/Express
│   ├── controllers/  # Logique métier (auth, terrains, réservations)
│   ├── db/           # Scripts SQLite (init, seed, connexion)
│   ├── middlewares/  # Vérification des tokens JWT et des rôles
│   ├── routes/       # Définition des routes API
│   └── server.js     # Point d'entrée du serveur
│
├── mobile/           # Application React Native (Expo)
│   ├── src/
│   │   ├── app/      # Écrans (Expo Router)
│   │   ├── contexts/ # Contexte d'authentification (AuthContext)
│   │   └── services/ # Configuration API (fetch)
│   └── package.json
│
├── docs/             # Documentation additionnelle
└── README.md         # Ce fichier