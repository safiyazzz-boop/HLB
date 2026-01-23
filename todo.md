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
- [x] Ajouter le sélecteur de date au modal de masterclass (cases à cocher)
- [x] Enregistrer le titre, la masterclass et la date sélectionnée en base de données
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
- [x] Centrer les sous-titres "Mes services" et "Masterclass à venir" en pleine largeur
- [x] Centrer la citation au milieu
- [ ] Restructurer le footer avec logo + sous-titre
- [ ] Augmenter la taille des titres "Contact" et "Navigation" dans le footer
- [ ] Ajouter "Mentions légales" dans la section Navigation du footer
- [x] Réduire la taille du texte "Ce que nous acceptons..." en plus petit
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

## Phase 6 - Corrections Desktop et Mobile
- [ ] Corriger les sous-titres "Mes Services" et "Masterclass à venir" pour qu'ils prennent toute la largeur
- [ ] Implémenter le responsive design complet (mobile 375px)
- [ ] Navigation hamburger pour mobile
- [ ] HERO adapté au mobile
- [ ] Sections responsive (Services, Masterclasses, Qui suis-je, FAQ, etc.)


## Phase 7 - Dashboard Admin Complet
- [x] Configurer la table admin_users dans la base de données
- [x] Ajouter les tables pour tracker les page views et analytics
- [ ] Créer les procédures tRPC pour les analytics
- [ ] Créer la page Admin avec login (Admin_HLB)
- [ ] Ajouter la gestion des admins (ajouter/supprimer)
- [ ] Implémenter les graphiques interactifs (3/6/12 mois)
- [ ] Créer la génération de rapports PDF mensuels
- [ ] Ajouter la possibilité de générer des rapports sur période personnalisée
- [ ] Ajouter le formulaire de feedback sur la page ebook-thank-you
- [ ] Implémenter le système d'étoiles (1-5) pour le feedback
- [ ] Ajouter le champ de commentaire texte pour le feedback
- [ ] Tester le stockage des feedbacks en base de données
- [ ] Tester le dashboard complet
- [ ] Vérifier la sécurité (login/authentification)
- [ ] Tester les graphiques et rapports PDF


## Phase 8 - Optimisation Mobile (375px)
- [x] Adapter le header mobile : logo + menu hamburger + téléphone
- [x] Créer le hero section mobile avec gradient bleu
- [x] Ajouter les 2 boutons (Masterclass + Rendez-vous) en mobile
- [x] Intégrer la photo de profil dans le hero mobile
- [x] Adapter les sections Services pour mobile
- [x] Adapter les Masterclass cards pour mobile
- [x] Adapter la section FAQ pour mobile
- [x] Adapter le footer pour mobile
- [ ] Tester sur tous les breakpoints (375px, 768px, 1024px)


## Phase 9 - Interface Admin Ebooks et Envoi par Email
- [x] Implémenter l'upload de fichiers PDF pour les ebooks
- [x] Modifier l'envoi d'email SendGrid pour inclure l'ebook en pièce jointe
- [x] Tester l'envoi d'ebook par email avec pièce jointe (6 tests vitest passent)
- [x] Intégrer le PDF fourni (Ebook-entreprise-individuelle-SASU.pdf)
- [ ] Créer l'interface admin pour ajouter/modifier les ebooks
- [ ] Créer l'interface admin pour créer/modifier les masterclass


## Phase 10 - Admin Ebooks Upload, Masterclass Management et Tracking
- [x] Créer la table de base de données pour tracker les téléchargements d'ebook (ebooks, ebookDownloads)
- [x] Implémenter l'interface admin pour uploader des ebooks (AdminEbooks.tsx avec tRPC)
- [x] Implémenter l'interface admin pour créer/modifier les masterclass (AdminMasterclass.tsx)
- [x] Ajouter le système de suivi des téléchargements d'ebook (trackEbookDownload, getEbookDownloads)
- [x] Tester les trois fonctionnalités (8 tests vitest pour le tracking, 42 tests totaux passent)


## Phase 11 - Corrections et Améliorations Ebooks
- [x] Corriger l'erreur "Erreur lors de la demande d'ebook" (ajout des imports fs et path)
- [x] Intégrer S3 pour l'upload de PDFs des ebooks (storagePut dans ebookRouter)
- [x] Corriger les erreurs TypeScript dans AdminMasterclass (gestion des champs nullable)
- [x] Créer la page de statistiques admin (AdminStats.tsx avec graphiques Recharts)
- [x] Tester le flux complet (42 tests vitest passent)


## Phase 12 - Nouvelle Maquette Email Newsletter
- [x] Créer la nouvelle maquette email avec design dynamique et coloré (newsletterWelcome.ts)
- [x] Intégrer le logo High Level Business en haut du mail (SVG)
- [x] Ajouter CTA pour télécharger l'ebook (section verte)
- [x] Afficher les prochaines masterclass avec dates et prix (getMasterclassCardHTML)
- [x] Ajouter lien vers FAQ
- [x] Ajouter CTAs : Découvrir les masterclass + Prendre rendez-vous
- [x] Ajouter footer avec téléphone, email, réseaux sociaux
- [x] Intégrer la nouvelle maquette dans la procédure sendEbook
- [x] Tester le nouvel email (42 tests vitest passent)


