# Desk (back-office) : écrans A à L

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code, en lecture seule (aucune base ni donnée de client lue). Les constats n'ont pas tous été recoupés : une fiche non recoupée est une **lecture**, pas une preuve ; le fichier cité fait foi. Les colonnes de conformité ne contiennent que des **questions**. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

Relevé en lecture seule du dépôt `/home/user/guichet` (Next.js 16.3.5), dossiers `src/app/desk/` de A à L, pour le dossier de transmission. Aucune donnée client, aucune valeur de ce que la maison reçoit de tiers n'est citée. Les gardes sont lues dans le code, pas déduites des fichiers générés.

## 0. Gardes et conventions communes (valent pour toutes les fiches)

- **Porte** : `src/proxy.ts` ne vérifie que la présence d'une session (liste blanche `src/lib/porte.ts`) et, en mode deux hôtes, l'hôte (`NEXT_PUBLIC_DESK_HOST`). Les rôles se vérifient dans le layout et dans chaque action (commentaire de `src/proxy.ts`, ligne 14).
- **Layout** `src/app/desk/layout.tsx` : `requireDesk()` pour tout `/desk/*`, plus le composant `DeskTour`. `requireDesk` (`src/lib/auth/index.ts`) : session exigée, rôle `desk` ou `responsable` (`isDesk`), sinon renvoi vers le site client ; avec le fournisseur `supabase`, second facteur obligatoire sauf `DESK_MFA=off`.
- **`requireResponsable`** = `requireDesk` + rôle `responsable` (« direction »), sinon redirection vers `/desk?acces=responsable`.
- **Navigation** : `src/lib/desk-groupes.ts` (six groupes : La journée, Les clients, Le marché, Publier, Vue client, La maison) affiché par `src/components/DeskNav.tsx`. Quatre onglets sont masqués aux non-responsables (`DIRECTION_SEULE` : commissionnement, gestionnaires, frais/suivi, frais/rapprochement). Le masquage est cosmétique : la garde réelle est dans la page et les actions.
- **Audit** : `audit()` de `src/lib/audit.ts`. `logEvent` (fil d'événements du desk) n'est pas l'audit. « Quatre yeux » = `quatreYeux()` de `src/lib/desk/quatre-yeux.ts` (deux personnes, pas deux rôles ; un responsable seul passe en le disant).
- **Libellés de certitude** : IMPLÉMENTÉ = le code lu fait ce que la fiche décrit ; PARTIEL = fait, avec un manque nommé.
- **Hypothèse de lecture** : « Qui y accède » dit « layout seul » quand la page n'appelle pas elle-même `requireDesk`. La doc Next du dépôt (`node_modules/next/dist/docs/01-app/02-guides/production-checklist.md`, ligne 102) recommande de vérifier dans chaque action et page, car un layout ne se re-rend pas à la navigation (`.../layout.md`, ligne 240). Les actions du desk, elles, se gardent chacune (voir fiches).

---

## DK-01 · Carnet (accueil du desk)

- Route et fichier : `/desk`, `src/app/desk/page.tsx` (+ `src/app/desk/today/`, `src/app/desk/actions.ts`, `src/app/desk/counter-actions.ts`).
- Qui y accède : layout seul (`requireDesk`). Pas de garde propre dans la page.
- Navigation : onglet « Carnet », groupe La journée (premier onglet) ; tuile « À la une » renvoie à DK-02.
- Sert à : voir en une file les lignes ouvertes, les intentions (ordres) reçues et ce qui attend le desk, et les faire avancer.
- LIT : `listOffers`, `listIntents`, `listEvents(30)`, `listNotifications(20)`, `listApprovals(true)`, `listContacts`, `listAuctionResults({limit:5000})` en un seul aller-retour ; `loadSouffrance` (`src/lib/policy.ts`) ; tarification des lignes (`src/lib/market/tarification`) ; comptes de démonstration (`src/lib/domain/demo`).
- ÉCRIT : `transitionIntent` (`actions.ts`) : fait passer un ordre d'état (reçue, confirmée, transmise, servie, non servie, réglée, annulée) ; audit `intent.transition` oui (avant/après, motif d'annulation obligatoire) ; expectedVersion non (les ordres n'ont pas de version) ; approvalReason/quatre yeux non. Effets de bord : refus de transmettre un titre sans sous-compte ouvert (`enAttenteDOuverture`, refus dit dans le fil), génération de documents (`generateForIntent`), inscription d'espèces au passage « réglée » (`addCash`, non audité séparément), notification du client (`direLEtatDeLOrdre`). `proposeCounter` (`counter-actions.ts`) est décrit en DK-41.
- Gestes : filtrer/trier le livre des lignes (paramètres d'adresse `etat`, `q`, `ligne`, `tri`, `filtre`), ouvrir une ligne (DK-43) ou une intention (DK-41), changer l'état d'un ordre.
- États : fiche « Carnet » avec marqueur d'ordres de démonstration (`ordreDeDemo`) ; arrivée depuis Santé (`FromSante`).
- Dépendances : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (composant `DeskLive`, rafraîchissement en direct) ; notifications : `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `RESEND_API_KEY`, `EMAIL_FROM`, `VAPID_PRIVATE_KEY`, `NOTIFY_DEMO`, `WA_FREEFORM`, `NEXT_PUBLIC_APP_URL` (`src/lib/notify/*`).
- Incomplet/douteux : l'inscription d'espèces à « réglée » n'a pas sa propre ligne d'audit (couverte par `intent.transition`). `transitionIntent` n'appelle pas `loadRegistry()` lui-même ; le calcul `positionFor` n'y arrive qu'après `generateForIntent` qui l'appelle (ordre de passage implicite, non testé ici).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/page.tsx`

## DK-02 · À la une

- Route : `/desk/a-la-une`, `src/app/desk/a-la-une/page.tsx` (panneau `src/app/desk/featured/FeaturePanel.tsx`, actions `featured/actions.ts`).
- Qui : `requireDesk("/desk/a-la-une")` dans la page ; actions `requireDesk`.
- Navigation : onglet « À la une », groupe La journée.
- Sert à : choisir (trois au plus) les lignes que la maison met en avant dans le Guichet, avec une raison factuelle et une date de fin, et prévenir les clients.
- LIT : `listOffers`, `cohortesDeTous` (`src/lib/desk/cohortes-data`).
- ÉCRIT : `featureOfferAction` : pose `featured` sur la ligne (trois au plus, raison 90 caractères, mots interdits type « meilleur », fin au plus tard à la clôture) ; audit `offer.feature` oui ; expectedVersion oui (`upsertOffer`, conflit renvoyé en message) ; approvalReason/quatre yeux non. `unfeatureOfferAction` : retire ; audit `offer.unfeature` oui ; expectedVersion oui (mais pas de capture de `ConflictError` : une erreur remonterait). `broadcastOpportunityAction` : diffusion (push, WhatsApp, e-mail) en deux temps (plan puis confirmation) ; audit `offer.broadcast` oui ; au-delà de 50 destinataires un responsable doit lancer (règle de rôle, pas deux personnes) ; plafond d'une alerte par client et par jour, heures calmes.
- Gestes : mettre à la une, retirer, prévisualiser le plan de diffusion, diffuser vers un segment (dont les cohortes).
- États : messages `mise` / `retiree` en tête (composant `Fait`) ; erreurs en ligne ; plan de diffusion affiché avant envoi.
- Dépendances : notifications (mêmes noms que DK-01), `WA_FREEFORM`.
- Incomplet/douteux : test présent (`featured/raison-et-liste.test.ts`, `featured/liste-de-lignes.test.ts`, `src/test/featured.test.ts`). Mise à la une sans second regard.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/featured/actions.ts`

## DK-03 · À valider (file d'entrée des sources)

- Route : `/desk/a-valider`, `src/app/desk/a-valider/page.tsx` (+ `ValidateForm.tsx`, `NiveauEtPrix.tsx`, `MenuDeLaPiece.tsx`, `NewSourceForm.tsx`, routes `source/[id]/route.ts`, `modele/route.ts`).
- Qui : layout seul pour la page ; actions `requireDesk` ; route `source/[id]` : `getSession`+`isDesk` (403 sinon, sans second facteur) ; route `modele` : `requireDesk`.
- Navigation : onglet « À valider » (La journée) ; lien « Charger un classeur Excel » vers DK-04.
- Sert à : transformer une pièce reçue (e-mail, PDF, photo, texte) en ligne publiée, après lecture, correction et décision du desk.
- LIT : `listIntake`, `listAuctionResults`, `getOffer`, `niveauDuMarche`, `extractionAvailable`, `emetteursDuRegistre`.
- ÉCRIT (`a-valider/actions.ts`) :
  - `createIntakeAction` : dépose une source (fichier ou texte, lecture automatique) ; audit `intake.create` oui.
  - `saveDraftAction` : enregistre les corrections du brouillon ; audit non ; `loadRegistry()` oui.
  - `requestReviewAction` / `sendBackAction` : demander / renvoyer une relecture ; audit oui (lignes 213 et 231).
  - `publishAction` : publie la ligne ; audit `offer.publish` oui ; expectedVersion oui (version vue à l'écran comparée, puis `upsertOffer`) ; approvalReason oui + `quatreYeux` oui (une proposition hors fenêtre devient une approbation, audit `approval.request`) ; garde « le demandeur de la relecture ne publie pas ». Diffusion fixée à « Guichet web » (`notifyOfferPublished`).
  - `lireSourceAction` : relance la lecture automatique d'une pièce ; audit `intake.read` oui.
  - `retirerSourceAction` : ôte une pièce non publiée de la file (le fichier reste dans le seau) ; audit `intake.remove` oui avec l'avant.
  - `rejectAction` : rejette avec cause obligatoire ; audit `intake.reject` oui.
- Gestes : nouvelle source, sélectionner, lire, corriger, demander relecture, publier, rejeter, retirer, régler la largeur de la liste.
- États : « Rien n'attend le desk. », « Sélectionnez une source ou déposez-en une nouvelle. », libellés d'état À valider / En revue / Publié / À compléter / Rejeté, section « Classées ».
- Dépendances : `ANTHROPIC_API_KEY` ou `ANTHROPIC_AUTH_TOKEN`, `INTAKE_READ_MODEL` (`src/lib/intake/extract.ts`) ; stockage `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `BIBLIOTHEQUE_WEB`, `BIBLIOTHEQUE_DISQUE` ; alimentation par e-mail : `INTAKE_TRUSTED_SENDERS`, `RESEND_API_KEY`, `RESEND_INBOUND_API_KEY`, `RESEND_WEBHOOK_SECRET` (hors écran) ; `maxDuration = 300`.
- Incomplet/douteux : `saveDraftAction` écrit sans audit ni verrou de version. La page n'a pas de garde propre.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/a-valider/actions.ts`

## DK-04 · Charger un classeur Excel

- Route : `/desk/a-valider/chargement`, `src/app/desk/a-valider/chargement/page.tsx` (`ChargerUnClasseur.tsx`, `actions.ts`).
- Qui : `requireDesk` (page et actions) ; `modele/route.ts` : `requireDesk`.
- Navigation : lien depuis DK-03 ; pas d'onglet propre (la barre marque « À valider »).
- Sert à : créer des lignes (OTA, BTA, emprunts, introductions) et compléter des séances d'adjudication depuis un classeur .xlsx rempli sur le modèle.
- LIT : registre des émetteurs (`emetteursDuRegistre`), le classeur déposé (5 Mo, .xlsx).
- ÉCRIT : `apercuDuClasseurAction` : aucun écrit. `chargerLeClasseurAction` : relit et replanifie le fichier puis écrit via `appliquerLePlan` (`src/lib/chargement-plan.ts`) : pièces dans la file « À valider », séances créées ou complétées ; audit oui, dans la lib (`intake.classeur`, `auction.classeur`, `chargement.classeur`) ; expectedVersion non ; approvalReason non.
- Gestes : télécharger le modèle, déposer, examiner l'aperçu, charger.
- États : erreurs de format et de taille en clair ; aperçu devenant compte rendu.
- Dépendances : aucune variable propre ; `maxDuration = 120`.
- Incomplet/douteux : test `src/test/chargement-classeur.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/chargement-plan.ts`

## DK-05 · Actualités

- Route : `/desk/actualites`, `src/app/desk/actualites/page.tsx` (`Forms.tsx`, `actions.ts`).
- Qui : layout seul pour la page ; actions `requireDesk`.
- Navigation : onglet « Actualités », groupe Publier.
- Sert à : publier des liens vers ce que d'autres publient (Trésors, BVMAC, COSUMAF, presse), triés depuis les liens reçus.
- LIT : `loadNews`, `linkCandidates`, `watchedFeeds` (`src/lib/news/*`).
- ÉCRIT : `readLinkAction` : lit la page d'un lien (récupération réseau côté serveur, délai 9 s) ; pas d'écrit. `saveNewsAction` : crée/met à jour, brouillon ou publiée, une seule « à la une » à la fois ; audit `news.create` / `news.update` oui ; expectedVersion non (un compteur `version` est incrémenté sans contrôle de concurrence) ; approvalReason non. `newsStateAction` : écarter, retirer, republier, supprimer ; audit `news.state` / `news.delete` oui.
- Gestes : préparer depuis un lien reçu, publier, enregistrer brouillon, écarter, retirer, republier, supprimer, filtres (Toutes, Publiées, Brouillons, Expirées, Écartées).
- États : « rien à trier », « Aucune publication dans cet état. », mention « lien mort ».
- Dépendances : `NEWS_FEEDS`, `NEXT_PUBLIC_APP_URL` ; crons `/api/cron/actualites` (04:00 UTC) et `/api/cron/actualites-hebdo` (vendredi 16:00 UTC) ; liens reçus aussi par le robot WhatsApp et par e-mail (hors écran).
- Incomplet/douteux : `readLink` appelle une adresse arbitraire saisie par un membre du desk ; aucun filtre d'adresses internes lu dans `src/lib/news/fetch.ts` (contrôle de réseau interne absent à la lecture). La suppression est définitive (audit avec l'avant).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/actualites/actions.ts`

## DK-06 · Adjudications (relecture séance par séance)

- Route : `/desk/adjudications`, `src/app/desk/adjudications/page.tsx` (+ `ResultForm.tsx`, `SessionList.tsx`, `Anomalies.tsx`, `ConfirmerEnLot.tsx`, `SourcesSeance.tsx`, `Ecarter.tsx`, routes `export/route.ts`, `source/[id]/route.ts`).
- Qui : `requireDesk` dans la page et les actions ; routes `export` et `source/[id]` : `getSession`+`isDesk` (403, sans second facteur).
- Navigation : onglet « Adjudications », groupe Le marché ; liens vers DK-07 et DK-08.
- Sert à : relever sur le communiqué les chiffres de chaque séance d'adjudication et les confirmer, pour que le taux paye serve de référence.
- LIT : `listAuctionResults({limit:3000})`, `getOffer`, convention de lecture (`lireConvention`), crible d'anomalies (`src/lib/market/anomalies`), rendement (`src/lib/market/yield`).
- ÉCRIT (`adjudications/actions.ts`) :
  - `saveResultAction` : enregistre une lecture sans la confirmer ; audit non.
  - `confirmResultAction` : confirme (la séance sert de référence) ; audit `auction.confirm` oui ; contrôle de complétude.
  - `confirmBatchAction` : confirme en lot BTA/OTA, par pays ; audit `auction.confirm` oui, une ligne par séance.
  - `setAsideResultAction` / `restoreResultAction` / `reopenResultAction` : écarter avec motif, remettre dans la file, rouvrir ; audit oui (`auction.setAside`, `auction.restore`, `auction.reopen`).
  - `proposeResultAction` : lecture automatique du communiqué, ne remplit que les champs vides ; audit non (écrit tel quel dans la séance, jamais confirmé).
  - expectedVersion non ; approvalReason non ; second regard non (la même personne peut relever et confirmer ; le nom du relecteur est gardé).
- Gestes : liste, anomalies, lot, formulaire de relevé, proposer une lecture, confirmer, écarter, rouvrir, exporter en CSV (route `export`), ouvrir le communiqué source.
- États : liste vide, séance introuvable, communiqué non rapatrié, lecture automatique indisponible (message nommant `ANTHROPIC_API_KEY`).
- Dépendances : `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `AUCTION_READ_MODEL` (`src/lib/market/auction-extract.ts`) ; stockage des pièces (voir DK-03).
- Incomplet/douteux : tests `src/test/adjudications-page.test.ts`, `auction-update.test.ts`, `auction-results.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/adjudications/actions.ts`

## DK-07 · Import des exports OJA (adjudications)

- Route : `/desk/adjudications/import`, `src/app/desk/adjudications/import/page.tsx` (`ImportOja.tsx`, `oja-actions.ts`).
- Qui : `requireDesk` (page et actions).
- Navigation : onglet « Import Excel », groupe Le marché.
- Sert à : comparer des exports Excel OJA aux séances du desk, combler les manquantes, trancher les écarts.
- LIT : `listOjaImports`, `listAuctionResults({limit:20000})`.
- ÉCRIT : `apercuOjaAction` : aperçu, aucun écrit. `appliquerOjaAction` : crée les séances, verse les sources et les valeurs retenues, journal d'import (`createOjaImport`) ; audit `auction.source` oui (une ligne par changement de valeur retenue). `trancherEcartAction` : choix d'une valeur ; audit oui. `exclureSourceAction` / `exclureImportAction` : exclut une source ou un import entier avec commentaire ; audit oui. expectedVersion non ; approvalReason non.
- Gestes : déposer les exports, lire l'aperçu, importer (choix : nouvelles fiables, à confirmer, rétablir), trancher, exclure, consulter le journal des imports.
- États : « Rien n'est écrit avant Importer » ; journal des imports ; avertissements du lot.
- Dépendances : aucune variable propre ; charge d'un lot en une chaîne (limite de React sur les arguments d'action, commentée dans le code).
- Incomplet/douteux : tests `src/test/import-oja.test.ts`, `oja.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/adjudications/oja-actions.ts`

## DK-08 · Résultats des adjudications (table de la zone)

- Route : `/desk/adjudications/tableau`, `src/app/desk/adjudications/tableau/page.tsx` (+ `FiltreAuto.tsx`).
- Qui : `requireDesk` ; export CSV : route DK-06.
- Navigation : onglet « Résultats », groupe Le marché ; lien depuis DK-06.
- Sert à : voir toutes les séances en une table triable et filtrable, contrôle visuel de la relecture.
- LIT : `listAuctionResults({limit:5000})`, vue par source (retenu, PDF seul, Excel seul, les deux), convention de lecture.
- ÉCRIT : rien.
- Gestes : filtres (pays, instrument, durée, état, dates), tri, source du rapport, export CSV.
- États : « Tout afficher » quand filtré.
- Dépendances : aucune.
- Incomplet/douteux : lecture seule ; test de page `src/test/auction-table.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/adjudications/tableau/page.tsx`

## DK-09 · Analyses (Courbe des taux)

- Route : `/desk/analyses`, `src/app/desk/analyses/page.tsx` (1221 lignes ; `actions.ts`, `export/route.ts`).
- Qui : `requireDesk` ; export : `getSession`+`isDesk`.
- Navigation : onglet « Courbe des taux », groupe Le marché ; `/desk/courbe` y renvoie (DK-22).
- Sert à : le dossier d'analyses du desk (courbe déduite, courbe BEAC, pression des émissions, liquidité, fraîcheur), avec pour chaque mesure ce qui peut sortir du desk et ce qui reste fragile.
- LIT : `listAuctionResults`, `listBulletins`, `quoteActivity`, `latestQuotes`, `latestBeacCurve`, `courbesBeac`, calculs `src/lib/market/{curve,courbe-vue,bridge,auction-stats,liquidity,brief}`.
- ÉCRIT : `anomalieVueAction` : marque une contradiction d'une séance comme vérifiée sur la pièce ; audit `auction.anomalie.vue` oui ; expectedVersion non.
- Gestes : lire les sections, ancre `#courbe`, marquer une anomalie vue, exporter (CSV).
- États : sections qui disent « Ce qui reste ouvert » ; trous nommés plutôt que chiffres inventés.
- Dépendances : aucune variable propre.
- Incomplet/douteux : lue au niveau structure, pas ligne à ligne ; page très longue.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/analyses/page.tsx`

## DK-10 · Annonce

- Route : `/desk/annonce`, `src/app/desk/annonce/page.tsx` (`FormulaireAnnonce.tsx`, `actions.ts`).
- Qui : `requireDesk` (page et actions).
- Navigation : onglet « Annonce », groupe La journée.
- Sert à : publier l'annonce unique de la maison, affichée aux clients sur le Guichet, avec une date de fin.
- LIT : `listerAnnonces` (table `reference`, genre `REF_ANNONCE`).
- ÉCRIT : `publierAnnonceAction` : une seule annonce à la fois, la précédente est retirée « remplacée » ; audit `annonce.publie` et `annonce.retire` oui avec avant/après ; expectedVersion non. `retirerAnnonceAction` : retire ; audit oui. Invalide le layout racine (`revalidatePath("/", "layout")`).
- Gestes : écrire, choisir « jusqu'au », publier, retirer.
- États : paramètres `publiee` et `retiree`.
- Dépendances : aucune.
- Incomplet/douteux : texte public publié par tout membre du desk sans second regard ; tests `src/test/annonce.test.ts`, `annonce-flux.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/annonce/actions.ts`

## DK-11 · Approbations

- Route : `/desk/approbations`, `src/app/desk/approbations/page.tsx` (`Forms.tsx`, `actions.ts`).
- Qui : page `requireDesk` (tout le desk voit la file et la fenêtre) ; actions `requireResponsable`.
- Navigation : onglet « Approbations », groupe La journée, avec pastille du nombre en attente.
- Sert à : file « quatre yeux » : un opérateur publie seul à l'intérieur de la fenêtre déléguée, hors fenêtre sa proposition attend un responsable.
- LIT : `listApprovals(true/false)`, `listOffers`, `loadPolicy`, journal pour les différences (`diffRecords`).
- ÉCRIT : `decideApprovalAction` : approuver (écrit l'offre proposée via `upsertOffer`, notifie si publication) ou refuser (note obligatoire) ; interdit à la personne qui a proposé (message « Quatre yeux ») ; audit `approval.decide` + `offer.publish`/`offer.quote` oui ; expectedVersion oui (version courante de la ligne) ; approvalReason non (la raison a été posée à la proposition). `savePolicyAction` : fixe la fenêtre déléguée (prix, taux, mouvement de cote, frais d'entrée maximum d'un fonds) ; audit `policy.update` oui ; stockée dans la table `reference`.
- Gestes : approuver, refuser avec note, régler la fenêtre (responsable).
- États : « Rien à approuver. », « Seul un responsable décide. ».
- Dépendances : aucune.
- Incomplet/douteux : tests `src/test/desk-quatre-yeux.test.ts`, `governance.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/approbations/actions.ts`

## DK-12 · BEAC

- Route : `/desk/beac`, `src/app/desk/beac/page.tsx`.
- Qui : `requireDesk`.
- Navigation : onglet « BEAC », groupe Le marché.
- Sert à : montrer ce que la BEAC imprime sur les Trésors (encours officiels, courbes, coût des ressources, opérations), chaque panneau portant sa provenance.
- LIT : `courbesBeac`, `encoursOfficiel`, `coutDesRessources`, `operationsDuTresor`, calculs `src/lib/market/beac-vue.ts`.
- ÉCRIT : rien. Réglages dans l'adresse.
- Gestes : choisir pays, période, forme des panneaux (barres, ligne...).
- États : trimestres vides gardés et dits.
- Dépendances : alimentée par `/api/cron/beac` (09:00 UTC) et `/api/cron/beac-courbe` (3 du mois, 05:00 UTC).
- Incomplet/douteux : lue au niveau doc et appels de données ; tests `src/test/beac.test.ts`, `desk-beac-pages.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/beac/page.tsx`

## DK-13 · Budgets des États

- Route : `/desk/budgets`, `src/app/desk/budgets/page.tsx` (`actions.ts`).
- Qui : `requireDesk`.
- Navigation : onglet « Budgets des États », groupe Le marché (interne au desk, aucune route publique).
- Sert à : voir le flux budgétaire des six Trésors et saisir un budget avec sa pièce source.
- LIT : `budgetsDesEtats`, `listAuctionResults`, `notesBudget`.
- ÉCRIT : `chargerReleve` : charge le relevé officiel intégré au code (`RELEVE_OFFICIEL`, daté du 7 novembre 2026) pour un État ou tous ; audit `budget.enregistre` oui avec l'avant. `enregistrerBudget` : saisie d'un budget (loi, source en https obligatoire) ; audit oui ; expectedVersion non ; approvalReason non (aucun terme financier de client).
- Gestes : charger le relevé, saisir un budget, ouvrir la fiche d'un État.
- États : les États incomplets sont nommés, jamais remplis de zéros ; aucun total de zone par choix.
- Dépendances : aucune.
- Incomplet/douteux : le relevé officiel est une donnée figée dans le code. Tests `src/test/budgets.test.ts`, `budgets-officiels.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/budgets/actions.ts`

## DK-14 · Budget d'un État (fiche et notes du desk)

- Route : `/desk/budgets/[pays]`, `src/app/desk/budgets/[pays]/page.tsx` (`RedigerNote.tsx`, `actions.ts`).
- Qui : `requireDesk` ; `notFound()` si le pays est inconnu.
- Navigation : depuis DK-13 ; pas d'onglet.
- Sert à : lire le budget d'un État et écrire une note datée du desk qui s'ajoute (jamais ne se reprend).
- LIT : `budgetsDesEtats`, `listAuctionResults`, `listPiecesArchivees`, `notesBudget`.
- ÉCRIT : `ecrireNoteAction` : refus entier si la note manque de règles (`verifierNote`), rang calculé, relevé pris sur la fiche, pièces sans doublon ; audit oui (ligne 149) ; approvalReason non (dit en commentaire) ; expectedVersion non (les notes s'ajoutent).
- Gestes : rédiger une note (constats, lectures, à surveiller, ce qui peut être mal lu, pièces).
- États : tous les manquements reviennent d'un coup ; « Aucun budget relevé sur cet État ».
- Dépendances : aucune.
- Incomplet/douteux : aucun relevé.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/budgets/[pays]/actions.ts`

## DK-15 · Bulletins (dépôt des bulletins de cote)

- Route : `/desk/bulletins`, `src/app/desk/bulletins/page.tsx` (+ `layout.tsx` à emplacement parallèle `@rapport`, `Controles.tsx`, `Frise.tsx`, `Comparateur.tsx`, `Fournisseur.tsx`, `ChoixSeance.tsx`, routes `fournisseur/route.tsx`, `pdf/[seance]/route.ts`).
- Qui : layout seul pour les pages ; actions `requireDesk` ; routes `fournisseur` et `pdf/[seance]` : `getSession`+`isDesk`.
- Navigation : onglet « Bulletins », groupe Le marché.
- Sert à : tenir les séances de bulletins lues par le robot (PDF gardé, lien d'origine, remarques codées du lecteur) et reprendre les incomplètes.
- LIT : `listBulletins`, `get` ; classement des remarques.
- ÉCRIT (`bulletins/actions.ts`) : `rereadAction` : relit des bulletins incomplets (six à la fois, `ingestBoc`) ; audit non (seulement `logEvent`). `lancerArriereAction` : confie un tour au robot en appelant `/api/cron/boc?arriere=1` avec `CRON_SECRET` ; un seul tour à la fois (verrou de dix minutes via `listTours`) ; audit non (`logEvent`). `jugerAction` : juge une remarque du lecteur (par séance ou par période, motif fermé, page exigée pour certains motifs) ; audit non (`logEvent`, auteur gardé dans le jugement). `retirerJugementAction` : masque un jugement ; audit non. expectedVersion non ; second regard non (dit en commentaire : aucun cours ni statut n'est écrit).
- Gestes : filtres, relire, lancer l'arriéré, juger, retirer un jugement, ouvrir le rapport (page ou tiroir), exporter le rapport fournisseur, ouvrir le PDF archivé.
- États : « Aucun bulletin à relire », « Une lecture est déjà en cours... ».
- Dépendances : `CRON_SECRET`, hôte de la requête (en-têtes `x-forwarded-host`), cron `/api/cron/boc` (18:30 UTC jours ouvrés).
- Incomplet/douteux : les relectures (`ingestBoc` écrit cours et statuts) n'ont pas d'audit structuré. Tests `src/test/jugement-bulletin.test.ts`, `boc-trace.test.ts`.
- Certitude : [PARTIEL]
- Preuve : `src/app/desk/bulletins/actions.ts`

## DK-16 · Rapport d'une séance de bulletin

- Route : `/desk/bulletins/[seance]` (`src/app/desk/bulletins/[seance]/page.tsx`, `Rapport.tsx`, `Juger.tsx`) et variante en tiroir interceptée `src/app/desk/bulletins/@rapport/(.)[seance]/page.tsx` (`Tiroir.tsx`).
- Qui : layout seul ; `notFound()` si la séance est inconnue.
- Navigation : depuis DK-15 ; pas d'onglet.
- Sert à : lire pour une séance ce que le lecteur a dit de chaque remarque et y répondre (jugement).
- LIT : `listBulletins`.
- ÉCRIT : via `jugerAction`, `retirerJugementAction` (fiche DK-15) ; revalidation « layout » car le rapport est rendu deux fois.
- Gestes : juger, retirer un jugement.
- Dépendances : aucune.
- Incomplet/douteux : voir DK-15.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/bulletins/[seance]/page.tsx`

## DK-17 · Clients (Dossiers)

- Route : `/desk/clients`, `src/app/desk/clients/page.tsx` (+ `ReviewForm.tsx`, `ClientActs.tsx`, `AccesNommes.tsx`, `Signataires.tsx`, `MesureForm.tsx`, `actions.ts`, `acts-actions.ts`, `acces-actions.ts`, `mesure-actions.ts`, route `piece/[fileId]/[kind]/route.ts`).
- Qui : layout seul pour la page ; actions `requireDesk`, sauf `poserMesureAction` en `requireResponsable` ; route pièce : session exigée, desk ou propriétaire du dossier (pas de second facteur).
- Navigation : onglet « Dossiers », groupe Les clients ; liens vers DK-18 et DK-19.
- Sert à : instruire les dossiers d'ouverture de compte (conformité), et conduire les actes de vie du compte.
- LIT : `listClientFiles`, `listDocuments`, `listIntents`, `listOffers`, `getContact`, `getPrefs`, `getChannelStatus`, `getFinancialProfile`, `listDevices`, `listStaff`, `findAdvisor`, `listAccesDuCompte`, tenue du compte et activité. Aucune donnée de client n'est citée ici.
- ÉCRIT :
  - `reviewAction` (`actions.ts`) : décision de conformité (en revue, approuvé, compléments, refusé) ; exige notation de risque, attestation sanctions/PPE, passage outre le registre des personnes écartées avec une phrase écrite ; audit oui (`registre.passe_outre` et autres lignes) ; second regard non ; accessible à tout le desk.
  - `setCustodianAccountAction`, `autoScreenAction`, `setAdvisorAction`, `removeClientDeviceAction` : audit oui.
  - `couponNoticeAction` (avis de coupon), `complaintDeskAction` (réclamation reçue au desk) : audit non (écriture de document + `logEvent`) ; `transferAction`, `closureStepAction` : audit oui.
  - `accorderAccesAction`, `ajouterSignataireAction`, `fixerPlafondAction` : `quatreYeux` oui + audit oui ; `retirerSignataireAction`, `revoquerAccesAction` : audit oui.
  - `poserMesureAction` : responsable, motif pris dans une liste, durée par défaut, `quatreYeux` oui, audit `client.mesure` oui.
- Gestes : choisir un dossier, approuver / refuser / demander des compléments, ouvrir un compte teneur, attribuer un conseiller, émettre un avis, enregistrer une réclamation, accorder un accès nommé, poser une mesure.
- États : file triée avec les dossiers en attente en tête ; recherche `q`.
- Dépendances : notifications (noms en DK-01) ; stockage des pièces KYC (bucket `sources`, `SUPABASE_SERVICE_ROLE_KEY`).
- Incomplet/douteux : approbation KYC sans second regard ; `preferredChannel` (action exportée sans garde) ; route pièce sans second facteur. Tests `src/test/kyc-review.test.ts`, `acces-nomme.test.ts`, `mesure-a-plusieurs-mains.test.ts`, `registre-ecartes.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/clients/actions.ts`

## DK-18 · Activité d'un client (fiche « tout ce qu'il a fait »)

- Route : `/desk/clients/activite`, `src/app/desk/clients/activite/page.tsx`.
- Qui : `requireDesk` ; `notFound()` si le client est inconnu.
- Navigation : depuis la fiche DK-17 ; lien de la page vers `/desk/journal?registre=gestes`.
- Sert à : voir en une page ce qu'un client a fait (fil et tenue du compte), complément de la fiche dossier.
- LIT : `listClientFiles`, `listContacts`, `get`, registre des gestes.
- ÉCRIT : rien.
- Dépendances : aucune.
- Incomplet/douteux : lue au niveau doc et appels de données.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/clients/activite/page.tsx`

## DK-19 · Vue quantitative des clients

- Route : `/desk/clients/quantitatif`, `src/app/desk/clients/quantitatif/page.tsx`.
- Qui : `requireDesk("/desk/clients")`.
- Navigation : onglet « Vue quantitative », groupe Les clients.
- Sert à : chiffrer le fonds de dossiers clients (comptages, répartitions) en une page.
- LIT : `listClientFiles`.
- ÉCRIT : rien.
- Dépendances : aucune.
- Incomplet/douteux : lue au niveau appels de données.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/clients/quantitatif/page.tsx`

## DK-20 · Commissionnement (direction seule)

Seuls l'existence, les rôles et les gestes sont décrits ; aucune valeur.

- Route : `/desk/commissionnement`, `src/app/desk/commissionnement/page.tsx` (`Formulaires.tsx`, `actions.ts`, route `export/route.ts`).
- Qui : `requireResponsable` (page, actions, export). Onglet masqué aux non-responsables.
- Navigation : onglet « Commissionnement », groupe Les clients.
- Sert à : tenir, fonds par fonds et par société de gestion, les conditions qu'un partenaire verse à la maison, le dû du mois et le cycle des relevés.
- LIT : `listOffers`, `listIntents`, `listPrive` (table `desk_prive`, jamais `reference`), `chargerLeCommissionnement` (`src/lib/domain/commissionnement.ts`).
- ÉCRIT : `enregistrerConditions` : pose une version de conditions avec date de départ et motif obligatoire, crée au besoin une société ou un code de fonds, peut s'appliquer à tous les fonds d'une société ; refus d'un départ dans un mois dont le relevé est envoyé ; audit `commissionnement.conditions` / `commissionnement.societe` oui, sans taux (la doc du fichier le dit) ; expectedVersion non ; quatre yeux non ; approvalReason non. `apercuDesConditions` : simule sur six mois observés, aucun écrit. `changerEtatDuReleve` : fait avancer le relevé d'une société pour un mois (l'envoi fige le mois) ; audit `commissionnement.releve` oui.
- Gestes : éditer la grille, aperçu d'impact, appliquer à tous les fonds, relevés par société, export CSV pour la comptabilité.
- États : bandeau d'écarts (fonds sans conditions, accord qui échoit...).
- Dépendances : table `desk_prive` (migration 0130).
- Incomplet/douteux : modification par un seul responsable, sans second regard. Tests `src/test/commissionnement.test.ts`, `desk-only.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/commissionnement/actions.ts`

## DK-21 · Comparer (vue desk du comparatif)

- Route : `/desk/comparer`, `src/app/desk/comparer/page.tsx` (`TauxBancaireForm.tsx`, `actions.ts`).
- Qui : page `requireDesk` ; réglage du taux bancaire de référence : `requireResponsable`.
- Navigation : onglet « Comparer », groupe Vue client.
- Sert à : voir le comparatif tel que le client le voit et fixer le taux bancaire de référence qu'il affiche.
- LIT : `loadTauxBancaire`, composant partagé `ComparerBody` (mode desk).
- ÉCRIT : `fixerTauxBancaire` : taux annuel de 0 à 25 % et sa date, dans `reference` ; audit `policy.taux_bancaire` oui avec l'avant ; revalide aussi la page publique `/comparer`.
- Gestes : saisir le taux (responsable).
- Dépendances : aucune.
- Incomplet/douteux : test `src/test/comparer.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/comparer/actions.ts`

## DK-22 · Courbe (renvoi)

- Route : `/desk/courbe`, `src/app/desk/courbe/page.tsx`.
- Qui : layout seul.
- Navigation : aucune (adresse gardée pour les signets) ; redirige vers `/desk/analyses#courbe` (DK-09).
- Sert à : ne pas casser un ancien lien.
- LIT / ÉCRIT : rien.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/courbe/page.tsx`

## DK-23 · Courbes BEAC

- Route : `/desk/courbes-beac`, `src/app/desk/courbes-beac/page.tsx` (route `export/route.ts`).
- Qui : `requireDesk` ; export : `getSession`+`isDesk`.
- Navigation : onglet « Courbes BEAC », groupe Le marché.
- Sert à : tracer les courbes des taux de la BEAC (axe durée ou axe temps, préréglages), les réglages vivant dans l'adresse.
- LIT : `courbesBeac`, `src/lib/market/courbes-beac-vue.ts`.
- ÉCRIT : rien. Export CSV.
- Dépendances : alimentée par `/api/cron/beac-courbe`.
- Incomplet/douteux : tests `src/test/courbe-beac.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/courbes-beac/page.tsx`

## DK-24 · Dépôt

- Route : `/desk/depot`, `src/app/desk/depot/page.tsx` (route `boc/[date]/route.ts`).
- Qui : layout seul ; route PDF : `getSession`+`isDesk`.
- Navigation : onglet « Dépôt », groupe La maison.
- Sert à : répondre à « où est le fichier » : bulletins lus (et leur PDF gardé), sources reçues, documents émis, modèles, références des chiffres.
- LIT : `listBulletins`, `listDocuments`, `listIntake`.
- ÉCRIT : rien.
- Gestes : ouvrir un PDF (bibliothèque d'abord, sinon redirection vers le lien d'origine), liens vers `/desk/bulletins`, `/desk/documents`, `/desk/docs/documents`, `/desk/docs/sources`, `/desk/referentiel/modeles`.
- Dépendances : `BIBLIOTHEQUE_WEB`, `BIBLIOTHEQUE_DISQUE`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/depot/page.tsx`

## DK-25 · Dette des États

- Route : `/desk/dette`, `src/app/desk/dette/page.tsx`.
- Qui : `requireDesk`.
- Navigation : onglet « Dette des États », groupe Le marché.
- Sert à : montrer la dette de chaque État par ses deux portes (cote BVMAC et adjudication), en deux colonnes sans total.
- LIT : `encoursDette`, `operationsDuTresor`, `trousDeLEncours`, `listTours`, `derniereEcritureDesSeries`.
- ÉCRIT : rien.
- Dépendances : alimentation par les robots (aucun cron relié ici, non vérifié).
- Incomplet/douteux : lue au niveau doc et appels de données. Test `src/test/dette-souveraine.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/dette/page.tsx`

## DK-26 · Documentation (porte d'entrée)

- Route : `/desk/docs`, `src/app/desk/docs/page.tsx` (`Outline.tsx`).
- Qui : layout seul.
- Navigation : onglet « Documentation », groupe La maison.
- Sert à : lister les pages de documentation (cartes, recherche, filtre de public).
- LIT : `src/data/docs/*.ts`, `src/data/desk-guide`.
- ÉCRIT : rien.
- Incomplet/douteux : règle `checkedOn` des pages (tests `src/test/docs.test.ts`, `docs-exactes.test.ts`).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/docs/page.tsx`

## DK-27 · Une page de documentation

- Route : `/desk/docs/[slug]`, `src/app/desk/docs/[slug]/page.tsx`.
- Qui : layout seul ; `notFound()` si le slug est inconnu.
- Navigation : depuis DK-26 (slugs : `documents`, `sources`, etc., définis dans `src/data/docs/`).
- Sert à : lire une page : plan à gauche, texte, liste de documents à droite.
- LIT : `src/data/docs`, `src/lib/documents/stats`.
- ÉCRIT : rien.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/docs/[slug]/page.tsx`

## DK-28 · Notes de travail de l'assistant

- Route : `/desk/docs/notes`, `src/app/desk/docs/notes/page.tsx`.
- Qui : layout seul (tout le desk).
- Navigation : onglet « Notes du lecteur » (groupe La maison) ; lien depuis la documentation.
- Sert à : montrer des notes Markdown de `docs/notes/*.md` lues sur disque à chaque visite (`src/lib/notes.ts`).
- LIT : système de fichiers `docs/notes/*.md` (inclus au bundle par `next.config.ts`, `outputFileTracingIncludes`).
- ÉCRIT : rien.
- Incomplet/douteux : expose à tout membre du desk des notes de travail de l'assistant (dont `MEMORY.md`) : à relire avant remise à une agence (contenu non audité ici).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/notes.ts`

## DK-29 · Documents (émis aux clients)

- Route : `/desk/documents`, `src/app/desk/documents/page.tsx` (`Buttons.tsx`, `actions.ts`).
- Qui : layout seul pour la page ; actions `requireDesk`.
- Navigation : onglet « Documents », groupe Les clients.
- Sert à : générer, envoyer et marquer les documents d'un ordre (bulletin, fonds, cession, allocation, non-allocation, opéré) et le bordereau d'une adjudication.
- LIT : `listDocuments`, `listIntents`, `listOffers`, `get`.
- ÉCRIT : `generateDocumentAction` : produit un document (`generateForIntent`) ; audit non. `generateBordereauAction` : produit le bordereau et passe en « transmise » les ordres fermes confirmés de l'adjudication ; audit oui pour chaque transition (`intent.transition`), pas pour le document. `markDocumentAction` : envoie par WhatsApp ou e-mail ou marque « signé » (reçu par le desk) ; audit non (`logEvent` seulement).
- Gestes : générer, envoyer, marquer signé, filtre `type`.
- Dépendances : notifications (noms en DK-01).
- Incomplet/douteux : marquer un document « signé » sans contrôle de pièce ni audit. Test `src/test/page-documents.test.ts`, `document-chain.test.ts`.
- Certitude : [PARTIEL]
- Preuve : `src/app/desk/documents/actions.ts`

## DK-30 · Encaissements

- Route : `/desk/encaissements`, `src/app/desk/encaissements/page.tsx` (`Encaisser.tsx`, `Versements.tsx`, `actions.ts`, `payout-actions.ts`).
- Qui : `requireDesk` (page et actions).
- Navigation : onglet « Encaissements », groupe Les clients.
- Sert à : lister ce que les émetteurs doivent et n'a pas été reçu, inscrire un encaissement contre sa pièce, et traiter les demandes de versement des clients.
- LIT : `listCash`, `listIntents`, `listOffers`, `listTemoignages`, `demandesOuvertes` (`payout-actions.ts`).
- ÉCRIT : `porterAuJournal` : inscrit un coupon reçu (pièce, montant reçu, date de valeur, écart gardé) ; audit `cash.encaissement` oui ; unicité par clef de flux. `payerRestitution` : inscrit le versement du disponible recalculé, ferme la demande, produit l'avis de versement, prévient le client ; audit `cash.restitution` oui. `refuserRestitution` : refus avec motif obligatoire, le client est prévenu ; audit `cash.refus` oui. expectedVersion non ; quatre yeux non (aucun plafond de montant).
- Gestes : encaisser, payer, refuser.
- États : « Cette échéance est déjà portée au journal. », « Le disponible est à zéro ».
- Dépendances : notifications.
- Incomplet/douteux : « Versement » est une écriture de journal : aucun appel de virement bancaire dans le code lu ; l'ordre réel du virement se fait hors application. Pas de second regard sur le versement. `demandesOuvertes` est une fonction asynchrone exportée d'un fichier d'actions serveur sans garde. Tests `src/test/restitution.test.ts`, `encaissement-preuve.test.ts`.
- Certitude : [PARTIEL]
- Preuve : `src/app/desk/encaissements/payout-actions.ts`

## DK-31 · Équipe (direction seule)

- Route : `/desk/equipe`, `src/app/desk/equipe/page.tsx` (`Forms.tsx`, `actions.ts`).
- Qui : `requireResponsable` (page et actions). L'onglet n'est pas dans `DIRECTION_SEULE` : il s'affiche à tous mais la page redirige un opérateur.
- Navigation : onglet « Équipe », groupe La maison.
- Sert à : donner, changer ou retirer l'accès au desk.
- LIT : `listStaff`.
- ÉCRIT : `addStaffAction` : donne un rôle desk ou responsable à un compte existant ; audit `staff.role` oui. `setNameAction` : corrige un nom ; audit `staff.nom` oui. `setRoleAction` : change ou retire un rôle (jamais le sien, jamais le dernier responsable) ; audit oui.
- Gestes : ajouter par e-mail, renommer, changer de rôle, retirer.
- Incomplet/douteux : un responsable peut en nommer un autre sans second regard ; l'adresse e-mail d'une personne est écrite dans l'audit (`after.email`).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/equipe/actions.ts`

## DK-32 · Fonds (vue desk)

- Route : `/desk/fonds`, `src/app/desk/fonds/page.tsx`.
- Qui : `requireDesk`.
- Navigation : onglet « Fonds », groupe Vue client.
- Sert à : voir la liste des fonds telle que le client la voit (même composant `FondsBody`), avec accès à la ligne du desk.
- LIT : via `FondsBody`.
- ÉCRIT : rien.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/fonds/page.tsx`

## DK-33 · Frais (barème)

- Route : `/desk/frais`, `src/app/desk/frais/page.tsx` (`Formulaire.tsx`, `actions.ts`).
- Qui : page `requireDesk` ; colonne « Reçu de tiers · desk seulement » et formulaires réservés aux responsables (`isResponsable`) ; action `requireResponsable`.
- Navigation : onglet « Frais », groupe Les clients.
- Sert à : voir et arrêter les cinq règles de frais (ce que le client couvre, date de départ).
- LIT : `loadBaremeDeFrais`, `loadHistoriqueDeFrais`.
- ÉCRIT : `arreterRegle` : fixe une règle ; une hausse exige une date de départ à trente jours au moins ; une règle sans date calcule zéro ; l'ancienne règle est gardée dans un historique ; la part client va dans `reference` (publique), la part tiers dans `desk_prive` (écrite d'abord) ; audit `policy.frais` oui avec avant/après ; expectedVersion non ; quatre yeux non.
- Incomplet/douteux : l'audit `policy.frais` reçoit la règle entière (champs « tiers » compris) et `/desk/journal` (DK-42) l'affiche à tout membre du desk : contraire à la consigne du projet que l'audit ne porte pas ce que la maison reçoit de tiers. À vérifier (constat C1). Dépend de la migration 0130 (le message d'erreur nomme `desk_prive` si elle manque). Test `src/test/frais.test.ts`.
- Certitude : [PARTIEL]
- Preuve : `src/app/desk/frais/actions.ts`

## DK-34 · Frais de tiers (rapprochement, direction seule)

- Route : `/desk/frais/rapprochement`, `src/app/desk/frais/rapprochement/page.tsx` (`Formulaire.tsx`, `actions.ts`).
- Qui : page `requireResponsable` ; **action `saisirLeRecu` : `requireDesk` seulement**.
- Navigation : onglet « Frais de tiers », groupe Les clients (masqué aux opérateurs).
- Sert à : confronter ce qui était attendu d'un partenaire ou d'un émetteur pour un mois à ce qui est arrivé (saisi par le desk).
- LIT : `listFundNavs`, `listIntents`, `listOffers`, `listPrive`, `loadRegistry`.
- ÉCRIT : `saisirLeRecu` : somme reçue et date, dans `desk_prive` ; audit `frais.recu` oui avec avant/après (montants, donc lisibles par `/desk/journal`) ; expectedVersion non.
- Incomplet/douteux : écart d'accès : la page est direction seule mais l'action est ouverte à tout le desk (constat C2). Montants dans l'audit (constat C1).
- Certitude : [PARTIEL]
- Preuve : `src/app/desk/frais/rapprochement/actions.ts`

## DK-35 · Suivi des frais (direction seule)

- Route : `/desk/frais/suivi`, `src/app/desk/frais/suivi/page.tsx`.
- Qui : `requireResponsable`.
- Navigation : onglet « Suivi des frais », groupe Les clients (masqué aux opérateurs).
- Sert à : trois chiffres (à encaisser, encaissés, attendu de tiers) et un tableau, calculés avec la règle de la date de chaque ordre.
- LIT : `listIntents`, `listOffers`, barème et historique ; `loadRegistry`.
- ÉCRIT : rien.
- Incomplet/douteux : « À recevoir de tiers » est calculé, pas un reçu rapproché (dit par la page).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/frais/suivi/page.tsx`

## DK-36 · Droits de garde

- Route : `/desk/garde`, `src/app/desk/garde/page.tsx` (`Formulaires.tsx`, `apercu.ts`, `actions.ts`).
- Qui : page `requireDesk` ; actions `requireResponsable`.
- Navigation : onglet « Droits de garde », groupe Les clients.
- Sert à : fixer le barème des droits de garde (fermé par défaut) et émettre les avis d'une période close en prélevant ce qui est dû.
- LIT : `listCustodyNotices`, `loadBaremeGarde`, aperçu par client (`apercuGarde`).
- ÉCRIT : `arreterBareme` : écrit le barème dans `reference` ; audit `policy.garde` oui avec avant/après (libellé de l'audit nomme le taux) ; expectedVersion non. `emettreAvis` : pour chaque client de la période, `addCash` du dû, crée l'avis de garde, produit le PDF, prévient le client ; audit `garde.avis` oui par client ; boucle non atomique ; quatre yeux non.
- Gestes : arrêter ou refermer le barème, aperçu par période, émettre les avis.
- États : barème fermé = « rien n'est prélevé ».
- Incomplet/douteux : un seul responsable déclenche un prélèvement de masse ; `emettreAvis` n'a pas de transaction. Tests `src/test/garde.test.ts`, `garde-plafond.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/garde/actions.ts`

## DK-37 · Gestionnaires (direction seule)

Seuls l'existence, les rôles et les gestes sont décrits.

- Route : `/desk/gestionnaires`, `src/app/desk/gestionnaires/page.tsx` (`Formulaire.tsx`, `actions.ts`).
- Qui : `requireResponsable` (page et actions). Onglet masqué aux opérateurs.
- Navigation : onglet « Gestionnaires », groupe Les clients.
- Sert à : inviter un gestionnaire de fonds (adresse, nom, sociétés de gestion lues) et retirer un accès ; l'espace destinataire est `/gestion` (hors de ce lot).
- LIT : `listPrive(KIND_ACCES_GESTIONNAIRE)` (table `desk_prive`). Aucune donnée de fonds ou de commissionnement n'est lue.
- ÉCRIT : `inviterUnGestionnaire` : pose ou met à jour un accès ; audit `gestionnaire.invite` / `gestionnaire.acces_modifie` oui ; `retirerUnAcces` : passe l'accès à inactif sans suppression ; audit `gestionnaire.retire` oui. Aucun envoi d'e-mail dans l'action : la personne se connecte avec son adresse.
- Incomplet/douteux : l'identifiant d'entité de l'audit est l'adresse e-mail de l'invité, lisible par tout le desk dans le journal. Test `src/test/gestionnaire.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/gestionnaires/actions.ts`

## DK-38 · Guide du desk

- Route : `/desk/guide`, `src/app/desk/guide/page.tsx`.
- Qui : layout seul.
- Navigation : lien « Guide » de `DeskNav` et onglet du groupe La maison.
- Sert à : manuel du desk (les deux rôles, la visite guidée, une section par page avec captures `public/guide/<key>.png`).
- LIT : `src/data/desk-guide`.
- ÉCRIT : rien.
- Incomplet/douteux : captures régénérées par `npm run guide:shots` ; tests `src/test/guide-link.test.ts`, `guide-en.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/guide/page.tsx`

## DK-39 · Indice (notes, publication)

- Route : `/desk/indice`, `src/app/desk/indice/page.tsx` (`Publish.tsx`, `actions.ts`, route `pdf/route.ts`).
- Qui : `requireDesk` (page, actions, route PDF).
- Navigation : onglet « Notes », groupe Publier.
- Sert à : publier la note mensuelle (PDF numéroté, conservé aux Documents) et la note trimestrielle (page publique `/indice/note/<trimestre>`).
- LIT : `listDocuments`, `src/lib/documents/generate`.
- ÉCRIT : `publishNoteAction` : publie le mois (`publishIndexNote`) ; audit non (`logEvent`). `publishQuarterAction` : publie le trimestre (`publishQuarterNote`) ; audit non ; revalide la page publique.
- Gestes : publier le mois, publier le trimestre, aperçu PDF.
- Dépendances : crons `/api/cron/note-indice` (3 du mois, 06:40 UTC), `/api/cron/note-trimestre` (5 janvier, avril, juillet, octobre, 07:00 UTC).
- Incomplet/douteux : publication publique sans audit structuré ni second regard (constat C3). Tests `src/test/indice-fenetre.test.ts`, `indice-sur-la-periode.test.ts`.
- Certitude : [PARTIEL]
- Preuve : `src/app/desk/indice/actions.ts`

## DK-40 · Indice, aperçu

- Route : `/desk/indice/apercu`, `src/app/desk/indice/apercu/page.tsx`.
- Qui : `requireDesk`.
- Navigation : onglet « Indice », groupe Le marché ; lien depuis DK-39.
- Sert à : voir l'indice avant publication.
- LIT : `comptesDesEmetteurs`, `src/lib/market/index-data`.
- ÉCRIT : rien.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/indice/apercu/page.tsx`

## DK-41 · Intention (un ordre ouvert)

- Route : `/desk/intentions/[id]`, `src/app/desk/intentions/[id]/page.tsx` (`Cash.tsx`, `CancelOrder.tsx`, `CounterOffer.tsx`, `Compose.tsx`, `Messages.tsx`, `cash-actions.ts`, `message-actions.ts`).
- Qui : layout seul pour la page (`notFound()` si inconnue) ; actions `requireDesk`.
- Navigation : lien « Intention » depuis le Carnet (DK-01) ; pas d'onglet.
- Sert à : instruire un ordre : ce que le client a envoyé, contrôles, historique, positions, messages, et la décision.
- LIT : `listIntents`, `listOffers`, `listEvents`, `listNotifications`, `listContacts`, `getClientFileByUser`, `getFinancialProfile`, `getPrefs`, `getChannelStatus`, `clientCash` ; `loadRegistry()` oui.
- ÉCRIT : `transitionIntent` (DK-01) ; `proposeCounter` (`counter-actions.ts`) : contre-proposition (quantité ou prix, avec échéance) sans appliquer ; audit `intent.counter` oui ; `recordProvision` : inscrit une provision reçue pour l'ordre, prévient le client ; audit `cash.provision` oui ; `recordRestitution` : restitue le solde calculé ; audit `cash.restitution` oui ; `notePreparedMessage` : trace qu'un message a été préparé ; audit non (`logEvent`). expectedVersion non ; quatre yeux non.
- Gestes : changer l'état, annuler avec motif, contre-proposer, inscrire une provision, restituer, préparer un message (WhatsApp, e-mail, copie).
- Dépendances : notifications.
- Incomplet/douteux : `clientCash` est une fonction asynchrone exportée d'un fichier « use server » sans garde, qui rend position et dernières écritures d'espèces d'un client : exposition possible d'une action sans authentification si elle est référencée côté navigateur (constat C4, non confirmée). Tests `src/test/cash.test.ts`, `restitution.test.ts`, `counter.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/intentions/[id]/cash-actions.ts`

## DK-42 · Journal d'audit

- Route : `/desk/journal`, `src/app/desk/journal/page.tsx` (`Gestes.tsx`, route `gestes.csv/route.ts`).
- Qui : `requireDesk` ; export CSV : `getSession`+`isDesk`.
- Navigation : onglet « Journal », groupe La maison.
- Sert à : deux registres sous une adresse : les décisions du desk (chaîne d'audit) et les gestes des clients (`?registre=gestes`).
- LIT : `listAudit({entity, limit:200})`, `listClientActions` (30 jours, 20 000 lignes), `listContacts`.
- ÉCRIT : rien.
- Gestes : filtres entité, genre, client, dates, recherche `q`, export CSV du registre des gestes.
- États : différences avant/après tronquées à soixante caractères par valeur.
- Incomplet/douteux : tout membre du desk lit toutes les entrées d'audit, y compris `policy.frais` et `frais.recu` (constat C1). Test `src/test/journal-client.test.ts`, `audit-chain.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/journal/page.tsx`

## DK-43 · Ligne (fiche d'une ligne et ses versions)

- Route : `/desk/lignes/[id]`, `src/app/desk/lignes/[id]/page.tsx` (`DocumentsForm.tsx`, `LifecycleForm.tsx`, `RestoreForm.tsx`, `actions.ts`).
- Qui : `requireDesk` ; `notFound()` si la ligne est inconnue.
- Navigation : depuis le Carnet (DK-01) et les listes ; pas d'onglet.
- Sert à : retirer ou remettre en ligne une ligne, restaurer une version passée, joindre ou retirer un document de la fiche client.
- LIT : `getOffer`, `listOfferVersions`, `listAudit`, `listIntents`.
- ÉCRIT : `withdrawOfferAction` : retire (jamais supprimée) ; audit `offer.withdraw` oui ; expectedVersion oui ; quatre yeux non. `relistOfferAction` et `restoreVersionAction` : approvalReason oui + `quatreYeux` oui (sinon approbation) + expectedVersion oui + audit oui (`offer.relist`, `offer.restore`, `approval.request`). `attachDocumentAction` : dépose un PDF, PNG ou JPEG (15 Mo) dans le seau ; audit `offer.document` oui ; expectedVersion oui ; type vérifié sur le type annoncé par le navigateur uniquement. `removeDocumentAction` : audit oui ; expectedVersion oui.
- Gestes : retirer avec motif, remettre en ligne, restaurer, joindre, retirer un document.
- Incomplet/douteux : retrait immédiat par un seul opérateur. Test `src/test/lecture-du-desk.test.ts`, `desk-quatre-yeux.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/app/desk/lignes/[id]/actions.ts`

---

## Synthèse

| Id | Route | Accès | Écrit en base ? | Audité ? | Étiquette |
| --- | --- | --- | --- | --- | --- |
| DK-01 | /desk | desk (layout) | oui (état des ordres, espèces) | oui (transition) | IMPLÉMENTÉ |
| DK-02 | /desk/a-la-une | desk | oui (offre, diffusion) | oui | IMPLÉMENTÉ |
| DK-03 | /desk/a-valider | desk (layout) | oui (file, offres) | oui, sauf brouillon | IMPLÉMENTÉ |
| DK-04 | /desk/a-valider/chargement | desk | oui | oui (dans la lib) | IMPLÉMENTÉ |
| DK-05 | /desk/actualites | desk (layout) | oui (actualités) | oui | IMPLÉMENTÉ |
| DK-06 | /desk/adjudications | desk | oui (séances) | oui, sauf enregistrement et lecture auto | IMPLÉMENTÉ |
| DK-07 | /desk/adjudications/import | desk | oui | oui | IMPLÉMENTÉ |
| DK-08 | /desk/adjudications/tableau | desk | non | sans objet | IMPLÉMENTÉ |
| DK-09 | /desk/analyses | desk | oui (anomalie vue) | oui | IMPLÉMENTÉ |
| DK-10 | /desk/annonce | desk | oui (reference) | oui | IMPLÉMENTÉ |
| DK-11 | /desk/approbations | desk (lecture) ; responsable (décision) | oui | oui | IMPLÉMENTÉ |
| DK-12 | /desk/beac | desk | non | sans objet | IMPLÉMENTÉ |
| DK-13 | /desk/budgets | desk | oui | oui | IMPLÉMENTÉ |
| DK-14 | /desk/budgets/[pays] | desk | oui (notes) | oui | IMPLÉMENTÉ |
| DK-15 | /desk/bulletins | desk (layout) | oui (bulletins, jugements) | non (logEvent) | PARTIEL |
| DK-16 | /desk/bulletins/[seance] | desk (layout) | oui (jugements) | non (logEvent) | IMPLÉMENTÉ |
| DK-17 | /desk/clients | desk (layout) ; mesure : responsable | oui | oui, sauf avis de coupon et réclamation | IMPLÉMENTÉ |
| DK-18 | /desk/clients/activite | desk | non | sans objet | IMPLÉMENTÉ |
| DK-19 | /desk/clients/quantitatif | desk | non | sans objet | IMPLÉMENTÉ |
| DK-20 | /desk/commissionnement | responsable | oui (desk_prive) | oui (sans taux) | IMPLÉMENTÉ |
| DK-21 | /desk/comparer | desk ; réglage : responsable | oui (reference) | oui | IMPLÉMENTÉ |
| DK-22 | /desk/courbe | desk (layout) | non (redirection) | sans objet | IMPLÉMENTÉ |
| DK-23 | /desk/courbes-beac | desk | non | sans objet | IMPLÉMENTÉ |
| DK-24 | /desk/depot | desk (layout) | non | sans objet | IMPLÉMENTÉ |
| DK-25 | /desk/dette | desk | non | sans objet | IMPLÉMENTÉ |
| DK-26 | /desk/docs | desk (layout) | non | sans objet | IMPLÉMENTÉ |
| DK-27 | /desk/docs/[slug] | desk (layout) | non | sans objet | IMPLÉMENTÉ |
| DK-28 | /desk/docs/notes | desk (layout) | non | sans objet | IMPLÉMENTÉ |
| DK-29 | /desk/documents | desk (layout) | oui (documents, états d'ordre) | partiel | PARTIEL |
| DK-30 | /desk/encaissements | desk | oui (espèces, demandes) | oui | PARTIEL |
| DK-31 | /desk/equipe | responsable | oui (rôles) | oui | IMPLÉMENTÉ |
| DK-32 | /desk/fonds | desk | non | sans objet | IMPLÉMENTÉ |
| DK-33 | /desk/frais | desk ; écriture : responsable | oui (reference, desk_prive) | oui | PARTIEL |
| DK-34 | /desk/frais/rapprochement | page : responsable ; action : desk | oui (desk_prive) | oui | PARTIEL |
| DK-35 | /desk/frais/suivi | responsable | non | sans objet | IMPLÉMENTÉ |
| DK-36 | /desk/garde | desk ; actions : responsable | oui (espèces, avis) | oui | IMPLÉMENTÉ |
| DK-37 | /desk/gestionnaires | responsable | oui (desk_prive) | oui | IMPLÉMENTÉ |
| DK-38 | /desk/guide | desk (layout) | non | sans objet | IMPLÉMENTÉ |
| DK-39 | /desk/indice | desk | oui (documents publiés) | non (logEvent) | PARTIEL |
| DK-40 | /desk/indice/apercu | desk | non | sans objet | IMPLÉMENTÉ |
| DK-41 | /desk/intentions/[id] | desk (layout) | oui (ordres, espèces) | oui, sauf message préparé | IMPLÉMENTÉ |
| DK-42 | /desk/journal | desk | non | sans objet | IMPLÉMENTÉ |
| DK-43 | /desk/lignes/[id] | desk | oui (offres, documents) | oui | IMPLÉMENTÉ |

## Constats transverses

- **C1. Audit lisible par tout le desk et porteur de ce que la maison reçoit de tiers.** `arreterRegle` (`src/app/desk/frais/actions.ts`, ligne 90) passe la règle entière en avant/après, champs « tiers » compris ; `saisirLeRecu` (`src/app/desk/frais/rapprochement/actions.ts`, ligne 30) y met le montant reçu. `/desk/journal` (`listAudit`, 200 entrées) les affiche à tout opérateur, sans filtre dans `src/lib/audit.ts` ni dans la page. La consigne du projet dit que l'audit du commissionnement ne porte jamais un taux ; le même soin n'est pas appliqué au barème des frais.
- **C2. Action plus ouverte que sa page.** `saisirLeRecu` (`requireDesk`) alors que `/desk/frais/rapprochement` est `requireResponsable`.
- **C3. Écritures publiques ou sensibles sans `audit()`** : publication de la note mensuelle et trimestrielle (DK-39), génération et marquage « signé » de documents (DK-29), relectures et jugements de bulletins (DK-15), avis de coupon et réclamation (DK-17), `saveDraftAction` (DK-03), `saveResultAction` et `proposeResultAction` (DK-06), `notePreparedMessage` (DK-41). Elles passent par `logEvent` (fil d'événements), pas par la chaîne d'audit.
- **C4. Fonctions asynchrones exportées sans garde dans des fichiers « use server »** : `clientCash` (`intentions/[id]/cash-actions.ts`), `demandesOuvertes` (`encaissements/payout-actions.ts`), `preferredChannel` (`clients/acts-actions.ts`). Elles ne sont importées que par des composants serveur ; je n'ai pas vérifié si Next 16 les retire de la liste des actions exposées. À confirmer par un test d'intégration avant remise.
- **C5. Route handlers sans second facteur.** Les routes `export`, `source/[id]`, `fournisseur`, `pdf/[seance]`, `boc/[date]`, `gestes.csv`, `clients/piece/...` testent `getSession()` + `isDesk()` ; seul `requireDesk()` (pages, actions) applique le second facteur. Un compte desk dont la session n'a pas passé le second facteur pourrait donc télécharger ces fichiers, dont les pièces d'identité des dossiers (`clients/piece`). À vérifier : si `getSession()` renvoie une session avant la vérification du second facteur.
- **C6. Pages desk sans garde propre** (layout seul) : DK-01, 03, 05, 15, 16, 17, 22, 24, 26, 27, 28, 29, 38, 41. La doc Next du dépôt recommande une vérification dans chaque page.
- **C7. Pas de second regard** (quatre yeux ou autre) sur : approbation KYC (DK-17), versement d'un client (DK-30), émission des droits de garde (DK-36), changement de rôle et ajout d'un responsable (DK-31), retrait d'une ligne (DK-43), conditions de commissionnement (DK-20), confirmation d'une adjudication (DK-06). Le quatre yeux existe sur : publication et remise en ligne d'une ligne, accès nommés, mesures sur un compte, décision d'approbation.
- **C8. SSRF possible à la lecture d'un lien** (`readLinkAction`, DK-05) : l'adresse saisie est appelée côté serveur sans contrôle d'adresse interne lu.
- **C9. Aucun `loading.tsx` ni `error.tsx` propre au desk** ; seul `src/app/loading.tsx` existe. Aucun TODO ni FIXME dans les dossiers de cette moitié.

## Ce qui n'est pas relevé

- Les dossiers de M à Z (autre agent) : marche, messages, pays, pieces, place, prelevements, rapprochement, referentiel, registre, repertoire, reporting, resultats, robot, sante, societes, sondage, statuts, titres, today (composants de DK-01 lus seulement par leur usage), virements. Pour `/desk/registre` (registre des parts), voir l'autre fiche.
- Les valeurs des taux, parts de droits, rétrocessions : non relevées par consigne (DK-20, DK-33 à DK-37, DK-30 pour les montants).
- DK-09, DK-12, DK-18, DK-19, DK-23, DK-25, DK-40 : lus au niveau des commentaires d'en-tête, des appels de données et des gardes, pas ligne à ligne (pages très longues, lecture seule).
- Le contenu des composants clients (`ValidateForm.tsx`, `Rapport.tsx`, `Comparateur.tsx`, `ClientActs.tsx`, etc.) : non lu hors des actions qu'ils appellent.
- Les libs appelées (`src/lib/intake/*`, `src/lib/market/*`, `src/lib/notify/*`, `src/lib/documents/generate.ts`) : lues uniquement pour les variables d'environnement, l'audit et le chargement du registre.
- Le comportement réel des notifications (`NOTIFY_DEMO`, `WA_FREEFORM`) et du stockage (bucket `sources`) : non exécuté.
- Les tables et migrations (`supabase/migrations/*.sql`) : non relues ; les noms de tables viennent des appels `repo()`.
- Les tests : seuls les noms de fichiers ont été relevés ; aucun n'a été lancé.
- `src/app/desk/featured/` n'est pas une page : composant et actions de DK-02, avec deux tests locaux.
- `npm test`, `typecheck` et `lint` : non lancés (lecture seule).
