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
- [x] Corriger le flux de réservation : revérification du créneau avant étape 2
- [x] Corriger le flux de réservation : retour auto au calendrier en cas de conflit
- [x] Corriger le flux de réservation : neutraliser le toast [API Mutation Error] pour les conflits
- [x] Ajouter tests unitaires pour le flux de réservation (10 tests passent)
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

## Phase 42 - Bug: Formulaire de réservation bloqué
- [x] Bug: Passage à la 2ème étape bloqué après sélection du créneau dans le modal de réservation
- [x] Correction: Ajouter un délai (setTimeout 50ms) avant de fermer le CalendarModal
- [x] Correction: Mettre à jour le message de chargement dans BookingModal

## NETTOYAGE BACKEND - Design Uniquement
- [x] Phase 1: Supprimer toutes les tables du schéma Drizzle
- [x] Phase 2: Supprimer tous les routeurs tRPC
- [x] Phase 3: Simplifier App.tsx et supprimer les pages inutilisées
- [x] Phase 4: Nettoyer Home.tsx (supprimer appels API, garder design)
- [x] Phase 5: Tester que le port 3000 fonctionne
- [ ] Phase 6: Sauvegarder le checkpoint fin## Phase 52 - Correction Système de Timezone
- [x] Ajouter colonne `client_timezone` à la table appointments
- [x] Implémenter la détection de timezone côté client (Intl.DateTimeFormat)
- [x] Sauvegarder le timezone dans la DB lors de la pré-réservation
- [x] Afficher l'heure locale du client dans le BookingModal
- [x] Valider le système en UTC (test réussi)

## Phase 53 - Email de Confirmation de Pré-réservation
- [x] Vérifier la fonction email existante (sendNotificationEmail ou Brevo)
- [x] Implémenter l'envoi d'email au client après pré-réservation
- [x] Email doit afficher l'heure en timezone du client (formatInTimeZone)
- [x] Email doit inclure le label timezone (ex: UTC, Europe/Paris)
- [x] Tester l'email avec une pré-réservation
- [x] Vérifier que l'heure affichée dans l'email correspond à l'UI`
- [x] Mettre à jour le schéma Drizzle avec `clientTimezone`
- [x] Créer helpers centralisés : `timezoneHelpers.ts`
- [x] Frontend : envoyer `clientTimezone` du client
- [x] Backend : accepter et stocker `clientTimezone`
- [x] Email client : utiliser timezone du client
- [x] Admin UI : utiliser timezone du navigateur admin
- [x] Écrire tests vitest pour timezone helpers (11 tests ✅)
- [x] Corriger erreurs TypeScript dans stripe.ts et masterclass.ts

## Phase 47 - Correction Alert() Debug
- [x] Remplacer alert() par un toast Sonner dans...CalendarModal.tsx

## Phase 46 - Corrections Emails et Rappels (Heure Locale)
- [x] Corriger email de confirmation rendez-vous pour afficher heure locale du visiteur
- [x] Ajouter support du fuseau horaire dans les rappels 24h avant
- [x] Tester les modifications
- [x] Implémenter capture du fuseau horaire du visiteur (frontend)
- [x] Stocker le fuseau horaire en base de données
- [x] Afficher l'heure du visiteur dans les emails
- [x] Afficher l'heure de Martinique en base pour l'admin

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


## Phase 47 - Calendrier de Réservation Interactif
- [x] Créer le composant Calendar avec grille des jours de la semaine
- [x] Ajouter la navigation mois (flèches précédent/suivant)
- [x] Implémenter la logique de dates disponibles/indisponibles
- [x] Ajouter les styles (bleu clair pour disponible, gris pour indisponible)
- [x] Créer le composant TimeSlots pour affichage des créneaux horaires
- [x] Intégrer le calendrier au modal de réservation existant
- [x] Ajouter la logique de sélection date + horaire
- [x] Tester l'interface complète
- [x] Valider le design avec le layout proposé


## Workflow de Réservation - Nouvelles Tâches
- [ ] Créer formulaire de pré-réservation dans BookingModal (firstName, lastName, email, companyType, subject)
- [ ] Implémenter procédure tRPC createPreReservation (pré-réserver + envoyer emails)
- [ ] Implémenter procédure tRPC confirmPayment (créer lien Teams + envoyer email final)
- [ ] Intégrer API Teams pour générer les liens de réunion
- [ ] Créer templates d'emails pour pré-réservation et confirmation
- [ ] Configurer SendGrid pour l'envoi d'emails
- [ ] Faire disparaître les créneaux pré-réservés du calendrier
- [ ] Griser les dates sans créneaux disponibles
- [ ] Tester le workflow complet (pré-réservation → paiement → confirmation)
- [ ] Vérifier que les notifications admin vont à samantha@highlevel.business