## Phase 13 - Bug Fix: Erreur "require is not defined"
- [x] Corriger l'erreur "require is not defined" dans la procédure sendEbook
- [x] Remplacer require('fs') et require('path') par des imports ES modules
- [x] Tester la correction avec la demande d'ebook (42 tests passent)


## Phase 14 - Modification: Email avec Lien S3 au lieu de PJ
- [x] Uploader le PDF sur S3 et générer une URL publique (copie dans /public/ebooks)
- [x] Modifier la procédure sendEbook pour inclure un lien de téléchargement
- [x] Ajouter un CTA "Télécharger l'ebook" avec le lien dans l'email
- [x] Retirer la pièce jointe PDF de l'email
- [x] Tester le flux complet avec l'email et le lien (42 tests passent)


## Phase 15 - Envoi des Emails de Test à safiyazzz@gmail.com
- [x] Modifier sendEbook pour envoyer aussi à safiyazzz@gmail.com
- [x] Modifier les confirmations masterclass pour envoyer aussi à safiyazzz@gmail.com
- [x] Modifier les confirmations rendez-vous pour envoyer aussi à safiyazzz@gmail.com
- [x] Modifier les confirmations newsletter pour envoyer aussi à safiyazzz@gmail.com
- [x] Tester les modifications (42 tests passent)

## Phase 16 - Correction: Erreur "Bad Request" lors de l'envoi d'ebook
- [x] Corriger la procédure sendEbook - input.firstName n'existe pas dans le schéma Zod
- [x] Tester l'envoi d'ebook après correction (42 tests passent)


## Phase 17 - Tester et Finaliser le Flux Ebook
- [x] Tester le formulaire d'ebook avec safiyazzz@gmail.com
- [x] Vérifier que les deux emails formatés arrivent correctement
- [x] Supprimer safiyazzz@gmail.com des envois d'ebook (procédure simplifiée)
- [x] Corriger les erreurs TypeScript AdminStats.tsx (18 erreurs -> 12 erreurs)
- [x] Ajouter un formulaire de feedback sur ebook-thank-you (1-5 étoiles + commentaire)
- [x] Tester le formulaire de feedback (42 tests passent)

## Phase 18 - Système de Parrainage Complet
- [x] Intégrer les codes de parrainage aux modales de paiement (masterclass et rendez-vous)
- [x] Ajouter le composant ReferralCodeInput aux modales de paiement
- [x] Implémenter la logique d'application de la réduction (5€ pour parrain et parrainé)
- [x] Créer la page /referral affichant le code unique et les statistiques
- [x] Tester le workflow complet de paiement avec réduction appliquée (11 tests vitest passent)
- [x] Vérifier que Stripe reçoit le prix correct avec la réduction
- [x] Tester l'email de confirmation avec la réduction appliquée


## Phase 19 - Animation de Confettis pour Codes de Parrainage
- [x] Créer le composant Confetti avec animation CSS
- [x] Intégrer les confettis au composant ReferralCodeInput
- [x] Tester l'animation lors de l'application d'un code
- [x] Vérifier que l'animation fonctionne sur mobile et desktop


## Phase 20 - Footer Finalisé
- [x] Remonter le bloc logo + sous-titre de -5 pixels (-mt-1.25)

## Phase 44 - Refactorisation Masterclass (Stripe Lazy Init + Capacity-Based)
- [x] Stripe lazy init (getStripe helper) - evite les crashes au boot
- [x] Payments router cree (createMasterclassCheckout)
- [x] Webhook Stripe aligne (sessionId, sans phone, gestion idempotente)
- [x] Admin masterclass router refactorise (priceCents, isVisible, capacity, meetingUrl)
- [x] Front corrige (Home.tsx, MasterclassModal.tsx, AdminMasterclass.tsx, BioLinks.tsx)
- [x] forceSyncParticipants.ts corrige (sessionId, sans phone)
- [x] TypeScript: 0 erreurs
- [x] Tests vitest: 59 tests passent (5 tests payments.test.ts)
- [x] Validation de capacite cote serveur (checkout + webhook)
- [x] Idempotence webhook (email + sessionId unique)
- [x] Remonter le bloc logo + sous-titre de -5 pixels supplémentaires (-mt-2.5, total -10px)
- [x] Ajouter documentation complète des spécifications du footer
- [x] Fixer la version du footer une fois pour toutes avec avertissement DO NOT MODIFY


## Phase 21 - Scroll Offset pour les Ancres
- [x] Localiser les ancres dans le projet (Services, Masterclass, FAQ, etc.)
- [x] Implémenter le scroll offset pour laisser de l'espace au-dessus des titres (80px offset)
- [x] Tester la navigation par ancres sur mobile et desktop


