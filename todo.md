# High Level Business - TODO

## Phase 1: Frontend & Navigation
- [x] Recréer Home.tsx avec le design complet (sections, images, layout)
- [x] Créer Home.tsx avec sections complètes
- [x] Ajouter CalendarModal (rendez-vous)
- [x] Ajouter MasterclassModal (masterclass)
- [x] Ajouter ContactModal (contact)
- [x] Ajouter EbookModal (téléchargement ebook)
- [x] Navigation avec scroll smooth
- [x] Intégrer tous les modals dans Home.tsx

## Phase 2: Base de Données
- [x] Créer table clients
- [x] Créer table client_actions
- [x] Créer table masterclasses
- [x] Créer table ebooks
- [x] Créer table ebook_views
- [x] Insérer l'ebook dans la table ebooks

## Phase 3: Backend - Endpoints tRPC
- [x] Créer ebookRouter.ts avec endpoints
- [x] Ajouter ebookRouter aux routers principaux
- [x] Implémenter newsletterSubscribe
- [x] Implémenter ebookDownload
- [x] Implémenter masterclassRegister
- [x] Implémenter sendContact
- [x] Implémenter getClients (admin)
- [x] Implémenter getClientDetails (admin)
- [x] Implémenter createMasterclass (admin)
- [x] Implémenter updateMasterclass (admin)
- [x] Implémenter getEbookStats (admin)

## Phase 4: Routes API
- [x] Créer route /api/download-ebook (téléchargement sécurisé)
- [x] Créer route /api/track-ebook (pixel tracking)
- [x] Copier PDF dans public/ebooks/

## Phase 4.5: Corrections Design
- [x] Ajouter image hero section (femme entrepreneur)
- [x] Corriger les erreurs TypeScript (masterclassFeedback)
- [x] Tester le rendu complet

## Phase 5: Dashboard Admin
- [ ] Créer page /admin/clients (liste + détails)
- [ ] Créer page /admin/calendar (gestion créneaux)
- [ ] Créer page /admin/masterclass (CRUD masterclass)
- [ ] Créer page /admin/ebooks (CRUD ebooks)
- [ ] Créer page /admin/stats (analytics)
- [ ] Ajouter protection admin (role-based access)

## Phase 6: Intégration Email
- [ ] Configurer Nodemailer avec LWS SMTP
- [ ] Template email newsletter
- [ ] Template email ebook (avec lien + pixel tracking)
- [ ] Template email masterclass confirmation
- [ ] Template email contact (notification admin + confirmation user)

## Phase 7: Tests & Optimisation
- [ ] Tester flux newsletter
- [ ] Tester téléchargement ebook
- [ ] Tester tracking lecture
- [ ] Tester inscription masterclass
- [ ] Tester formulaire contact
- [ ] Vérifier responsive design
- [ ] Vérifier performance

## Phase 8: Déploiement
- [ ] Créer checkpoint final
- [ ] Publier le site
- [ ] Configurer domaine custom
- [ ] Activer HTTPS
