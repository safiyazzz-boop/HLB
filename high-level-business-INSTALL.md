# High Level Business - Guide d'Installation

## 📋 Prérequis

- **Node.js** 18+ (vérifier avec `node --version`)
- **pnpm** (installer avec `npm install -g pnpm`)
- **MySQL/MariaDB** (ou utiliser une base de données cloud)

## 🚀 Installation Rapide

### 1. Extraire l'archive
```bash
unzip high-level-business-complete.zip
cd high-level-business
```

### 2. Installer les dépendances
```bash
pnpm install
```

### 3. Configurer les variables d'environnement

Créer un fichier `.env.local` à la racine du projet :

```env
# Base de données
DATABASE_URL="mysql://user:password@localhost:3306/high_level_business"

# Authentification Manus OAuth (optionnel pour le design uniquement)
VITE_APP_ID="your_app_id"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://manus.im/login"
JWT_SECRET="your_secret_key"

# Variables optionnelles (pour les futures features)
SENDGRID_API_KEY="your_sendgrid_key"
STRIPE_CLE_SECRETE="your_stripe_secret"
VITE_STRIPE_PUBLISHABLE_KEY="your_stripe_public"
```

### 4. Créer la base de données

```bash
# Créer la base de données MySQL
mysql -u root -p -e "CREATE DATABASE high_level_business CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Appliquer les migrations Drizzle
pnpm db:push
```

### 5. Lancer le serveur de développement

```bash
pnpm dev
```

Le site sera accessible sur **http://localhost:3000**

## 📦 Structure du Projet

```
high-level-business/
├── client/                 # Frontend React + TypeScript
│   └── src/
│       ├── pages/         # Pages (Home.tsx)
│       ├── components/    # Composants réutilisables
│       └── App.tsx        # Routing principal
├── server/                # Backend Node.js + tRPC
│   ├── routers.ts         # Procédures tRPC
│   ├── db.ts              # Helpers base de données
│   └── _core/             # Infrastructure (OAuth, auth, etc.)
├── drizzle/               # Schéma base de données
├── package.json           # Dépendances
└── vite.config.ts         # Configuration Vite
```

## 🔧 Commandes Utiles

```bash
# Développement
pnpm dev              # Lancer le serveur de dev

# Build
pnpm build            # Compiler pour production
pnpm preview          # Prévisualiser le build

# Base de données
pnpm db:push          # Appliquer les migrations
pnpm db:studio        # Ouvrir l'interface Drizzle Studio

# Tests
pnpm test             # Lancer les tests vitest
pnpm test:ui          # Interface visuelle des tests

# Linting
pnpm lint             # Vérifier le code
pnpm format           # Formater le code
```

## 🌐 Déploiement

### Sur Vercel (Frontend) + Railway (Backend)

1. **Frontend (Vercel)** :
   - Connecter le repo GitHub à Vercel
   - Variables d'env : `VITE_APP_ID`, `VITE_STRIPE_PUBLISHABLE_KEY`, etc.

2. **Backend (Railway)** :
   - Créer un projet Railway
   - Ajouter une base de données MySQL
   - Variables d'env : `DATABASE_URL`, `JWT_SECRET`, etc.
   - Déployer avec `pnpm build && pnpm start`

### Sur un serveur VPS (Debian/Ubuntu)

```bash
# 1. Installer Node.js et pnpm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
npm install -g pnpm

# 2. Cloner et installer
git clone <repo> high-level-business
cd high-level-business
pnpm install

# 3. Configurer les variables d'env
nano .env.local

# 4. Créer la base de données MySQL
mysql -u root -p < database-setup.sql

# 5. Lancer avec PM2
pnpm add -g pm2
pm2 start "pnpm dev" --name "high-level-business"
pm2 save
pm2 startup
```

## 🐛 Dépannage

### Erreur : "Cannot find module 'drizzle-orm'"
```bash
pnpm install
```

### Erreur : "Database connection failed"
- Vérifier que MySQL est en cours d'exécution
- Vérifier la variable `DATABASE_URL` dans `.env.local`
- Vérifier les identifiants MySQL

### Erreur : "Port 3000 already in use"
```bash
# Tuer le processus sur le port 3000
lsof -ti:3000 | xargs kill -9

# Ou utiliser un autre port
PORT=3001 pnpm dev
```

## 📝 Notes Importantes

- **Design Uniquement** : Le site fonctionne actuellement en mode design statique. Les features backend (masterclass, rendez-vous, etc.) peuvent être ajoutées progressivement.
- **Sauvegardes** : Faire des backups réguliers de la base de données MySQL
- **SSL** : Pour la production, configurer HTTPS avec Let's Encrypt

## 📞 Support

Pour les questions ou problèmes, consulter :
- Documentation Drizzle : https://orm.drizzle.team
- Documentation tRPC : https://trpc.io
- Documentation Vite : https://vitejs.dev

---

**Version** : 1.0.0 (Design Uniquement)  
**Dernière mise à jour** : 2 janvier 2026