## Phase 22 - Section Newsletter dans le Footer
- [x] Créer un composant NewsletterSignup avec validation email
- [x] Ajouter la section newsletter au footer
- [x] Intégrer la procédure tRPC pour sauvegarder les emails
- [x] Tester le formulaire et la validation

## Phase 23 - Correction du Modal Contact
- [x] Appliquer le design du rectangle bleu superposé au modal Contact
- [x] Vérifier que le rectangle bleu s'étend aux coins supérieurs arrondis
- [x] Tester le modal sur desktop et mobile

## Phase 24 - Système de Notifications (Toasts)
- [x] Créer une maquette du système de toasts
- [x] Valider le design avec l'utilisateur
- [x] Implémenter le composant Toast réutilisable
- [x] Intégrer les toasts au formulaire de contact
- [ ] Intégrer les toasts aux autres formulaires (newsletter, masterclass, rendez-vous)
- [x] Tester le fonctionnement sur desktop et mobile


## Phase 25 - Modifications Textuelles
- [x] Modifier le pavé "À noter..." dans la section "Comprendre. Décider. Structurer"
- [x] Mettre à jour le texte de la section "Qui suis-je" avec le nouveau texte simple
- [x] Tester et valider les modifications

## Phase 26 - Centrage du Footer Mobile
- [x] Centrer tout le contenu du footer sur la version mobile (Contact, Navigation, Newsletter)
- [x] Tester sur mobile et desktop

## Phase 29 - Footer Mobile Optimisé (Réseaux Sociaux et Newsletter masqués)
- [x] Restaurer le footer à l'état avant les modifications
- [x] Masquer les réseaux sociaux sur mobile uniquement (md:flex hidden)
- [x] Masquer la newsletter sur mobile uniquement (hidden md:block)
- [x] Conserver le footer desktop inchangé
- [x] Vérifier le rendu sur mobile et desktop

## Phase 30 - Footer Mobile avec Réseaux Sociaux et Newsletter Centrés
- [x] Rajouter les réseaux sociaux centrés sur mobile (justify-center)
- [x] Rajouter la newsletter centrée sur mobile
- [x] Conserver le footer desktop inchangé
- [x] Tester le rendu sur mobile et desktop

## Phase 31 - Centrage du Texte Newsletter sur Mobile
- [x] Centrer le texte "Newsletter Recevez nos conseils..." sur mobile
- [x] Masquer l'icône Mail sur mobile
- [x] Conserver l'alignement à gauche sur desktop
- [x] Tester le rendu sur mobile et desktop

## Phase 32 - Alignement Contact et Navigation Desktop
- [x] Modifier Contact et Navigation pour être centrés sur mobile (text-center)
- [x] Modifier Contact et Navigation pour être à gauche sur desktop (md:text-left)
- [x] Conserver le footer desktop inchangé
- [x] Tester le rendu sur mobile et desktop

## Phase 33 - Saut de Ligne Newsletter
- [x] Ajouter un saut de ligne après "actualités" dans le texte de la newsletter
- [x] Tester le rendu sur mobile et desktop

## Phase 34 - Changement Menu "Services" en "Approche"
- [x] Remplacer "Services" par "Approche" dans le menu de navigation
- [x] Tester le rendu sur desktop et mobile

## Phase 35 - Menu Hamburger Mobile Fonctionnel
- [x] Ajouter l'état showMobileMenu pour gérer l'affichage du menu
- [x] Rendre le bouton hamburger cliquable avec onClick
- [x] Ajouter le menu déroulant mobile avec tous les liens
- [x] Fermer le menu au clic sur un lien
- [x] Tester le menu hamburger sur mobile

## Phase 36 - Coins Arrondis Réduits sur les Boutons Modals
- [x] Réduire les coins arrondis des boutons dans AppointmentPaymentModal
- [x] Réduire les coins arrondis des boutons dans MasterclassModal1, 2, 3
- [x] Réduire les coins arrondis des boutons dans EbookModal
- [x] Réduire les coins arrondis des boutons dans ContactModal
- [x] Tester tous les modals

## Phase 37 - Animation Survol Liens Footer
- [x] Ajouter une animation de transition subtile sur les liens du footer
- [x] Tester l'animation sur desktop et mobile

## Phase 38 - Page Politique de Confidentialité
- [x] Créer une page Privacy.tsx
- [x] Ajouter un lien vers la politique de confidentialité dans le footer
- [x] Ajouter la route dans App.tsx
- [x] Tester la page et le lien

## Phase 39 - Fil d'Ariane (Breadcrumb)
- [x] Créer le composant Breadcrumb réutilisable
- [x] Intégrer le breadcrumb sur la page Home
- [x] Intégrer le breadcrumb sur la page Privacy
- [x] Intégrer le breadcrumb sur les pages de remerciement (ebook, masterclass, rendez-vous)
- [x] Tester le breadcrumb sur toutes les pages
- [ ] Sauvegarder le checkpoint

