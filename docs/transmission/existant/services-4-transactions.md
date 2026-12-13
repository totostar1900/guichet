# Catalogue des services : nature 4 (transactions)

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code (lecteur en lecture seule, aucune donnée de client lue), puis recoupé en partie par l'auteur du dossier : voir [`services.md`](services.md), section « Recoupements ». Une fiche non recoupée est une **lecture**, pas une preuve : le fichier cité fait foi.
>
> Les colonnes « Conformité » ne contiennent que des **questions** : rien n'est qualifié en droit. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à la [synthèse](services.md).

Relevé au 13 décembre 2026, par lecture du code du dépôt (lecture seule, aucune base interrogée). Chaque affirmation cite un fichier. Les chemins sont relatifs à `/home/user/guichet`. « Ce que le code fait » est distingué de « ce que les commentaires disent vouloir faire » chaque fois que l'écart existe (signalé par **ÉCART**).

Étiquettes : [IMPLÉMENTÉ] [PARTIEL] [SIMULÉ] [HYPOTHÈSE] [INCONNU].

## 0. Lecture commune (vaut pour presque toutes les fiches)

**Cycle de vie commun d'un ordre** (`src/lib/domain/intent.ts`, `nextStates`, `ordreSignable`, `retirableParLeClient`, `datesDeTransition`) : `recue` → `confirmee` → `transmise` → `servie` | `non_servie` → `reglee`, plus `contre_proposee` et `annulee`. Enum SQL : `supabase/migrations/0001_init.sql` (7 états) + `0037_intent_counter.sql` (`contre_proposee`) ; types d'ordre ajoutés en `0009_marche.sql` (achat, vente) et `0011_opcvm.sql` (souscription, rachat). Table `intents` (48 colonnes, `docs/transmission/reference/tables.md`). Types : appétit, ferme, info, rappel, cession, achat, vente, souscription, rachat (`INTENT_LABEL`). Seuls `ferme, cession, achat, vente, souscription, rachat` engagent et se signent (`FIRM_TYPES`).

**Ce que « transmise », « servie », « réglée » veulent dire en réalité** : ce sont des états que le desk fait avancer à la main (`src/app/desk/actions.ts` `transitionIntent`; `src/app/desk/marche/actions.ts` `executeOrderAction`, `settleOrderAction`; `src/lib/results/service.ts` `applyResults`, `applySettlement`). Le prix servi, la quantité servie et la date de règlement sont **saisis par une personne du desk**. Aucun appel à un système de bourse, de SVT, de dépositaire ou de société de gestion n'existe dans le code (recherche `fetch(` : seulement BOC public, BEAC, actualités, OpenSanctions, Meta/Resend, auth). L'acheminement réel de l'ordre vers l'extérieur est donc [INCONNU] pour toutes les fiches (voir points ouverts P1).

**Signature** : code à six chiffres du compte (`src/lib/verrou.ts`, `src/lib/auth/devices.ts` `verifierCodeDuCompte`). Une signature fait passer l'ordre de `recue` à `confirmee` sans validation du desk (`src/app/moi/ordres/[id]/actions.ts` `acheverLaSignature`, décision du 16 novembre 2026 citée).

**Garde-fou avant tout geste engageant** : `src/lib/garde.ts` `garde()` + `src/lib/domain/mesure.ts` (mesures posées par la direction, `src/app/desk/clients/mesure-actions.ts` `poserMesureAction`). Relève de la nature 5 ; cité ici comme dépendance.

**Registre** : toute écriture passe par `audit()` (`src/lib/audit.ts`, hachage chaîné).

**Avis aux clients** : `src/lib/notify/*` (WhatsApp Cloud API via Meta, e-mail via Resend). Branchés dans le code ; sans clés, les messages sont journalisés « préparés » (`docs/transmission/reference/variables.md`, `WHATSAPP_TOKEN`). `src/data/docs/operations.ts` (daté 2026-12-10) dit WhatsApp non configuré en production : état réel en production [INCONNU].

**Frais** : le client lit une seule ligne « Frais » (`src/lib/domain/frais.ts`, `src/lib/domain/frais-fonds.ts`). Ce que la maison perçoit de tiers : existe, voir fichier séparé confidentiel.

**Fournisseurs externes réellement identifiables dans le code** : Supabase (base + auth), Resend, WhatsApp Cloud API, OpenSanctions (optionnel), site BOC de la BVMAC et séries BEAC (lecture), Claude (extraction, hors transactions). Aucun agrégateur de paiement, aucune banque, aucun SVT, aucun dépositaire n'est appelé par API.

**Calculs** : `src/lib/finance.ts` (`bondCalc`, `btaCalc`, `amortCalc`, `addBusinessDays`, `solveIrr`) ; position et total d'un ordre : `src/lib/documents/position.ts` `positionFor` ; estimation : `src/lib/domain/estimate.ts` `estimate`, `marketEstimate`, `redemptionEstimate`, `produitDuRachat` ; plafond signé : `src/lib/domain/plafond.ts` `plafondPropose`, `aCouvrirPour`, `depasseLePlafond` ; fonds : `src/lib/domain/frais-fonds.ts` `souscriptionNette`, `rachatNet`, `pctTotal`.

---

## 1. Ordres (cote, adjudication, fonds, émission) : le tronc commun

