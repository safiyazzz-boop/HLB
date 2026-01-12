# HIGH-LEVEL-BUSINESS - Variables d'environnement

Ce document liste toutes les variables d'environnement configurées pour le projet.

## Configuration Application

| Variable | Description |
|----------|-------------|
| `VITE_APP_TITLE` | Titre de l'application |
| `VITE_APP_LOGO` | URL du logo de l'application |
| `VITE_APP_ID` | Identifiant de l'application |
| `APP_URL` | URL de base de l'application |

## Authentification & Sécurité

| Variable | Description |
|----------|-------------|
| `JWT_SECRET` | Clé secrète pour la signature des tokens JWT |
| `OAUTH_SERVER_URL` | URL du serveur OAuth |
| `VITE_OAUTH_PORTAL_URL` | URL du portail de connexion OAuth |

## Propriétaire

| Variable | Description |
|----------|-------------|
| `OWNER_NAME` | Nom du propriétaire |
| `OWNER_OPEN_ID` | OpenID du propriétaire |
| `ADMIN_EMAIL` | Email de l'administrateur |

## Email - Configuration SMTP

| Variable | Description |
|----------|-------------|
| `EMAIL_HOST` | Hôte du serveur SMTP |
| `EMAIL_PORT` | Port du serveur SMTP |
| `EMAIL_USER` | Utilisateur SMTP |
| `EMAIL_PASS` | Mot de passe SMTP |
| `EMAIL_FROM` | Adresse email d'expédition |

## Email - Services Tiers

| Variable | Description |
|----------|-------------|
| `BREVO_API_KEY` | Clé API Brevo (ex-Sendinblue) |
| `SENDGRID_API_KEY` | Clé API SendGrid |
| `SAMANTHA_EMAIL` | Email de Samantha |

## Stripe - Paiements

| Variable | Description |
|----------|-------------|
| `STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe |
| `STRIPE_CLE_SECRETE` | Clé secrète Stripe |
| `STRIPE_WEBHOOK_SECRET` | Secret pour les webhooks Stripe |

## PayPal - Paiements

| Variable | Description |
|----------|-------------|
| `PAYPAL_CLIENT_ID` | Client ID PayPal |
| `PAYPAL_SECRET_KEY` | Clé secrète PayPal |

## Calendly - Planification

| Variable | Description |
|----------|-------------|
| `CALENDLY_API_KEY` | Clé API Calendly |

## Liens Microsoft Teams - Masterclass

| Variable | Description |
|----------|-------------|
| `TEAMS_LINK_MASTERCLASS_1` | Lien Teams pour Masterclass 1 |
| `TEAMS_LINK_MASTERCLASS_2` | Lien Teams pour Masterclass 2 |
| `TEAMS_LINK_MASTERCLASS_3` | Lien Teams pour Masterclass 3 |

## Manus Forge API (Backend)

| Variable | Description |
|----------|-------------|
| `BUILT_IN_FORGE_API_URL` | URL de l'API Forge Manus |
| `BUILT_IN_FORGE_API_KEY` | Clé API Forge Manus (backend) |

## Manus Forge API (Frontend)

| Variable | Description |
|----------|-------------|
| `VITE_FRONTEND_FORGE_API_URL` | URL de l'API Forge pour le frontend |
| `VITE_FRONTEND_FORGE_API_KEY` | Clé API Forge pour le frontend |

## Analytics

| Variable | Description |
|----------|-------------|
| `VITE_ANALYTICS_ENDPOINT` | Endpoint pour les analytics |
| `VITE_ANALYTICS_WEBSITE_ID` | ID du site pour les analytics |
| `VITE_GOOGLE_ANALYTICS_ID` | ID Google Analytics |

---

## Format .env

Voici le template au format `.env` à copier :

```env
# CONFIGURATION APPLICATION
VITE_APP_TITLE=
VITE_APP_LOGO=
VITE_APP_ID=
APP_URL=

# AUTHENTIFICATION & SÉCURITÉ
JWT_SECRET=
OAUTH_SERVER_URL=
VITE_OAUTH_PORTAL_URL=

# PROPRIÉTAIRE
OWNER_NAME=
OWNER_OPEN_ID=
ADMIN_EMAIL=

# EMAIL - CONFIGURATION SMTP
EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=

# EMAIL - SERVICES TIERS
BREVO_API_KEY=
SENDGRID_API_KEY=
SAMANTHA_EMAIL=

# STRIPE - PAIEMENTS
STRIPE_PUBLISHABLE_KEY=
STRIPE_CLE_SECRETE=
STRIPE_WEBHOOK_SECRET=

# PAYPAL - PAIEMENTS
PAYPAL_CLIENT_ID=
PAYPAL_SECRET_KEY=

# CALENDLY - PLANIFICATION
CALENDLY_API_KEY=

# LIENS MICROSOFT TEAMS - MASTERCLASS
TEAMS_LINK_MASTERCLASS_1=
TEAMS_LINK_MASTERCLASS_2=
TEAMS_LINK_MASTERCLASS_3=

# MANUS FORGE API (BACKEND)
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=

# MANUS FORGE API (FRONTEND)
VITE_FRONTEND_FORGE_API_URL=
VITE_FRONTEND_FORGE_API_KEY=

# ANALYTICS
VITE_ANALYTICS_ENDPOINT=
VITE_ANALYTICS_WEBSITE_ID=
VITE_GOOGLE_ANALYTICS_ID=
```