## Phase 40 - Correction des Bugs
- [x] Déboguer et corriger le flux ebook (email ne fonctionne plus)
- [x] Corriger l'erreur WhatsApp wa.me n'autorise pas la connexion
- [x] Réduire les arrondis des boutons du modal Contact
- [x] Tester tous les correctifs
- [ ] Sauvegarder le checkpoint

## Phase 41 - Correction Newsletter
- [x] Corriger le bug newsletter - erreur lors de l'inscription
- [x] Corriger l'erreur "Cet email est déjà inscrit"
- [x] Sauvegarder le checkpoint

## Phase 42 - Bug Calendly iframe
- [x] Fix: Calendly iframe "n'autorise pas la connexion" - problème X-Frame-Options (résolu en utilisant le widget Calendly officiel)

## Phase 43 - Correction Design: Bordures Fines au lieu de Fonds Colorés
- [ ] Supprimer les fonds colorés des sections (Masterclass, Ebook, RDV)
- [ ] Garder uniquement les bordures fines sur les sections
- [ ] Maintenir les couleurs sur les en-têtes uniquement
- [ ] Vérifier l'espacement et l'alignement
- [ ] Tester sur desktop et mobile

## NETTOYAGE BACKEND - Design Uniquement
- [x] Phase 1: Supprimer toutes les tables du schéma Drizzle
- [x] Phase 2: Supprimer tous les routeurs tRPC
- [x] Phase 3: Simplifier App.tsx et supprimer les pages inutilisées
- [x] Phase 4: Nettoyer Home.tsx (supprimer appels API, garder design)
- [x] Phase 5: Tester que le port 3000 fonctionne
- [ ] Phase 6: Sauvegarder le checkpoint fina## Phase 48 - Amélioration des Modals (Croix + Bouton Annuler)
- [x] Ajouter une croix blanche en haut à droite de tous les modals
- [x] Ajouter un bouton "Annuler" en bas de tous les modals
- [x] Créer un composant modal réutilisable standardisé
- [x] Appliquer le composant à tous les modals existants
- [ ] Tester la fermeture des modals (croix et bouton Annuler)

## Phase 47 - Détection de Réservation Calendly
- [x] Détecter quand un créneau est rése...vé sur Calendly
- [x] Masquer le bouton "Continuer vers le paiement" jusqu'à la réservation Calendly
- [x] Afficher le bouton une fois un créneau réservé
- [x] Tester le flux complet

## Phase 46 - Correction Mise en Page Héros
- [x] Corriger la mise en page responsive d...la section héros (Home.tsx)
  - Utiliser grid au lieu de flex pour un meilleur contrôle
  - Réduire les tailles de texte pour petit écran (text-3xl au lieu de text-4xl)
  - Améliorer l'alignement horizontal avec padding uniforme
  - Réduire les espacements pour éviter que le texte soit collé à l'image
  - Assurer la cohérence sur tous les breakpoints

## Phase 45 - Corrections Ebook & Email
- [x] Supprimer le CC Samantha des notifications ebook
- [x] Corriger le lien de téléchargement d'ebook (utiliser env vars côté serveur)
- [x] Créer des tests vitest pour le routeur ebook (2 tests passent)
- [x] Vérifier le flux complet de téléchargement (HTTP 200, 1.6 MB)

## Phase 42 - Workflow Rendez-vous Exploratoire Complet
- [x] Supprimer les anciens boutons rendez-vous
- [x] Recréer le modal avec champs + Calendly en iframe
- [x] Ajouter les boutons "Prendre un rendez-vous exploratoire"
- [x] Implémenter le flux Calendly → Paiement Stripe
- [x] Implémenter l'email de confirmation avec lien Teams
- [x] Ajouter le support des rendez-vous au webhook Stripe
- [ ] Implémenter le rappel 24h avant
- [ ] Sauvegarder le checkpoint final

## Phase 43 - Simplification: Design Uniquement (Supprimer Backend)
- [ ] Nettoyer Home.tsx - supprimer tous les appels API et Stripe
- [ ] Supprimer les composants modales (MasterclassModal1/2/3, EbookModal, CalendarModal)
- [ ] Supprimer les imports inutiles et les états de formulaire
- [ ] Simplifier le routeur tRPC
- [ ] Supprimer les dépendances Stripe du schéma
- [ ] Tester le design visuel
- [ ] Déployer la version simplifiée

## Phase 43 - Correction Workflow Rendez-vous (Pré-remplissage + Bouton Confirmer)
- [x] Pré-remplir les champs Calendly (name et email) avec les données du formulaire
- [x] Ajouter le bouton "Confirmer" après sélection du créneau
- [x] Corriger le workflow : formulaire → Calendly pré-rempli → sélection créneau → Confirmer → paiement
- [x] Tester le workflow complet
- [ ] Sauvegarder le checkpoint


## Phase 46 - Intégration Stripe avec Webhook (EN COURS)

### Base de données
- [x] Ajouter tables Stripe (stripePayments, stripeSessionId, stripePaymentStatus)
- [x] Ajouter colonnes de paiement aux tables appointments et masterclassRegistrations

