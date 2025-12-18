# High Level Business - TODO

## Features
- [x] Schema de base de donnees pour les inscriptions aux masterclass
- [x] Schema de base de donnees pour les rendez-vous prives
- [x] Schema pour les paiements Stripe des masterclass
- [x] Page d'accueil avec presentation de l'entreprise
- [x] Section services (optimisation fiscale, financement prive, levee de fonds)
- [x] Section masterclass avec calendrier et formulaire d'inscription
- [x] Section rendez-vous prives avec formulaire de prise de rendez-vous
- [x] Page a propos avec presentation personnelle
- [x] Integration du logo et des couleurs de la charte graphique
- [x] Formulaire d'inscription aux masterclass (frontend + backend)
- [x] Formulaire de rendez-vous prive (frontend + backend)
- [x] Systeme de paiement Stripe pour les masterclass (39 euros)
- [x] Notification au proprietaire pour les nouvelles inscriptions/rendez-vous
- [x] Responsive design et optimisation mobile
- [x] Tests unitaires pour les procedures tRPC (7 tests passes)
- [x] Donnees des 3 masterclass inserees en base de donnees
- [x] Section FAQ avec questions/reponses
- [x] Section Ressources avec lien vers ebook


## Bugs et corrections à faire
- [ ] Copier le nouveau logo long dans public/
- [ ] Copier le favicon dans public/
- [ ] Mettre à jour le logo dans le header du site
- [ ] Augmenter la taille du texte du menu
- [ ] Remplacer la photo de la femme par la nouvelle image
- [ ] Ajouter le favicon au fichier index.html
- [x] Corriger le flux ebook (inscription newsletter → page de remerciement)
- [ ] Intégrer Calendly pour les rendez-vous (remplacer le modal de paiement)
- [ ] Fixer le popup "Prendre rendez-vous" (scroll/hauteur)
- [ ] Implémenter le flux Calendly → Paiement Stripe → Confirmation email
- [ ] Ajouter la réponse FAQ "Puis-je imprimer l'ebook ?"
- [ ] Corriger l'ancre "Découvrir les masterclass" → section Masterclass
- [ ] Rendre le site responsive design (mobile)
- [ ] Ajouter le téléphone dans un encadré avec lien WhatsApp
- [ ] Augmenter la taille du téléphone dans le menu
- [ ] Restructurer "Qui suis-je" : 2/3 texte + 1/3 encadré bleu
- [ ] Centrer les sous-titres "Mes services" et "Masterclass à venir" en pleine largeur
- [ ] Restructurer le footer avec logo + sous-titre
- [ ] Augmenter la taille des titres "Contact" et "Navigation" dans le footer
- [ ] Ajouter "Mentions légales" dans la section Navigation du footer
- [ ] Réduire la taille du texte "Ce que nous acceptons..." en plus petit
- [ ] Changer la TVA de 20% à 8,5%
- [ ] Améliorer la mise en forme du message de confirmation "Contact"
- [ ] Tester sur mobile (responsive)
- [ ] Tester le flux Calendly + Paiement
- [ ] Tester le flux ebook
- [ ] Tester tous les liens et ancres

## Phase 2 - Intégration Calendly et flux complet
- [x] Intégrer Calendly en iframe dans la modal de réservation
- [x] Implémenter le flux Calendly → Paiement Stripe avec gestion d'état
- [x] Créer endpoint de confirmation email avec Teams + .ics
- [x] Intégrer mise à jour Calendly avec lien Teams après paiement
- [x] Corriger la TVA à 8,5% dans tous les calculs de prix
- [x] Tester le flux complet Calendly → Paiement → Confirmation


## Phase 3 - Intégration API Calendly
- [x] Demander et configurer la clé API Calendly
- [x] Créer l'endpoint pour mettre à jour les événements Calendly
- [x] Intégrer la mise à jour Calendly dans le flux de confirmation email
- [x] Tester l'intégration Calendly


## Phase 4 - Webhook Stripe, Emails HTML, Rappels et Annulations
- [x] Créer les templates d'emails HTML harmonisés au design
- [x] Configurer le webhook Stripe et l'endpoint /api/webhooks/stripe
- [x] Implémenter le système de rappel email 24h avant le rendez-vous
- [x] Implémenter la gestion des annulations avec synchronisation Calendly


## Phase 5 - Mise à jour du HERO
- [x] Mettre à jour le texte H1 du HERO
- [x] Mettre à jour le sous-titre du HERO


## Phase 9 - Corrections Mobile et Ebook-Thank-You
- [x] Centrer tous les boutons sur mobile
- [x] Restaurer le footer avec logo centré sur mobile
- [x] Corriger la page ebook-thank-you avec le même logo que le header
- [x] Appliquer le même footer sur la page ebook-thank-you

## Phase 10 - Dashboard Admin Complet
- [x] Ajouter toutes les métriques (ebook downloads/opens, masterclass registrations, conversion rates, revenue, appointments, newsletter subscriptions, time on site)
- [x] Créer les graphiques pour chaque métrique
- [x] Ajouter les rapports PDF mensuels
- [x] Ajouter les rapports personnalisés avec graphiques d'évolution

## Phase 11 - Page de Login Admin
- [x] Créer la page d'authentification avec formulaire de connexion
- [x] Intégrer le système de login avec Admin_HLB
- [x] Ajouter la sécurité et la gestion des sessions

## Phase 12 - Systeme de Feedback
- [x] Ajouter le systeme de notation par etoiles (1-5) sur ebook-thank-you
- [x] Ajouter le champ de commentaire
- [ ] Enregistrer les feedbacks en base de donnees
- [ ] Afficher les feedbacks dans le dashboard admin

## Phase 13 - Optimisation Core Web Vitals
- [x] Analyser les Core Web Vitals du site
- [x] Optimiser les images (compression, format WebP)
- [x] Proposer des optimisations concretes
- [x] Implémenter les optimisations (conversion WebP, width/height, lazy loading)
- [x] Créer les images WebP (89% réduction globale)
- [x] Ajouter les attributs width/height pour éviter CLS
- [x] Implémenter les fallbacks PNG avec <picture>