### T-01 · Déclarer un ordre (« intention »)
- **Fait pour le client** : saisit un ordre d'achat, de vente, de souscription, de rachat de parts, de prise ferme ou de cession (ou un appétit sans engagement) sur une ligne, avec estimation du montant.
- **Écrans** : `/offres/[id]` (fiche), `/offres/[id]/intention` (`src/app/offres/[id]/intention/page.tsx`, composant `IntentForm`), `/moi/provision/placer` (lien préremplissant la souscription). **Actions** : `src/app/offres/[id]/actions.ts` `submitIntent`, `sendPhoneProof`, `checkPhoneProof`, `guestSendEmailCode`, `guestVerifyEmailCode`, `contacterSurLigne` (rappel au desk, type `rappel`, n'engage rien), `toggleWatch`.
- **Utilisateurs** : client (le desk saisit rien ici ; il traite ensuite).
- **Engage argent/titres** : non à la saisie ; l'engagement naît à la signature (T-02). L'ordre fige alors le plafond « au plus » pour `ferme` et `achat` (`plafondPropose`, écrit dans `maxAmount` par `submitIntent`).
- **Qui exécute** : plateforme seule (validation, contrôles `orderChecks`, estimation, avis d'accusé). Prérequis conditionnels : e-mail de connexion et téléphone prouvés par code WhatsApp (sinon l'ordre part marqué si l'émetteur WhatsApp est absent : `phoneUnprovable`).
- **Cycle de vie** : création en `recue` (`createIntent`) ; état « en attente d'ouverture de compte » calculé, jamais rangé (`src/lib/domain/ouverture.ts` `enAttenteDOuverture`, `ordreAcceptable`). Un titre d'un résident est accepté avant l'ouverture du sous-compte ; la transmission attend (`transitionIntent`).
- **Tables** : `intents`, `offers`, `client_files`, `profiles` (canaux), `notifications`, `events`, `audit`, `client_actions` (journal des gestes).
- **Intégrations** : WhatsApp/e-mail branchés dans le code (config prod [INCONNU]) ; aucune autre.
- **Calcul** : `estimate`, `marketEstimate`, `plafondPropose`, `arbitrageImpossible`, `orderChecks` (`src/lib/domain/checks.ts`).
- **Étiquette** : [IMPLÉMENTÉ]
- **Preuve** : `src/app/offres/[id]/actions.ts` (`submitIntent`), `src/lib/domain/intent.ts` (`allowedIntents`).
- **Conformité (question)** : la plateforme reçoit des ordres de clients et le desk les « transmet » : cela relève-t-il d'une activité de réception-transmission d'ordres pour compte de tiers nécessitant un agrément ? Le formulaire propose-t-il, par ses libellés ou ses estimations, ce qui pourrait être lu comme du conseil ?

### T-02 · Signer l'ordre (code du compte)
- **Fait** : le client relit le récapitulatif, saisit son code à six chiffres ; l'ordre est signé, le bulletin est produit, la couverture par la provision est décidée.
- **Écrans** : `/moi/ordres/[id]` (signature), `/moi/ordres/[id]/lire`, `/moi/ordres/[id]/signe`. **Action** : `src/app/moi/ordres/[id]/actions.ts` `signerParPin` → `acheverLaSignature` (non exportée).
- **Utilisateurs** : client.
- **Engage** : **oui, c'est le moment d'engagement**. Si `disponibleDe(userId) >= aCouvrirPour(...)`, la somme est **réservée** (`coveredAt`, `coveredAmount`) sans écriture au journal des espèces (`src/lib/domain/cash.ts` `cashPosition`, champ `reserve`).
- **Qui exécute** : plateforme seule. Le bulletin PDF et l'envoi (e-mail + WhatsApp) sont produits par la plateforme (`src/lib/documents/generate.ts` `generateForIntent`, `notifyDocument`).
- **Cycle de vie** : `recue|confirmee` → signé (`signedAt`) ; `recue` → `confirmee` à la signature (`acheverLaSignature`). Un ordre signé n'est plus retirable par le client (`retirableParLeClient`).
- **Tables** : `intents`, `documents`, `client_cash` (lecture), `trusted_devices` (condensé HMAC du code, `0135_code_du_compte.sql`), `notifications`, `events`, `audit` (`intent.sign`).
- **Intégrations** : e-mail/WhatsApp (branchés dans le code).
- **Calcul** : `aCouvrirPour`, `plafondEnVigueur`, `cashPosition`.
- **Étiquette** : [IMPLÉMENTÉ]
- **Preuve** : `src/app/moi/ordres/[id]/actions.ts`, `src/lib/domain/intent.ts` `ordreSignable`.
- **Note** : le commentaire de `ordreSignable` dit « la signature lance la centralisation » pour les fonds ; **ÉCART** : le code de `acheverLaSignature` ne lance aucune centralisation, il confirme seulement l'ordre ; la suite est faite par le desk (T-13).
- **Conformité (question)** : la valeur probante d'une signature par code à six chiffres de l'application est-elle suffisante pour un ordre sur titres ? La couverture « réservée » d'une provision, sans mouvement au journal, relève-t-elle de la tenue de compte espèces ?

### T-03 · Suivre, retirer son ordre, répondre à une contre-proposition
- **Fait** : liste les ordres et leur étape ; permet de retirer un ordre non signé ; permet d'accepter ou de refuser d'autres conditions proposées par le desk (quantité, prix, échéance).
- **Écrans** : `/moi/ordres`, `/moi/ordres/[id]` (`src/app/moi/ordres/piste.ts` pour la piste d'étapes), composant `CounterAnswer.tsx`. **Actions client** : `src/app/moi/counter-actions.ts` `answerCounter`, `retirerMonOrdre`. **Action desk** : `src/app/desk/counter-actions.ts` `proposeCounter`.
- **Utilisateurs** : client ; desk (propose).
- **Engage** : oui à l'acceptation d'une contre-proposition (`state` → `confirmee` avec nouvelles conditions) ; non au retrait.
- **Qui exécute** : plateforme (retrait, réponse) ; Purpose Capital desk (propose les autres conditions).
- **Cycle de vie** : `recue|confirmee` → `contre_proposee` (desk) → `confirmee` (accord client) ou `recue` (refus/échéance) ; `recue|contre_proposee|confirmee` sans signature → `annulee` (client) (`nextStates`, `retirableParLeClient`, `src/lib/domain/counter.ts`).
- **Tables** : `intents` (colonne `counter` jsonb), `events`, `audit`.
- **Intégrations** : avis WhatsApp/e-mail (`direLEtatDeLOrdre`).
- **Calcul** : `counterTerms`, `counterLapsed`.
- **Étiquette** : [IMPLÉMENTÉ]
- **Preuve** : `src/app/moi/counter-actions.ts`, `src/app/desk/counter-actions.ts`.
- **Conformité (question)** : le fait que le desk propose au client d'autres quantités ou d'autres prix sur son ordre relève-t-il du conseil en investissement ou de la gestion pour compte de tiers ?

### T-04 · Avis d'opéré et pièces de l'ordre
- **Fait** : le client reçoit et retrouve le bulletin d'ordre, l'appel de fonds, l'avis d'allocation ou de non-allocation et l'avis d'opéré.
- **Écrans** : `/moi/documents`, `/moi/documents/operations`, `/moi/documents/operations/[op]`, `/moi/documents/[id]`, `/moi/documents/signes` ; PDF servi par `/api/documents/[id]`, `/api/documents/ordre/[id]`. **Actions desk** : `src/app/desk/documents/actions.ts` `generateDocumentAction`, `markDocumentAction`.
- **Utilisateurs** : client (lit) ; desk (génère, marque envoyé/signé).
- **Engage** : non (pièces).
- **Qui exécute** : plateforme (rendu PDF `@react-pdf/renderer`, `src/lib/documents/pdf/templates.tsx`) déclenchée par les transitions (`src/lib/documents/registry.ts` `docsForTransition`) ; numérotation `PC-<PREFIXE>-<année>-<n>` (`src/lib/documents/numbering.ts`).
- **Cycle de vie du document** : généré → envoyé → signé (`documents.status`).
- **Tables** : `documents`, `intents`, `notifications`.
- **Intégrations** : e-mail/WhatsApp (branchés dans le code).
- **Calcul** : `positionFor` (montants des avis).
- **Étiquette** : [IMPLÉMENTÉ]
- **Preuve** : `src/lib/documents/generate.ts` `generateForIntent`, `src/app/desk/documents/actions.ts`.
- **Conformité (question)** : l'avis d'opéré émis par la plateforme sans pièce externe jointe (avis du teneur de compte ou de l'exécutant) est-il admissible comme confirmation d'exécution ?

---

## 2. Cote (actions et obligations de la BVMAC)

### T-05 · Ordre d'achat ou de vente sur la cote
- **Fait** : le client achète ou vend des actions ou des obligations cotées, à un cours (limite possible sur obligations ; sur une action, la limite saisie est ignorée par le serveur).
- **Écrans** : `/titres`, `/offres/[id]`, `/offres/[id]/intention`, `/moi/ordres/[id]`. **Actions** : `submitIntent` (T-01), `signerParPin` (T-02) ; côté desk `src/app/desk/actions.ts` `transitionIntent` (transmise), `src/app/desk/marche/actions.ts` `executeOrderAction` (servie), `settleOrderAction` (réglée) ; page `/desk/marche`.
- **Utilisateurs** : client ; desk.
- **Engage** : oui, dès la signature (plafond « au plus » pour l'achat ; vente au prix du jour). Argent réservé sur provision si couverte, sinon appel de fonds par virement (T-18).
- **Qui exécute** : **le code ne le dit pas.** Les modèles PDF écrivent « Exécution sur {marché} » et « Via {SVT} » (`src/lib/documents/pdf/templates.tsx` lignes 77, 167, 230 ; liste des SVT par pays `src/lib/config.ts` `SVT_BY_COUNTRY` : Afriland First Bank, BGFI, Ecobank, Orabank). Le desk saisit lui-même le prix et la quantité exécutés (`executeOrderAction` : `executedPrice`, `executedUnits`). [INCONNU] : comment l'ordre atteint la salle de marché et qui le passe à la BVMAC.
- **Cycle de vie** : voir §0. `transmise` est refusé tant que le sous-compte titres n'est pas ouvert (`transitionIntent`, `ouverture.ts` `cequiManque`). `executeOrderAction` exige `state === "transmise"`, refuse un prix qui dépasse le plafond signé (`depasseLePlafond`). `settleOrderAction` exige `servie`, accepte une date de règlement-livraison (`valueOn`).
- **Tables** : `intents`, `offers`, `offer_versions`, `quotes`, `market_bulletins` (cours BOC), `documents`, `client_cash`, `client_files` (`custodianAccount`), `events`, `audit`.
- **Intégrations** : cours : site BOC de la BVMAC lu (`src/lib/market/boc.ts`, cron `/api/cron/boc` `30 18 * * 1-5`, dépôt manuel PDF `uploadBocAction`) ; passage d'ordre : **absent**.
- **Calcul** : `marketBondCalc`, `marketEstimate`, `positionFor`, `depasseLePlafond`.
- **Étiquette** : [PARTIEL] : le dossier de l'ordre, la signature, les documents et le suivi existent ; le passage réel à la bourse, la confirmation d'exécution et le règlement-livraison sont saisis à la main (`src/app/desk/marche/actions.ts`), sans lien avec un SVT, la BVMAC ou le dépositaire.
- **Point d'attention (ÉCART)** : `settleOrderAction` et `applySettlement` (`src/lib/results/service.ts`) passent l'ordre en `reglee` **sans écrire le mouvement d'espèces** ; seul `transitionIntent` (`src/app/desk/actions.ts`, bloc `state === "reglee"`) appelle `addCash`. Aucune écriture de ce type dans la couche de données (`grep addCash` : seulement `desk/actions.ts`, robot épargne, desk cash, mobile money, garde, prélèvements, virements). Conséquence probable : réservation libérée sans débit ni crédit du produit de vente. À vérifier sur une base de test (P3).
- **Conformité (question)** : le desk de Purpose Capital agit-il ici en négociateur/membre du marché, en réception-transmission d'ordres, ou en simple apporteur auprès d'un SVT ? Le dépositaire du client et le teneur de compte sont-ils nommés au contrat ? Qui détient les espèces entre signature et règlement ?

### T-06 · Appariement interne de deux ordres de clients
- **Fait** : le desk croise un ordre d'achat et un ordre de vente de deux clients sur une même ligne, à un prix unique ; le client peut lire qu'une contrepartie existe (signal).
- **Écrans** : `/desk/marche` (formulaires), fiche `/offres/[id]` (signal, si ouvert). **Actions** : `src/app/desk/marche/actions.ts` `crossAction`, `saveCrossPolicyAction` (direction), logique `src/lib/domain/crossing.ts` (`crossOrder`, `crossCheck`).
- **Utilisateurs** : desk ; direction (réglage) ; client (voit le signal agrégé).
- **Engage** : oui (passe les deux côtés `transmise` puis `servie`).
- **Qui exécute** : Purpose Capital (desk) seul ; aucune bourse ni dépositaire dans le code.
- **Cycle de vie** : deux ordres `confirmee` → `transmise` → `servie` ensemble ; règlement ensuite par `settleOrderAction` après T+n.
- **Tables** : `intents`, `reference` (politique `CROSS_POLICY_KEY`), `events`, `audit` (`intent.cross`).
- **Intégrations** : aucune.
- **Calcul** : `crossCheck`, `positionFor`.
- **Étiquette** : [IMPLÉMENTÉ] côté code ; fermé par défaut (`CROSS_CLOSED`, `execute: false`, `src/lib/domain/crossing.ts`) ; état réel en production [INCONNU].
- **Conformité (question)** : un appariement interne entre clients, hors marché réglementé, est-il permis pour une société de bourse ? Le prix doit-il être comparé au carnet de la BVMAC ? Les clients sont-ils informés de ce mode d'exécution ?

---

## 3. Adjudications du Trésor, sondage, émissions, rachats

### T-07 · Se porter preneur à une adjudication (demande puis ordre ferme à plafond)
- **Fait** : sur une séance annoncée (OTA, BTA), le client indique un appétit sans engagement, ou passe une prise ferme dont la dépense maximale est figée à la déclaration, et signe.
- **Écrans** : `/calendrier`, `/marche`, `/marche/adjudications` (information), `/offres/[id]`, `/offres/[id]/intention`, `/moi/ordres/[id]`. **Actions** : `submitIntent`, `signerParPin`.
- **Utilisateurs** : client ; desk.
- **Engage** : oui à la signature d'une prise ferme (plafond `maxAmount`). `appetit` n'engage rien et n'a pas de signature.
- **Qui exécute** : plateforme (saisie, signature, plafond) puis Purpose Capital desk (confirmation, bordereau) puis le SVT du pays (T-08) puis la BEAC (séance). Dépositaire des titres : [INCONNU] (le texte des étapes dit « inscrits à votre nom au dépositaire », `src/lib/domain/services.ts` `ETAPES.primaire`).
- **Cycle de vie** : voir §0 ; `allowedIntents` : séance à venir → appétit/rappel/info ; ouverte → ferme/appétit/rappel ; passée → info/rappel (`src/lib/domain/intent.ts`). Une ligne passée « sans ordre » reste lisible.
- **Tables** : `intents`, `offers`, `offer_versions`, `auction_results`, `emission_notices`, `treasury_operations`, `documents`.
- **Intégrations** : communiqués lus (BEAC/ OJA, `desk/adjudications`) ; transmission à la BEAC ou au SVT : **absente**.
- **Calcul** : `bondCalc` (OTA, TRI), `btaCalc` (BTA précompté), `amortCalc`, `plafondPropose`, `estimate`, `demandLadder` (`src/lib/domain/survey.ts`, échelle de la demande par séance).
- **Étiquette** : [PARTIEL] : tout le parcours client existe ; l'acheminement vers le SVT est un bordereau PDF remis hors application.
- **Conformité (question)** : le client soumet-il en réalité une offre au Trésor par l'intermédiaire de Purpose Capital en tant que négociateur, ou par l'intermédiaire exclusif du SVT ? Le prix « fixé par le desk » pour une ligne d'adjudication (note `priceNote`, `src/app/offres/[id]/intention/page.tsx`) est-il une recommandation ?

### T-08 · Bordereau SVT et transmission d'une adjudication (desk)
- **Fait** : le desk réunit tous les ordres confirmés d'une séance dans un bordereau PDF adressé au SVT du pays et passe les ordres en `transmise`.
- **Écrans** : `/desk/documents`. **Action** : `src/app/desk/documents/actions.ts` `generateBordereauAction` ; `src/lib/documents/generate.ts` `generateBordereau`.
- **Utilisateurs** : desk.
- **Engage** : oui (passage irréversible en `transmise` : `STATE_FINAL`).
- **Qui exécute** : Purpose Capital génère ; le SVT (`SVT_BY_COUNTRY`) est le destinataire du papier ; l'envoi au SVT n'est pas dans le code ([INCONNU]).
- **Cycle de vie** : `confirmee` → `transmise` pour les types `ferme` et `cession` seulement (`generateBordereauAction`). Un ordre qui attend l'ouverture du sous-compte n'est pas filtré ici (le filtre est dans `transitionIntent`, pas dans le lot) : à vérifier (P5).
- **Tables** : `documents`, `intents`, `offers`, `client_files` (comptes du teneur).
- **Intégrations** : absente (PDF + remise hors application).
- **Calcul** : `positionFor` (lignes du bordereau).
- **Étiquette** : [PARTIEL] (génération faite, transmission au SVT non branchée).
- **Preuve** : `src/app/desk/documents/actions.ts`, `src/lib/documents/generate.ts`.
- **Conformité (question)** : le bordereau regroupe des ordres de plusieurs clients ; Purpose Capital agit-il comme agent ou comme prête-nom ? Quelle relation contractuelle avec chaque SVT ?

### T-09 · Dépouillement et règlement d'une adjudication
- **Fait** : à la publication des résultats, le desk saisit (ou accepte la proposition du communiqué rapproché) le prix ou le taux servi et le taux d'allocation de chaque ordre ; le client reçoit un avis d'allocation ou de non-allocation, puis un avis d'opéré au règlement.
- **Écrans** : `/desk/resultats`, `/desk/adjudications`, `/desk/adjudications/import`, `/desk/adjudications/tableau`, `/desk/bulletins` ; côté client : `/moi/ordres/[id]`, `/moi/documents/operations`. **Actions** : `src/app/desk/resultats/actions.ts` `applyResultsAction`, `applySettlementAction` → `src/lib/results/service.ts` `applyResults`, `applySettlement` ; `src/app/desk/adjudications/actions.ts` (`saveResultAction`, `confirmResultAction`, `proposeResultAction` ...), `oja-actions.ts` (`appliquerOjaAction` ...) ; `src/lib/results/depouillement.ts` (proposition de prix, rapprochement).
- **Utilisateurs** : desk.
- **Engage** : oui : fixe ce que le client reçoit. Un ordre dont le coût au prix servi dépasse le plafond signé devient `non_servie` et est signalé (`applyResults`, `depasseLePlafond`).
- **Qui exécute** : la séance est tenue par la BEAC (donnée de marché lue) ; Purpose Capital desk saisit ; le règlement-livraison est « constaté » par le desk (`applySettlement`, date `settleOn` de la ligne).
- **Cycle de vie** : `transmise` → `servie|non_servie` (allocation %, `servedUnits`) → `reglee` ; ligne : `status = "results"` puis `"live"`.
- **Tables** : `intents`, `offers`, `auction_results` (44 col.), `oja_imports`, `documents`, `events`, `audit` (`intent.execute`, `intent.settle`).
- **Intégrations** : extraction de communiqués (Claude, OJA) pour pré-remplir ; aucun flux automatique du résultat ; règlement-livraison non connecté.
- **Calcul** : `positionFor`, `depasseLePlafond`, `servedUnits` (`src/lib/positions.ts`).
- **Étiquette** : [PARTIEL] (saisie humaine de tout le résultat ; voir l'ÉCART d'écriture d'espèces en T-05).
- **Conformité (question)** : l'allocation appliquée par pourcentage est-elle conforme à ce que le SVT confirme par écrit ? Qui conserve la preuve du règlement-livraison ?

### T-10 · Sondage d'avant séance
- **Fait** : le client dit au desk ce qu'il prendrait (Trésor, durée, montant, délai, taux ou prix) avant qu'une séance existe, ou répond à une question du desk ; rien n'engage.
- **Écrans** : `/sondage` ; côté desk `/desk/sondage`. **Actions** : `src/app/sondage/actions.ts` `deposerLaLigne`, `modifierLaLigne`, `retirerLaLigne` ; desk `src/app/desk/sondage/actions.ts` `poserLaQuestion`, `statuerSurLaLigne` ; robot `/api/cron/sondage` (`src/lib/sondage/tour.ts` `tourDuSondage`) ; analyse `src/lib/domain/sondage-analyse.ts`, `sondage-comparatif.ts`.
- **Utilisateurs** : client ; desk ; robot.
- **Engage** : **non** (aucun argent, aucun titre). Le sondage n'appelle pas `garde("ordre.deposer")` (commentaire de `src/app/sondage/actions.ts`).
- **Qui exécute** : plateforme et Purpose Capital desk (consolidation, rappel). Le Trésor est la destination déclarée de la demande portée ; aucun envoi dans le code.
- **Cycle de vie** : `survey_lines.state` : `ouverte` → `consolidee` | `close` (`0117_sondage_avant_seance.sql`, `etatDeLAttente`).
- **Tables** : `survey_lines` (22 col.), `intents` (pour le sondage de séance sur ligne annoncée).
- **Intégrations** : aucune.
- **Calcul** : `bondCalc` (rendement indicatif de la ligne), `ladderOf` / `demandLadder` (échelle).
- **Étiquette** : [IMPLÉMENTÉ] (service d'intention, non engageant). À classer éventuellement en nature « Outils » plutôt que « Transactions » (aucun engagement).
- **Conformité (question)** : le regroupement des attentes de plusieurs clients « porté au Trésor » (texte de `src/lib/domain/sondage.ts`) est-il une prise de position pour compte de tiers ? Un sondage où la maison dit une fourchette de taux est-il un conseil ?

### T-11 · Souscription à une émission (APE, IPO, prix fixé)
- **Fait** : le client souscrit pendant une fenêtre à un prix fixé par l'émetteur ; allocation éventuellement réduite.
- **Écrans** : `/titres`, `/offres/[id]`, `/offres/[id]/intention`. **Actions** : `submitIntent` (type `ferme` pour APE et ACTIONS), `signerParPin`, desk `applyResultsAction`.
- **Utilisateurs** : client ; desk.
- **Engage** : oui (prise ferme à plafond).
- **Qui exécute** : plateforme + desk ; l'émetteur, le prospectus visé et le teneur : [INCONNU].
- **Cycle de vie** : celui de §0 ; la ligne n'a pas de cotation tant que `status` ne devient pas `live`.
- **Tables** : `intents`, `offers`, `emission_notices`, `issuer_documents`.
- **Intégrations** : absente.
- **Calcul** : `bondCalc`, `estimate`.
- **Étiquette** : [PARTIEL] : même schéma que T-07 ; libellé « souscription à une émission » = `kind` `APE`/`ACTIONS` (`src/lib/domain/status.ts` `KIND_LABEL`) ; pas de circuit spécifique d'allocation par émetteur dans le code vu.
- **Conformité (question)** : la collecte de souscriptions pour une émission privée relève-t-elle du placement ? Un prospectus visé est-il exigé avant ouverture ?

### T-12 · Rachat du Trésor (cession avant terme)
- **Fait** : le client présente une quantité de ses titres à un rachat proposé par le Trésor ; le produit est au pair.
- **Écrans** : `/calendrier`, `/offres/[id]` (ligne `RACHAT`), `/offres/[id]/intention`. **Actions** : `submitIntent` (type `cession`), `signerParPin`, bordereau et dépouillement (T-08, T-09).
- **Utilisateurs** : client ; desk.
- **Engage** : oui (cession de titres ; sens « réduit », `sensDeLIntention`). Le client reçoit le produit.
- **Qui exécute** : plateforme, desk, SVT, Trésor, dépositaire : seul le desk est dans le code ; le reste [INCONNU].
- **Cycle de vie** : celui de §0 ; la détention est contrôlée (`orderChecks`, position `held`).
- **Tables** : `intents`, `offers`, `treasury_operations` (rachats publiés par la BEAC), `documents`.
- **Intégrations** : absente.
- **Calcul** : `positionFor` (total négatif), `produitAttendu`.
- **Étiquette** : [PARTIEL] (même transmission manuelle).
- **Conformité (question)** : mêmes que T-07.

---

## 4. Fonds OPCVM
- **Preuve** : `src/app/offres/[id]/actions.ts` (`submitIntent`), `src/lib/domain/estimate.ts` (`redemptionEstimate`, `produitDuRachat`).

---

### T-13 · Souscrire des parts de fonds
- **Fait** : le client verse un montant ferme ; le nombre de parts est connu après la valeur liquidative de centralisation.
- **Écrans** : `/fonds`, `/offres/[id]` (FicheFonds), `/offres/[id]/intention`, `/moi/ordres/[id]`. **Actions** : `submitIntent` (type `souscription`), `signerParPin` ; desk `fundBordereauAction`, `updateFundTermsAction`, `executeOrderAction`, `settleOrderAction`.
- **Utilisateurs** : client ; desk ; gestionnaire (lecture seule agrégée, `/gestion`, `src/lib/domain/gestionnaire.ts` ; n'est pas une transaction).
- **Engage** : oui à la signature (montant ferme). Couvert par la provision, sinon appel de fonds : virement vers le compte de règlement de la maison (coordonnées publiées par le desk, `src/lib/domain/reglement.ts`, `/desk/referentiel/reglement`).
- **Qui exécute** : plateforme (ordre, signature) ; Purpose Capital (desk : bordereau de centralisation, saisie de l'exécution à la VL) ; société de gestion / agent centralisateur : destinataire du bordereau (`src/lib/documents/pdf/fund-templates.tsx` `BordereauSgo`) ; dépositaire : « avis du dépositaire » attendu (message de `executeOrderAction`). Aucun envoi à la société de gestion n'est fait par le code ; seul le PDF est produit.
- **Cycle de vie** : voir §0 ; `executeOrderAction` pour un fonds accepte les parts confirmées par le gestionnaire (`executedUnits`) ; règlement à réception de l'avis du dépositaire (saisie).
- **Tables** : `intents`, `offers` (colonnes fonds), `fund_navs`, `documents`, `client_cash`, `client_files`.
- **Intégrations** : VL : lues du bulletin BOC (`fund_navs`, migration `0010_boc.sql`) ; centralisation : **absente**.
- **Calcul** : `souscriptionNette`, `pctTotal`, `fundBackFacts` (`src/lib/domain/back.ts`) ; parts = net / VL (`src/app/moi/ordres/[id]/page.tsx`).
- **Étiquette** : [PARTIEL] (même transmission manuelle ; agrément de distribution `agreementRef` saisi à la main).
- **Frais** : le client lit une ligne ; droits du fonds + règle de la maison additionnés par `frais-fonds.ts`. Ce que la maison perçoit des émetteurs : existe, voir fichier séparé confidentiel.
- **Conformité (question)** : la distribution de parts de fonds de tiers exige-t-elle un agrément de commercialisation ? Qui est responsable de la tenue du registre des porteurs ? Le texte « souscription ouverte » d'un fonds est-il une sollicitation ?

### T-14 · Racheter des parts de fonds
- **Fait** : le client demande le rachat d'un nombre de parts ; le produit est estimé à la dernière VL, net de frais.
- **Écrans** : mêmes que T-13. **Actions** : `submitIntent` (type `rachat`), `signerParPin`, desk `fundBordereauAction`, `executeOrderAction`, `settleOrderAction`, `transitionIntent` (écriture de `produit_vente` à `reglee`).
- **Utilisateurs** : client ; desk.
- **Engage** : oui (sort des parts ; crée un droit sur le produit).
- **Qui exécute** : comme T-13. Versement du produit : le texte dit « le produit part sur le compte de règlement » (`src/app/moi/ordres/[id]/page.tsx`) ; il crédite la provision via `transitionIntent` (écriture `produit_vente`) ; si le règlement passe par `settleOrderAction`, aucune écriture (voir T-05).
- **Cycle de vie** : §0.
- **Tables** : `intents`, `offers`, `fund_navs`, `client_cash`, `documents`.
- **Intégrations** : absente.
- **Calcul** : `rachatNet`, `produitDuRachat`, `redemptionEstimate`.
- **Étiquette** : [PARTIEL]
- **Conformité (question)** : le délai de règlement promis au client est-il tenable sans maîtrise du dépositaire ? 

### T-15 · Arbitrage entre lignes
- **Fait** : le client demande de vendre ou de racheter une ligne et d'employer le produit à souscrire ou à acheter une autre ligne ; il fixe un plancher et une date limite.
- **Écrans** : `/fonds`, `/offres/[id]/intention` (champs `switchToOffer`, `switchFloor`, `switchBy`), `/moi/ordres/[id]` (état « Armé / Parti / Expiré »). **Actions** : `submitIntent` (contrôles `arbitrageImpossible`, `bornesManquantes`), desk `executeOrderAction` (crée la seconde jambe), robot `/api/cron/arbitrages` (`src/lib/arbitrage/tour.ts` `tourDesArbitrages`, expiration).
- **Utilisateurs** : client ; desk ; robot.
- **Engage** : oui (deux jambes).
- **Qui exécute** : plateforme (règles, seconde jambe automatique), desk (exécution de la première jambe), autres comme T-05/T-13.
- **Cycle de vie** : état dérivé `etatDArbitrage` (arme / parti / expire / sans_suite) de l'intent départ ; la jambe d'arrivée naît `confirmee` à l'exécution de la vente (`executeOrderAction`).
- **Tables** : `intents` (`switch_to_offer`, `switch_from_intent`, `switch_floor`, `switch_by`, migration `0116_arbitrage_generalise.sql`), `offers`, `events`, `audit`.
- **Intégrations** : aucune.
- **Calcul** : `produitDeLaVente`, `quantiteAchetable`, `peutPartir`, `positionFor`.
- **Étiquette** : [PARTIEL].
- **ÉCART (commentaire vs code)** : `src/lib/domain/arbitrage.ts` annonce « l'argent ne bouge que si l'opération entière est faisable de bout en bout » et « la vente ne se déclenche jamais » si l'arrivée ne tient pas. Dans le code, `peutPartir` (plancher, date) n'est évalué qu'**après** l'exécution de la vente (`executeOrderAction`, ligne 169) ; en cas d'échec, « le produit reste au client » (position de départ déjà vendue). Même un « simultané » fonds à fonds crée la seconde jambe **après** l'exécution de la première. L'atomicité promise n'est pas tenue par le code ; elle repose sur le jugement du desk.
- **Conformité (question)** : un arbitrage armé avec condition de plancher et de date est-il un mandat de gestion donné au desk ? La première jambe exécutée seule expose le client : l'information est-elle suffisante ?

---

## 5. Épargne programmée, réinvestissement

### T-16 · Épargne programmée
- **Fait** : le client fixe un montant mensuel, un jour (1 à 28), une destination (ou une clé de répartition) ; chaque mois, un ordre de souscription est créé après un préavis.
- **Écrans** : `/moi/epargne`, `/moi/epargne/nouvelle`, `/moi/epargne/en-place`, `/moi/epargne/fonctionnement`, `/moi/argent` (« Ce qui part tout seul »). **Actions** : `src/app/moi/epargne/actions.ts` `mettreEnPlaceAction` ; `src/app/moi/standing-actions.ts` `createStandingAction`, `stopStandingAction` ; robot `src/app/api/cron/epargne/route.ts` (planifié `0 8 * * *` UTC).
- **Utilisateurs** : client ; robot ; desk (lecture).
- **Engage** : oui (ordres mensuels créés sans signature du jour, couverts par la provision ou par appel de fonds). La mise en place ne prélève rien ; il faut un mandat signé (T-22). Une nouvelle épargne ne se paie plus par virement (décision du 15 novembre 2026, `standing-actions.ts`).
- **Qui exécute** : plateforme (robot) ; banque du client pour le débit (T-23) ; fonds comme T-13.
- **Cycle de vie** : `standing_orders.state` : `active` → `suspendue|terminee|annulee|remplacee` (`src/lib/domain/standing.ts`) ; préavis (`standing_runs`) : annoncée → exécutée | périmée (`src/lib/domain/preavis.ts`) ; chaque occurrence crée un ordre `confirmee` (`cron/epargne`).
- **Tables** : `standing_orders`, `standing_runs`, `intents`, `client_cash`, `direct_debit_mandates`, `documents`, `notifications`.
- **Intégrations** : e-mail/WhatsApp (préavis, branchés dans le code ; WhatsApp non configuré en production à la date du 10 décembre selon `src/data/docs/operations.ts`).
- **Calcul** : `standingBlock`, `montantAExecuter`, `tranches`, `repartition`, `dueOnDuPreavis`, `aCouvrirPour`.
- **Étiquette** : [IMPLÉMENTÉ] côté plateforme ; l'alimentation (prélèvement) dépend de T-22/T-23 [PARTIEL].
- **Conformité (question)** : un plan d'épargne qui exécute des ordres sans signature du jour, selon une clé de répartition, relève-t-il de la gestion sous mandat ?

### T-17 · Réinvestissement des coupons et remboursements
- **Fait** : le client demande que ce qui est encaissé (coupon, remboursement) soit replacé dans une destination, au-delà d'un plancher.
- **Écrans** : `/moi/reinvestir`, `/moi/reinvestir/mettre`, `/moi/reinvestir/instruction`, `/moi/reinvestir/solde`, `/moi/reinvestir/fonctionnement`. **Actions** : `src/app/moi/standing-actions.ts` `createReinvestAction`, `stopStandingAction` ; robot `/api/cron/epargne` (source `encaissements`).
- **Utilisateurs** : client ; desk (constate l'encaissement) ; robot.
- **Engage** : oui (souscription automatique de l'argent arrivé).
- **Qui exécute** : le desk constate l'arrivée du coupon à la main (`src/app/desk/encaissements/actions.ts` `porterAuJournal`, pièce obligatoire) ; le robot crée l'ordre et débite la poche (`addCash`, kind `souscription`).
- **Cycle de vie** : celui d'une instruction + préavis ; l'occurrence part le jour où l'argent est au journal, après le délai du préavis.
- **Tables** : `standing_orders` (`source = encaissements`), `standing_runs`, `client_cash`, `intents`.
- **Intégrations** : aucune (le coupon n'est pas lu d'une banque).
- **Calcul** : `reinvestissementDu`, `montantAExecuter`, `reclameParReinvestissement`.
- **Étiquette** : [PARTIEL] : le déclencheur dépend d'une saisie humaine de l'encaissement.
- **Conformité (question)** : mêmes que T-16 ; en outre, le desk constatant un crédit de titres tenus ailleurs engage-t-il la responsabilité de la maison ?

---

## 6. Provision, virements, retraits, prélèvements, mobile money

### T-18 · Alimenter la provision par virement
- **Fait** : le client lit les coordonnées et une référence personnelle, vire depuis sa banque ; la provision est créditée quand le desk rattache la ligne du relevé.
- **Écrans** : `/moi/provision/alimenter`, `/moi/provision/alimenter/virement`, `/moi/provision/alimenter/virement/envoye` (page statique, sans action), `/moi/argent`. **Actions desk** : `src/app/desk/virements/actions.ts` `inscrireLeCredit` (geste : rattacher | attente | restituer), `src/app/desk/intentions/[id]/cash-actions.ts` `recordProvision`. Référence : `src/lib/domain/cash.ts` `referenceDeProvision`, `controleDeReference`.
- **Utilisateurs** : client ; desk.
- **Engage** : oui (entrée d'argent chez la maison). Le client est averti de la réception (`direLaProvisionRecue`).
- **Qui exécute** : la banque du client émet ; la **banque de la maison** reçoit (compte de règlement ségrégué, coordonnées saisies par le desk dans `/desk/referentiel/reglement`, `src/lib/domain/reglement.ts`) ; Purpose Capital desk **lit le relevé à la main et colle les lignes** (domaine `virement.ts` : « la machine lit, une personne confirme ») ; la plateforme crée l'écriture.
- **Cycle de vie** : `incoming_transfers.state` : `recu` → `rattache` | `restitue` (`src/lib/domain/virement.ts`) ; empreinte unique par ligne de relevé ; alerte au-delà de 3 jours sans nom.
- **Tables** : `incoming_transfers` (**sans sécurité par ligne dans les migrations**, `docs/transmission/reference/tables.md`), `client_cash`, `reference` (coordonnées), `events`, `audit` (`virement.recu`, `virement.restitue`).
- **Intégrations** : banque : **absente** (relevé collé à la main ; `src/data/docs/operations.ts`, section « Ce qui reste à construire »).
- **Calcul** : `empreinte`, `cashPosition`.
- **Étiquette** : [PARTIEL] (aucune lecture automatique du relevé, aucun compte par client : la banque a refusé le 9 octobre 2026, `virement.ts`).
- **Conformité (question)** : la maison reçoit les fonds des clients sur un compte unique ; la ségrégation, la ségrégation par client et le rapprochement quotidien sont-ils conformes à ce qu'exige le régulateur ? Qui est titulaire du compte de règlement ?

### T-19 · Verser par mobile money
- **Fait** : le client demande un versement depuis son portefeuille Orange Money ou MTN MoMo (Cameroun) ; il valide sur son téléphone ; la provision est créditée à l'avis de l'opérateur, sans desk.
- **Écrans** : `/moi/mobile-money`, `/moi/mobile-money/[id]` (attente), fenêtre « Verser » de `/moi/argent`. **Actions** : `src/app/moi/mobile-money/actions.ts` `demanderLeVersement`, `lireLEtat` ; `src/lib/mobile-money/versement.ts` `demanderUnVersement`, `appliquerUnAvis`, `etatDuVersement` ; route `src/app/api/mobile-money/avis/route.ts` (POST).
- **Utilisateurs** : client (réservé, `role === "client"`).
- **Engage** : oui (débit du portefeuille, crédit de la provision).
- **Qui exécute** : un agrégateur de paiement **non choisi** (« Aucun agrégateur n'est encore choisi (10 décembre 2026) », `src/lib/mobile-money/passerelle.ts`) ; l'opérateur mobile ; la plateforme crédite. Frais : zéro pour le client, « la maison porte les frais (code marchand) » (`src/lib/domain/mobile-money.ts` `fraisDuVersement`).
- **Cycle de vie** : `mobile_money_payments.state` : `en_attente` → `regle` | `refuse` | `expire` (écriture conditionnelle `transiterVersementMM` ; idempotence par `idempotency_key` et `provider_ref`) ; crédit unique par `reclamerLeCreditMM`.
- **Tables** : `mobile_money_payments` (migration `0138`, marquée « À RELIRE, NON APPLIQUÉE tant que la direction ne l'a pas décidé » dans l'en-tête du fichier), `client_cash`, `audit`.
- **Intégrations** : **simulée** (`simulee` : règle après 5 s, refuse un numéro finissant par 0) ou **absente** (`agregateur` : `prete: false`, lève une erreur). En production sans `MOBILE_MONEY_PROVIDER`, `passerelle()` rend `undefined` et la tuile est fermée (`mobileMoneyOuvert()`).
- **Calcul** : aucun (`montantValide`, `normaliserNumero`).
- **Étiquette** : [SIMULÉ] : seule la passerelle d'essai fonctionne ; l'implémentation de l'agrégateur (`initier`, `lireAvis` avec vérification de signature) reste à écrire (`src/lib/mobile-money/passerelle.ts`). Le circuit d'état, l'idempotence et le crédit sont en revanche écrits et testés (`src/test/versement-mobile-money.test.ts`).
- **Conformité (question)** : la collecte de fonds par un portefeuille mobile pour le compte de clients, avec numéro non obligatoirement au nom du client et sans plafond de Guichet (`mobile-money.ts`), est-elle compatible avec les obligations de connaissance du client et de lutte contre le blanchiment ? Qui est l'établissement de paiement agréé ?

### T-20 · Reprendre (retirer) sa provision
- **Fait** : le client demande le virement de son disponible vers le compte bancaire déclaré à l'ouverture et vers lui seul ; le desk recalcule le montant au moment de payer ; avis de versement.
- **Écrans** : `/moi/provision/reprendre`, `/activite`, `/moi/argent` (« Retirer »). **Actions** : `src/app/activite/restitution-actions.ts` `demanderRestitution` ; desk `src/app/desk/encaissements/payout-actions.ts` `payerRestitution`, `refuserRestitution`, `demandesOuvertes` (page `/desk/encaissements`) ; `src/lib/documents/generate.ts` `generateAvisVersement`.
- **Utilisateurs** : client ; desk.
- **Engage** : oui (sortie d'argent). Délai affiché : 72 heures ouvrables.
- **Qui exécute** : Purpose Capital (desk) « vire » ; **le code n'ordonne aucun virement** : `payerRestitution` écrit seulement une ligne `restitution` au journal, ferme la demande et envoie l'avis. L'exécution bancaire réelle est donc faite hors application par une personne [HYPOTHÈSE, non démontrée par le code].
- **Cycle de vie** : `cash_payouts.state` : `demandee` → `payee` | `refusee` (motif obligatoire au refus) ; une seule demande ouverte par client (index unique).
- **Tables** : `cash_payouts`, `client_cash`, `documents`, `client_files` (compte déclaré), `audit` (`cash.demande`, `cash.restitution`, `cash.refus`).
- **Intégrations** : banque : **absente**.
- **Calcul** : `reclamable`, `ecartDeDemande`, `cashPosition` (`src/lib/domain/restitution.ts`).
- **Étiquette** : [PARTIEL] (demande et suivi complets ; paiement réel sans lien bancaire).
- **Conformité (question)** : conserver le solde des clients « aussi longtemps que le client le souhaite » (`src/lib/domain/cash.ts`) est-il compatible avec le statut d'une société de bourse (tenue de comptes espèces) ? Le motif de refus d'un retrait est-il licite ? Qui valide le virement (principe des quatre yeux : `src/lib/desk/quatre-yeux.ts` n'est pas utilisé ici) ?

### T-21 · Placer sa provision en fonds monétaire
- **Fait** : le client emploie son disponible en parts d'un fonds reconnu « monétaire » (par le nom ou la catégorie) ; aucun rendement n'est promis sur la provision.
- **Écrans** : `/moi/provision/placer`, composant `PlacerLaProvision.tsx`. **Action** : mène à `/offres/[id]/intention?intent=souscription&qty=...` ; aucune action propre (`submitIntent`, T-13).
- **Utilisateurs** : client.
- **Engage** : oui (souscription).
- **Qui exécute** : comme T-13. Reconnaissance du fonds monétaire : expression régulière sur le titre/catégorie (`src/app/moi/provision/monetaire.ts` `estMonetaire`), pas un attribut du catalogue.
- **Cycle de vie** : celui de T-13.
- **Tables** : comme T-13.
- **Intégrations** : comme T-13.
- **Calcul** : `pctTotal`.
- **Étiquette** : [IMPLÉMENTÉ] (c'est un raccourci vers T-13) ; la proposition de la plateforme « sur proposition » évoquée dans `src/data/docs/operations.ts` n'est pas retrouvée dans le code vu : [INCONNU].
- **Conformité (question)** : la plateforme place son propre produit ou celui d'un tiers (`operations.ts`: « la maison place son propre produit ») : y a-t-il conflit d'intérêts à déclarer ? Proposer le placement du solde constitue-t-il un conseil ?

### T-22 · Mandat de prélèvement (autorisation)
- **Fait** : le client autorise la maison à débiter son compte bancaire d'un montant fixe à un jour fixe ; il signe par code, puis dépose une copie signée à la main que le desk vérifie.
- **Écrans** : `/moi/prelevements`, `/moi/prelevements/nouveau`, `/moi/prelevements/[id]`, `/moi/prelevements/historique`, `/moi/provision/alimenter/prelevement` (redirige). **Actions** : `src/app/moi/prelevements/actions.ts` `creerMandatAction`, `envoyerCodeMandatAction`, `signerMandatAction`, `deposerCopieMandatAction`, `revoquerMandatAction` ; desk `src/app/desk/prelevements/copies-actions.ts` `validerLaCopieAction`, `refuserLaCopieAction` (page `/desk/prelevements/copies`).
- **Utilisateurs** : client ; desk (vérifie la copie).
- **Engage** : oui (donne un droit de débit sur le compte du client).
- **Qui exécute** : plateforme (mandat, code), desk (vérification de la copie signée) ; banque du client : [INCONNU] (le code n'établit aucun lien SEPA ni CEMAC avec la banque).
- **Cycle de vie** : `EtatDuMandat` : `actif` → `suspendu` | `revoque` ; étape calculée : `a_signer` → `copie_attendue` → `en_verification` → `copie_refusee` | `actif` (`src/lib/domain/mandat.ts` `etapeDuMandat`) ; relance à 7 jours, abandon à 30 jours (`suiteDeLaCopie`, cron `/api/cron/relances`).
- **Tables** : `direct_debit_mandates` (34 col., **sans sécurité par ligne dans les migrations**, `docs/transmission/reference/tables.md`), `documents`, `standing_orders`, `audit`.
- **Intégrations** : e-mail (code à usage unique) ; banque : **absente**.
- **Calcul** : `verifierLeMandat`, `jourDeTirage`, `montantDuTirage`.
- **Étiquette** : [IMPLÉMENTÉ] pour l'autorisation ; la validité réelle auprès de la banque est [INCONNU].
- **Conformité (question)** : le mandat de prélèvement est-il opposable à la banque du client sans circuit interbancaire ? Un client sans adresse e-mail ne peut pas signer (`src/data/docs/operations.ts`) : est-ce acceptable ?

### T-23 · Remises et tirages de prélèvement (côté desk, effet côté client)
- **Fait** : chaque échéance, le desk prépare les tirages, annonce le préavis (cinq jours avant), génère un fichier CSV que l'on dépose à la banque, puis enregistre l'issue (encaissé ou rejeté, avec cause).
- **Écrans** : `/desk/prelevements`, `/desk/prelevements/copies` ; `/api/prelevements/[dueOn]` (CSV) ; client : `/moi/prelevements`, `/moi/prelevements/[id]`. **Actions** : `src/app/desk/prelevements/actions.ts` `preparerLEcheance`, `remettreALaBanque`, `direLeSort`, `reactiverLeMandat`.
- **Utilisateurs** : desk ; client (lit).
- **Engage** : oui (débit du compte du client, crédit de la provision à l'encaissement).
- **Qui exécute** : desk (génère le fichier ; « téléchargez le fichier et déposez-le à la banque », message de `remettreALaBanque`) ; **banque** (exécute le débit ; non connectée) ; le desk **saisit** l'issue, aucune réponse bancaire n'est lue.
- **Cycle de vie** : `EtatDuTirage` : `prepare` → `remis` → `encaisse` | `rejete` | `abandonne` ; « sans nouvelle » calculé (10 jours) ; un mois refusé est sauté, deux mois refusés suspendent le mandat (`src/lib/domain/prelevement.ts`, `MOIS_REFUSES_AVANT_ARRET`).
- **Tables** : `debit_batches`, `debit_draws` (**sans sécurité par ligne dans les migrations**), `direct_debit_mandates`, `client_cash`, `standing_runs`.
- **Intégrations** : banque : **absente**. Format du fichier « reste à convenir » (`src/data/docs/operations.ts`).
- **Calcul** : `echeanceDuJour`, `suiteDuRejet`, `csvDeLaRemise`.
- **Étiquette** : [PARTIEL] (circuit complet de gestion, exécution bancaire et retour manuels).
- **Conformité (question)** : le débit de comptes de clients par la maison à partir d'un fichier remis à une banque exige-t-il un agrément d'établissement de paiement ou une convention bancaire ? Qui supporte les rejets ?

---

## 7. Place de marché de gré à gré

Fermée par défaut en production : `placeOuverte()` = `PLACE_DE_MARCHE === "on"` ou dépôt en mémoire (`src/lib/place-donnees.ts`). État réel en production [INCONNU]. Stockage : table `desk_prive`, kinds `place_annonce`, `place_proposition`, `place_accord`, `place_fourchette`, `place_parametres` (migration `0137_place_de_marche.sql`, dont l'en-tête dit « À RELIRE, NON APPLIQUÉE » alors que `docs/place-de-marche.md` dit « fait le 28 novembre 2026 » : **ÉCART** documentaire, P6). La table n'est pas dans la liste de `tables.md` pour ses données propres (elle vit dans `desk_prive`).

### T-24 · Déposer, retirer, renouveler une annonce
- **Fait** : le client décrit un titre (Trésor, OTA/BTA, taux, échéance, nominal) et publie une annonce de vente ou d'achat, anonyme, publiée tout de suite ; il peut la retirer ou la renouveler de 30 jours ; le desk la modère après coup.
- **Écrans** : `/place` (onglets « Le marché » et « Mes annonces »), `/place/deposer`, `/place/deposer/relire`, `/place/[id]` ; desk `/desk/place`. **Actions** : `src/app/place/actions.ts` `deposer`, `retirerMonAnnonceAction`, `renouvelerMonAnnonceAction` ; desk `src/app/desk/place/actions.ts` `moderer`, `retirer`.
- **Utilisateurs** : client ; desk.
- **Engage** : non à la publication (aucun argent ni titre). Le vendeur renseigne son teneur de compte (visible de la maison seule).
- **Qui exécute** : plateforme seule (publication immédiate, `deposerUneAnnonceDeclaree`) ; desk (retrait avec motif, vérification de la détention auprès du teneur : « à la modération », `docs/place-de-marche.md` §1 bis ; **hors application**).
- **Cycle de vie** : `EtatDeLAnnonce` : `en_moderation` | `publiee` → `refusee` | `retiree` | `expiree` | `conclue` (`src/lib/domain/place-de-marche.ts`, `mettreAJourLesAnnonces`).
- **Tables** : `desk_prive` (kind `place_annonce`), `intents` et `offers` (lecture pour le repère et la détention), `audit` (`place.annonce_deposee`).
- **Intégrations** : aucune.
- **Calcul** : `fluxDeLAnnonce` (`src/lib/domain/annonce-flux.ts`), `bondCalc`, coupon couru (`src/app/place/deposer/calcul.ts`), `ecartAuRepere`, `prixDansLEcart`.
- **Étiquette** : [IMPLÉMENTÉ] (service ouvert au client seulement quand l'interrupteur est posé).
- **Conformité (question)** : la mise en relation de clients autour de titres de gré à gré, avec modération a posteriori, constitue-t-elle l'exploitation d'un système de négociation ? La vérification de la détention du vendeur est-elle suffisante avant publication (elle est faite après) ? Un client sans dossier approuvé peut lire et déposer (`peutAllerSurLaPlace`, `docs/place-de-marche.md` §1 quater) : acceptable ?

### T-25 · Négocier par tours et conclure l'accord de principe
- **Fait** : le répondant propose un prix et une quantité ; l'autre partie accepte, décline ou contre-propose (dix tours au plus ; chaque prix engage son auteur 48 heures) ; l'acceptation crée un accord de principe valable 72 heures.
- **Écrans** : `/place/[id]`, `/place/[id]/fil/[pid]`, `/place` (« À traiter »). **Actions** : `src/app/place/actions.ts` `repondreAction`, `contreProposerAction`, `accepterLeTourAction`, `declinerLeTourAction`, `accepterAction`, `refuserAction`.
- **Utilisateurs** : client ; desk (invisible, sauf compte propre en test).
- **Engage** : un tour engage son auteur 48 h ; l'accord de principe engage les deux parties à signer sous 72 h : commentaire du domaine ; la valeur juridique est à valider (« à confirmer par le juriste », `docs/place-de-marche.md`). Aucun argent ni titre ne bouge.
- **Qui exécute** : plateforme seule. Anonymat des parties préservé.
- **Cycle de vie** : `EtatDeLaProposition` : `ouverte` → `acceptee` | `refusee` | `retiree` | `expiree` ; `EtatDeLAccord` : `accord_de_principe` → `signe` → … (T-26) ; accord non signé en 72 h : `expire` (`expirerLesAccords`).
- **Tables** : `desk_prive` (`place_proposition`, `place_accord`), `notifications`, `audit`.
- **Intégrations** : avis WhatsApp/e-mail « au mieux » ; le rappel avant la fin des 72 h : « pas encore fait » (`docs/place-de-marche.md` §5).
- **Calcul** : `valeurDeLAccord`, `ecartAuRepere`, écart au repère (défaut 10 %), facial minimum (défaut 1 000 000 FCFA).
- **Étiquette** : [IMPLÉMENTÉ]
- **Mode test (à retirer)** : le desk peut négocier pour son compte propre (`deskPourCompteProprePermis`, `PLACE_DESK_COMPTE_PROPRE`, marqué `TEST-DESK`).
- **Conformité (question)** : l'engagement unilatéral de 48 h d'un prix a-t-il une valeur contractuelle en droit applicable ? Le desk peut-il être partie (compte propre) tout en modérant ?

### T-26 · Contrat d'échange : frais convenus, signature, blocage et règlement
- **Fait** : le desk convient des frais de chaque partie dans une fourchette ; chaque partie lit le contrat et le signe par son code ; le desk constate le blocage des titres du vendeur et des fonds de l'acheteur, puis le règlement.
- **Écrans** : `/place/accord/[id]` (client), `/desk/place/accords`. **Actions** : client `signerAction` (→ `signerMonAccord`) ; desk `src/app/desk/place/accords/actions.ts` `fraisConvenus`, `teneurNote`, `passage` (bloquer_fonds | bloquer_titres | regler | echouer | annuler) ; direction `poserFourchette`, `poserReglages` (écart au repère, facial minimum, séquestre).
- **Utilisateurs** : client ; desk ; direction.
- **Engage** : **oui** : blocage et échange de titres et d'argent entre deux clients.
- **Qui exécute** : Purpose Capital (arrangeur) fait tout au sens de l'application : il **saisit** le numéro de l'instruction de livraison, la confirmation de livraison du teneur de compte et, si exigé, la référence du virement au séquestre. Les **teneurs de compte tiers** exécutent le blocage et la livraison (décision d'option B du 28 novembre 2026, `docs/place-de-marche.md` §2) ; la **banque** exécute le virement au séquestre. Aucun de ces acteurs n'est relié par API : « l'application ne déplace aucun titre » (même document).
- **Cycle de vie** : `accord_de_principe` → `signe` (deux signatures) → `bloque` (fonds et titres bloqués avec références) → `regle` (confirmation de livraison obligatoire) ; sorties : `echec`, `annule`, `expire` (`src/lib/domain/place-de-marche.ts` `signer`, `bloquer`, `regler`, `echouer`, `annuler`).
- **Tables** : `desk_prive` (`place_accord`, `place_fourchette`, `place_parametres`), `audit` (`place.signature`, `place.regler`…), `notifications`.
- **Intégrations** : aucune ; séquestre éteint par défaut (`place_parametres.sequestre`).
- **Calcul** : `valeurDeLAccord`, `fraisPermis`, `convenirDesFrais`, `fraisDeLaPartie`. **Frais** : chaque partie lit sa ligne ; détail des frais convenus et dérogations : existe, voir fichier séparé confidentiel.
- **Étiquette** : [PARTIEL] : toute la machine d'état et le contrat sont écrits ; l'exécution réelle des deux jambes (titres et argent) est hors application, et le bloc 5 du contrat est un espace réservé (« [Texte du juriste : à insérer avant l'ouverture.] », `docs/place-de-marche.md` §1).
- **Conformité (question)** : Purpose Capital en « arrangeur » qui reçoit ou immobilise des fonds, coordonne des livraisons contre paiement et fixe les frais de chaque partie : quel statut ? Un échange de gré à gré entre clients doit-il être déclaré au dépositaire central ? La clause d'exclusivité proposée est-elle licite ? Qui répond d'un échec de règlement ?

---

## 8. Garde, flux entrants de titres, transfert

### T-27 · Garde des titres et droits de garde
- **Fait** : la maison conserve les titres du client ; chaque trimestre, elle calcule la valeur de conservation et émet un avis ligne à ligne (même à zéro), qui peut donner lieu à un prélèvement sur la provision.
- **Écrans** : `/moi/garde` (client, `AvisGardeList`), `/moi/tarifs`, `/desk/garde`. **Actions** : `src/app/desk/garde/actions.ts` `arreterBareme` (direction), `emettreAvis` (direction) ; calcul `src/lib/domain/garde.ts` ; aperçu `src/app/desk/garde/apercu.ts`.
- **Utilisateurs** : client (lit) ; direction (décide, émet) ; desk (lit).
- **Engage** : oui si le barème est ouvert (écriture `frais` au journal du client). **Barème fermé par défaut** (`BAREME_FERME`, 0 point de base) : tant que la direction n'a pas arrêté un tarif, rien n'est dû.
- **Qui exécute** : plateforme et direction. **Qui détient réellement les titres** : « le compte-titres existe réellement au nom du client chez le teneur de compte » (`src/data/docs/operations.ts`) ; Purpose Capital calcule des droits sur une conservation qu'elle n'exécute pas elle-même d'après ce texte : à confirmer (P7).
- **Cycle de vie** : avis par période (`2026-T4`), un seul par client et par période (unicité sur l'avis et sur le mouvement) ; état de l'avis : émis, avec son détail recopié.
- **Tables** : `custody_notices` (17 col.), `client_cash`, `reference` (barème `GARDE_POLICY_KEY`), `documents`, `audit` (`policy.garde`).
- **Intégrations** : aucune (positions déduites des ordres réglés, `src/lib/positions.ts`).
- **Calcul** : `droitsDeGarde` et fonctions de `src/lib/domain/garde.ts` (assiette, prorata, franchise, plancher).
- **Étiquette** : [IMPLÉMENTÉ] pour le calcul et l'avis ; la **conservation** elle-même n'est pas un service du code (positions = somme des ordres réglés dans l'application, non rapprochées d'un registre externe) [PARTIEL].
- **Conformité (question)** : la maison facture-t-elle un service de conservation ? Quel agrément autorise la facturation de droits de garde sur des titres tenus chez un tiers ? Les positions de l'application font-elles foi vis-à-vis du teneur de compte ?

### T-28 · Constat d'encaissement d'un coupon ou d'un remboursement
- **Fait** : à l'échéance, le client reçoit un rappel (J-3 et le jour) ; quand le crédit est arrivé chez le teneur de compte, le desk l'inscrit au journal contre une pièce et l'argent devient disponible ; un avis peut être émis.
- **Écrans** : `/echeances`, `/moi/documents/argent`, `/desk/encaissements`, `/desk/clients` (avis de coupon). **Actions** : `src/app/desk/encaissements/actions.ts` `porterAuJournal` (pièce, montant reçu, date de valeur), `src/app/desk/clients/acts-actions.ts` `couponNoticeAction` ; robot `/api/cron/coupons` (`0 7 * * *` UTC, rappels).
- **Utilisateurs** : desk ; client (lit) ; robot (rappels).
- **Engage** : crédite l'espèce du client (écriture `coupon` ou `remboursement`) ; ne déplace pas de titres.
- **Qui exécute** : émetteur/teneur de compte/dépositaire paient ; la plateforme n'en reçoit rien automatiquement : **le desk constate à la main** (`docs/transmission/reference/actions.md`). 
- **Cycle de vie** : flux attendu (calcul d'échéancier) → constaté (écriture unique par clef de flux) → avis.
- **Tables** : `client_cash` (`evidence`, clef de flux unique, migration `0059_preuve_de_l_encaissement.sql`), `documents`, `flow_reports` (témoignage du client), `notifications`.
- **Intégrations** : aucune.
- **Calcul** : `upcomingFlows`, `positionsFrom` (`src/lib/positions.ts`), `natureDuFlux` (`src/lib/domain/encaissement.ts`), `couponDates`, `amortCalc`.
- **Étiquette** : [PARTIEL] (constat manuel).
- **Conformité (question)** : le crédit des coupons sur un compte espèces tenu par la maison suppose-t-il que la maison reçoive le paiement de l'émetteur ? Si le compte-titres est tenu ailleurs, la maison peut-elle attester un paiement qu'elle n'a pas reçu ?

### T-29 · Ordre de transfert de titres et clôture de compte
- **Fait** : le desk prépare un ordre de transfert (total, partiel ou clôture sans position) vers un autre établissement ; le client le signe ; le dossier passe en clôture puis clos à la confirmation du dépositaire.
- **Écrans** : `/desk/clients` ; client : `/moi/compte`. **Actions** : `src/app/desk/clients/acts-actions.ts` `transferAction`, `closureStepAction` (signe | confirme | abandon).
- **Utilisateurs** : desk ; client (signe, reçoit).
- **Engage** : oui (déplace des titres hors de la maison). **À classer en nature 5 « Compte et conformité » si cette nature couvre la clôture ; cité ici car déplace des titres.**
- **Qui exécute** : desk prépare et marque « signé » ; « le transfert chez le dépositaire » est lancé par une personne et confirmé par le desk (`closureStepAction`, texte « lancez le transfert chez le dépositaire ») ; dépositaire : non connecté.
- **Cycle de vie** : `client_files.status` : `approuve` → `en_cloture` → `clos` (partiel : statut inchangé) ; `acts.closure.{signedAt, confirmedAt}`.
- **Tables** : `client_files`, `documents`, `audit` (`client.transfer`, `client.cloture`).
- **Intégrations** : aucune.
- **Calcul** : aucun.
- **Étiquette** : [PARTIEL] (génération de l'ordre et suivi ; transfert réel hors application).
- **Conformité (question)** : le délai et la responsabilité d'un transfert de titres demandé par le client sont-ils définis avec le teneur de compte ?

---

## Récapitulatif des étiquettes

| Étiquette | Services |
|---|---|
| [IMPLÉMENTÉ] | T-01, T-02, T-03, T-04, T-06 (fermé par défaut), T-10, T-16 (plateforme), T-21, T-22, T-24, T-25 |
| [PARTIEL] | T-05, T-07, T-08, T-09, T-11, T-12, T-13, T-14, T-15, T-17, T-18, T-20, T-23, T-26, T-27, T-28, T-29 |
| [SIMULÉ] | T-19 (passerelle d'essai seule) |
| [HYPOTHÈSE] | Exécution bancaire du virement de retrait (T-20) |

## Services du périmètre demandé qui n'existent pas ou différemment

- **Paiement par carte bancaire** : citée comme moyen de paiement dans `src/data/docs/operations.ts` (« Carte, mobile money, provision ») ; **aucun code d'encaissement par carte** n'existe (aucun fournisseur de paiement cité dans `src/`, recherche stripe, cinetpay, flutterwave, paystack : aucun résultat). La même page dit d'ailleurs : « il faut d'abord un encaissement en ligne, carte ou mobile money ». Le tableau de gestes de cette page n'est donc pas une description du code.
- **« Reçu d'un paiement valant signature »** : annoncé comme règle dans `operations.ts`, non construit (« Ce qui reste à construire »).
- **Page `/trader`** : redirige vers `/activite` (`src/app/trader/page.tsx`) ; pas un service de transaction propre.
- **Gestionnaire (`/gestion`)** : tableau de bord en lecture seule sur l'encours et les flux de nos clients dans ses fonds ; pas de transaction (`src/app/gestion/page.tsx`).
- **Dépôt de provision par le desk pour un ordre** (`recordProvision`, `recordRestitution` dans `src/app/desk/intentions/[id]/cash-actions.ts`) : gestes internes du desk traités dans T-18 et T-20.
- **Mandat de gestion à un tiers** : retiré (commentaire de `src/app/desk/clients/acts-actions.ts` : « le client est SEUL à passer ses transactions »).

## Points ouverts

- **P1 [INCONNU] Circuit réel des ordres.** Par quel moyen (e-mail, téléphone, terminal, portail) un ordre `transmise` atteint-il le SVT ou la bourse, et comment le résultat revient-il au desk ? Le code ne contient que des PDF et des états saisis (T-05, T-07, T-08, T-09).
- **P2 [INCONNU] Teneur de compte et dépositaire.** Qui tient le compte-titres des clients, à qui le sous-compte « custodianAccount » est ouvert, qui reçoit les titres à l'adjudication ? Le texte dit « inscrits au nom du client au dépositaire » sans le nommer (T-05, T-07, T-27).
- **P3 Écart de comptabilité d'espèces.** `settleOrderAction` et `applySettlement` passent en `reglee` sans écrire de mouvement ; seul `transitionIntent` le fait. À vérifier sur une base de test avant toute reprise : peut fausser le disponible et le produit des ventes (T-05, T-09, T-14).
- **P4 [INCONNU] Banque.** Compte de règlement : titulaire, banque, et ségrégation ; absence de lecture automatique du relevé (T-18), de virement sortant (T-20) et de remise de prélèvement (T-23) : tout est manuel.
- **P5 Lot du bordereau.** `generateBordereauAction` passe en `transmise` tous les `confirmee` de la séance sans appliquer le contrôle « sous-compte ouvert » de `transitionIntent` ; à tester (T-08).
- **P6 Migrations en attente.** `0137_place_de_marche.sql` et `0138_versements_mobile_money.sql` portent « À RELIRE, NON APPLIQUÉE » en en-tête ; `docs/place-de-marche.md` dit 0137 appliquée le 28 novembre. Vérifier l'état réel de la base de production (sans y requêter les données clients) (T-19, T-24 à T-26).
- **P7 Sécurité des lignes.** `direct_debit_mandates`, `debit_batches`, `debit_draws`, `incoming_transfers`, `relectures_mesurees` n'ont pas de « row level security » dans les migrations (`docs/transmission/reference/tables.md`) : à confirmer et à corriger avant reprise (T-18, T-22, T-23).
- **P8 [INCONNU] Configuration de production.** `PLACE_DE_MARCHE`, `MOBILE_MONEY_PROVIDER`, `CRON_SECRET`, WhatsApp et Resend : valeurs en production inconnues ; `operations.ts` dit WhatsApp non configuré le 10 décembre.
- **P9 Arbitrage.** Les bornes et l'atomicité décrites par `src/lib/domain/arbitrage.ts` ne sont pas imposées avant la vente ; décision à prendre : corriger le code ou corriger le discours client (T-15).
- **P10 Agrégateur mobile money.** Aucun choisi ; il reste `initier` et `lireAvis` (signature) à écrire, plus le contrat et le périmètre pays (T-19).
- **P11 Textes juridiques de la Place.** Bloc 5 du contrat, clause d'exclusivité, conditions générales, rôle d'arrangeur, séquestre : toute la section 3 et 6 de `docs/place-de-marche.md` reste à rédiger par le juriste (T-24 à T-26).
- **P12 Paiement par carte.** Décider s'il est dans le périmètre ; documentation et code divergent.
- **P13 Qualification d'agrément (questions, jamais réponses).** Réception-transmission d'ordres (T-01, T-05, T-07), appariement interne (T-06), modification d'ordres par le desk (T-03), employer le produit d'une vente pour une autre ligne (T-15), plans automatiques (T-16, T-17), tenue de comptes espèces et conservation (T-18, T-20, T-27), collecte par portefeuille mobile (T-19), débit de comptes bancaires (T-22, T-23), arrangeur de gré à gré avec séquestre (T-24 à T-26).