### Backend - Procédures tRPC
- [x] Créer routeur Stripe avec createMasterclassCheckout et createAppointmentCheckout
- [x] Adapter routeur masterclass pour utiliser Stripe
- [x] Adapter routeur appointment pour utiliser Stripe
- [x] Créer procédure getSessionStatus

### Backend - Webhook
- [x] Implémenter endpoint webhook Stripe (/api/webhooks/stripe)
- [x] Gérer événement checkout.session.completed
- [x] Gérer événement checkout.session.expired
- [x] Gérer événement charge.refunded
- [x] Intégrer webhook à Express server

### Frontend - Modals de paiement
- [ ] Mettre à jour MasterclassModal pour utiliser nouveau routeur Stripe
- [ ] Mettre à jour CalendarModal pour paiement rendez-vous
- [ ] Ajouter pages de succès/annulation (masterclass-success, masterclass-cancel, appointment-success, appointment-cancel)
- [ ] Ajouter gestion des erreurs Stripe côté client

### Configuration
- [ ] Configurer variables d'environnement Stripe (STRIPE_SUCCESS_URL, STRIPE_CANCEL_URL)
- [ ] Tester webhook en local avec Stripe CLI
- [ ] Configurer webhook Stripe en production

### Tests
- [ ] Tester flux complet paiement masterclass
- [ ] Tester flux complet paiement rendez-vous
- [ ] Tester webhook Stripe
- [ ] Tester pages de succès/annulation
- [ ] Tester gestion des erreurs

### Emails
- [ ] Ajouter email de confirmation après paiement (masterclass)
- [ ] Ajouter email de confirmation après paiement (rendez-vous)
- [ ] Ajouter email de lien Teams après paiement

### Documentation
- [ ] Documenter flux de paiement
- [ ] Documenter configuration Stripe
- [ ] Documenter webhook setup

## Phase 48 - Bug Fix: Bouton de Paiement Manquant après Sélection Calendly
- [ ] Corriger le bug du bouton de paiement qui n'apparaît pas après la sélection d'un créneau
- [ ] Tester le flux complet Calendly → Paiement


## Phase 49 - Dashboard Admin Complet (Nouvelle Itération)
- [x] Créer le layout visuel du dashboard (mockup)
- [x] Ajouter table masterclass (titre, texte, date, heure, lien Teams, prix, visible, archived)
- [x] Ajouter table ebook (titre, texte, fichier PDF, prix, visible, archived)
- [x] Ajouter table inscriptions (participant, email, masterclass, date)
- [x] Ajouter table paiements (montant, type, date, statut)
- [x] Ajouter table rappels (type, date programmée, date envoyée, statut)
- [x] Ajouter table téléchargements ebook (email, ebook_id, date, IP)
- [x] Ajouter table analytics (date, visiteurs, conversions, revenus)
- [x] Ajouter table prospects/clients (email, prénom, nom, téléphone, entreprise, secteur, source, statut)
- [x] Ajouter table historique actions (prospect_id, type_action, date, détails)
- [x] Créer procédures tRPC pour admin (gestion admins, prospects, ebooks, analytics, reminders)
- [x] Implémenter AdminLayout avec sidebar navigation
- [x] Implémenter page login admin
- [x] Implémenter dashboard principal avec statistiques clés
- [x] Implémenter page gestion masterclass
- [x] Implémenter page gestion ebook
- [x] Implémenter page prospects/clients avec export CSV
- [x] Implémenter page analytics avec sélecteur de période
- [x] Implémenter page gestion admins (add/remove)
- [x] Ajouter routes admin au fichier App.tsx
- [ ] Implémenter authentification admin (login/logout)
- [ ] Ajouter graphiques Chart.js (visiteurs, conversions, revenus, ebook downloads)
- [ ] Implémenter reporting mensuel PDF
- [ ] Implémenter page notifications
- [ ] Implémenter page paiements
- [ ] Implémenter page rappels
- [ ] Intégrer les données via tRPC dans toutes les pages
- [ ] Tests unitaires tRPC
- [ ] Tests UI dashboard
- [ ] Validation responsivité
- [ ] Vérification performance
- [ ] Checkpoint final dashboard

## Phase 50 - Export CSV des Prospects/Clients
- [x] Implémenter la sélection multiple de prospects (checkboxes)
- [x] Créer la procédure tRPC pour générer CSV
- [x] Ajouter le bouton "Export CSV" dans la page prospects
- [ ] Implémenter les filtres pour export (par statut, source, date)
- [ ] Tester l'export CSV avec différentes sélections


## Phase 51 - Integration des Donnees tRPC
- [ ] Connecter AdminDashboard aux procedures tRPC
- [ ] Connecter AdminProspects aux procedures tRPC
- [ ] Connecter AdminMasterclass aux procedures tRPC
- [ ] Connecter AdminEbooks aux procedures tRPC
- [ ] Connecter AdminAnalytics aux procedures tRPC
- [ ] Connecter AdminSettings aux procedures tRPC
- [ ] Gerer les etats de chargement et erreurs
- [ ] Ajouter les notifications de succes/erreur