## Phase 22 - Workflow Complet de Réservation avec Pré-réservation et Paiement
- [x] Créer le formulaire de pré-réservation dans BookingModal (prénom, nom, email, téléphone, type d'entreprise, sujet)
- [x] Implémenter la procédure bookSlot pour créer la pré-réservation en base de données
- [x] Implémenter la notification admin à samantha@highlevel.business avec tous les détails
- [x] Vérifier que le créneau disparaît du calendrier après la pré-réservation
- [x] Corriger la signature de sendNotificationEmail pour une meilleure robustesse TypeScript
- [x] Tester le workflow complet de pré-réservation (formulaire → base de données → email admin → créneau disparu)
- [ ] Créer une procédure pour confirmer la réservation après paiement (vous générez le lien Teams manuellement)
- [ ] Implémenter l'envoi de l'email de confirmation avec le lien Teams à l'utilisateur

## Phase 25 - Correction Heure et Design Email Pré-réservation
- [x] Corriger la conversion timezone (9h Martinique au lieu de 5h UTC)
- [x] Mettre à jour le template email avec le design ebook (logo, couleurs, layout)
- [ ] Tester l'envoi d'email avec la bonne heure et le bon design


## Phase 53 - Intégration CalendarModal Corrigé (DB-only, stable)
- [x] Copier CalendarModal.tsx corrigé dans client/src/components/
- [x] Vérifier les imports et dépendances (date-fns, lucide-react, sonner)
- [x] Remplacer BookingModal par CalendarModal dans Home.tsx
- [x] Implémenter la version DB-only (afficher uniquement les slots disponibles)
- [x] Corriger la logique d'inversion (plus de bookedSlots calculés)
- [x] Fixer la dépendance de slotKey sur selectedDate
- [x] Intégrer les procédures tRPC pour getSlotsInRange
- [x] Valider le jour du jour en vert (comparaison stable par dateKey)
- [x] Ajouter ring vert pour le jour du jour (sans changer le fond)
- [x] Corriger le script de génération des slots (end: 15.75 pour inclure 15h)
- [x] Ajouter les slots 15h manquants en base de données
- [x] Tester le flux complet de réservation
- [x] Valider que le CalendarModal fonctionne correctement

## Phase 24 - Amélioration du Composant Calendrier
- [x] Ajouter la logique de désactivation des jours fermés dans Calendar.tsx
- [x] Ajouter la logique de désactivation des jours sans disponibilité dans Calendar.tsx
- [x] Mettre en évidence le jour actuel en vert (#59c13a) dans Calendar.tsx
- [x] Ajouter les helpers (isSameDay, isClosedWeekday, isDateDisabled, isDateToday)
- [x] Appliquer les styles CSS pour les états désactivés et aujourd'hui


## Phase 25 - Patch Anti-Stale pour Réservations de Créneaux
- [x] Ajouter la procédure getSlotById au routeur appointment (vérifier si un slot est toujours dispo)
- [x] Intégrer la query getSlotById dans CalendarModal avec effet anti-stale
- [x] Filtrer strictement isAvailable === 1 dans CalendarModal (slotsByDay)
- [x] Intégrer la query getSlotById dans BookingModal avec effet anti-stale
- [x] Ajouter handleSlotSelect pour trigger la vérification anti-stale
- [x] Intégrer BookingModal dans Home.tsx avec workflow complet
- [x] Implémenter la réouverture automatique de CalendarModal après fermeture BookingModal
- [x] Créer les tests vitest pour getSlotById (4 tests passent)
- [x] Tester le flux complet : sélection slot → détection stale → fermeture → retour calendrier


## Phase 21 - Bugs de Réservation de Créneaux
- [x] Corriger le problème de disponibilité des créneaux (5/01 à 15h marqué comme pris)
- [x] Corriger les erreurs de validation du formulaire lors de la réservation (6/01 à 9h)
- [x] Corriger le flux modal confus (calendrier + formulaire de réservation)
- [ ] Tester le flux complet de réservation avec plusieurs créneaux

## Bug à corriger - Erreur CalendarModal "Continuer"
- [ ] Corriger l'erreur "Une erreur est survenue. Veuillez réessayer." au clic sur "Continuer" dans CalendarModal
