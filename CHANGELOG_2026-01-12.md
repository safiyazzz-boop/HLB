# Changelog - 12 Janvier 2026

## Résumé des modifications

Ce document récapitule toutes les modifications apportées au projet High Level Business.

---

## 1. Section Ebook sur le site public

### Nouveau design
- **Structure en 2 colonnes** sur fond vert
- **Colonne gauche** : Texte d'introduction
  - Titre : "Ressources pour élargir le champ des décisions"
  - Texte explicatif sur les ebooks disponibles
- **Colonne droite** : Encart blanc avec l'ebook
  - Design avec coins arrondis et ombre
  - Texte tronqué au 2ème paragraphe
  - Bouton "Lire la suite" pour voir le reste
  - Bouton "Télécharger l'ebook"

### Fichier modifié
- `client/src/pages/Home.tsx` (lignes 374-446)

---

## 2. Rappels automatiques Masterclass (J-1 et H-1)

### Fonctionnalités
- **Rappel J-1** : Email envoyé 24h avant la masterclass
- **Rappel H-1** : Email envoyé 1h avant la masterclass
- Emails avec design professionnel incluant :
  - Informations de la masterclass
  - Lien Teams (si disponible)
  - Conseils pour la session

### Fichiers créés
- `server/services/reminderService.ts` - Service de rappels
- `server/cron/reminderCron.ts` - Script cron pour exécution automatique

### Configuration cron recommandée
```bash
# Toutes les heures
0 * * * * cd /path/to/project && node dist/cron/reminderCron.js >> /var/log/reminders.log 2>&1
```

---

## 3. Reporting mensuel et export personnalisé

### Fonctionnalités
- **Rapport automatique** le 1er de chaque mois
- **Export à la demande** selon une période choisie
- Données incluses :
  - Revenu global et par type de produit
  - Nombre d'inscrits par masterclass
  - Téléchargements ebook avec répartition par source

### Fichiers créés
- `server/services/reportingService.ts` - Service de reporting
- `server/cron/monthlyReportCron.ts` - Script cron pour rapport mensuel
- `client/src/pages/AdminReporting.tsx` - Interface admin

### Configuration cron recommandée
```bash
# Le 1er de chaque mois à 9h
0 9 1 * * cd /path/to/project && node dist/cron/monthlyReportCron.js >> /var/log/monthly-report.log 2>&1
```

### Accès
- URL : `/admin/reporting`
- Menu : "Reporting" dans la sidebar admin

---

## 4. Duplication de Masterclass

### Fonctionnalités
- Bouton de duplication (icône violet) sur chaque masterclass
- La copie est créée avec :
  - Titre original + " (copie)"
  - Date décalée de 7 jours
  - Lien Teams vide
  - Non visible par défaut

### Fichiers modifiés
- `server/api/routers/admin.ts` - Endpoint `duplicateMasterclass`
- `client/src/pages/AdminMasterclass.tsx` - Bouton et handler

---

## 5. Email groupé aux inscrits

### Fonctionnalités
- Bouton email (icône vert) sur chaque masterclass
- Modal pour composer l'email :
  - Objet personnalisé
  - Message personnalisé
  - Lien Teams automatiquement inclus

### Fichiers modifiés
- `server/api/routers/admin.ts` - Endpoint `sendBulkEmail`
- `client/src/pages/AdminMasterclass.tsx` - Modal et handler

---

## 6. Modifications de la navigation admin

### Menu sidebar
Ajout de l'entrée "Reporting" avec l'icône FileBarChart

### Fichiers modifiés
- `client/src/components/AdminLayout.tsx`
- `client/src/App.tsx`

---

## Fichiers créés

| Fichier | Description |
|---------|-------------|
| `server/services/reminderService.ts` | Service de rappels automatiques |
| `server/services/reportingService.ts` | Service de reporting |
| `server/cron/reminderCron.ts` | Script cron pour rappels |
| `server/cron/monthlyReportCron.ts` | Script cron pour rapport mensuel |
| `client/src/pages/AdminReporting.tsx` | Page admin de reporting |

## Fichiers modifiés

| Fichier | Modifications |
|---------|---------------|
| `client/src/pages/Home.tsx` | Nouveau design section Ebook |
| `client/src/pages/AdminMasterclass.tsx` | Duplication + Email groupé |
| `client/src/components/AdminLayout.tsx` | Menu Reporting |
| `client/src/App.tsx` | Route Reporting |
| `server/api/routers/admin.ts` | Nouveaux endpoints |

---

## Déploiement

Pour déployer ces modifications :

1. **Build du projet**
   ```bash
   npm run build
   ```

2. **Configuration des crons** (sur le serveur de production)
   ```bash
   # Éditer le crontab
   crontab -e
   
   # Ajouter les lignes
   0 * * * * cd /path/to/project && node dist/cron/reminderCron.js >> /var/log/reminders.log 2>&1
   0 9 1 * * cd /path/to/project && node dist/cron/monthlyReportCron.js >> /var/log/monthly-report.log 2>&1
   ```

3. **Redémarrer le serveur**
   ```bash
   pm2 restart high-level-business
   ```

---

## Notes importantes

- Les rappels sont envoyés via Brevo (API déjà configurée)
- Le rapport mensuel est envoyé à l'email admin configuré dans `.env`
- La duplication crée une masterclass non visible par défaut (à activer manuellement)