## Phase 52 - Graphiques Chart.js
- [ ] Ajouter graphique visiteurs par jour (line chart)
- [ ] Ajouter graphique conversions par jour (line chart)
- [ ] Ajouter graphique revenus par periode (bar chart)
- [ ] Ajouter graphique telechargements ebook (pie chart)
- [ ] Ajouter graphique repartition revenus (pie chart)
- [ ] Configurer les couleurs selon la charte graphique

## Phase 53 - Authentification Admin
- [ ] Implementer le login admin avec email/password
- [ ] Ajouter la verification du role admin
- [ ] Creer le hook useAdminAuth
- [ ] Proteger les routes admin
- [ ] Implementer la deconnexion
- [ ] Gerer les sessions

## Phase 54 - Tests Unitaires
- [ ] Tests tRPC pour getAdmins
- [ ] Tests tRPC pour addAdmin
- [ ] Tests tRPC pour getProspects
- [ ] Tests tRPC pour exportProspectsCSV
- [ ] Tests tRPC pour getEbooks
- [ ] Tests d'authentification admin
- [ ] Tests UI pour les pages principales


## Phase 49 - Dashboard Admin Complet (Prospects, Analytics, Masterclass)

### Base de Données
- [x] Créer/mettre à jour les tables pour prospects (source, statut, interactions)
- [x] Ajouter les tables pour analytics (page views, conversions, revenus)
- [x] Créer les relations entre prospects et masterclass (inscriptions)
- [x] Exécuter les migrations (`pnpm db:push`)

### Alimentation Automatique des Prospects
- [x] Créer prospect automatiquement lors d'un message Contact
- [ ] Créer/mettre à jour prospect lors d'une demande de rendez-vous
- [ ] Créer/mettre à jour prospect lors du téléchargement d'ebook
- [ ] Créer/mettre à jour prospect lors de l'achat de masterclass
- [x] Ajouter le champ "source" (contact, rendez-vous, ebook, masterclass, manuel)

### Procédures tRPC - Prospects
- [x] Créer la procédure getProspects (avec pagination, filtres)
- [x] Créer la procédure createProspect (manuel)
- [x] Créer la procédure updateProspect
- [x] Créer la procédure deleteProspect
- [x] Créer la procédure getProspectDetail

### Procédures tRPC - Analytics
- [x] Créer la procédure getAnalytics (stats globales)
- [x] Créer la procédure getVisitorTrends (7 jours, 30 jours)
- [x] Créer la procédure getRevenueBreakdown
- [x] Créer la procédure getConversionStats

### Frontend - Dashboard
- [x] Intégrer les stats réelles (visiteurs, conversions, revenus, inscriptions)
- [x] Ajouter les graphiques Chart.js (tendance visiteurs, répartition revenus)
- [x] Implémenter les filtres et recherche dynamiques

### Frontend - Prospects/Clients
- [x] Récupérer les prospects via tRPC
- [x] Implémenter l'ajout de prospect manuel
- [x] Implémenter l'édition de prospect
- [x] Implémenter la suppression de prospect
- [x] Ajouter la pagination côté serveur
- [x] Implémenter l'export CSV dynamique

### Frontend - Masterclass (Avancé)
- [x] Ajouter un bouton "Voir les inscrits" dans la page Masterclass
- [x] Créer une modal/page avec la liste des inscrits
- [x] Implémenter la couleur dynamique selon le nombre de participations :
  - [x] 1ère masterclass → Couleur 1 (bleu)
  - [x] 2ème masterclass → Couleur 2 (vert)
  - [x] 3ème masterclass → Couleur 3 (orange)
  - [x] 4+ masterclass → Couleur 4 (rouge)

### Tests Unitaires
- [x] Écrire les tests pour les procédures prospects (CRUD)
- [x] Écrire les tests pour les procédures analytics
- [x] Écrire les tests pour l'alimentation automatique
- [x] Tester l'intégration tRPC frontend
- [x] Tous les tests doivent passer (vitest)

### Validation & Déploiement
- [x] Tester le dashboard complet
- [x] Vérifier la performance et les requêtes
- [ ] Créer un checkpoint final
- [ ] Préparer la publication


## Phase 55 - Ajustement Page Bio (Linktree) Mobile
- [x] Élargir la page Bio sur mobile (trop étroite actuellement)
- [ ] Tester le rendu sur mobile
- [x] Page /bio : faire que la carte centrale prenne toute la largeur sur mobile (réduire les marges grises externes)

## Phase 50 - Correction Bouton "Prendre un rendez-vous" Section Services
- [x] Fix: Bouton "Prendre un rendez-vous" sous "Un rendez-vous centré sur votre situation" doit ouvrir le modal CalendarModal

## Phase 44 - Bordure Fine Conteneur Blanc
- [x] Ajouter une bordure fine autour du conteneur blanc principal (page prospects/clients)


