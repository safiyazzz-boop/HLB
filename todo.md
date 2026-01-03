# High Level Business - TODO

## Plan de développement - Version propre

### Étape 1 : Système de réservation de RDV (CalendarModal)
- [ ] Générer les créneaux 2026 dans la base de données
- [ ] Créer les procédures tRPC (getAvailableSlots, bookAppointment)
- [ ] Créer le composant CalendarModal
- [ ] Intégrer le modal dans Home.tsx
- [ ] Implémenter l'envoi d'email de notification
- [ ] Tester le flux complet

### Étape 2 : Téléchargement Ebook gratuit
- [ ] Créer la table ebook_downloads dans le schéma
- [ ] Créer les procédures tRPC (downloadEbook)
- [ ] Créer le composant modal téléchargement
- [ ] Intégrer dans Home.tsx
- [ ] Implémenter l'envoi d'email avec lien de téléchargement
- [ ] Tester le flux complet

### Étape 3 : Inscription Masterclass (sans paiement)
- [ ] Créer la table masterclass_registrations dans le schéma
- [ ] Créer les procédures tRPC (registerMasterclass)
- [ ] Créer le composant modal inscription
- [ ] Intégrer dans Home.tsx
- [ ] Implémenter l'envoi d'email de confirmation
- [ ] Tester le flux complet

### Étape 4 : Formulaire Contact
- [ ] Créer la table contact_messages dans le schéma
- [ ] Créer les procédures tRPC (submitContact)
- [ ] Créer le composant modal contact
- [ ] Intégrer dans Home.tsx
- [ ] Implémenter l'envoi d'email de notification
- [ ] Tester le flux complet

### Étape 5 : Newsletter
- [ ] Créer la table newsletter_subscribers dans le schéma
- [ ] Créer les procédures tRPC (subscribeNewsletter)
- [ ] Intégrer dans Home.tsx (footer)
- [ ] Implémenter l'envoi d'email de bienvenue
- [ ] Tester le flux complet

### Étape 6 : Tableau de bord admin
- [ ] Créer la page Admin avec authentification
- [ ] Afficher les statistiques (réservations, inscriptions, etc.)
- [ ] Gérer les réservations RDV
- [ ] Gérer les inscriptions masterclass
- [ ] Gérer les messages de contact
- [ ] Gérer les subscribers newsletter
- [ ] Tester le flux complet

## État actuel
- ✅ Base de données nettoyée (3 tables : users, appointmentSlots, appointments)
- ✅ Schéma Drizzle propre
- ✅ Routers tRPC minimaux
- ✅ Home.tsx avec design complet
- ❌ Aucun backend implémenté (à faire étape par étape)
