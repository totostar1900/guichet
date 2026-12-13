# Desk (back-office) : écrans M à Z et racine, relevé en lecture seule

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code, en lecture seule (aucune base ni donnée de client lue). Les constats n'ont pas tous été recoupés : une fiche non recoupée est une **lecture**, pas une preuve ; le fichier cité fait foi. Les colonnes de conformité ne contiennent que des **questions**. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

Périmètre : dossiers de `src/app/desk/` de M à Z, plus `layout.tsx` et `actions.ts` à la racine (`counter-actions.ts` est aussi à la racine : noté en DM-02). Le dossier A à L et `page.tsx` (Carnet) sont relevés par un autre agent.
Méthode : lecture du code, recoupée avec `docs/transmission/reference/{ecrans,routes,actions}.md`. Aucune base ni service externe n'a été interrogé. Aucune valeur de taux de rétrocession, de part des droits ni de commissionnement n'est citée.

## Conventions de lecture

- **Garde commune** : le layout appelle `requireDesk()` (`src/lib/auth/index.ts`). Elle exige une session, puis `isDesk` (rôle `desk` ou `responsable`, sinon renvoi vers le site client), puis, en mode Supabase, le second facteur (enrôlé et vérifié) sauf si `DESK_MFA=off`.
- **Direction** : `requireResponsable()` redirige vers `/desk?acces=responsable` si le rôle n'est pas `responsable`.
- Une garde de layout ne couvre ni les actions serveur ni les routes GET : chacune doit porter la sienne. Quand la page n'a pas sa propre garde, la fiche l'indique ("layout seul").
- Mention « Audité » : appel à `audit()` (journal d'audit avec avant/après). `logEvent` seul est un fil du desk, pas un audit.

---

## DM-01 · Layout du desk, garde commune et navigation

- Route / fichier : toutes les routes `/desk/*` ; `src/app/desk/layout.tsx`.
- Accès : `requireDesk()` (desk ou responsable, second facteur obligatoire sauf `DESK_MFA=off`). Le layout rend ensuite `children` et `DeskTour` (visite guidée).
- Navigation : la barre `DeskNav` (`src/components/DeskNav.tsx`) est posée par chaque page ; elle lit la table `DESK_GROUPS` de `src/lib/desk-groupes.ts`. Six groupes : La journée, Les clients, Le marché, Publier, Vue client, La maison, plus un lien Guide. Au-delà de 1040 px elle vit dans une colonne de gauche et publie ses pastilles (badges) à un magasin client (`DeclarerBadges`).
- Filtrage par rôle de la navigation : seul un ensemble `DIRECTION_SEULE` est masqué aux non-responsables (commissionnement, gestionnaires, suivi des frais, frais de tiers : écrans A à L). Les liens vers `/desk/referentiel/{bareme,registre,reglement,souffrance,relances}` restent visibles pour tout le desk alors que ces pages sont réservées à la direction : le clic redirige vers `/desk?acces=responsable`.
- Sert à : garantir qu'aucune page du desk ne s'ouvre sans session desk et sans second facteur, et ranger les pages par type de travail.
- Lit : session (`getSession`). Écrit : rien.
- Dépendances : `DESK_MFA`. Mode `dev` (sans `NEXT_PUBLIC_SUPABASE_URL`) : session de démonstration, pas de second facteur.
- Douteux : la garde du layout seule laisse une page sans second contrôle si elle est un jour rendue hors de ce layout. Plusieurs pages M à Z n'ont pas de `requireDesk` propre (voir fiches).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/layout.tsx`

## DM-02 · Actions serveur racine (`actions.ts`, `counter-actions.ts`)

- Route / fichier : aucune page ; appelées depuis `/desk/intentions/[id]` (écran A à L). `src/app/desk/actions.ts` ; `src/app/desk/counter-actions.ts`.
- Accès : `requireDesk()` dans chaque action.
- `transitionIntent` (actions.ts) : fait avancer un ordre dans son cycle (`recue`, `confirmee`, `transmise`, `servie`, `non_servie`, `reglee`, `annulee`). Contrôle `nextStates`. Clore sans suite exige un motif. Refuse « transmise » pour un titre tant que le sous-compte du client n'est pas ouvert (`enAttenteDOuverture`) et le dit au fil. Effets : `setIntentState`, génération des documents de la transition (`generateForIntent`), pour « réglée » une écriture d'espèces `addCash` (montant lu de `positionFor`), notification du client (`direLEtatDeLOrdre`). Audité : oui (`intent.transition`). expectedVersion : non (les ordres ne portent pas de version). approvalReason / quatre yeux : non.
- `proposeCounter` (counter-actions.ts) : le desk propose d'autres conditions, l'ordre passe en `contre_proposee` sans toucher quantité ni prix. Audité : oui (`intent.counter`). expectedVersion : non. Quatre yeux : non.
- Douteux : `transitionIntent` fait un `addCash` sans second contrôle ; le geste « réglée » d'un seul membre du desk crée une écriture de trésorerie. Les échecs de génération de document et d'espèces sont journalisés au fil, pas bloquants.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/actions.ts`

---

## DM-03 · Cotes et VL (`/desk/marche`)

- Route / fichier : `/desk/marche` ; `src/app/desk/marche/page.tsx` (+ `Forms.tsx`, `FundGroups.tsx`, `actions.ts`).
- Accès : layout seul pour la lecture (la page lit `getSession` pour savoir si l'utilisateur est direction, sans garde propre). Chaque action : `requireDesk("/desk/marche")` ; `saveCrossPolicyAction` : `requireResponsable`. Le bloc de réglage de l'appariement n'apparaît que si `isResponsable(me)`.
- Navigation : groupe « Le marché », onglet « Cotes & VL ».
- Sert à : saisir les cours, ingérer le Bulletin Officiel de la Cote de la BVMAC, gérer les lignes cotées, les fonds (OPCVM), les ordres de bourse et leur appariement.
- Lit : `listOffers`, `listIntents`, `listBulletins(10)`, `lineFills`, `loadCrossPolicy`, `getSession`, écarts de marché.
- Écrit (actions) :
  - `updateQuoteAction` : cours, bid, ask d'une ligne `MARCHE`. Audité oui (`offer.quote`) ; expectedVersion oui (et contrôle de version du formulaire, `ConflictError`) ; `approvalReason` + `quatreYeux` oui : si un second regard est requis, crée une approbation (`createApproval`, audit `approval.request`) et n'écrit pas.
  - `executeOrderAction` : exécute un ordre transmis (prix, quantité servie), refuse au-delà du plafond signé. Audité oui (`intent.execute`, `intent.create` pour le reliquat) ; expectedVersion non ; quatre yeux non.
  - `settleOrderAction` : règlement d'un ordre exécuté. Audité oui (`intent.settle`) ; expectedVersion non.
  - `saveCrossPolicyAction` (direction) : politique d'appariement (signal, minimum d'ordres, profondeur, exécution). Audité oui (`policy.cross`) ; écrit dans `reference`.
  - `crossAction` : apparie un acheteur et un vendeur à un prix ; refusé si la politique est en lecture seule. Audité oui (`intent.cross`).
  - `updateFundTermsAction` : conditions et ouverture d'un fonds. Audité oui (`offer.fund_terms`) ; expectedVersion oui ; `approvalReason` + `quatreYeux` oui.
  - `fundBordereauAction` : génère le bordereau groupé d'un gestionnaire (`generateFundBordereau`). Audité : non dans l'action (l'audit éventuel est dans le générateur, non relevé).
  - `ingestBocAction` / `uploadBocAction` : ingèrent le bulletin (téléchargement ou PDF déposé, 15 Mo max). Audité : non par `audit()` ; le service écrit au fil (`logEvent`) et le code dit expressément ne pas auditer chaque cours. expectedVersion : non (écriture de masse par `ingestBoc`).
  - `toggleHiddenAction` : masque/affiche une ligne. Audité oui (`offer.visibility`) ; expectedVersion oui.
  - `backfillLastTradedAction` : retrouve le dernier échange. Audité oui (`offer.lastTraded`) ; expectedVersion oui.
  - `withdrawLineAction` : clôture à la main une ligne. Audité oui (`offer.withdraw`) ; expectedVersion oui.
- Gestes, états : formulaires de cote, d'ingestion par date, dépôt de PDF, boutons masquer/clôturer/règlement, bloc « Appariements possibles ». Vides : « Aucun bulletin ingéré », « Aucune ligne cotée », « Aucun fonds », « Aucun ordre de bourse pour l'instant ». Messages d'erreur renvoyés par `MarketResult`.
- Dépendances : BVMAC (`https://www.bvm-ac.org/wp-content/uploads/…/BOC-AAAAMMJJ.pdf`, constante `BOC_BASE`) ; cron `/api/cron/boc` (30 18 UTC, jours ouvrés) fait le même travail. `dynamic = force-dynamic`.
- Incomplet / douteux : l'exécution d'ordre n'a pas de second regard (seule la saisie de cours et les conditions de fonds passent par `quatreYeux`). L'ingestion de bulletin écrit les cours sans audit par cours (choix documenté). Test de la page : non repéré en tant que tel (essais voisins : `revue-du-marche.test.ts`, `marche-sans-recapitulatif.test.ts`).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/marche/actions.ts`

## DM-04 · Messages (`/desk/messages`)

- Route / fichier : `/desk/messages` ; `src/app/desk/messages/page.tsx` (+ composants `ReplyForm`, `TransfertForm`, `Colonnes`, `Replier`, `PoigneeRail`, `GardeTaille`, modules `grouper`, `etiquettes`, `modeles`, `report`, `brouillon`, `fenetre`, `message-exact`, `piece-jointe`, `actions.ts`).
- Accès : `requireDesk()` dans la page et dans chaque action.
- Navigation : groupe « La journée », onglet « Messages ».
- Sert à : lire les messages entrants (WhatsApp, e-mail), y répondre, étiqueter, reporter, traiter ou rouvrir un échange, transférer, et classer une pièce reçue au dossier du client.
- Lit : `listInbound(1000)`, `listNotifications(1000)`, `listContacts`, `listIntents`, `listOffers`, `listDeskThreads`, `listDeskExchanges`.
- Écrit :
  - `replyAction` : crée une notification, l'envoie par WhatsApp ou e-mail (pièce jointe par e-mail seulement), met à jour son statut. Audité oui (`message.reply`, avec nom et taille de pièce, jamais le contenu des octets) ; expectedVersion non ; quatre yeux non. Si le canal n'est pas configuré : la notification passe à `skipped` et l'erreur le dit.
  - `promouvoirPieceAction` : envoie une pièce vers « À valider » via `ingestSource`. Audité oui (`intake.promote`).
  - `epinglerAction` (`message.epingle`), `reporterAction` (`echange.report`), `etiquetterAction` (`echange.etiquette`), `traiterAction` (`echange.traite`), `rouvrirAction` (`echange.rouvert`) : audités oui.
  - `transfererAction` : transfère un message vers une adresse (`message.transfert`), audité oui.
  - `classerAction` : range une pièce au dossier client (`message.classee`, entité `client_file`), audité oui.
- Gestes, états : fil par échange, brouillon, aperçu de relecture (même constructeur de texte que l'envoi), modèles de réponse, fenêtre de 24 h WhatsApp. Vide : « Aucun échange. Les messages WhatsApp arrivent par le webhook Meta, les e-mails par la boîte… ».
- Dépendances : `NEXT_PUBLIC_APP_URL`, `EMAIL_FROM`, `RESEND_API_KEY`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_DEMO`, `NOTIFY_DEMO`, `WA_FREEFORM` ; lecture des sources déposées (`@/lib/intake/storage`, `SUPABASE_SERVICE_ROLE_KEY`). Services externes : Meta WhatsApp Cloud API, Resend.
- Douteux : liste plafonnée à 1000 messages et 400 pour le téléchargement d'une pièce (messages plus anciens introuvables par ces lectures). Beaucoup d'essais voisins (`messages.test.ts`, `message-exact.test.ts`, `piece-avec-le-message.test.ts`, `piece-gardee-non-lue.test.ts`).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/messages/actions.ts`

## DM-05 · Pièce jointe d'un message (`/desk/messages/piece/[messageId]/[index]`)

- Route / fichier : GET ; `src/app/desk/messages/piece/[messageId]/[index]/route.ts`.
- Accès : `getSession` + `isDesk` (403 « Accès desk requis » sinon). Pas de second facteur vérifié ici (le layout ne couvre pas une route GET indépendante ; `requireDesk` n'est pas appelé).
- Navigation : lien posé par la page Messages sur chaque pièce.
- Sert à : télécharger une pièce reçue avec un message.
- Lit : `listInbound(400)`, stockage des sources. Écrit : rien. Audité : non (lecture).
- États : 400 rang invalide, 404 aucune pièce.
- Douteux : accès desk par rôle seul, sans contrôle de second facteur ni trace du téléchargement. Même schéma pour les autres routes GET isDesk (DM-16, DM-24, DM-33, DM-35).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/messages/piece/[messageId]/[index]/route.ts`

## DM-06 · Fiches pays (`/desk/pays`)

- Route / fichier : `/desk/pays` ; `src/app/desk/pays/page.tsx` (+ `Rafraichir.tsx`, `FaitForm.tsx`, `actions.ts`).
- Accès : `requireDesk("/desk/pays")`.
- Navigation : groupe « Le marché », onglet « Fiches pays ».
- Sert à : lister les États et institutions suivis, relire les indicateurs du FMI et de la Banque mondiale, saisir des faits trimestriels.
- Lit : `listPaysIndicateurs`, `listEntiteFaits`.
- Écrit : `rafraichirPays` (relit les sources externes, audité oui `pays.indicateurs`, garde ce qui existait si une source ne répond pas) ; `ajouterFait` (audité oui `pays.fait`) ; `retirerFait` (audité oui `pays.fait.retire`). expectedVersion non ; quatre yeux non. Après écriture, revalide `/pays`.
- Dépendances : FMI, Banque mondiale (via `@/lib/market/pays-lecture`) ; cron `/api/cron/pays` (5 du mois, 6 h UTC).
- États : la mention « Aucune valeur lue » avec les trois premières erreurs en cas d'échec.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/pays/actions.ts`

## DM-07 · Fiche d'un pays (`/desk/pays/[slug]`)

- Route / fichier : `/desk/pays/[slug]` ; `src/app/desk/pays/[slug]/page.tsx`.
- Accès : `requireDesk("/desk/pays/<slug>")` appelé après un `notFound()` si le slug est inconnu (un slug inexistant répond 404 avant la garde, sans conséquence de données).
- Navigation : lien depuis `/desk/pays` ; pas dans la barre.
- Sert à : voir et alimenter la fiche d'un État ou d'une institution : indicateurs, faits, pièces archivées.
- Lit : `listPaysIndicateurs`, `listEntiteFaits(entité)`, `listPiecesArchivees(entité)`. Écrit : formulaire de fait (DM-06) et archivage de pièce (DM-08). Vide : « Aucun fait saisi pour le moment. »
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/pays/[slug]/page.tsx`

## DM-08 · Archivage de pièces (composant `pieces`, sans route)

- Fichiers : `src/app/desk/pieces/PiecesDesk.tsx`, `actions.ts`. Pas de `page.tsx` : composant embarqué dans la fiche pays et dans « Budgets des États » (A à L).
- Accès : `requireDesk("/desk/pays")` pour `archiverPiece` ; `requireDesk("/desk/budgets")` pour `archiverReleve`.
- Sert à : garder la copie d'une pièce source (un texte ou un relevé) en l'archivant avec son titre.
- Écrit : `archiverPiece` et `archiverReleve` créent une `piece_archivee`. Audité oui (`piece.archivee`) seulement si la pièce n'existait pas déjà ; expectedVersion non ; quatre yeux non.
- Douteux : la table cible n'est pas relevée ici (voir `docs/transmission/reference/tables.md`).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/pieces/actions.ts`

## DM-09 · Place de marché : modération (`/desk/place`)

- Route / fichier : `/desk/place` ; `src/app/desk/place/page.tsx` (+ `actions.ts`).
- Accès : `requireDesk("/desk/place")`. Pas de condition sur le drapeau `PLACE_DE_MARCHE` côté desk : la modération s'ouvre même si la place client est fermée.
- Navigation : groupe « Les clients », onglet « Place de marché » ; lien vers `/desk/place/accords` et vers `/place` (côté client).
- Sert à : relire les annonces de titres déposées par les clients, publier ou refuser avec motif, retirer une annonce en ligne avec un motif que l'annonceur lit.
- Lit : `annoncesAModerer()`, `annoncesEnLigne()` (`src/lib/place-donnees.ts`, table privée `desk_prive`). L'identité du déposant n'est pas affichée ; le « teneur du vendeur » est marqué « Pour la maison seule ».
- Écrit : `moderer` (publier/refuser), `retirer`. Audités oui (`place.annonce_publiee`, `place.annonce_refusee`, `place.annonce_retiree`). expectedVersion non ; quatre yeux non. Garde de conflit « le desk n'est pas partie » (`partieAuDesk`, marqué `TEST-DESK`) : un membre du desk ne modère pas sa propre annonce.
- Dépendances : `PLACE_DE_MARCHE=on` (ouvre la place aux clients ; mode mémoire = ouverte), `PLACE_DESK_COMPTE_PROPRE=on` (le desk échange pour lui-même). Le code signale « à faire valider par la conformité ».
- Vide : « Aucune annonce à relire. »
- Douteux : le code de `place-donnees.ts` porte des mentions « à faire valider par la conformité » (accès de tout client connecté à la place) ; l'écran de modération n'est pas filtré par le drapeau.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/place/actions.ts`

## DM-10 · Place de marché : accords (`/desk/place/accords`)

- Route / fichier : `/desk/place/accords` ; `src/app/desk/place/accords/page.tsx` (+ `actions.ts`).
- Accès : `requireDesk("/desk/place/accords")` ; `poserFourchette` et `poserReglages` : `requireResponsable`. Dans le service, `poserLesParametresDeLaPlace` vérifie aussi `isResponsable`. L'écran distingue `direction = isResponsable`.
- Navigation : lien depuis `/desk/place` ; pas dans la barre.
- Sert à : suivre les accords de principe entre clients, convenir des frais avec chaque partie, faire passer l'accord par ses étapes (blocage fonds/titres, règlement, échec, annulation) et poser la fourchette de frais et les réglages de la place.
- Lit : `accordsDuDesk`, fourchette et paramètres (`desk_prive`).
- Écrit (service `place-donnees.ts`) : `fraisConvenus` (audit `place.frais_convenus` ; hors fourchette seule la direction passe, avec motif de dérogation), `passage` (audit `place.<passage>`), `poserFourchette` (audit `place.fourchette`), `poserReglages` (audit `place.parametres`, écart max, facial minimum, séquestre), `teneurNote` (audit `place.teneur_note`). Tous audités oui ; expectedVersion non ; quatre yeux non.
- Vide : « Aucune fourchette posée : tout montant demande une dérogation. », « Aucun accord pour le moment. »
- Douteux : les montants de frais de la place ne sont pas ceux du barème de frais client ; ne pas les confondre. Le passage « règlement » est un état d'accord, pas un mouvement bancaire relevé ici.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/place/accords/actions.ts`

## DM-11 · Prélèvements (`/desk/prelevements`)

- Route / fichier : `/desk/prelevements` ; `src/app/desk/prelevements/page.tsx` (+ `Echeance.tsx`, `Sorts.tsx`, `actions.ts`).
- Accès : `requireDesk("/desk/prelevements")`.
- Navigation : groupe « Les clients », onglet « Prélèvements ».
- Sert à : préparer l'échéance du jour (tirages sur mandats), envoyer les préavis, remettre le fichier à la banque, dire le sort de chaque tirage (encaissé ou rejeté) et réactiver un mandat.
- Lit : `listMandats`, `listStandingOrders`, `listRemises(120)`, `listTirages`, `listClientFiles`.
- Écrit :
  - `preparerLEcheance` : crée les tirages, envoie les préavis (`envoyerPreavisDePrelevement`). Audité oui (`prelevement.echeance`).
  - `remettreALaBanque` : passe les tirages prêts à « remis », crée la remise. Audité oui (`prelevement.remise`). Refuse une seconde remise le même jour.
  - `direLeSort` : « encaissé » crée une écriture d'espèces `provision` (`addCash`), remet le compteur de rejets à zéro, génère l'avis de prélèvement, prévient le client ; « rejeté » trace le rejet. Audités oui (`prelevement.encaisse`, `prelevement.rejet`).
  - `reactiverLeMandat` : audité oui (`prelevement.reactive`).
  expectedVersion non ; quatre yeux non.
- Dépendances : canal de notification (WhatsApp / e-mail, noms en DM-04) pour préavis et avis. Aucune transmission automatique à une banque : « remettre » est un état saisi par le desk (le fichier bancaire n'est pas vu ici).
- Douteux : l'encaissement crédite le compte du client sur la seule parole d'un membre du desk, sans relevé rapproché ni second regard. Règle « rien ne part sans préavis parti » portée par `pourquoiPasRemettre`. Essais : `prelevement*.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/prelevements/actions.ts`

## DM-12 · Mandats à vérifier (`/desk/prelevements/copies`)

- Route / fichier : `/desk/prelevements/copies` ; `src/app/desk/prelevements/copies/page.tsx` (+ `VerifierLaCopie.tsx`, `copies-actions.ts`).
- Accès : `requireDesk("/desk/prelevements/copies")`.
- Navigation : groupe « Les clients », onglet « Mandats à vérifier ».
- Sert à : valider ou refuser la copie signée d'un mandat de prélèvement (rien n'est prélevé avant validation).
- Lit : `listMandats`, `listClientFiles`.
- Écrit : `validerLaCopieAction` (mandat `en_verification` vers `actif`, audit `mandat.copie_validee`), `refuserLaCopieAction` (vers `copie_refusee` avec motif, audit `mandat.copie_refusee`). Audités oui ; expectedVersion non ; quatre yeux non.
- Vide : « Aucune copie à vérifier. »
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/prelevements/copies-actions.ts`

## DM-13 · Rapprochement (`/desk/rapprochement`)

- Route / fichier : `/desk/rapprochement` ; `src/app/desk/rapprochement/page.tsx` (+ `Declarer.tsx`, `actions.ts`).
- Accès : page et `enregistrerRapprochement` : `requireDesk`. **`duDuJour()` est exportée d'un fichier `"use server"` sans garde** : elle devient une action serveur appelable et rend le total dû aux clients (lecture des journaux d'espèces de tous les clients ayant un ordre). Elle ne renvoie que des totaux, mais n'a aucune garde.
- Navigation : groupe « Les clients », onglet « Rapprochement ».
- Sert à : comparer ce que la maison doit aux clients (espèces) à ce que ses comptes tiennent, à une date, à partir des soldes déclarés.
- Lit : `listIntents`, `listCash` par client, `listRapprochements(24)`, `listVirements({state:"recu"})`.
- Écrit : `enregistrerRapprochement` (date, comptes, soldes, pièces, note ; refusée si la date est future ou si les comptes ne permettent pas de conclure). Audité oui (`cash.rapprochement`) ; fige le chiffre dû au moment du clic. expectedVersion non ; quatre yeux non.
- Douteux : la garde manquante de `duDuJour`. Les soldes sont déclarés à la main, pas lus d'un relevé bancaire. Essais : `rapprochement.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/rapprochement/actions.ts`

## DM-14 · Référentiel (`/desk/referentiel`)

- Route / fichier : `/desk/referentiel` ; `src/app/desk/referentiel/page.tsx` (+ `Forms.tsx`, `FicheForm.tsx`, `TermsTable.tsx`, `RowActions.tsx`, `Origin.tsx`, `actions.ts`). Onglets par `?onglet=` : types de produits, échéanciers, glossaire, éclairages (leçons), sociétés cotées, émetteurs, gestionnaires.
- Accès : layout seul pour la page (aucun `requireDesk` propre) ; chaque action : `requireDesk("/desk/referentiel")`.
- Navigation : groupe « La maison », onglet « Référentiel ».
- Sert à : tenir les valeurs que le code livre par défaut (types, échéanciers, glossaire, sociétés, émetteurs, société de gestion) : on prépare un brouillon, puis on publie.
- Lit : `listReference(kind)`, `listOffers`.
- Écrit (table `reference`, brouillon puis publication) : `saveTypeAction`, `saveTermAction`, `saveGlossaryAction`, `saveGestionnaireAction` (siège, n° d'agrément, date, source obligatoire, jour de relecture), `saveLessonAction`, `saveJsonAction`, `removeReferenceAction` (pierre-tombe pour une entrée livrée), `restoreReferenceAction`, `resetReferenceAction`, `discardReferenceAction`, `publishReferenceAction`. Les enregistrements de brouillon sont audités (`reference.draft`) ; la publication est auditée par entrée (`reference.publish`). `discardReferenceAction` : pas d'audit, seulement un événement au fil. expectedVersion non ; `approvalReason` / quatre yeux non.
- Constat de sécurité : `KINDS` des actions = toutes les valeurs de `REF` (`product_type`, `bond_term`, `company`, `issuer`, `gestionnaire`, `glossary`, `policy`, `lesson`, `bareme`, `ecarte`). `publishReferenceAction`, `removeReferenceAction`, `resetReferenceAction` et `discardReferenceAction` n'exigent que `requireDesk` et acceptent un `kind` fourni par le formulaire : un membre du desk non responsable peut donc, par un envoi de formulaire construit à la main, publier ou jeter les brouillons de `policy` (dont le compte de règlement), de `bareme` et de `ecarte` (registre des personnes écartées), contournant `requireResponsable` et le second regard des écrans DM-15, DM-17, DM-18. Constaté à la lecture du code (liste `KINDS`, garde des actions) ; non exécuté.
- Dépendances : la publication relit `loadRegistry` et revalide les pages publiques (`/offres/[id]`, `/societes/[mnemo]`, `/emetteurs/[slug]`). La table `reference` est lisible publiquement : le code n'y met que la part client.
- Douteux : page de 650 lignes sans garde propre ; essais ciblés non repérés pour cet écran.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/referentiel/actions.ts`

## DM-15 · Barème de l'activité (`/desk/referentiel/bareme`)

- Route / fichier : `/desk/referentiel/bareme` ; `src/app/desk/referentiel/bareme/page.tsx` (+ `BaremeForm.tsx`, `actions.ts`).
- Accès : `requireResponsable` (page et actions). Lien visible pour tout le desk dans la barre.
- Sert à : régler les poids qui composent le score d'activité des contacts (somme égale à 100) ; les poids commandent les cohortes du Répertoire (DM-23).
- Lit : `baremeCourant`, `baremeEnBrouillon`, `listContacts`.
- Écrit : `enregistrerBaremeAction` (brouillon dans `reference`), `publierBaremeAction` (recopier le mot « publier » ; version +1 ; audité oui `bareme.publish` ; événement au fil), `jeterBaremeAction`. Le brouillon n'est pas audité ; la publication l'est. expectedVersion non ; quatre yeux non.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/referentiel/bareme/actions.ts`

## DM-16 · Modèles de documents (`/desk/referentiel/modeles`) et aperçu

- Route / fichier : `/desk/referentiel/modeles` ; `src/app/desk/referentiel/modeles/page.tsx` (+ `PassageEditor.tsx`, `actions.ts`) ; route GET `/desk/referentiel/modeles/preview` (`preview/route.ts`, `getSession` + `isDesk`, 403 sinon).
- Accès : page : layout seul (lit la session pour `isResponsable`) ; actions : `requireDesk`.
- Sert à : modifier les passages de texte des documents émis (FR et EN), avec niveau de sensibilité par passage : « libre » prend effet tout de suite, « relu » attend un autre membre du desk, « réglementaire » attend un responsable ; l'ancienne version reste en historique.
- Lit : `listTemplateTexts`, `listDocuments`, `listOffers`.
- Écrit : `saveModelTextAction` (audit `template.text`), `activateModelTextAction` (audit `template.activate` ; contrôles de rôle : réglementaire = responsable seul, relu = pas son propre brouillon sauf responsable), `resetModelTextAction` (responsable seul, audit `template.reset`). Audités oui ; expectedVersion non (versions numérotées par ligne) ; quatre yeux : règle propre au passage, pas `quatreYeux`.
- Vide : « Aucun document de ce modèle n'a encore été émis : l'aperçu montre le modèle sur des données… » (d'exemple).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/referentiel/modeles/actions.ts`

## DM-17 · Registre des personnes écartées (`/desk/referentiel/registre`)

- Route / fichier : `/desk/referentiel/registre` ; `src/app/desk/referentiel/registre/page.tsx` (+ `RegistreForms.tsx`, `actions.ts`).
- Accès : `requireResponsable` (page et actions).
- Sert à : tenir le registre interne des personnes écartées à l'ouverture de compte (inscription, levée, publication). Les motifs de conformité ne sont pas nommés au fil du desk.
- Lit : `registreEnBrouillon` et registre publié (table `reference`, type `ecarte`).
- Écrit : `inscrireAction`, `leverAction` (brouillons, pas d'audit à ce stade), `publierRegistreAction` (confirmer par le mot « publier » ; **quatre yeux oui** via `quatreYeux` : « attend » interdit la publication, « seul » est journalisé ; audit `registre.inscrire` / `registre.lever`), `jeterRegistreAction`. expectedVersion non.
- États : « Rien à ce nom ni à ce numéro. Le registre ne connaît pas cette personne. »
- Douteux : voir le constat de DM-14 (publication possible sans passer par ici). Le registre est dans la table `reference`, lisible publiquement d'après CLAUDE.md : à vérifier côté sécurité de la base (hors de ce relevé).
Certitude : [PARTIEL]
Preuve : `src/app/desk/referentiel/registre/actions.ts`

## DM-18 · Compte de règlement (`/desk/referentiel/reglement`)

- Route / fichier : `/desk/referentiel/reglement` ; `src/app/desk/referentiel/reglement/page.tsx` (+ `Form.tsx`, `actions.ts`).
- Accès : `requireResponsable` (page et actions).
- Sert à : publier les coordonnées bancaires où les clients virent leurs fonds (banque, RIB). Un RIB publié détourne les virements de toute la clientèle : geste sensible.
- Lit : `listReference(policy)`, `listStaff`.
- Écrit : `enregistrerReglementAction` (brouillon, audit `reglement.brouillon`), `publierReglementAction` (mot « publier » ; si l'auteur du brouillon est le publieur, **quatre yeux oui** ; audit `reglement.publier` avec « écrit par / publié par » ; refuse un brouillon incomplet), `jeterReglementAction` (audit `reglement.jeter`). Revalide la page de provision client. expectedVersion non.
- Douteux : le second regard n'est exigé que si le même nom a écrit et publie (`quatreYeux` décide « seul » possible en petite équipe). Contournement possible via `publishReferenceAction` (DM-14). Essais : `reglement.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/referentiel/reglement/actions.ts`

## DM-19 · Rappels des procédures (`/desk/referentiel/relances`)

- Route / fichier : `/desk/referentiel/relances` ; `src/app/desk/referentiel/relances/page.tsx` (+ `Form.tsx`, `Ecartes.tsx`, `actions.ts`).
- Accès : `requireResponsable` (page et actions).
- Sert à : régler la politique des relances automatiques (clé `RELANCE_KEY` de `reference`/`policy`) et écarter ou reprendre un rappel.
- Lit : `listRelances`, `listContacts`.
- Écrit : `enregistrerRelancesAction` (audit `policy.update`), `taireRappelAction` (audit `relance.ecartee`, motif), `reprendreRappelAction` (audit `relance.reprise`, motif). Audités oui ; expectedVersion non ; quatre yeux non.
- Dépendances : cron `/api/cron/relances` (9 h 20 UTC).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/referentiel/relances/actions.ts`

## DM-20 · Délai de souffrance (`/desk/referentiel/souffrance`)

- Route / fichier : `/desk/referentiel/souffrance` ; `src/app/desk/referentiel/souffrance/page.tsx` (+ `Form.tsx`, `actions.ts`).
- Accès : `requireResponsable`.
- Sert à : fixer le délai au-delà duquel un ordre en attente est dit « en souffrance ».
- Écrit : `enregistrerDelaiAction` (reference/policy, audit `policy.update` avec avant/après). expectedVersion non ; quatre yeux non.
- États : « Aucun seuil ne peut se tirer des données tant que la file n'a pas vécu » (moins de cinq ordres). Essai : `souffrance.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/referentiel/souffrance/actions.ts`

## DM-21 · Registre des parts (`/desk/registre`)

- Route / fichier : `/desk/registre` ; `src/app/desk/registre/page.tsx` (+ `Formulaires.tsx`, `actions.ts`).
- Accès : `requireDesk("/desk/registre")` (tout le desk, pas la direction seule ; les écrans de commissionnement et gestionnaires, eux, sont réservés à la direction).
- Navigation : groupe « Les clients », onglet « Registre des parts ».
- Sert à : tenir, par fonds, le registre des parts détenues par les clients : codes porteur anonymes et relevé du compte global chez le gestionnaire. Données dans la table privée `desk_prive` (migration 0130, desk seul), non lisible du public.
- Lit : `listIntents`, `listOffers`, `listPrive` (codes et relevés).
- Écrit : `attribuerLesCodes` (attribue les codes manquants, audit `registre.codes`), `saisirLeReleve` (relevé du compte global, audit `registre.releve` avec avant/après). Audités oui ; expectedVersion non ; quatre yeux non. Si la table n'existe pas, le message dit d'appliquer la migration 0130.
- Vide : « Aucun client ne détient de parts de fonds pour l'instant. »
- Essais : `registre-cote-desk.test.ts`, `registre-et-prive.test.ts`, `registre-allege.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/registre/actions.ts`

## DM-22 · Export du registre des parts (`/desk/registre/export`)

- Route / fichier : GET ; `src/app/desk/registre/export/route.ts`.
- Accès : `requireDesk("/desk/registre")` (redirection plutôt que 403 pour une route GET).
- Sert à : exporter le registre d'un fonds (paramètre `fonds`) ; 400 si fonds manquant, 404 si inconnu.
- Lit : `listIntents`, `listOffers`, `listPrive` (codes). Écrit : rien. Audité : non (aucun journal du téléchargement).
- Douteux : export de données de porteurs sans trace.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/registre/export/route.ts`

## DM-23 · Répertoire (`/desk/repertoire`)

- Route / fichier : `/desk/repertoire` ; `src/app/desk/repertoire/page.tsx` (+ `EcrireCohorte.tsx`, `envoi-actions.ts`).
- Accès : layout seul pour la page ; `preparerEnvoiAction` : `requireDesk()`.
- Navigation : groupe « Les clients », onglet « Répertoire ».
- Sert à : voir tous ceux qui se sont connectés, regroupés en cohortes selon le score d'activité (barème DM-15), et préparer un message à une cohorte.
- Lit : `listContacts`, `listClientFiles`, `listIntents`, `tenuesDeTous`, cohortes (`cohortesDeTous`).
- Écrit : `preparerEnvoiAction` n'envoie rien : elle vérifie (objet, corps, destinataires joignables), puis écrit un événement au fil du desk ; les mentions et la sortie STOP sont ajoutées par le modèle. Audité : non (`logEvent` seulement). expectedVersion non ; quatre yeux non.
- Incomplet : le message dit « en attente d'un second responsable » mais aucun code relevé ne lit cet événement ni n'envoie ensuite : l'envoi réel et la validation du second responsable ne sont pas implémentés (recherche de « Message préparé » : aucun consommateur côté répertoire). Essais : `cohortes.test.ts`, `envoi-cohorte.test.ts`.
Certitude : [PARTIEL]
Preuve : `src/app/desk/repertoire/envoi-actions.ts`

## DM-24 · Reporting (`/desk/reporting`)

- Route / fichier : `/desk/reporting` ; `src/app/desk/reporting/page.tsx`.
- Accès : layout seul (pas de garde propre).
- Navigation : groupe « La maison », onglet « Reporting ».
- Sert à : produire pour le régulateur et les auditeurs le journal des ordres, l'activité par segment, les documents et la diffusion, le registre des clients et les positions en conservation, sur une période.
- Lit : `listOffers`, `listIntents`, `listEvents(5000)`, `listClientFiles`, `listDocuments`, `listNotifications`, `listContacts` ; les comptes de démonstration sont exclus (`sansLaDemo`).
- Écrit : rien. Dépendance : `defaultPeriod` ; plafond de 5000 événements.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/reporting/page.tsx`

## DM-25 · Export CSV du reporting (`/desk/reporting/export`)

- Route / fichier : GET `?type=ordres|clients|positions&from=&to=` ; `src/app/desk/reporting/export/route.ts`.
- Accès : `getSession` + `isDesk` (403 sinon).
- Sert à : exporter en CSV le journal des ordres, le registre des clients (nom, type, statut, risque, ville, pays, dates, sous-compte, criblage sanctions/PPE) et les positions.
- Écrit : rien. Audité : non.
- Douteux : exports de données personnelles sans journal ni second facteur re-vérifié dans la route ; ouvert à tout membre du desk. Type inconnu : 400.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/reporting/export/route.ts`

## DM-26 · Rapport d'activité PDF (`/desk/reporting/pdf`)

- Route / fichier : GET `?from=&to=` ; `src/app/desk/reporting/pdf/route.ts`.
- Accès : `requireDesk("/desk/reporting")`.
- Sert à : rendre le rapport d'activité périodique en PDF (`renderActivityReport`, numéro de document). Écrit : la génération produit un numéro ; l'écriture éventuelle est dans `generate.ts` (non relevée). Audité : non dans la route.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/reporting/pdf/route.ts`

## DM-27 · Allocations et règlement (`/desk/resultats`)

- Route / fichier : `/desk/resultats` ; `src/app/desk/resultats/page.tsx` (+ `Forms.tsx`, `actions.ts`).
- Accès : layout seul pour la page ; actions : `requireDesk("/desk/resultats")`.
- Navigation : groupe « Les clients », onglet « Allocations et règlement ».
- Sert à : saisir le résultat d'une adjudication (prix ou taux servi, part allouée par ordre), générer les avis, et confirmer le règlement-livraison des ordres.
- Lit : `listOffers`, `listIntents`, `listAuctionResults({limit:3000})`. Sections : positions clients, flux des 30 prochains jours.
- Écrit : `applyResultsAction` (service `applyResults`) : passe la ligne en « résultats », sert ou ne sert pas chaque ordre (plafond signé : ordre au-delà non servi et signalé), journalise. Audité oui, un `intent.execute` par ordre avec avant/après ; l'écriture de l'offre (`upsertOffer`) se fait sans `expectedVersion` et sans audit propre. `applySettlementAction` (`applySettlement`) : règle les ordres (audit `intent.settle` par ordre) ; `upsertOffer` sans expectedVersion. Quatre yeux : non. Une ligne sans prix, taux ni ordre est sautée.
- Dépendances : les avis d'opéré et les notifications partent avec la transition. Données de séance importées par ailleurs (Adjudications, A à L).
- Douteux : opération en masse sans second regard, pas d'`expectedVersion` sur l'offre. Essais : non repérés sous ce nom.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/resultats/actions.ts`

## DM-28 · Robot WhatsApp : banc d'essai (`/desk/robot`)

- Route / fichier : `/desk/robot` ; `src/app/desk/robot/page.tsx` (+ `BotBench.tsx`, `actions.ts`).
- Accès : layout seul pour la page ; `testBotAction` : `requireDesk("/desk/robot")`.
- Navigation : groupe « La maison », onglet « Robot ».
- Sert à : tester le robot de réponse WhatsApp sur un message comme s'il venait d'un numéro, sans envoi WhatsApp.
- Lit : `listContacts` (ceux qui ont un téléphone). Écrit : `testBotAction` n'écrit rien en mode simulation ; coché « live », `answerInbound` peut créer des intentions réelles (`createdRef`). Audité : non. expectedVersion non.
- Dépendances : `ANTHROPIC_API_KEY` (ou `ANTHROPIC_AUTH_TOKEN`), `BOT_ENABLED` ; sans clé : « Robot indisponible ».
- Douteux : en mode « live », création d'intentions sans audit côté action (la trace dépend de `answerInbound`, non relevée) ; le texte de la page décrit ce que le robot ne fait jamais.
Certitude : [PARTIEL]
Preuve : `src/app/desk/robot/actions.ts`

## DM-29 · Santé du système (`/desk/sante`)

- Route / fichier : `/desk/sante` ; `src/app/desk/sante/page.tsx`.
- Accès : layout seul (pas de garde propre).
- Navigation : groupe « La maison », onglet « Santé ».
- Sert à : dire l'état des contrôles du système (niveaux OK, À surveiller, Action requise), l'état et la cadence des robots, et ce que le client n'a pas appris.
- Lit : `healthChecks()`, `listNotifications(400)`, `listTours(200)`, `listEvents(400)`, état des robots (`etatDesRobots`). Écrit : rien.
- Dépendances : crons Vercel (`vercel.json`, 18 tâches listées dans `docs/transmission/reference/taches-planifiees.md`).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/sante/page.tsx`

## DM-30 · Sociétés (`/desk/societes`)

- Route / fichier : `/desk/societes` ; `src/app/desk/societes/page.tsx`.
- Accès : `requireDesk("/desk/societes")`.
- Navigation : groupe « Vue client », onglet « Sociétés ».
- Sert à : voir la liste des sociétés cotées telle que le client la lit (`SocietesBody mode="desk"`), en lecture. Lit : via le composant partagé (`src/app/societes/SocietesBody`), non détaillé. Écrit : rien.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/societes/page.tsx`

## DM-31 · Analyse d'une société (`/desk/societes/[mnemo]`)

- Route / fichier : `/desk/societes/[mnemo]` ; `src/app/desk/societes/[mnemo]/page.tsx`.
- Accès : `requireDesk("/desk/societes")`.
- Sert à : la même analyse que le client, sans l'appel à l'ordre. Lit : `companyByMnemo`, composant partagé `SocieteBody mode="desk"`. Écrit : rien. Paramètres : `?p=`, `?depuis=`. Essai : `societe-cotee.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/societes/[mnemo]/page.tsx`

## DM-32 · Sondages (`/desk/sondage`)

- Route / fichier : `/desk/sondage` ; `src/app/desk/sondage/page.tsx` (+ `Accumulation.tsx`, `Questions.tsx`, `Reponses.tsx`, `Formulaires.tsx`, `actions.ts`).
- Accès : `requireDesk("/desk/sondage")`.
- Navigation : groupe « La journée », onglet « Sondages ».
- Sert à : voir ce que la place veut avant une séance d'adjudication, poser une question à la place, et statuer sur une ligne sondée (portée au Trésor ou close).
- Lit : `listLignesSondees`, `listAudit({entity:"sondage", limit:1000})`.
- Écrit : `poserLaQuestion` (crée une ligne sondée, audit `sondage.question`), `statuerSurLaLigne` (état « consolidée » ou « close », avec motif ; propage l'état aux réponses ; audit `sondage.statut` ; journalise ; prévient chaque client attendant, sans que l'échec d'un canal bloque). expectedVersion non ; quatre yeux non (le test `double-validation.test.ts` existe dans le dossier).
- Dépendances : cron `/api/cron/sondage` (6 h 40 UTC) ; notifications clients (canaux DM-04).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/sondage/actions.ts`

## DM-33 · Export des sondages (`/desk/sondage/export`)

- Route / fichier : GET ; `src/app/desk/sondage/export/route.ts`. Accès : `getSession` + `isDesk`. Lit : `listLignesSondees`. Écrit : rien ; non audité.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/sondage/export/route.ts`

## DM-34 · Statuts (`/desk/statuts`)

- Route / fichier : `/desk/statuts` ; `src/app/desk/statuts/page.tsx` (+ `Gestion.tsx`, `actions.ts`).
- Accès : `requireDesk("/desk/statuts")`.
- Navigation : groupe « La journée », onglet « Statuts ».
- Sert à : choisir les lignes de la rangée de ronds de l'Accueil client (huit au plus) et les messages de première page.
- Lit : `listOffers`, `listerStatuts`, `listerMessages` (table `reference`).
- Écrit : `ajouterStatutAction` (audit `statut.ajoute` ; refuse une ligne masquée ou retirée), `retirerStatutAction` (`statut.retire`), `deplacerStatutAction` (`statut.deplace`), `importerMessagesAction` (import d'un tableau .xlsx, 1 Mo max, remplace la base des messages sans effacer ; rien n'est écrit si une ligne est refusée ; un seul audit `statut.messages`). Audités oui ; expectedVersion non ; quatre yeux non. Revalide `/` en layout. Essai : `statuts.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/statuts/actions.ts`

## DM-35 · Modèle de tableau des messages de statuts (`/desk/statuts/messages`)

- Route / fichier : GET ; `src/app/desk/statuts/messages/route.ts`. Accès : `getSession` + `isDesk` (403 sinon). Sert à : fournir le tableau des messages actuels pour l'import de DM-34. Écrit : rien. Détail de format non relevé.
Certitude : [PARTIEL]
Preuve : `src/app/desk/statuts/messages/route.ts`

## DM-36 · Titres, lecture du desk (`/desk/titres`)

- Route / fichier : `/desk/titres` ; `src/app/desk/titres/page.tsx`.
- Accès : `requireDesk("/desk/titres")`.
- Navigation : groupe « Vue client », onglet « Titres ».
- Sert à : voir la liste des titres comme le client la lit (`TitresBody` de `src/app/TitresBody`, sous `DeskView`) ; une rangée mène à la ligne au desk. Pas de geste d'écriture. Écrit : rien.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/titres/page.tsx`

## DM-37 · Panneau « Aujourd'hui » (dossier `today`, sans route)

- Fichiers : `src/app/desk/today/today.ts`, `TodayPanel.tsx`. Pas de `page.tsx` : composant du Carnet (`/desk`, écran A à L).
- Sert à : calculer les tuiles du jour (bulletin attendu ou manquant à 19 h 30 Yaoundé en jour ouvré, lignes à prix périmé, sélection, file des intentions, sources à valider, contrôles de santé). Lit : `listOffers`, `listBulletins(3)`, `listIntents`, `listIntake`, `healthChecks`, état des robots. Écrit : rien ; ne lève jamais d'erreur (une tuile impossible à calculer reste muette).
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/today/today.ts`

## DM-38 · Virements reçus (`/desk/virements`)

- Route / fichier : `/desk/virements` ; `src/app/desk/virements/page.tsx` (+ `LireLeReleve.tsx`, `EnAttente.tsx`, `actions.ts`).
- Accès : `requireDesk("/desk/virements")`.
- Navigation : groupe « Les clients », onglet « Virements reçus ».
- Sert à : inscrire les crédits lus sur le relevé bancaire (texte collé), les rattacher à un client (provision au journal d'espèces), les garder en attente sans nom, ou les restituer au donneur d'ordre.
- Lit : `listClientFiles`, `listVirements`. Sections : en attente sans nom, rattachés récemment, restitués, « les quatre règles que cette page tient ».
- Écrit : `inscrireLeCredit` (une ligne par geste ; empreinte recalculée côté serveur pour interdire un double crédit ; date future refusée ; geste « rattacher » crée l'écriture d'espèces et l'audit `virement.rattache` ; « attente » audit `virement.recu` ; « restituer » audit `virement.restitue` avec raison obligatoire). `trancherLeCredit` (rattacher ou restituer une ligne en attente ; audité). expectedVersion non ; quatre yeux non.
- Douteux : le crédit d'un compte client part d'un seul geste du desk, sans rapprochement automatique avec la banque ; la lecture du relevé est manuelle. Essai : `virement.test.ts`.
Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/desk/virements/actions.ts`

---

## Tableau de synthèse

| Id | Route | Accès | Écrit en base ? | Audité ? | Étiquette |
|---|---|---|---|---|---|
| DM-01 | layout `/desk/*` | requireDesk + 2e facteur (sauf DESK_MFA=off) | non | non | IMPLÉMENTÉ |
| DM-02 | actions racine (`transitionIntent`, `proposeCounter`) | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-03 | /desk/marche | layout seul (page) ; requireDesk / requireResponsable (actions) | oui | oui sauf ingestion BOC et bordereau | IMPLÉMENTÉ |
| DM-04 | /desk/messages | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-05 | /desk/messages/piece/[messageId]/[index] | isDesk (403) | non | non | IMPLÉMENTÉ |
| DM-06 | /desk/pays | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-07 | /desk/pays/[slug] | requireDesk (après notFound) | via DM-06, DM-08 | oui | IMPLÉMENTÉ |
| DM-08 | pieces (composant) | requireDesk | oui | oui (si nouvelle pièce) | IMPLÉMENTÉ |
| DM-09 | /desk/place | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-10 | /desk/place/accords | requireDesk ; direction pour fourchette et réglages | oui | oui | IMPLÉMENTÉ |
| DM-11 | /desk/prelevements | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-12 | /desk/prelevements/copies | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-13 | /desk/rapprochement | requireDesk ; `duDuJour` sans garde | oui | oui | IMPLÉMENTÉ |
| DM-14 | /desk/referentiel | layout seul (page) ; requireDesk (actions) | oui | oui (brouillon, publication) ; abandon non | IMPLÉMENTÉ |
| DM-15 | /desk/referentiel/bareme | requireResponsable | oui | publication oui ; brouillon non | IMPLÉMENTÉ |
| DM-16 | /desk/referentiel/modeles (+ preview) | layout seul (page) ; requireDesk ; isDesk (preview) | oui | oui | IMPLÉMENTÉ |
| DM-17 | /desk/referentiel/registre | requireResponsable | oui | publication oui ; brouillon non | PARTIEL |
| DM-18 | /desk/referentiel/reglement | requireResponsable | oui | oui | IMPLÉMENTÉ |
| DM-19 | /desk/referentiel/relances | requireResponsable | oui | oui | IMPLÉMENTÉ |
| DM-20 | /desk/referentiel/souffrance | requireResponsable | oui | oui | IMPLÉMENTÉ |
| DM-21 | /desk/registre | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-22 | /desk/registre/export | requireDesk | non | non | IMPLÉMENTÉ |
| DM-23 | /desk/repertoire | layout seul (page) ; requireDesk (action) | oui (fil) | non (logEvent) | PARTIEL |
| DM-24 | /desk/reporting | layout seul | non | non | IMPLÉMENTÉ |
| DM-25 | /desk/reporting/export | isDesk (403) | non | non | IMPLÉMENTÉ |
| DM-26 | /desk/reporting/pdf | requireDesk | non (génération non relevée) | non | IMPLÉMENTÉ |
| DM-27 | /desk/resultats | layout seul (page) ; requireDesk (actions) | oui | oui (ordres) | IMPLÉMENTÉ |
| DM-28 | /desk/robot | layout seul (page) ; requireDesk (action) | possible en mode live | non | PARTIEL |
| DM-29 | /desk/sante | layout seul | non | non | IMPLÉMENTÉ |
| DM-30 | /desk/societes | requireDesk | non | non | IMPLÉMENTÉ |
| DM-31 | /desk/societes/[mnemo] | requireDesk | non | non | IMPLÉMENTÉ |
| DM-32 | /desk/sondage | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-33 | /desk/sondage/export | isDesk (403) | non | non | IMPLÉMENTÉ |
| DM-34 | /desk/statuts | requireDesk | oui | oui | IMPLÉMENTÉ |
| DM-35 | /desk/statuts/messages | isDesk (403) | non | non | PARTIEL |
| DM-36 | /desk/titres | requireDesk | non | non | IMPLÉMENTÉ |
| DM-37 | today (composant) | layout (via Carnet) | non | non | IMPLÉMENTÉ |
| DM-38 | /desk/virements | requireDesk | oui | oui | IMPLÉMENTÉ |

## Constats saillants

1. **Accès trop large possible (DM-14)** : les actions du Référentiel (`publishReferenceAction`, `removeReferenceAction`, `resetReferenceAction`, `discardReferenceAction`) n'exigent que `requireDesk` mais acceptent n'importe quel type de `REF`, y compris `policy` (compte de règlement), `bareme` et `ecarte`. Elles contournent les gardes de direction et le second regard de DM-15, DM-17, DM-18. Lu dans le code, non exécuté.
2. **Action serveur sans garde (DM-13)** : `duDuJour()` est exportée d'un fichier `"use server"` sans `requireDesk` ; elle rend des totaux dus aux clients.
3. **Écritures sans audit()** : ingestion du bulletin BVMAC et dépôt de PDF (DM-03, choix documenté, fil seul), bordereau de fonds (DM-03), préparation d'envoi à une cohorte (DM-23, fil seul), brouillons de barème, registre et référentiel (audités à la publication), abandon de brouillon du référentiel (DM-14), robot en mode live (DM-28).
4. **Écritures de trésorerie sans second regard** : encaissement de prélèvement (DM-11), rattachement de virement (DM-38), règlement d'ordre (DM-02), règlement-livraison (DM-27).
5. **Exports et téléchargements sans trace** (DM-05, DM-22, DM-25, DM-33) : registre des clients avec criblage, registre des parts, pièces reçues.
6. **Fonction annoncée mais non livrée (DM-23)** : « en attente d'un second responsable » sans consommateur relevé.
7. **Navigation** : les cinq pages du Référentiel réservées à la direction sont listées pour tout le desk (le clic redirige).

## Ce qui n'est pas relevé

- Le détail des pages sans garde propre au-delà de la lecture des appels `repo()` (le contenu complet des gros fichiers `marche/page.tsx`, `referentiel/page.tsx`, `repertoire/page.tsx`, `reporting/page.tsx` n'a pas été lu ligne à ligne).
- Les fonctions de domaine appelées (`healthChecks`, `applyResults`, `answerInbound`, `generateFundBordereau`, `renderActivityReport`, `ingestSource`) : leurs propres écritures et audits n'ont été regardés que pour `applyResults`, `applySettlement` et le service de place.
- Le contenu des composants clients (`*.tsx` de formulaires) et des feuilles de style locales.
- Les migrations et les politiques d'accès de la base (RLS) : les affirmations sur la lisibilité publique de `reference` viennent de `CLAUDE.md` et n'ont pas été vérifiées ici.
- Toute valeur liée à ce que la maison reçoit de tiers (taux de rétrocession, part des droits, relevés de gestionnaire) : volontairement non décrite ; seule l'existence de DM-21 et de ses gestes est notée. Les écrans Commissionnement et Gestionnaires relèvent de la moitié A à L.
- Les crons eux-mêmes, le fichier `src/app/desk/page.tsx` (Carnet) et les dossiers A à L.
- Aucun essai n'a été lancé (`npm test`, typecheck, lint non exécutés : lecture seule).