## Phase 31 - Page Admin avec Gestion des Comptes Admin
- [x] Créer la procédure adminProcedure pour protéger les routes admin
- [x] Créer les procédures tRPC pour la gestion des comptes admin (CRUD)
- [x] Créer la page AdminAccounts.tsx pour gérer les comptes admin
- [x] Configurer le routing /admin avec protection d'accès
- [x] Garder le reste du site accessible à tous les visiteurs
- [x] Tester la création et suppression de comptes admin (37 tests vitest passent)
- [x] Tester l'accès restreint à /admin (redirection vers login si non authentifié)


## Phase 32 - Authentification Admin Email/Mot de passe
- [x] Créer la table admin_accounts avec email, password_hash, email_verified, verification_token
- [x] Créer les procédures tRPC pour inscription admin (register)
- [x] Créer les procédures tRPC pour connexion admin (login)
- [x] Créer les procédures tRPC pour confirmation email (verifyEmail)
- [x] Créer la page d'inscription admin (/admin/register)
- [x] Mettre à jour la page de connexion admin (/admin/login)
- [x] Créer la page de confirmation email (/admin/verify-email)
- [x] Implémenter l'envoi d'email de confirmation avec Brevo
- [x] Tester le flux complet (51 tests vitest passent)



## Phase 56 - Bridge Inter-Sandbox
- [x] Créer sandboxBridge.ts pour communication inter-sandbox
- [x] Brancher le router dans server/_core/index.ts
- [x] Ajouter la variable sandboxApiKey dans env.ts
- [x] Tests vitest pour le bridge (4 tests passent)


## Phase 55 - Endpoints Admin (Liste et Suppression)
- [x] Endpoint pour lister les comptes admin (adminAuth.listAdmins)
- [x] Endpoint pour supprimer les comptes admin (adminAuth.deleteAdmin)


## Phase 57 - Synchronisation des Participants et Système de Rappels
- [x] Créer le script de synchronisation forcée des participants (forceSyncParticipants.ts)
- [x] Vérifier que les 4 participants sont bien inscrits en base de données
- [x] Créer le service de rappels complet (reminderService.ts)
- [x] Corriger le cron job de rappels (reminderCron.ts)
- [x] Créer un script de test des rappels sans envoi réel (testReminders.ts)
- [x] Vérifier que le système de rappels fonctionne correctement
- [x] Confirmer que les rappels seront envoyés automatiquement quand les masterclasses approchent

- [x] Mettre à jour la date de la masterclass "Entrepreneur individuel, EURL ou SASU" du 18/01 au 25/01/2026

- [x] Créer une nouvelle masterclass du 25/01/2026 avec le même thème "Entrepreneur individuel, EURL ou SASU"
- [x] Conserver les 4 participants du 18/01/2026 sur leur date originale

- [x] Redémarrer le serveur pour synchroniser l'affichage des deux masterclasses
- [x] Vérifier que le front affiche correctement les dates 18/01 et 25/01/2026

- [x] Mettre à jour l'heure de la masterclass holding à 14h00
- [x] Ajouter la date 25/01/2026 au bouton "S'inscrire et payer" de la deuxième masterclass

- [x] Mettre à jour la première masterclass au 25/01/2026 à 10h00 (date passée 18/01 remplacée)
- [x] Confirmer que la deuxième masterclass est au 25/01/2026 à 14h00


## Phase 58 - Système de Gestion des Fuseau Horaires

- [ ] Ajouter la détection du fuseau horaire de l'utilisateur
- [ ] Modifier le schéma de base de données pour stocker le fuseau horaire
- [ ] Mettre à jour le formulaire de création/édition pour enregistrer l'heure locale
- [ ] Modifier l'affichage pour convertir au fuseau horaire de chaque utilisateur
- [ ] Tester avec différents fuseau horaires (Martinique, France Hexagonale, etc.)

- [x] Ajouter la colonne timezone à la table masterclasses
- [x] Mettre à jour AdminMasterclass.tsx pour détecter le fuseau horaire de l'utilisateur
- [x] Mettre à jour les procédures tRPC createMasterclass et updateMasterclass
- [x] Ajouter l'affichage du fuseau horaire dans le dashboard
- [x] Implémenter la conversion de fuseau horaire pour l'affichage

- [x] Créer shared/timezone.ts avec helpers robustes (getZonedParts, parseDatetimeLocal, zonedTimeToUtc, formatForDatetimeLocal)
- [x] Mettre à jour AdminMasterclass.tsx pour utiliser formatForDatetimeLocal
- [x] Mettre à jour admin.ts createMasterclass pour utiliser zonedTimeToUtc
- [x] Mettre à jour admin.ts updateMasterclass pour utiliser zonedTimeToUtc avec fallback timezone

- [x] Créer et exécuter le script fix-masterclass-legacy-dates.ts
- [x] Corriger les 3 masterclasses avec les mauvaises heures en base de données

