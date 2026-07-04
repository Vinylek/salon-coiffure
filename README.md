# Salon Élégance — Plateforme de réservation

Projet de fin d'études : plateforme fullstack de prise de rendez-vous pour un salon de coiffure.

## Stack technique

- **Frontend** : React (Vite) + Tailwind CSS + React Router + Axios
- **Backend** : Node.js + Express + Sequelize
- **Base de données** : MySQL
- **Authentification** : JWT

## Structure du projet

```
ProjetFullStack/
├── backend/     API REST (Express + Sequelize + MySQL)
└── frontend/    Application React (Vite + Tailwind)
```

## Prérequis

- Node.js 18+
- MySQL 8 

## Installation

### 1. Base de données

Créer une base de données et un utilisateur MySQL :

```sql
CREATE DATABASE salon_coiffure;
CREATE USER 'salon_app'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON salon_coiffure.* TO 'salon_app'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # renseigner DB_USER / DB_PASSWORD / JWT_SECRET
npm run seed            # crée le compte admin + services/coiffeurs de démo
npm run dev              # démarre l'API sur http://localhost:5000
```

Compte admin créé par le seed (modifiable dans `.env`) :
- Email : `admin@salon.com`
- Mot de passe : `Admin1234!`

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL doit pointer vers l'API (http://localhost:5000/api par défaut)
npm run dev               # démarre l'app sur http://localhost:5173
```

## Fonctionnalités

### Client
- Inscription / connexion (JWT)
- Consultation des services et de leurs prix
- Prise de rendez-vous : choix du service, du coiffeur (optionnel), de la date et d'un créneau disponible
- Consultation de ses rendez-vous (à venir / passés)
- Annulation d'un rendez-vous (jusqu'à 2h avant)

### Admin (compte unique)
- Vue calendrier simple (jour par jour) de tous les rendez-vous, avec annulation
- Gestion des services (ajout / modification / suppression)
- Gestion des coiffeurs (ajout / suppression)
- Liste des clients inscrits

## Règles métier

- Durée des rendez-vous : 30 ou 60 minutes (selon le service)
- Un coiffeur ne peut pas avoir deux rendez-vous simultanés
- Horaires d'ouverture : 9h–19h, du lundi au samedi (fermé le dimanche)
- Annulation possible jusqu'à 2h avant le rendez-vous (le compte admin peut annuler à tout moment)

## API REST

Base URL : `http://localhost:5000/api`

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Inscription client |
| POST | `/auth/login` | public | Connexion |
| GET | `/auth/me` | authentifié | Profil de l'utilisateur connecté |
| GET | `/services` | public | Liste des services |
| POST | `/services` | admin | Créer un service |
| PUT | `/services/:id` | admin | Modifier un service |
| DELETE | `/services/:id` | admin | Supprimer un service |
| GET | `/hairdressers` | public | Liste des coiffeurs actifs |
| POST | `/hairdressers` | admin | Ajouter un coiffeur |
| DELETE | `/hairdressers/:id` | admin | Supprimer/désactiver un coiffeur |
| GET | `/appointments/availability` | authentifié | Créneaux disponibles pour une date/service/coiffeur |
| POST | `/appointments` | authentifié | Créer un rendez-vous |
| GET | `/appointments/me` | authentifié | Mes rendez-vous |
| GET | `/appointments` | admin | Tous les rendez-vous (filtrable par `from`/`to`) |
| DELETE | `/appointments/:id` | authentifié (propriétaire ou admin) | Annuler un rendez-vous |
| GET | `/users/clients` | admin | Liste des clients |

## Modèle de données

- **users** : id, name, email, password (hashé), phone, role (client/admin)
- **services** : id, name, description, price, duration (30/60), imageUrl
- **hairdressers** : id, name, photoUrl, active
- **appointments** : id, userId, serviceId, hairdresserId (optionnel), startAt, endAt, status (confirmed/cancelled)