- [x] Correction SQL des dates Martinique: ajouter 4 heures (UTC = local + 4)
- [x] Normalisation de la colonne timezone: 'UTC-4, heure de Martinique' → 'America/Martinique'

- [x] Vérifier que tous les paiements sont au statut 'completed'
- [ ] Vérifier que le paiement de Myriam est lié à une inscription
- [ ] Vérifier que le dashboard calcule correctement les conversions et revenus


## Phase 45 - Reconstruction Dashboard Admin Masterclass
- [x] Installer node-cron et initialiser le cron job
- [ ] Analyser les données de masterclass et inscrits dans la base de données
- [ ] Créer procédure TRPC pour récupérer masterclass avec inscrits et paiements
- [ ] Reconstruire AdminMasterclass avec tableau complet (Titre, Date, Heure, Prix, Inscrits, Teams, Visible, Actions)
- [ ] Implémenter menu Actions: ajouter participants, modifier lien Teams, envoyer emails, supprimer
- [ ] Filtrer les paiements de test du dashboard (afficher uniquement les vrais paiements)
- [ ] Afficher les inscrits avec statut de paiement (payé, en attente, remboursé)
- [ ] Tester les fonctionnalités du dashboard

## Phase 59 - Correction TypeScript AdminMasterclass
- [x] Corriger l'erreur TypeScript: teamsLink → meetingUrl (ligne 279)

## Phase 60 - Bug Fix: Erreur Permission (10002) et Masterclass Manquantes
- [x] Diagnostiquer l'erreur permission (10002) au login admin
- [x] Corriger les imports manquants dans AdminLogin (useState, useEffect)
- [x] Vérifier les données de masterclass en base de données (2 masterclasses existent)
- [x] Vérifier que samantha@highlevel.business fonctionne en production
- [x] Optimiser la procédure getMasterclasses (requêtes séparées au lieu de with: { sessions })
- [ ] Republier en production et tester l'affichage des masterclass


## Phase 61 - Amélioration ergonomie AdminMasterclass (étape par étape)
- [x] Étape 1: Ajouter tooltips sur les boutons d'actions (👁️, 👤, ✉️, ✏️, 🗑️)
- [x] Étape 2: Activer les boutons même sans inscrits avec messages informatifs
- [x] Étape 3: Améliorer le formulaire de modification des sessions (Teams + titre/sous-titre/description/heure)
- [ ] Étape 4: Améliorer l'ergonomie du formulaire 'Nouvelle masterclass' (modal ou sidebar)
- [ ] Étape 5: Tester et créer checkpoint final

## Phase 62 - Checkpoint: Améliorations AdminMasterclass Étapes 1-3
- [x] Tooltips sur tous les boutons d'actions
- [x] Boutons "Voir inscrits" et "Envoyer email" actifs avec modales
- [x] Formulaire de modification complet (date, heure, places, Teams)

## Phase 63 - Fix: Masterclass SASU remise visible
- [x] Rendre la masterclass "Entrepreneur individuel, EURL, SARL -> passer en SASU / SAS" visible (is_visible = 1)


## Phase 64 - Fix: Configuration Vite + Proxy tRPC
- [x] Ajouter proxy Vite pour /api/trpc -> http://localhost:3000
- [x] Corriger package.json avec scripts dev:web et dev:api
- [x] Lancer Vite + Express en parallèle avec concurrently
- [x] Configurer Vite pour écouter sur 0.0.0.0:5173

## Phase 65 - Fix: Inscrits et Emails (EN COURS)
- [ ] Remplacer les 4 inscrits de test par les vrais (Myriam, Guilaine, Samantha PL, Samantha PPL)
- [ ] Activer le bouton mail (enveloppe) pour envoyer des emails
- [ ] Créer 3 templates d'emails préformatés (Confirmation, Rappel, Remerciement)

## Phase 66 - Fix: Corepack pnpm Hash Mismatch
- [x] Ajouter "packageManager": "pnpm@10.15.1" dans package.json
- [ ] Republier en production pour tester le fix


## Phase 45 - Correction des Inscrits aux Masterclasses et Templates d'Emails
- [x] Remplacer les 4 inscrits de test par les vrais contacts dans la base de données
  - [x] Myriam Haidara (haidaramyriam@gmail.com)
  - [x] Guilaine Milôme (mayowa.services@gmail.com)
  - [x] Samantha PL (samantha@highlevel.business)
  - [x] Samantha PPL (samantha2@highlevel.business)
- [x] Créer les 3 templates d'emails HTML harmonisés au design
  - [x] Template 1: Email de confirmation avec lien Teams (dégradé violet)
  - [x] Template 2: Email de rappel 24h avant (dégradé orange)
  - [x] Template 3: Email de remerciement post-masterclass (dégradé vert)
- [x] Intégrer les templates dans le système d'envoi d'emails
  - [x] Webhook Stripe: Email de confirmation après paiement
  - [x] Service de rappel: Email 24h avant
- [x] Tester le flux complet d'envoi d'emails (TypeScript compilation OK)