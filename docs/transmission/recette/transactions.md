# Plan de recette : transactions

> **Couche 5, plan de recette.** Rédigé le 13 décembre 2026 à partir du catalogue des services, des calculs (exemples exécutés), des relevés du desk et du cahier de la cible. Il dit ce que le testeur constate à l'écran, dans les données et dans les traces, **indépendamment de la technologie** de la refonte. « À définir avec le propriétaire » marque un résultat que le code ne permet pas de lire : il n'est jamais inventé. Les données de test sont fictives. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

> **Dossier de transmission, lot 5, nature 4 (T-01 à T-29).** Ce que le testeur constate à l'écran, dans les données et dans les écritures comptables, quelle que soit la technologie de la refonte. Rédigé le 13 décembre 2026 à partir de `cible/cahier.md`, de `existant/services-4-transactions.md` (fiches), de `existant/calculs.md` (valeurs K-nn), de `existant/desk-A-L.md` et `desk-M-Z.md`, de `existant/dette.md`, de `decisions/journal.md` et de `entretien/notes.md`. Les ambiguïtés des fiches ont été vérifiées dans le code (lecture seule) : signature (`src/app/moi/ordres/[id]/actions.ts`), réponse à une contre-proposition et retrait (`src/app/moi/counter-actions.ts`), négociation et accord (`src/lib/domain/place-de-marche.ts`), retrait de provision, mobile money.
>
> **Ce document ne chiffre rien de ce que la maison reçoit d'un tiers** : cela existe, voir fichier séparé confidentiel, et la recette ne le teste que par son absence côté client. **Le client lit UNE ligne « Frais »** pour toute transaction ; la recette ne décrit jamais la destination ni la décomposition de cette ligne. Toute valeur attendue vient de `calculs.md` (id K-nn, barèmes fictifs) ou est dite « valeur inventée ».

Retour à l'[index](../README.md).

## 0. Conventions de la recette

### 0.1 Rôles et comptes de test

Tous les comptes sont fictifs, préfixés `RECETTE-`, sans donnée de client réel, sans clé ni mot de passe écrit dans le dossier (le testeur reçoit le code du compte de chaque personnage par un canal séparé).

| Personnage | Rôle | État du compte |
|---|---|---|
| **CL-A** | client | KYC validé, convention acceptée, sous-compte titres ouvert, provision 0, aucune mesure, deux canaux prouvés (e-mail, téléphone), code du compte posé |
| **CL-B** | client | comme CL-A, provision 2 000 000 XAF au journal d'espèces, aucun ordre ouvert |
| **CL-C** | client | comme CL-A mais sous-compte titres **non encore ouvert** (résident, ordre accepté mais non transmissible) |
| **CL-D** | client | dossier approuvé, **mesure posée par la direction** (motif de la liste, durée par défaut) |
| **CL-E** | client | KYC non validé (dossier en revue) |
| **CL-F** | client | détient des titres réglés (OTA 300 titres, fonds 95 parts) pour les ventes, rachats, cessions, garde |
| **DK-1**, **DK-2** | desk (opérateur) | deux personnes distinctes, pour le second regard (« quatre yeux » : deux personnes, pas deux rôles) |
| **DIR** | direction (`responsable`) | règle les barèmes, les mesures, les droits de garde, la fourchette de la Place |

### 0.2 Bouchons de partenaires et marquage « simulé »

La recette ne touche aucun partenaire réel. Pour chacun, le testeur dispose d'un **bouchon** qui joue le rôle du partenaire, que l'agence livre avec la recette. **Toute pièce, capture ou ligne de procès-verbal issue d'un bouchon porte l'étiquette `[SIMULÉ-xx]` dans son nom de fichier et en tête de sa ligne de procès-verbal.** Une recette « verte » avec bouchon ne vaut jamais acceptation du partenaire réel : voir la dernière section.

| Code | Partenaire simulé | Ce que le bouchon fait |
|---|---|---|
| `BQ` | banque partenaire (à choisir) | fournit un relevé fictif à coller (lignes datées, libellé, référence, montant), reçoit la remise de prélèvement, joue le virement sortant ; rend à la demande : crédit reçu, crédit sans nom, doublon de ligne, rejet de prélèvement avec cause |
| `MM` | opérateur de mobile money, Orange et MTN (API) | reçoit la demande de versement, envoie des avis signés : réglé, refusé, expiré ; envoie l'avis **deux fois**, **dans le désordre**, **en retard** ; envoie un avis à signature fausse ; ne répond pas |
| `SB` | société de bourse partenaire | accuse réception d'un lot d'ordres de bourse ou d'adjudication, renvoie des exécutions (prix, quantité, date) ou des résultats d'adjudication (prix ou taux servi, allocation) ; sait refuser une ligne du lot |
| `SG` | société de gestion de fonds | accuse réception d'un bordereau de souscriptions et de rachats, renvoie la valeur liquidative de centralisation, les parts confirmées, l'avis du dépositaire |
| `TC` | teneur de compte ou dépositaire | confirme blocage, livraison, transfert de titres, crédit d'un coupon ou d'un remboursement |

Format des lots : [INCONNU] pour le propriétaire (question ouverte 5 du cahier) : à définir avec le propriétaire. Tant qu'il n'est pas fixé, le bouchon `SB` ou `SG` est une personne qui répond par un fichier de forme libre convenue entre le testeur et l'agence ; la recette vérifie le contenu du lot (quelles lignes, quels montants), pas son format.

### 0.3 Trois journaux que le testeur lit toujours

1. **Journal d'audit** : une ligne par écriture métier, avec **avant** et **après**, l'acteur, la date, la raison ; chaînage inviolable (une ligne ne se modifie ni ne se supprime). Le testeur exporte les lignes de l'objet testé.
2. **Journal d'espèces du client** : une ligne par mouvement (provision, souscription, produit de vente, frais, coupon, remboursement, restitution, droits de garde), avec le solde avant et après. Le **disponible** = solde moins affecté moins réservé (K-33).
3. **Journal de titres** : positions du client déduites des ordres réglés (K-39).

### 0.4 Règles d'engagement valables pour toutes les fiches

- **Signature** : toute transaction (souscription, rachat, prise ferme, achat, vente, cession) se signe dans l'application par le **code à six chiffres du compte**, vérifié côté serveur (DEC-072). Le PDF part par e-mail et par WhatsApp à la signature (DEC-072). Cinq codes faux ferment la session.
- **Aucune validation du desk sur un ordre signé** : la signature fait passer l'ordre de « reçue » à « confirmée » ; le desk constate, transmet ou annule (DEC-074).
- **Ligne unique de frais** (DEC-045, DEC-049, DEC-050) : sur l'estimation, le récapitulatif, l'avis et l'annexe, le client lit une seule ligne « Frais », jamais le mot « commission ». Test commun à toutes les fiches : rechercher « commission », « rétrocession », « part des droits » dans toutes les pages client, PDF et notifications du parcours : **zéro occurrence**.
- **Second regard (quatre yeux)** : exigé par l'existant sur les termes financiers d'une offre et sur certains gestes d'accès et de mesure (DEC-066, DEC-067). **Il n'est pas exigé** aujourd'hui sur l'exécution d'un ordre, le règlement, le paiement d'une restitution, l'encaissement d'un coupon, l'encaissement d'un prélèvement, l'émission des droits de garde (constats de `desk-A-L.md` DK-30, DK-36 et `desk-M-Z.md` DM-02, DM-03, DM-11). Pour chacun, la fiche écrit « second regard : à définir avec le propriétaire » plutôt que d'inventer la règle.
- **Écart de comptabilité d'espèces (point ouvert P3)** : dans l'existant, seul un chemin de passage à « réglée » écrit le mouvement d'espèces ; deux autres ne l'écrivent pas. **Attendu de la cible** (le règlement doit être réel, décision du propriétaire) : quel que soit le chemin, un ordre passé à « réglée » écrit **un et un seul** mouvement d'espèces, conforme au récapitulatif (K-21, K-25). Le plan de comptes précis (libellés, comptes de contrepartie) : à définir avec le propriétaire.
- **Messages** : les messages cités ci-dessous sont ceux lus dans le code ; un message non lu dans le code est marqué « à définir avec le propriétaire ». La refonte peut reformuler un message, jamais en retirer le sens.

### 0.5 Ce que la recette appelle « preuve »

Un dossier de preuve par fiche : capture d'écran datée de chaque étape numérotée, export du journal d'audit (lignes de l'objet), export du journal d'espèces et de titres avant et après, PDF émis (avec numéro `PC-<PREFIXE>-<année>-<n>`), journal des notifications envoyées, et, pour tout geste mettant en jeu un partenaire, la pièce du bouchon étiquetée `[SIMULÉ-xx]`. Chaque dossier porte l'identifiant de la fiche (`RC-T-nn`), la date, le nom du testeur, la version testée, et le verdict : conforme, non conforme, bloqué.

### 0.6 Table des écarts de la cible (rappel)

Reproduire : T-01, T-02, T-03, T-04, T-06, T-10, T-21, T-24, T-25, T-27. Compléter : T-05, T-07, T-08, T-09, T-11, T-12, T-13, T-14, T-15, T-16, T-17, T-18, T-20, T-23, T-26, T-28, T-29. Rendre réel : T-19. Reproduire, puis qualifier une part : T-22. À qualifier avec le propriétaire : aucune fiche de cette nature.

---

## 1. Ordres : le tronc commun

### RC-T-01 · Déclarer un ordre (« intention »)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-01)
- Préalable : rôle client. CL-B (provision 2 000 000, KYC validé) pour le cas nominal ; CL-C (sous-compte non ouvert), CL-E (KYC non validé), CL-D (mesure), un visiteur sans canal prouvé. Lignes de départ : une OTA (nominal 10 000, coupon 6 %, échéance 2029-06-30), un BTA (nominal 1 000 000, précompte 5,5 %, échéance 91 jours), une action cotée, un fonds ouvert (barème fictif de K-15), une ligne d'adjudication à venir. Barème de frais fictif de K-20 posé par DIR. **Bouchons : aucun** (la saisie n'engage rien ; ni banque, ni opérateur, ni société de bourse, ni société de gestion). Les canaux de notification (e-mail, WhatsApp) sont bouchés en recette : marquer `[SIMULÉ-notif]`.
- Étapes :
  1. CL-B ouvre la fiche de l'OTA, puis « Intention » ; choisit « prise ferme » ; saisit 1 000 000 XAF au prix limite 99.
  2. Le formulaire affiche l'estimation (titres, jours courus, décaissement) ; le testeur relève les valeurs.
  3. CL-B valide ; l'ordre est créé et le testeur ouvre `Mes ordres`.
  4. Répéter pour : souscription de fonds 1 000 000 ; achat d'une action (20 titres) ; vente (CL-F) ; un « appétit » sans engagement ; un « rappel » (contacter le desk sur la ligne).
  5. Répéter avec CL-C, CL-E, CL-D et un client sans téléphone prouvé.
  6. Côté desk (DK-1) : ouvrir le carnet et l'ordre ; relever état, contrôles, historique.
- Résultat attendu : à la création, état **« reçue »**, aucun mouvement d'espèces, aucune réservation. Estimation OTA (K-03, K-26) : 100 titres, 168 jours courus, prix par titre 9 800, **décaissement 1 007 616,44 XAF** ; à prix limite 99, **plafond proposé 1 018 000 XAF** (K-27, coût au prix limite 1 017 616,44 arrondi au millier supérieur), inscrit dans le plafond « au plus » de l'ordre ferme et de l'achat. Estimation BTA (K-05) : 10 bons pour 10 000 000, prix 986 097,22, décaissement 9 860 972,22. Estimation fonds (K-15, K-26) : 1 000 000 → net investi 970 873,53, frais 29 126,47, parts 78,64 (K-25 pour VL 12 345,678). Estimation action (K-26) : 1 000 000 à 8 500 → 117 actions, décaissement 994 500. **Une seule ligne « Frais »** ; aucune ligne de décomposition. Le « Total à décaisser » du formulaire pour une OTA vaut 1 007 616,44 **sans** les frais du barème (K-26) ; le récapitulatif signé les inclura (K-21) : **écart connu de l'existant (incohérence n°5 de `calculs.md`)** ; attendu de la cible : l'estimation et le récapitulatif disent le même total : à définir avec le propriétaire (reproduire l'écart ou l'éliminer). CL-C : l'ordre est **accepté** (titre de résident) et affiché « en attente d'ouverture de compte », état jamais rangé (calculé). CL-E, CL-D : refus avec le message du garde-fou (texte : à définir avec le propriétaire). Visiteur sans téléphone prouvé : on lui demande la preuve (code WhatsApp de six chiffres, dix minutes, cinq essais) avant l'intention. Un accusé part au client (état « reçue »).
- Écritures et traces attendues : une ligne d'audit « création d'ordre » (avant vide, après : type, ligne, montant, plafond, état « reçue »), une ligne au journal des gestes du client, un événement au fil du desk, une notification d'accusé. Aucun mouvement d'espèces ni de titres. Second regard : non applicable (geste du client).
- Cas limites et refus : montant inférieur au nominal → 0 titre, refus avec message (texte : à définir avec le propriétaire) ; montant non entier ou négatif ; ligne passée (séance clôturée) : seuls « info » et « rappel » proposés ; séance à venir : « appétit », « rappel », « info » seulement ; arbitrage vers une ligne impossible (fonds vers OTA) : refus (K-29, « refusé ») ; double clic sur « Envoyer » : **un seul ordre** créé ; limite saisie sur une action : le serveur l'ignore (l'écran ne doit pas promettre un prix limite sur une action) ; coupure du réseau après envoi : à la reconnexion l'ordre apparaît une fois ; perte de la session au milieu : brouillon non créé, aucun ordre fantôme.
- Preuve de recette : captures des écrans 1 à 6, export d'audit de chaque ordre créé, export des journaux d'espèces (inchangé) de CL-B, PDF de l'accusé, capture de la recherche « commission » sans résultat côté client.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-02 · Signer l'ordre (code du compte)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-02)
- Préalable : rôle client. Ordres créés en RC-T-01. Cas A : CL-B avec provision 2 000 000 et prise ferme de plafond 1 018 000 (couvert). Cas B : CL-A sans provision (non couvert). Cas C : provision 500 000 contre un ordre de 1 018 000. Cas D : CL-D (mesure). **Bouchons : notification seulement** (`[SIMULÉ-notif]`), car l'envoi du PDF par e-mail et par WhatsApp est un partenaire ; aucun autre.
- Étapes :
  1. CL-B ouvre l'ordre dans `Mes ordres` et lit le récapitulatif (principal, **Frais**, total, plafond).
  2. CL-B saisit son code du compte à six chiffres et valide.
  3. La page de l'ordre se rend « signée » ; le testeur relève l'état, le message, la piste d'étapes, la chronologie « qui, quoi, quand ».
  4. Le testeur relève le journal d'espèces de CL-B et le « disponible ».
  5. Le testeur ouvre `Mes documents` : le bulletin d'ordre signé ; relève le journal des notifications (e-mail, WhatsApp).
  6. Répéter avec CL-A (cas B) et la provision partielle (cas C), puis avec un code faux, cinq codes faux de suite, et CL-D.
- Résultat attendu : cas A, message **« Ordre signé et couvert par votre provision : rien à virer. Votre exemplaire est dans vos documents. »** suivi de la phrase d'envoi (« Votre exemplaire part aussi par e-mail et sur WhatsApp. »). État de l'ordre : **« confirmée »** (signature = confirmation, DEC-074), `signé le` et `méthode : code du compte` renseignés, **somme réservée = plafond** (1 018 000 XAF, K-27) ; le disponible de CL-B baisse de la réserve (K-33) ; **aucune ligne** au journal d'espèces (la somme est réservée, pas débitée). Cas B : message **« Ordre signé. Votre exemplaire est dans vos documents. »**, aucune réserve, l'ordre attend le règlement (appel de fonds : RC-T-18, RC-T-19, RC-T-22). Cas C : couverture partielle = non couvert (tout ou rien). Le PDF « bulletin » porte « signé le … par code du compte » et le numéro `PC-<PREFIXE>-<année>-<n>` ; une seule ligne « Frais ». Cas D : refus avec la raison du garde-fou (texte : à définir avec le propriétaire).
- Écritures et traces attendues : audit « signature d'ordre » (avant : signature vide, couverture éventuelle ; après : date, méthode, document, couverture et montant couvert) ; audit « passage reçue vers confirmée » (raison : confirmé par la signature du client) ; événement « Ordre signé par … couvert sur sa provision (n FCFA réservés) » au fil du desk ; deux notifications (e-mail, WhatsApp) avec le document ; si aucune n'a pu partir, un événement « exemplaire non envoyé » au desk (à lui remettre de la main) et le message **« Votre exemplaire n'a pas pu partir : il vous attend dans vos documents. »**. Second regard : non (geste du client, DEC-074).
- Cas limites et refus : **double clic** ou second appel : message **« Cet ordre est déjà signé. »** (succès, aucune deuxième écriture, aucun deuxième PDF, aucune deuxième réserve) ; ordre déjà pris en main par le desk : **« Cet ordre ne se signe plus ici : le desk l'a déjà pris en main. »** ; code faux : message d'erreur du verrou (texte : à définir avec le propriétaire) ; **cinq codes faux** : la session se ferme et un événement de sécurité « verrou bloqué » s'écrit (« cinq codes faux, à la signature d'un ordre ») ; ordre d'un autre client (identifiant deviné) : **« Ordre introuvable. »** ; coupure entre la vérification du code et l'écriture : à la reprise l'ordre est soit signé et complet (document, audit, réserve), soit non signé : jamais signé sans journal ; expiration du code : sans objet (le code du compte n'expire pas). **Un ordre signé n'est plus retirable par le client** (voir RC-T-03). **Texte légal** : l'article 4 de la convention dit encore « code à usage unique » (DEC-073, [INCONNU]) : la recette vérifie que la version de convention affichée dit la même chose que la méthode (le code du compte) ; contenu exact : à définir avec le propriétaire. Valeur probante de la signature : question de conformité, hors recette.
- Preuve de recette : captures avant/après signature, export d'audit (deux lignes), exports espèces avant/après, PDF du bulletin, journal des notifications `[SIMULÉ-notif]`, capture du message de chaque cas.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-03 · Suivre, retirer son ordre, répondre à une contre-proposition
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-03)
- Préalable : rôle client et desk. Trois ordres de CL-B : X1 « reçue » non signé, X2 « confirmée » non signé (bordereau édité), X3 signé. Un ordre X4 « reçue » sur lequel DK-1 propose d'autres conditions. **Bouchons : notification seulement.**
- Étapes :
  1. CL-B ouvre `Mes ordres` : relève la piste d'étapes de chacun.
  2. CL-B retire X1 par le menu « ··· » ; puis X2 ; puis tente X3.
  3. DK-1 ouvre X4, choisit « contre-proposer » : quantité ou prix, avec **échéance** ; valide.
  4. CL-B voit la contre-proposition (conditions, échéance) et répond **« oui »** ; répéter avec **« non »** sur un autre ordre, puis laisser une proposition **expirer**.
  5. DK-1 constate l'état de X4 et clôt un ordre non signé sans suite avec un motif.
- Résultat attendu : X1 et X2 passent à **« annulée »** avec le motif « à votre demande » lu côté desk ; X3 : le bouton de retrait n'est plus offert ; une tentative directe est refusée sans écriture. Contre-proposition : l'ordre passe à **« contre-proposée »** sans toucher quantité ni prix ; réponse « oui » : l'ordre passe à **« confirmée »** avec les conditions proposées reportées sur l'ordre (montant, prix limite) ; réponse « non » : retour à **« reçue »**, conditions d'origine ; échéance passée : retour à « reçue », **sans annonce au client** (« caduque »), la mention « caduque » est lue au desk. Aucun mouvement d'espèces ni de titres. Les estimations affichées restent celles de K-26 avec **une seule ligne « Frais »**.
- Écritures et traces attendues : audit « contre-proposition » (avant : conditions d'origine ; après : conditions proposées, échéance) ; audit « contre-proposition acceptée » (avant : montant, prix limite ; après : nouveaux montant et prix) ou « refusée » (raison : refus du client ou échéance dépassée) ; audit du retrait (avant : état ; après : « annulée », motif) ; événements au fil du desk (« contre-proposition acceptée / refusée / caduque ») ; avis au client de l'état de l'ordre (sauf caduque). Second regard : non.
- Cas limites et refus : retrait d'un ordre **signé** : refusé (le desk l'annule, tant qu'il n'est pas transmis) ; retrait d'un ordre **transmis** : refusé partout (aucun écran ne doit le laisser croire) ; accepter une contre-proposition **après l'échéance** : traité comme caduque, **aucun** engagement ; accepter par un client sous **mesure** : refusé par le garde-fou, alors que **refuser reste permis** ; double clic sur « oui » : **une seule** confirmation et une seule ligne d'audit ; réponse sur l'ordre d'un autre client : sans effet ; coupure pendant la réponse : l'ordre est soit « contre-proposée », soit « confirmée » avec les nouvelles conditions, jamais un mélange (nouvelle quantité, ancien prix). Délai maximal de la contre-proposition et nombre de contre-propositions par ordre : à définir avec le propriétaire.
- Preuve de recette : captures de la piste d'étapes avant/après, exports d'audit des quatre ordres, capture de l'écran de contre-proposition côté client et côté desk, journal des notifications `[SIMULÉ-notif]`.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-04 · Avis d'opéré et pièces de l'ordre
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-04)
- Préalable : rôle client (lit) et desk (génère, marque). Un ordre de chaque type mené jusqu'à « réglée » par les parcours 1 à 3 (bulletin, appel de fonds, avis d'allocation, avis de non-allocation, avis d'opéré). **Bouchons : `SB` et `SG` sont indirectement requis** pour produire les états « servie » et « réglée » ; marquer `[SIMULÉ-SB]` ou `[SIMULÉ-SG]` les pièces d'exécution jointes ; notification `[SIMULÉ-notif]`.
- Étapes :
  1. CL-F ouvre `Mes documents`, puis `Opérations`, puis le détail d'une opération.
  2. Le testeur ouvre chaque PDF ; relève numéro, date, montants, lignes.
  3. DK-1 ouvre `Documents` côté desk, filtre par type, génère un document manquant, l'envoie par e-mail, puis par WhatsApp, puis le marque « signé (reçu par le desk) ».
  4. Le testeur compare chaque montant de PDF au récapitulatif (K-21, K-25).
  5. Le testeur cherche un document d'un autre client par son identifiant dans l'adresse : refus.
- Résultat attendu : à chaque transition (signature, confirmation, transmission, service, règlement) le document correspondant est produit **par la transition** (bulletin à la signature ; avis d'allocation ou de non-allocation au service ; avis d'opéré au règlement). Numérotation **`PC-<PREFIXE>-<année>-<n>`**, sans trou ni doublon. Cycle d'un document : généré, envoyé, signé. Montants : achat OTA 1 M à 98 avec règle d'adjudication fictive 0,8 % : **frais 8 061, total 1 015 677,44** (K-21) ; BTA 10 M à 5,5 % : **frais 78 888, total 9 939 860,22** ; cession de 300 titres à 0,5 % : principal 3 000 000, frais 15 000, **total −2 985 000** ; action achat 20 × 5 100 : principal 102 000, frais 1 000, **total 103 000** ; vente 20 × 4 950 : 99 000, frais 1 000, **total −98 000** ; fonds : parts 78,64, principal 970 864,12, frais 29 126,28, total 1 000 000 (K-25, avec l'écart de 0,19 XAF avec l'estimation K-15, incohérence n°4). Une seule ligne « Frais » sur chaque pièce ; **le mot « commission » n'apparaît nulle part**.
- Écritures et traces attendues : une ligne au registre des documents par pièce (type, ordre, numéro, statut, canal d'envoi, date) ; audit de la transition qui l'a produite ; notification d'envoi par canal. Marquer « signé » un document côté desk : **l'existant ne l'audite pas** (DK-29) ; attendu de la cible : une ligne d'audit (avant : « envoyé », après : « signé », acteur) : à définir avec le propriétaire (reproduire l'absence ou combler). Second regard : non applicable.
- Cas limites et refus : document demandé par un autre client : refus ; échec de génération du PDF lors d'une transition : **la transition aboutit** et l'échec est visible au fil du desk (l'existant le journalise sans bloquer) ; canal injoignable : la pièce reste dans les documents du client, événement « exemplaire non envoyé » ; régénération d'un document déjà émis : même numéro ou nouvel avenant : à définir avec le propriétaire ; avis d'opéré sans pièce externe du teneur de compte jointe : question de conformité, hors recette.
- Preuve de recette : PDF de chaque type avec leurs numéros, tableau de rapprochement montants PDF / récapitulatif, export du registre des documents, journal des notifications `[SIMULÉ-notif]`.
- Écart à combler (cahier de la cible) : Reproduire

---

## 2. Cote (actions et obligations de la BVMAC)

### RC-T-05 · Ordre d'achat ou de vente sur la cote
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-05)
- Préalable : rôles client et desk. CL-B (achat, provision 2 000 000), CL-F (vente d'une obligation cotée détenue). Lignes cotées : une action (cours 5 100 en achat, 4 950 en vente), une obligation cotée (OTA, coupon 6 %, échéance 2029-06-30). Cours du jour posé par DK-1 ou par le bulletin de cote déposé. Barème de frais fictif de K-20 (règle titres achat 0,5 %, minimum 1 000). **Bouchons : `SB` (société de bourse partenaire, lot manuel)** : le testeur remet le lot d'ordres et reçoit l'exécution (prix, quantité, date) ; **`TC`** pour la confirmation de règlement-livraison ; marquer `[SIMULÉ-SB]`, `[SIMULÉ-TC]`. Sous-compte titres ouvert pour CL-B ; CL-C sert au refus de transmission.
- Étapes :
  1. CL-B déclare un achat de 20 actions et un achat d'obligation (1 000 000), signe (RC-T-01, RC-T-02).
  2. DK-1 voit les ordres « confirmée » ; constitue le **lot de transmission** et le remet à `SB` ; passe les ordres à **« transmise »**.
  3. Le bouchon `SB` renvoie l'exécution : DK-1 saisit prix et quantité servis (un cas au-dessus du plafond signé, un cas conforme, un cas partiel).
  4. DK-1 passe à **« servie »**, puis, à réception de la confirmation de règlement-livraison `TC` à la date de valeur (T+3 ouvrés), à **« réglée »**.
  5. Répéter la vente avec CL-F ; répéter avec CL-C (sous-compte non ouvert) pour la transmission.
  6. Le testeur relève avis, journaux d'espèces et de titres de chaque client.
- Résultat attendu : achat d'obligation cotée (K-08) : 1 000 000 à 98,5 → **100 titres, 168 jours courus, décaissement 1 012 616,44, TRI 6,6401 %**, règlement au jour + 3 jours ouvrés (jeudi 2026-12-10 → 2026-12-15). Récapitulatif d'un achat d'action : **principal 102 000, Frais 1 000, total 103 000** ; vente 20 × 4 950 : **99 000, Frais 1 000, total −98 000** (K-21). Plafond (K-27) : prix limite 99 → plafond 1 018 000 ; servi à 98 : coût 1 007 616,44, **accepté** ; servi à 101 : coût 1 037 616,44, **dépassement : l'exécution est refusée** avec un message qui nomme le plafond signé (texte : à définir avec le propriétaire). États successifs : « confirmée » → « transmise » → « servie » → « réglée ». À « réglée » : la réserve est libérée, le **débit d'espèces est écrit** pour l'achat (total du récapitulatif) et le **crédit du produit de vente** pour la vente (total négatif du récapitulatif, ici 98 000), les titres entrent ou sortent du journal de titres ; avis d'allocation et avis d'opéré émis (RC-T-04). CL-C : « transmise » **refusée** tant que le sous-compte n'est pas ouvert, avec un message au fil.
- Écritures et traces attendues : audit « transition d'ordre » à chaque passage (avant, après, acteur, raison) ; audit « exécution » (prix, quantité, plafond) ; audit « règlement » ; mouvement d'espèces à « réglée » **un et un seul** par ordre, quel que soit le chemin de règlement (**point ouvert P3 : l'existant ne l'écrit que par un des trois chemins** ; la recette de la cible exige l'écriture sur les trois) ; notification de chaque état ; trace de la remise du lot (date, lignes, accusé `[SIMULÉ-SB]`). Second regard sur l'exécution et sur le règlement : l'existant n'en exige pas (DM-02, DM-03) ; **à définir avec le propriétaire**.
- Cas limites et refus : **solde insuffisant** : l'ordre se signe quand même (provision jamais obligatoire, DEC-056), non couvert, règlement par appel de fonds ; achat au-dessus d'un **plafond par ordre du compte** : refus et chemin plus lent avec un conseiller (K-28, DEC-007) ; quantité servie partielle : à définir avec le propriétaire (l'existant fait confiance à la saisie du desk) ; **double clic** sur « servie » ou « réglée » : une seule transition, un seul mouvement d'espèces ; ordre non retirable une fois transmis ; **échec du partenaire** : `SB` refuse une ligne du lot : l'ordre reste « transmise », le desk le clôt « non servie » avec motif, la réserve est libérée, rien n'est débité ; **reprise après coupure** : une exécution saisie à moitié ne laisse ni « servie » sans prix, ni « réglée » sans mouvement ; limite de prix sur une action : ignorée par le serveur (l'écran ne le promet pas) ; le lot du bordereau ne doit pas faire passer à « transmise » un ordre dont le sous-compte n'est pas ouvert (**point ouvert P5**, voir RC-T-08). Comment l'ordre atteint réellement la salle de marché : [INCONNU], hors recette.
- Preuve de recette : captures de chaque état, lot remis et accusé `[SIMULÉ-SB]`, confirmation `[SIMULÉ-TC]`, exports d'audit, journaux d'espèces et de titres avant/après, PDF d'avis, tableau de rapprochement des montants avec K-08, K-21, K-27.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-06 · Appariement interne de deux ordres de clients
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-06)
- Préalable : rôles desk et direction ; clients CL-B (acheteur) et CL-F (vendeur) avec ordres signés « confirmée » sur la **même ligne** ; DIR règle la politique d'appariement (par défaut **fermée**, signal masqué, exécution désactivée). Décision DEC-003 : la maison transmet à la BVMAC et n'exécute rien ; DEC-004 : le signal ne montre jamais un nom ni une limite. Service dans le périmètre depuis le 13 décembre 2026 (cahier) ; état de production : [INCONNU]. **Bouchons : `SB`** pour le règlement (`[SIMULÉ-SB]`), `TC` pour la livraison (`[SIMULÉ-TC]`).
- Étapes :
  1. DK-1 ouvre `Cotes & VL`, bloc « Appariements possibles » : sans réglage de DIR, le bloc est en lecture seule.
  2. DIR ouvre le réglage : signal (oui/non), minimum d'ordres, profondeur, exécution ; l'enregistre.
  3. CL-B ouvre la fiche de la ligne : le **signal agrégé** (une contrepartie existe) apparaît si le signal est ouvert, sans nom ni limite.
  4. DK-1 apparie les deux ordres à un prix unique ; le contrôle de croisement s'exécute.
  5. Le testeur relève états et avis des deux clients, puis mène le règlement à T+n comme RC-T-05.
- Résultat attendu : politique par défaut : aucune exécution possible, message de lecture seule (texte : à définir avec le propriétaire). Politique ouverte : le croisement fait passer **les deux ordres ensemble** de « confirmée » à « transmise » puis « servie » **au même prix**, jamais l'un sans l'autre ; règlement ensuite comme RC-T-05, avec deux mouvements d'espèces opposés cohérents (le débit de l'acheteur et le crédit du vendeur, mêmes titres, même prix). Le client ne lit jamais l'identité de la contrepartie. Comparaison du prix au carnet de la BVMAC : à définir avec le propriétaire.
- Écritures et traces attendues : audit « réglage de l'appariement » (avant/après de la politique, DIR seule) ; audit « croisement » (les deux identifiants d'ordre, prix, quantité) ; deux avis (un par client) ; mouvements d'espèces et de titres à « réglée ». Second regard sur le croisement : l'existant n'en exige pas : à définir avec le propriétaire.
- Cas limites et refus : politique fermée : refus ; un seul des deux ordres encore confirmé (l'autre retiré ou annulé entre-temps) : refus du croisement, aucun ordre modifié ; prix hors de l'écart autorisé ou quantités différentes : refus du contrôle ou croisement partiel selon la règle du contrôle (à définir avec le propriétaire) ; **double clic** : un seul croisement ; échec à mi-chemin : les deux ordres restent dans leur état d'origine (atomicité) ; client sous mesure : exclu. Statut réglementaire d'un appariement interne : question de conformité, hors recette.
- Preuve de recette : captures du réglage et du signal côté client, export d'audit, états des deux ordres, journaux d'espèces et de titres des deux clients.
- Écart à combler (cahier de la cible) : Reproduire

---

## 3. Adjudications du Trésor, sondage, émissions, rachats

### RC-T-07 · Se porter preneur à une adjudication (demande puis ordre ferme à plafond)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-07)
- Préalable : rôle client. Lignes : une OTA et un BTA à séance **à venir**, puis **ouverte**, puis **passée**. CL-B (provision 2 000 000), CL-A (sans provision), CL-C (sous-compte non ouvert). Barème fictif K-20 (règle d'adjudication 0,8 %). **Bouchons : `SB`** (reçoit le bordereau, renvoie les résultats de séance) `[SIMULÉ-SB]` ; `TC` pour l'inscription des titres `[SIMULÉ-TC]`.
- Étapes :
  1. CL-B ouvre `Calendrier`, puis la ligne de séance à venir : seuls « appétit », « rappel », « info » sont offerts.
  2. La séance s'ouvre : CL-B choisit « prise ferme » OTA, 1 000 000, prix limite 99 ; relève l'estimation ; signe (RC-T-02).
  3. Même parcours pour un BTA de 10 000 000.
  4. Poser sur la ligne passée : seuls « info » et « rappel » sont offerts.
  5. Côté desk, DK-1 relève les ordres « confirmée » de la séance et le niveau de la demande (échelle de la demande par séance).
- Résultat attendu : **OTA** (K-03, K-27) : 100 titres, jours courus 168, prix par titre 9 800, décaissement 1 007 616,44, TRI 6,8629 %, **plafond proposé 1 018 000**, récapitulatif signé : **Frais 8 061, total 1 015 677,44** (K-21). **BTA** (K-05) : 10 bons, prix 986 097,22, décaissement 9 860 972,22, remboursement 10 000 000, gain 139 027,78, rendement 5,6550 % ; récapitulatif : **Frais 78 888, total 9 939 860,22**. « Appétit » : aucune signature, aucun engagement, aucune réserve. Prise ferme signée : état « confirmée », plafond engagé, somme réservée si la provision couvre (K-33). Le taux d'un bon s'adjuge, il ne se promet pas : le conditionnel accompagne le chiffre (DEC-029) : le testeur vérifie la présence du texte, sans écrire ici son libellé. **Une seule ligne « Frais »**. Le « Total à décaisser » du formulaire n'inclut pas les frais du barème (incohérence n°5) : voir RC-T-01.
- Écritures et traces attendues : comme RC-T-01 et RC-T-02 ; audit de signature avec plafond ; aucune écriture d'espèces avant la fin de la séance et le règlement. Second regard : non (geste du client).
- Cas limites et refus : séance clôturée entre la saisie et la signature : l'ordre ne se signe plus (message : à définir avec le propriétaire) ; **solde insuffisant** : signature non couverte, règlement par appel de fonds ; CL-C : l'ordre est accepté mais **ne sera pas transmis** avant l'ouverture du sous-compte ; **plafond du compte** dépassé : refus avec chemin lent (K-28) ; limite d'indivision de 25 M XAF pour un compte à plusieurs mains : refus (DEC-006) ; double clic : un seul ordre ; **expiration** : un ordre non signé à l'heure de clôture de séance est géré comme défini par le desk : à définir avec le propriétaire ; retrait avant signature : permis (RC-T-03) ; prix « fixé par le desk » sur une ligne d'adjudication : vérifier la présence de la note qui l'annonce. Transmission réelle à la BEAC ou au SVT : absente de l'existant.
- Preuve de recette : captures des trois états de séance, estimations OTA et BTA relevées, export d'audit, PDF du bulletin, tableau de rapprochement avec K-03, K-05, K-21, K-27.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-08 · Bordereau SVT et transmission d'une adjudication (desk)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-08)
- Préalable : rôle desk (DK-1). Une séance d'adjudication avec quatre ordres « confirmée » : trois fermes de clients à sous-compte ouvert, **un ferme de CL-C (sous-compte non ouvert)**, plus un appétit. **Bouchon : `SB`**, qui reçoit le bordereau et accuse réception `[SIMULÉ-SB]` (le SVT du pays est le destinataire ; en recette, c'est le bouchon).
- Étapes :
  1. DK-1 ouvre `Documents` et la séance ; demande le **bordereau**.
  2. Le testeur ouvre le PDF : une ligne par ordre ferme ou cession.
  3. Le testeur relève l'état des quatre ordres après la génération.
  4. DK-1 remet le bordereau à `SB` ; le bouchon accuse réception.
  5. Le testeur tente de régénérer le bordereau.
- Résultat attendu : le bordereau regroupe **tous les ordres fermes et cessions « confirmée »** de la séance, avec le compte du teneur de chaque client, et fait passer ces ordres à **« transmise »** (irréversible). Les montants des lignes sont ceux de K-21. **Cas CL-C** : l'ordre dont le sous-compte n'est pas ouvert **ne doit pas passer à « transmise »** (attendu de la cible, aligné sur RC-T-05) ; **l'existant ne filtre pas dans le lot (point ouvert P5)** : la recette de la cible exige le filtre ; le comportement de reprise de l'ordre filtré (reste « confirmée », signalé au desk) : à définir avec le propriétaire. L'appétit n'est pas transmis.
- Écritures et traces attendues : un document « bordereau » au registre ; audit de chaque transition (`avant : confirmée`, `après : transmise`) ; événement par ordre ; trace de la remise (date, lignes, accusé `[SIMULÉ-SB]`). L'existant n'audite pas la génération du document lui-même (DK-29) : attendu de la cible : à définir avec le propriétaire. Second regard sur l'envoi d'un lot qui engage plusieurs clients : à définir avec le propriétaire.
- Cas limites et refus : régénération du bordereau : pas de deuxième transition, pas de doublon d'ordre au lot ; ordre retiré ou annulé entre-temps : exclu ; **double clic** : un seul bordereau valide ; **échec du partenaire** : `SB` refuse le lot : les ordres restent « transmise » (irréversible), le lot est à reprendre ou à clore ligne à ligne : procédure à définir avec le propriétaire ; **reprise après coupure** : une génération à moitié faite ne laisse pas des ordres « transmise » sans bordereau ; format et fréquence des lots : [INCONNU].
- Preuve de recette : PDF du bordereau, état des quatre ordres avant/après, export d'audit, accusé `[SIMULÉ-SB]`.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-09 · Dépouillement et règlement d'une adjudication
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-09)
- Préalable : rôle desk (DK-1) ; CL-B, CL-A, CL-F ont des ordres « transmise » sur la séance de RC-T-08, de plafonds différents. **Bouchons : `SB`** (pousse les résultats : prix ou taux servi, allocation, date de règlement) `[SIMULÉ-SB]` ; `TC` (confirmation du règlement-livraison) `[SIMULÉ-TC]`. Barème fictif K-20.
- Étapes :
  1. `SB` remet les résultats ; DK-1 ouvre `Allocations et règlement`, saisit (ou accepte la proposition rapprochée du communiqué) le prix ou le taux servi et le pourcentage d'allocation de chaque ordre.
  2. DK-1 valide : la ligne passe à « résultats ».
  3. Le testeur relève l'état et les avis de chaque client (allocation, non-allocation).
  4. À la date de règlement, DK-1 confirme le règlement-livraison après `[SIMULÉ-TC]` : la ligne passe à « live », les ordres à « réglée ».
  5. Le testeur relève journaux d'espèces et de titres, avis d'opéré.
- Résultat attendu : **allocation** (K-30) : 37 % de 100 titres → **37 titres servis** (arrondi par défaut). **Plafond** (K-27) : servi à 98 → coût 1 007 616,44, ordre servi ; servi à 101 → coût 1 037 616,44 au-dessus du plafond 1 018 000 : l'ordre devient **« non servie »** et est signalé au desk. États : « transmise » → « servie » ou « non servie » → « réglée ». À « réglée » : **mouvement d'espèces** égal au récapitulatif pour les titres servis (prix servi, frais du barème K-21 sur la quantité servie, une ligne « Frais » côté client), libération de la réserve, entrée des titres servis au journal de titres. Avis d'allocation ou de non-allocation à la saisie ; avis d'opéré au règlement. Le client lit le pourcentage servi et le prix, pas la décomposition des frais.
- Écritures et traces attendues : audit « exécution » **par ordre** (avant/après : état, prix, quantité servie, pourcentage) ; audit « règlement » par ordre ; l'écriture de la ligne d'offre est faite sans verrou de version dans l'existant (DM-27) ; attendu de la cible : lecture du verrou : à définir avec le propriétaire ; mouvements d'espèces et de titres à « réglée » (**P3 : l'existant n'écrit pas le mouvement par `applySettlement`** ; la recette de la cible l'exige). Second regard : l'existant n'en exige pas pour une opération en masse (DM-27) : à définir avec le propriétaire. Notification à chaque client.
- Cas limites et refus : allocation 0 % : « non servie » et avis de non-allocation, réserve libérée ; prix servi dépassant le plafond : voir ci-dessus ; **rejouer** le dépouillement : refus ou idempotence, jamais un doublon d'avis ni de mouvement ; ligne sans prix, taux ni ordre : sautée avec message (texte : à définir avec le propriétaire) ; résultat corrigé après règlement : procédure d'annulation de l'écriture : à définir avec le propriétaire ; **échec du partenaire** : `SB` ne remet pas les résultats : les ordres restent « transmise », aucune écriture ; **reprise après coupure** : une saisie en masse interrompue ne laisse ni ligne « résultats » sans ordres servis, ni ordre « servie » sans prix ; dépositaire des titres : [INCONNU]. Preuve du règlement-livraison conservée par la maison : à définir avec le propriétaire.
- Preuve de recette : tableau de la saisie (prix, allocation, plafond) rapproché de K-27 et K-30, états avant/après, journaux d'espèces et de titres, PDF d'avis, export d'audit par ordre, pièces `[SIMULÉ-SB]`, `[SIMULÉ-TC]`.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-10 · Sondage d'avant séance
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-10)
- Préalable : rôles client, desk, robot planifié. CL-B et CL-A déposent des lignes ; DK-1 pose une question ; aucun bouchon de partenaire (rien n'engage : aucun argent, aucun titre ; la destination « Trésor » n'est pas un envoi). Service dans le périmètre depuis le 13 décembre 2026 (cahier).
- Étapes :
  1. CL-B ouvre `Sondage` et dépose une ligne : type de Trésor, durée, montant, délai, taux ou prix.
  2. CL-B la modifie, puis la retire ; en redépose une seconde.
  3. DK-1 ouvre `Sondages` côté desk : relève l'échelle de la demande ; **pose une question** à la place.
  4. CL-A répond à la question ; DK-1 statue sur la ligne : « consolidée » ou « close » avec motif.
  5. Le testeur relève les notifications aux clients en attente, et laisse tourner le robot du matin.
- Résultat attendu : la ligne naît **« ouverte »** ; DK-1 la fait passer **« consolidée »** (portée au Trésor) ou **« close »** (motif obligatoire), l'état se propage aux réponses ; chaque client en attente est prévenu, sans que l'échec d'un canal bloque le statut. L'échelle de la demande par séance se lit au desk. Le rendement indicatif d'une ligne se calcule comme K-03. Aucune écriture d'espèces ou de titres ; aucune signature ; le garde-fou « ordre » n'est pas appelé (le sondage n'engage rien).
- Écritures et traces attendues : audit « question » et audit « statut de la ligne » (avant/après) ; événements du fil ; notifications ; export du sondage (CSV) côté desk. Second regard : non.
- Cas limites et refus : champ manquant ou montant négatif : refus avec message (texte : à définir avec le propriétaire) ; retrait d'une ligne déjà consolidée : à définir avec le propriétaire ; **double clic** : une seule ligne ; client sous mesure : peut déposer (le sondage n'engage rien) : à confirmer avec le propriétaire ; notification en échec : la ligne change d'état quand même ; **reprise après coupure** : le robot rejoué ne notifie pas deux fois le même client. Statut réglementaire d'un sondage porté au Trésor : question de conformité, hors recette.
- Preuve de recette : captures de dépôt, de la file du desk, du statut final, export CSV du sondage, export d'audit, journal des notifications `[SIMULÉ-notif]`.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-11 · Souscription à une émission (APE, IPO, prix fixé)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-11)
- Préalable : rôle client et desk. Une émission **APE** (obligation, nominal 10 000, coupon 6 %) et une émission d'**actions** à prix fixé, fenêtre ouverte, avec avis d'émission et documents de l'émetteur au dossier. CL-B (provision 2 000 000) et CL-A. **Bouchons : `SB` ou l'agent de l'émission** pour la remise du lot et le retour d'allocation `[SIMULÉ-SB]` ; `TC` pour l'inscription des titres `[SIMULÉ-TC]`. Pas de circuit spécifique d'allocation par émetteur dans l'existant : l'agent de l'émission est à définir avec le propriétaire.
- Étapes :
  1. CL-B ouvre la fiche de l'émission : libellé « souscription à une émission », prix fixé, fenêtre.
  2. CL-B déclare un ordre ferme ; le plafond est figé ; il signe (RC-T-02).
  3. À la clôture de la fenêtre, DK-1 constitue le lot, le remet à `SB`, saisit l'allocation renvoyée (réduction éventuelle).
  4. DK-1 règle ; le testeur relève avis, journaux d'espèces et de titres.
  5. Tenter de souscrire avant l'ouverture et après la fermeture de la fenêtre.
- Résultat attendu : estimation (K-03, K-26) : 100 titres, 168 jours courus, décaissement hors frais 1 007 616,44 pour 1 000 000 à 98 (règlement au 2026-12-15, K-03) ; émission à prix fixé : le décaissement est le prix fixé multiplié par la quantité. États : « reçue » → « confirmée » → « transmise » → « servie » (allocation éventuellement réduite, K-30) → « réglée ». Le prix limite signé plafonne la dépense (K-27). La ligne n'a pas de cotation tant qu'elle n'est pas « live ». Une seule ligne « Frais ». Document d'émission et prospectus visé : présence de la pièce au dossier d'émetteur : le testeur vérifie qu'elle est consultable ; exigence réglementaire : hors recette.
- Écritures et traces attendues : comme RC-T-05 et RC-T-09 (audit d'exécution et de règlement par ordre, mouvements d'espèces et de titres à « réglée », avis d'allocation et d'opéré). Second regard : à définir avec le propriétaire.
- Cas limites et refus : fenêtre fermée : refus ; **solde insuffisant** : ordre signé non couvert, appel de fonds ; allocation réduite : seule la part servie est réglée, la réserve excédentaire est libérée ; émission annulée par l'émetteur : tous les ordres « non servie », réserves libérées, aucun mouvement d'espèces, avis aux clients : à définir avec le propriétaire (texte) ; **échec du partenaire** : pas de retour d'allocation : les ordres restent « transmise » ; **double clic** : un ordre ; reprise après coupure : comme RC-T-09.
- Preuve de recette : captures de la fiche, de l'estimation et de la signature, lot et allocation `[SIMULÉ-SB]`, journaux, avis, export d'audit.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-12 · Rachat du Trésor (cession avant terme)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-12)
- Préalable : rôle client et desk. CL-F détient 300 titres OTA réglés. Une ligne `RACHAT` publiée par le Trésor (offre de rachat avec séance et prix au pair). Barème fictif K-20 (règle titres vente 0,5 %). **Bouchons : `SB`** (reçoit la cession, renvoie le résultat) `[SIMULÉ-SB]` ; `TC` (confirmation du débit des titres et du crédit du produit) `[SIMULÉ-TC]`.
- Étapes :
  1. CL-F ouvre la ligne `RACHAT`, déclare une **cession** de 300 titres ; la détention est contrôlée.
  2. CL-F relève l'estimation du produit, signe.
  3. DK-1 inclut l'ordre au bordereau (RC-T-08), le remet à `SB`.
  4. DK-1 saisit le résultat, passe à « servie » puis, à la date de valeur, à « réglée ».
  5. Le testeur relève avis, journal d'espèces (crédit) et de titres (sortie).
  6. Tenter une cession de 400 titres (supérieure à la détention).
- Résultat attendu : **principal 3 000 000, Frais 15 000, total −2 985 000** (K-21, signe négatif : le client reçoit) ; produit attendu au pair. États comme RC-T-09. À « réglée » : **crédit d'espèces de 2 985 000**, **sortie de 300 titres** du journal de titres, avis d'opéré. Une seule ligne « Frais ». Sens de l'ordre : « réduit » (sort de la position).
- Écritures et traces attendues : audit de signature, d'exécution, de règlement ; mouvement d'espèces **crédit** à « réglée » (**P3**) ; mouvement de titres ; avis. Second regard : à définir avec le propriétaire.
- Cas limites et refus : quantité supérieure à la détention : refus à la déclaration (message : à définir avec le propriétaire) ; titres déjà engagés dans un autre ordre ouvert : détention disponible = détention moins engagements : à définir avec le propriétaire ; **double clic** : une cession ; retrait avant signature : permis ; après transmission : plus de retrait ; **échec du partenaire** : refus du Trésor : « non servie », titres rendus disponibles, aucun mouvement d'espèces ; reprise après coupure : jamais de sortie de titres sans crédit d'espèces ni l'inverse.
- Preuve de recette : estimation, récapitulatif signé, résultat `[SIMULÉ-SB]`, journaux d'espèces et de titres avant/après, avis, export d'audit.
- Écart à combler (cahier de la cible) : Compléter

---

## 4. Fonds OPCVM

### RC-T-13 · Souscrire des parts de fonds
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-13)
- Préalable : rôle client et desk. Un fonds ouvert à la souscription (barème fictif de K-15, avec minimum et plafond), valeur liquidative 12 345,678 ; CL-B (provision 2 000 000) et CL-A (sans provision). Coordonnées du compte de règlement de la maison publiées par le desk. **Bouchons : `SG`** (reçoit le bordereau de centralisation, renvoie la VL de centralisation, les parts confirmées et l'avis du dépositaire) `[SIMULÉ-SG]` ; **`BQ`** pour le virement du cas CL-A `[SIMULÉ-BQ]`.
- Étapes :
  1. CL-B ouvre la fiche du fonds, « Intention », « souscription » de 1 000 000 ; relève l'estimation ; signe (RC-T-02).
  2. CL-A fait de même sans provision ; relève la référence de virement et les coordonnées (RC-T-18).
  3. DK-1 génère le **bordereau de centralisation** du gestionnaire, le remet à `SG`.
  4. `SG` renvoie la VL de centralisation et les parts confirmées ; DK-1 saisit l'exécution (parts confirmées), passe à « servie ».
  5. À réception de l'avis du dépositaire, DK-1 règle.
  6. Le testeur relève avis, journaux d'espèces et de parts.
- Résultat attendu : estimation (K-15, K-26) : **net investi 970 873,53, Frais 29 126,47** (contrôle : net + Frais = 1 000 000) ; **pourcentage total 3** (K-15) ; 100 000 → net 93 137,25, Frais 6 862,75 (minimum). Récapitulatif signé (K-25) : **parts 78,64, principal 970 864,12, Frais 29 126,28, total 1 000 000**, l'écart de 0,19 XAF avec l'estimation et le reste de 9,6 XAF non converti en parts sont l'**incohérence n°4 de l'existant** : attendu de la cible : tolérance ≤ 1 XAF et même total, ou unification : à définir avec le propriétaire. **Une seule ligne « Frais »** : jamais plusieurs lignes ni une ventilation du total (DEC-049) ; test : aucune page, aucun PDF, aucune notification ne porte de ventilation. États : « reçue » → « confirmée » (signature) → « transmise » (bordereau) → « servie » (parts confirmées par le gestionnaire) → « réglée » (avis du dépositaire). À « réglée » : débit d'espèces de 1 000 000 (ou affectation du virement reçu), entrée de 78,64 parts au journal de titres, avis d'allocation et d'opéré. Parts calculées : montant net / VL, à trois décimales par défaut.
- Écritures et traces attendues : audit de signature (couverture réservée si CL-B), audit de transition, audit d'exécution (VL, parts), audit de règlement ; l'existant n'audite pas la génération du bordereau dans l'action elle-même (DM-03) : à définir avec le propriétaire ; mouvement d'espèces et de parts à « réglée » (**P3**) ; trace de la remise du lot `[SIMULÉ-SG]` ; notifications. Second regard sur les conditions d'un fonds (taux d'entrée, ouverture) : **oui** (changement de termes financiers, DEC-067) : DK-1 propose, DK-2 ou DIR approuve, jamais la même personne ; second regard sur l'exécution et le règlement : à définir avec le propriétaire.
- Cas limites et refus : montant sous le minimum de souscription du fonds : refus (message : à définir avec le propriétaire) ; fonds fermé ou VL absente : refus ; **solde insuffisant** : signature non couverte, appel de fonds, la centralisation attend le règlement : à définir avec le propriétaire ; **double clic** : un ordre ; changement des conditions du fonds entre la signature et la centralisation : l'ordre garde les conditions signées ; **échec du partenaire** : `SG` refuse ou rejette la souscription : « non servie », réserve libérée, avis ; **reprise après coupure** : jamais des parts créditées sans débit d'espèces ; délai de règlement tenable sans maîtrise du dépositaire : question de conformité, hors recette.
- Preuve de recette : estimation et récapitulatif, bordereau PDF, pièce `[SIMULÉ-SG]` (VL, parts), journaux avant/après, avis, export d'audit, recherche négative sur la décomposition des frais.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-14 · Racheter des parts de fonds
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-14)
- Préalable : rôle client et desk. CL-F détient 95 parts (valeur 997 500) ; même fonds et même barème fictif de K-15 que RC-T-13. **Bouchons : `SG`** `[SIMULÉ-SG]` ; **`BQ`** pour la reprise éventuelle du produit (RC-T-20) `[SIMULÉ-BQ]`.
- Étapes :
  1. CL-F ouvre la fiche, « rachat » de 40 parts ; relève l'estimation du produit.
  2. CL-F signe ; DK-1 génère le bordereau, le remet à `SG`.
  3. `SG` renvoie la VL et les parts rachetées ; DK-1 exécute, puis règle à réception de l'avis du dépositaire.
  4. Le testeur relève le produit, le journal d'espèces et de parts.
  5. Tenter un rachat de 100 parts (supérieur à la détention).
- Résultat attendu : estimation (K-15) pour 500 000 : **produit 492 500, Frais 7 500** ; récapitulatif (K-25) pour 40 parts à VL 12 345,678 : **principal 493 827,12, Frais 7 407,27, total −486 419,85**, produit estimé arrondi à **486 420** (`produitDuRachat`). Le texte de la page de l'ordre dit « le produit part sur le compte de règlement » ; **attendu** : le produit est **crédité à la provision** du client à « réglée » (écriture « produit de vente », **P3 : écrite seulement par une des voies de l'existant**) ; la sortie des parts est au journal de titres. États comme RC-T-13. Une seule ligne « Frais ».
- Écritures et traces attendues : audit de signature, de transition, d'exécution, de règlement ; mouvement d'espèces **crédit** du produit net, mouvement de parts négatif ; notification et avis. Second regard : à définir avec le propriétaire.
- Cas limites et refus : parts demandées > détention : refus ; parts déjà engagées dans un arbitrage ouvert (RC-T-15) : détention disponible : à définir avec le propriétaire ; **double clic** : un rachat ; rachat total d'une position : la position tombe à 0 ; délai de règlement affiché : à définir avec le propriétaire ; **échec du partenaire** : `SG` ne confirme pas : l'ordre reste « transmise », les parts restent détenues, aucun crédit ; reprise après coupure : jamais un crédit sans sortie de parts.
- Preuve de recette : estimation et récapitulatif, pièce `[SIMULÉ-SG]`, journaux avant/après, avis, export d'audit.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-15 · Arbitrage entre lignes
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-15)
- Préalable : rôle client, desk, robot. CL-F détient 95 parts du fonds F1 ; un fonds F2 ouvert ; une ligne de marché cotée M1 ; une OTA O1. Mêmes barèmes que RC-T-13. **Bouchons : `SG`** (deux jambes de fonds) et **`SB`** (jambe de marché) `[SIMULÉ-SG]`, `[SIMULÉ-SB]`.
- Étapes :
  1. CL-F ouvre l'intention d'un rachat de F1, option « employer le produit à » F2, plancher 400 000, date limite à 30 jours ; signe.
  2. Le testeur relève l'état « Armé ».
  3. DK-1 exécute la première jambe (rachat) avec `SG` ; le testeur relève la naissance de la seconde jambe (souscription F2, « confirmée »).
  4. Le robot fait expirer un arbitrage dont la date limite est passée (état « Expiré »).
  5. Répéter avec plancher 500 000 contre un produit de 486 420 (« au-dessus »), avec une fenêtre de 120 jours, avec F1 vers O1 (OTA).
- Résultat attendu : **fonds vers fonds : « simultané »** ; **fonds vers marché : « conditionnel »** ; **fonds vers OTA : refusé** (K-29). Produit de la vente arrondi à l'entier inférieur : −486 419,85 → **486 419** ; quantité achetable = floor(1 000 000 / (n × 10 250 + 250)) = **95** ; plancher 500 000 face au produit 486 420 : **« au_dessus »** (l'arbitrage ne part pas), plancher 400 000 : **« tient »** ; fenêtre au plus **90 jours** (120 jours : message « pas au-delà de 90 jours » ; 30 jours : accepté) ; plancher 0 avec date passée : **deux messages**. États : « Armé » → « Parti » ou « Expiré » ou « sans suite ». La seconde jambe naît « confirmée » à l'exécution de la première.
- Écritures et traces attendues : audit de chaque jambe (avant/après, lien entre l'ordre de départ et l'ordre d'arrivée), audit d'expiration par le robot, événements ; mouvements d'espèces et de parts de chaque jambe à « réglée ». **Point ouvert P9** : l'existant n'évalue plancher et date qu'**après** l'exécution de la première jambe ; l'atomicité promise par le texte de l'écran n'est pas tenue. **Attendu de la cible : à définir avec le propriétaire** : soit l'atomicité réelle (la vente ne se déclenche jamais si l'arrivée ne tient pas), soit un discours client corrigé ; la recette ne tranche pas.
- Cas limites et refus : plancher ou date manquants : refus avec les deux messages ; solde insuffisant pour la seconde jambe : quantité achetable 0 : refus ou jambe non créée, produit laissé au client (message : à définir avec le propriétaire) ; **double clic** : un seul arbitrage ; **échec du partenaire** sur la seconde jambe : la première jambe est faite, le produit reste au client (état de l'existant) ; **reprise après coupure** : le robot rejoué ne crée jamais deux secondes jambes ; qualification du mandat donné au desk : question de conformité, hors recette.
- Preuve de recette : captures des quatre cas, export d'audit des deux jambes, journaux avant/après, comparaison à K-29.
- Écart à combler (cahier de la cible) : Compléter

---

## 5. Épargne programmée, réinvestissement

### RC-T-16 · Épargne programmée
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-16)
- Préalable : rôle client, robot, desk (lecture). CL-B avec un **mandat de prélèvement actif** (RC-T-22) et un fonds destination ; plan « 50 000 le 5, dans ce fonds » (test de conception : un tiers lit l'instruction et calcule ce qui part le mois suivant sans demander l'avis du desk, DEC-002) ; second plan avec clé de répartition 33/33/34. **Bouchons : `BQ`** (le prélèvement du mois, RC-T-23) `[SIMULÉ-BQ]` ; `SG` pour la souscription mensuelle `[SIMULÉ-SG]` ; horloge pilotable (date du jour) pour le robot.
- Étapes :
  1. CL-B ouvre `Épargne`, « nouvelle » : montant, jour (1 à 28 selon le mandat), destination ou répartition ; signe l'instruction par son code.
  2. Le testeur relève la date du premier versement et le préavis annoncé.
  3. Le robot fait avancer l'horloge au jour du préavis : le client reçoit l'annonce ; le testeur relève la ligne « annoncée ».
  4. Au jour dû, le robot crée l'ordre de souscription « confirmée » ; il se couvre par provision ou attend le prélèvement.
  5. CL-B suspend, puis arrête le plan ; répéter avec un jour absent du mois (30 février).
- Résultat attendu : (K-35) premier versement pour jour 5 au 2026-12-13 : **2027-01-05** ; `dateDuVersement(2027, 2, 30)` = **2027-03-01** (le code replie le jour sur le mois suivant : à confirmer par le propriétaire, car l'intention annoncée est « dernier jour du mois » : **à définir avec le propriétaire**) ; (2028, 2, 29) = 2028-02-29 ; échu si la date du jour ≥ date du mois et pas déjà exécuté ce mois. Répartition (K-31) : 100 000 en 33/33/34 % → **33 000 ; 33 000 ; 34 000** ; 100 001 en 1/1/98 → 1 000 ; 1 000 ; **98 001** ; total des parts 90 % : message **« Le total des parts fait 90 % : il doit faire 100 %. »**. Jour maximal : 30 pour l'épargne, **28 pour le mandat** (incohérence n°8) : la recette exige qu'un plan dont le jour dépasse la limite du mandat soit refusé avec un message (texte : à définir avec le propriétaire). Mise en place : **aucun prélèvement** ; il faut un mandat signé et vérifié. Nouvelle épargne : **plus de paiement par virement** (décision du 15 novembre 2026). États du plan : « active » → « suspendue », « terminée », « annulée », « remplacée » ; occurrence : « annoncée » → « exécutée » ou « périmée ».
- Écritures et traces attendues : audit de création et d'arrêt du plan (avant/après, jour, montant, destination) ; trace d'occurrence (annoncée, exécutée, périmée) ; ordre mensuel créé « confirmée » sans signature du jour (instruction signée une fois), avec audit ; mouvements d'espèces à « réglée » ; notifications de préavis et d'exécution `[SIMULÉ-notif]`. Second regard : non pour le client ; la création d'ordres par le robot : à définir avec le propriétaire.
- Cas limites et refus : mandat absent ou en vérification : refus de l'instruction ; **minimum récurrent** de 25 000 et jour 31 : message « du 1 au 30 » (K-35) ; solde insuffisant au jour dû : l'ordre naît non couvert, attend le prélèvement ou l'appel de fonds ; **double passage du robot** le même jour : une seule occurrence (clef d'unicité) ; ordre non exécuté dans le délai : « périmée », aucun débit ; **échec du partenaire** : rejet du prélèvement : RC-T-23 ; reprise après coupure du robot : rattrapage sans doublon. Gestion sous mandat : question de conformité, hors recette. WhatsApp non configuré en production à la date du 10 décembre : [INCONNU].
- Preuve de recette : captures du plan, de l'annonce, de l'ordre créé, export d'audit et des occurrences, comparaison à K-31 et K-35, journal des notifications.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-17 · Réinvestissement des coupons et remboursements
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-17)
- Préalable : rôle client, desk, robot. CL-F détient 100 titres d'une OTA (coupon 60 000 par an) ; instruction « réinvestir au-delà d'un plancher de 50 000 » vers un fonds, signée. **Bouchons : `TC`** (confirme le crédit du coupon `[SIMULÉ-TC]`) ; `SG` (souscription) `[SIMULÉ-SG]`.
- Étapes :
  1. CL-F met en place le réinvestissement (destination, plancher), signe.
  2. Au jour d'échéance, le testeur relève les rappels (J-3 et le jour).
  3. `TC` confirme l'arrivée du coupon ; DK-1 le porte au journal contre sa **pièce** (RC-T-28).
  4. Le robot crée l'ordre de souscription du montant disponible au-delà du plancher, après le délai de préavis ; débit de la poche.
  5. Répéter avec un coupon de 30 000 (sous le plancher).
- Résultat attendu : (K-35) coupon 80 000 → **80 000 réinvestis** ; coupon 30 000 avec plancher 50 000 → **0** ; `montantAExecuter(100 000 ; 70 000 ; 50 000)` = **70 000**, `(100 000 ; 40 000 ; 50 000)` = **0**. L'ordre naît « confirmée » le jour où l'argent est au journal, après le délai du préavis ; rien ne part avant que le coupon soit constaté.
- Écritures et traces attendues : audit de l'instruction et de chaque occurrence ; ordre de souscription créé ; **débit de la poche** (écriture « souscription ») ; préavis et avis aux clients ; lien entre l'écriture d'encaissement (clef de flux) et l'occurrence. Second regard : à définir avec le propriétaire (le desk constate le crédit, le robot dépense).
- Cas limites et refus : coupon non constaté : aucune occurrence ; coupon constaté **deux fois** : refusé (écriture unique par clef de flux, RC-T-28) ; plancher non atteint : aucune occurrence, aucun message d'erreur au client (texte d'information : à définir avec le propriétaire) ; instruction arrêtée avant l'occurrence : rien ne part ; **échec du partenaire** : `SG` rejette : « non servie », le montant revient à la poche ; reprise après coupure : sans doublon. Responsabilité du desk qui constate un crédit de titres tenus ailleurs : question de conformité, hors recette.
- Preuve de recette : instruction, pièce `[SIMULÉ-TC]`, ordre créé, journaux avant/après, comparaison à K-35.
- Écart à combler (cahier de la cible) : Compléter

---

## 6. Provision, virements, retraits, prélèvements, mobile money

### RC-T-18 · Alimenter la provision par virement
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-18)
- Préalable : rôle client et desk. CL-A (provision 0). Compte de règlement de la maison renseigné par le desk (coordonnées fictives). **Bouchon : `BQ`** : relevé de la banque de la maison, fictif, à coller, avec les lignes ci-dessous `[SIMULÉ-BQ]`.
- Étapes :
  1. CL-A ouvre `Provision`, « alimenter », « virement » : relève les coordonnées et la **référence personnelle**.
  2. Le testeur prépare, dans le relevé `[SIMULÉ-BQ]`, cinq lignes : référence exacte, référence avec faute, sans nom, **doublon** de la première, date future.
  3. DK-1 ouvre `Virements reçus`, colle le relevé ; chaque ligne est lue.
  4. DK-1 rattache la ligne à la référence exacte ; garde « sans nom » en attente ; restitue la ligne mal référencée avec raison.
  5. CL-A relève le disponible et l'avis de réception.
- Résultat attendu : la référence est stable et vérifiable (K-34) : pour l'identifiant fictif « user-demo-1 », **« PREECDKAR »** (corps EECDKA, contrôle R) ; forme héritée « PR-EECDKA ». Ligne « rattachée » : **crédit de provision** du montant du relevé, **disponible augmenté**, avis « provision reçue » ; ligne « en attente » : aucun crédit, alerte au-delà de **3 jours** sans nom ; ligne « restituée » : raison obligatoire, aucune provision ; doublon : **refusé** (empreinte unique par ligne de relevé, empreinte recalculée côté serveur) ; date future : refusée. États : « reçu » → « rattaché » ou « restitué ».
- Écritures et traces attendues : audit « virement reçu / rattaché / restitué » (avant/après, empreinte, client, montant, raison de restitution) ; mouvement d'espèces « provision » ; notification au client ; événement au fil. Second regard sur le rattachement d'un crédit à un client : l'existant n'en exige pas (DM-38) : à définir avec le propriétaire. Rapprochement : RC-T-18 alimente le rapprochement quotidien (lecture : date, comptes, soldes, pièces ; chiffre dû figé).
- Cas limites et refus : même ligne collée deux fois : **un seul crédit** ; montant ou nom en désaccord avec la référence : mise en attente ; **reprise après coupure** : un collage interrompu ne crédite pas une ligne sans l'écrire au journal d'audit ; client restituant une ligne déjà rattachée : refus ; **échec du partenaire** : sans objet (le relevé est collé à la main) ; **sécurité** : la table des virements reçus n'a **pas de sécurité par ligne dans l'existant (point P7)** : la recette de la cible vérifie qu'un client ne lit **jamais** les virements d'un autre, y compris en appelant l'interface de données directement ; ségrégation par client du compte de règlement : la banque a refusé le 9 octobre 2026 ; ségrégation et titulaire : [INCONNU].
- Preuve de recette : relevé `[SIMULÉ-BQ]`, captures de chaque geste, export d'audit, journal d'espèces avant/après, test d'accès direct.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-19 · Verser par mobile money
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-19)
- Préalable : rôle client **seulement** (« Le versement par mobile money est réservé aux clients. »). CL-A ; pays ouvert : Cameroun (cinq autres pays attendent la confirmation des opérateurs, DEC-025). Provision 0 au départ. **Bouchon `MM` (obligatoire)** : simulateur d'API Orange Money et MTN MoMo, qui sait envoyer les avis « réglé », « refusé », « expiré », en doublon, dans le désordre, en retard, signature fausse, et ne rien envoyer `[SIMULÉ-MM]`. **Le service ne peut pas être recetté sans lui** ; la recette réelle est exclue : voir la dernière section. Interrupteur d'ouverture (`mobileMoneyOuvert`) posé.
- Étapes :
  1. CL-A ouvre `Mobile money` : choisit Orange Money, saisit son numéro, 1 500 XAF ; valide.
  2. L'écran d'attente affiche le délai de validation (120 s) ; le testeur fait répondre `MM` « réglé ».
  3. Le testeur relève provision, disponible, avis, et l'état de la demande.
  4. Répéter avec MTN MoMo, puis avec : avis « refusé », avis « expiré », **avis réglé deux fois**, avis **en retard** après l'expiration affichée, avis à signature fausse, pas d'avis.
  5. Répéter avec des numéros invalides, des montants invalides, un opérateur absent, la tuile fermée.
- Résultat attendu : (K-38) « +237 6 77 00 00 01 » et « 677000001 » → **« 237677000001 »** ; masque « +237 6 77 •• •• 01 » ; « 0033… » et « 577000001 » refusés avec **« Ce numéro n'est pas un numéro de portable du pays : neuf chiffres, qui commencent par 6. »** ; montant 0, 1500,5, −3 refusés avec **« Indiquez le montant à verser, en francs entiers. »** ; 1 500 accepté ; **Frais : 0 FCFA** (une seule ligne). États : **« en attente » → « réglé » | « refusé » | « expiré »**. À « réglé » : **crédit unique** de 1 500 XAF à la provision ; avis « versement reçu ». « Refusé » ou « expiré » : aucun crédit, message à l'écran (texte : à définir avec le propriétaire). **Avis en double : un seul crédit** (écriture conditionnelle, idempotence par clef de demande et référence de l'opérateur) ; **avis dans le désordre ou tardif après « expiré » : crédite quand même** (un délai d'attente n'est pas un refus, DEC-026) ; versement « réglé » dont le crédit a échoué : **réparé au passage suivant**. Messages d'erreur : **« Le versement par mobile money n'est pas encore ouvert. »**, **« Ce pays n'est pas encore ouvert au versement par mobile money. »**, **« Cet opérateur n'est pas proposé dans ce pays. »**, **« Choisissez Orange Money ou MTN MoMo. »**, **« Demande incomplète : rechargez la page. »**, **« La demande n'a pas pu être enregistrée. Réessayez. »**. Numéro non obligatoirement au nom du client, aucun plafond de Guichet (DEC-025) : à reconfirmer avec le propriétaire en regard de la connaissance du client.
- Écritures et traces attendues : une ligne de demande (opérateur, numéro masqué, montant, clef d'idempotence, référence opérateur, état, dates) ; un **mouvement d'espèces « provision »** unique à « réglé » avec lien vers la demande ; audit de chaque transition (avant/après) ; l'avis reçu est conservé avec sa signature vérifiée ; notification au client. Aucune intervention du desk. Second regard : sans objet. Exposition : la route d'avis répond **501** sans agrégateur dans l'existant : attendu de la cible : **signature vérifiée avant toute lecture du corps**, avis de signature fausse refusé et tracé (aucune écriture).
- Cas limites et refus : **double clic** sur « Verser » : une seule demande (même clef) ; **numéro sans réponse** : l'écran bascule en « expiré » côté affichage (délai de validation) mais l'état ne devient « expiré » que sur l'avis de l'opérateur ; **échec du partenaire** : `MM` en panne à la demande : « La demande n'a pas pu être enregistrée. Réessayez. », aucune ligne orpheline ; **reprise après coupure** : retour sur la page de la demande (`/moi/mobile-money/<id>`) relit l'état ; un client ne lit jamais la demande d'un autre (« Demande introuvable. ») ; migration de stockage non appliquée en production : [INCONNU] (D-14) ; disponibilité des opérateurs dans les cinq autres pays : [HYPOTHÈSE] ; paiement par carte : **hors de cette fiche** (aucun code ; décision à prendre, point P12).
- Preuve de recette : journal des échanges avec `MM` étiqueté `[SIMULÉ-MM]` (requêtes, avis, signatures), captures de chaque état, exports d'audit et d'espèces, tableau de rapprochement des cas (un avis → un crédit) avec K-38.
- Écart à combler (cahier de la cible) : Rendre réel

### RC-T-20 · Reprendre (retirer) sa provision
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-20)
- Préalable : rôle client et desk. CL-B avec provision 2 000 000, dont 1 018 000 réservés par un ordre signé et couvert, compte bancaire déclaré à l'ouverture. Cas : CL-A sans disponible. **Bouchon : `BQ`** : virement sortant joué par le bouchon `[SIMULÉ-BQ]`. Un seul testeur ne peut pas être à la fois demandeur et payeur : DK-1 paie.
- Étapes :
  1. CL-B ouvre `Provision`, « reprendre » : relève le disponible réclamable et le délai affiché (**72 heures ouvrables**).
  2. CL-B demande la reprise ; le testeur relève la demande et l'avis de prise en compte.
  3. DK-1 ouvre `Encaissements`, voit la demande ; le montant est **recalculé au moment de payer** ; DK-1 saisit la référence de virement, paie.
  4. Le bouchon `BQ` confirme l'exécution du virement sortant ; DK-1 clôt.
  5. Répéter avec un **refus** (motif obligatoire) ; répéter avec CL-A ; deuxième demande ouverte.
- Résultat attendu : (K-33) provision 2 000 000 affectée / réserve 300 000 / disponible 160 000 pour l'exemple de `calculs.md` ; **réclamable 160 000** ; `ecartDeDemande(272 500 → 180 000)` = **−92 500** (le desk voit l'écart entre le montant demandé et le montant payé). Paiement : le client est servi **vers son compte déclaré, et vers lui seul** ; le **disponible diminue du montant payé** ; avis de versement émis ; état **« demandée » → « payée »** ou **« refusée »** (motif lu par le client). Refus : aucune écriture d'espèces. Messages : **« Rien à verser : votre disponible est à zéro, ou il attend le règlement d'un ordre en cours. »** ; **« Une demande est déjà en cours. Le desk y répond, et vous recevez un avis. »** ; **« Les soldes repartent automatiquement vers votre banque : il n'y a rien à demander. »** (politique de provision fermée). Une seule demande ouverte par client (unicité).
- Écritures et traces attendues : audit « demande de versement » (avant/après), audit « restitution » (montant payé, date), audit « refus » (motif) ; mouvement d'espèces « restitution » unique ; avis de versement PDF ; notification ; **l'existant n'ordonne aucun virement** : « Versement » est une écriture de journal, le virement réel se fait hors application [HYPOTHÈSE] ; **attendu de la cible** (le règlement est réel) : le virement sortant est **ordonné ou remis** à la banque par la plateforme, l'écriture n'est définitive qu'à la confirmation de la banque : forme exacte du circuit : à définir avec le propriétaire. Second regard sur le paiement d'une restitution : **l'existant n'en exige pas** (DK-30, constat) ; à définir avec le propriétaire (seuil de montant, deux personnes).
- Cas limites et refus : demande supérieure au disponible : montant ramené ou refusé (texte : à définir avec le propriétaire) ; **solde insuffisant** à l'instant du paiement (un ordre a consommé le disponible entre la demande et le paiement) : le montant payé est le disponible recalculé, l'écart est visible (K-33) ; **double clic** : une demande ; **échec du partenaire** : `BQ` rejette le virement (compte clos, IBAN invalide) : l'état reste « demandée » ou passe à une anomalie, **aucun** débit définitif, le client est averti (texte : à définir avec le propriétaire) ; **reprise après coupure** : jamais « payée » sans mouvement d'espèces ni l'inverse ; compte déclaré autre que celui du client : refus ; fonction exportée sans garde dans l'existant (`demandesOuvertes`, DK-30) : la recette vérifie qu'aucun appel anonyme ne rend la file des demandes. Conservation du solde « aussi longtemps que le client le souhaite » : question de conformité, hors recette.
- Preuve de recette : captures de la demande, de la file du desk, de l'avis, bordereau de virement `[SIMULÉ-BQ]`, export d'audit, journal d'espèces avant/après, comparaison à K-33.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-21 · Placer sa provision en fonds monétaire
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-21)
- Préalable : rôle client. CL-B avec disponible ; au moins un fonds reconnu « monétaire » (par son nom ou sa catégorie) et un fonds non monétaire. **Bouchons : comme RC-T-13** (`SG` `[SIMULÉ-SG]`).
- Étapes :
  1. CL-B ouvre `Provision`, « placer » : la liste des fonds monétaires et le disponible.
  2. CL-B choisit un fonds ; l'écran mène à l'intention de souscription préremplie (quantité).
  3. CL-B signe ; le parcours se poursuit comme RC-T-13.
  4. CL-B ouvre un fonds non monétaire par le même chemin.
- Résultat attendu : le raccourci préremplit la souscription du fonds (RC-T-13) avec le montant demandé ; **aucun rendement n'est promis sur la provision** ; le **pourcentage total** de frais (K-15, `pctTotal`) est lu en **une ligne « Frais »**. La reconnaissance « monétaire » est aujourd'hui une expression sur le titre ou la catégorie : la cible la porte-t-elle par un attribut du catalogue ? : à définir avec le propriétaire. La proposition de la plateforme « sur proposition » évoquée dans la documentation interne n'est pas retrouvée dans le code : [INCONNU].
- Écritures et traces attendues : celles de RC-T-13 (aucune écriture propre).
- Cas limites et refus : disponible nul : le bouton n'est pas proposé ou renvoie « rien à placer » (texte : à définir avec le propriétaire) ; montant au-dessus du disponible : l'ordre se signe non couvert ; **double clic** : un ordre ; fonds fermé : refus ; conflit d'intérêts de la maison qui place son propre produit : question de conformité, hors recette.
- Preuve de recette : captures du raccourci et de l'ordre prérempli, export d'audit de l'ordre, comparaison à K-15.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-22 · Mandat de prélèvement (autorisation)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-22)
- Préalable : rôle client et desk. CL-B avec compte bancaire déclaré et adresse e-mail ; CL-A **sans e-mail** (ne peut pas signer). **Bouchons : notification e-mail** (code à usage unique du mandat) `[SIMULÉ-notif]` ; **`BQ`** : la banque n'est pas appelée en recette (aucun lien SEPA ou CEMAC dans l'existant) ; la copie signée à la main est une pièce de test (scan fictif) `[SIMULÉ-BQ]` pour la validité auprès de la banque.
- Étapes :
  1. CL-B ouvre `Prélèvements`, « nouveau » : un **mandat par usage** (provision ou instruction d'épargne), **un seul montant**, un jour (1 à 28) ; relit le texte du mandat.
  2. CL-B demande le code ; le testeur le lit dans la notification `[SIMULÉ-notif]` ; CL-B signe.
  3. CL-B dépose la copie signée à la main ; le mandat passe « en vérification ».
  4. DK-1 ouvre `Mandats à vérifier` : valide la copie, ou la refuse avec motif.
  5. CL-B révoque un mandat ; répéter avec une copie refusée, puis un abandon à 30 jours.
- Résultat attendu : étapes calculées du mandat : **« à signer » → « copie attendue » → « en vérification » → « copie refusée » | « actif »** ; états du mandat : « actif » → « suspendu » | « révoqué » (la révocation ne supprime rien). **Rien n'est prélevé avant la validation** de la copie. Un mandat par usage (deux mandats prélèveraient deux fois, DEC-053) ; **un seul montant, aucun plafond** (DEC-054) ; jour 1 à **28** (K-36). Relance à **7 jours**, abandon à **30 jours** (robot des relances). Le client lit l'état en mots simples ; l'état « suspendu » se dit « arrêté » côté client (DEC-055).
- Écritures et traces attendues : audit « signature du mandat » (avant/après, jour, montant), « copie validée » / « copie refusée » (motif), « révocation » ; document du mandat (PDF) au registre ; notifications. Code de signature du mandat : **tiré par un générateur cryptographique** (attendu de la cible ; l'existant utilise un générateur non cryptographique, D-03) ; la recette vérifie qu'un code ne se rejoue pas, expire à **dix minutes**, bloque après **cinq essais**, se renvoie après **45 secondes**. Second regard sur la validation de la copie : l'existant n'en exige pas (DM-12) : à définir avec le propriétaire.
- Cas limites et refus : client sans e-mail : ne peut pas signer (acceptable ? : question au propriétaire, à définir avec le propriétaire) ; code faux ou expiré : refus ; **double clic** : un seul mandat ; deuxième mandat pour le même usage : refusé ; jour 29 à 31 : refus ; copie illisible : refus avec motif ; **échec du partenaire** : validité réelle auprès de la banque [INCONNU] (le mandat n'est pas opposable à la banque sans circuit interbancaire : question de conformité, hors recette) ; **sécurité** : table des mandats **sans sécurité par ligne dans l'existant (P7)** : la recette de la cible vérifie qu'un client ne lit jamais le mandat d'un autre.
- Preuve de recette : captures de chaque étape, PDF du mandat, copie de test `[SIMULÉ-BQ]`, export d'audit, test d'accès croisé.
- Écart à combler (cahier de la cible) : Reproduire, puis qualifier une part

### RC-T-23 · Remises et tirages de prélèvement (côté desk, effet côté client)
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-23)
- Préalable : rôle desk (DK-1), client (lit). Trois mandats actifs (jours 15, 10, 3) dont un de 100 000 jour 15 pour CL-B ; échéance du jour 2026-12-15. Horloge pilotable. **Bouchon : `BQ`** : reçoit le fichier de remise (CSV), répond encaissé ou rejeté avec cause `[SIMULÉ-BQ]`.
- Étapes :
  1. DK-1 ouvre `Prélèvements`, « préparer l'échéance » du jour : les tirages sont créés, les préavis partent.
  2. Le testeur ouvre `Prélèvements` côté client : le préavis est lisible.
  3. DK-1 télécharge le fichier et le remet à `BQ` (« remettre à la banque ») ; tenter une seconde remise le même jour.
  4. `BQ` répond : un tirage encaissé, un tirage rejeté « provision insuffisante » ; DK-1 dit le sort de chacun.
  5. Répéter deux mois de suite avec un rejet ; laisser un tirage sans nouvelle 11 jours.
- Résultat attendu : (K-36) échéance du 2026-12-15, mandat de 100 000 jour 15 : **1 tirage à prélever** ; **jour de tirage = jour du mandat − 5, minimum 1** (jour 3 → 1, jour 20 → 15) ; préavis annoncé au **2026-12-10** ; prochaine échéance (jour 15 depuis le 12-15) = 2026-12-15, (jour 10 depuis le 12-15) = **2027-01-10**. **Fichier de remise** : séparateur `;`, BOM, fins de ligne CRLF, **montants arrondis au franc** (100000,4 → 100000 ; 50000,6 → **50001** ; total **150001**) ; référence **« RP-2612-15 »** ; le fichier d'une échéance ne part **qu'une fois**. États d'un tirage : **« préparé » → « remis » → « encaissé » | « rejeté » | « abandonné »** ; « sans nouvelle » au bout de **10 jours** (remise il y a 11 jours : vrai). **Encaissé** : crédit de la provision (écriture d'espèces), compteur de rejets remis à zéro, avis de prélèvement au client. **Rejeté** : cause tracée, prochaine échéance (1 mois refusé = « passe », prochaine 2027-01-15) ; **deux mois de suite refusés** : mandat **arrêté** (compte clos : arrêt immédiat) ; le client lit « arrêté ». Le format exact du fichier à remettre à la banque : « reste à convenir » ([INCONNU]) : à définir avec le propriétaire.
- Écritures et traces attendues : audit « échéance préparée », « remise », « encaissé » (avant/après, montant, mandat), « rejet » (cause), « réactivation » ; mouvement d'espèces « provision » à l'encaissement ; trace de la remise (fichier, empreinte, accusé `[SIMULÉ-BQ]`) ; avis et préavis. L'existant crédite le compte « sur la seule parole d'un membre du desk, sans relevé rapproché ni second regard » (DM-11) : **attendu de la cible : rapprochement avec le relevé de la banque avant ou après le crédit** et second regard : à définir avec le propriétaire.
- Cas limites et refus : remise complémentaire le même jour : refusée (décision remise à plus tard) ; **double clic** sur « encaissé » : un seul crédit ; tirage non remis sans préavis parti : « rien ne part sans préavis parti » (refus avec message : à définir avec le propriétaire) ; **solde insuffisant** côté banque du client : rejet ; **échec du partenaire** : `BQ` ne répond pas : « sans nouvelle » à 10 jours, aucun crédit ; **reprise après coupure** : une préparation interrompue ne crée pas la moitié des tirages (atomicité) ; tables des remises et tirages **sans sécurité par ligne dans l'existant (P7)** : accès croisé à tester ; débit de comptes de clients : question de conformité, hors recette.
- Preuve de recette : fichier de remise `[SIMULÉ-BQ]` (CSV et empreinte), captures du préavis, des sorts, export d'audit, journal d'espèces avant/après, comparaison à K-36.
- Écart à combler (cahier de la cible) : Compléter

---

## 7. Place de marché de gré à gré

Conditions communes : interrupteur « Place de marché » **posé** pour la recette (fermé par défaut en production, état réel : [INCONNU]) ; stockage privé du desk à jour (l'état d'application des migrations 0137 et 0138 est contradictoire entre les sources : P6, D-13, D-14 : le testeur vérifie la présence des données avant de commencer). Mode « desk pour son compte propre » (`TEST-DESK`) : **hors recette** (fonction provisoire, à retirer) ; la recette vérifie qu'il est inactif. Aucun partenaire n'est appelé : les teneurs de compte et la banque sont des **personnes jouant `TC` et `BQ`** pour les deux jambes de RC-T-26.

### RC-T-24 · Déposer, retirer, renouveler une annonce
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-24)
- Préalable : rôle client et desk. CL-F (vendeur, OTA détenue), CL-B (acheteur), CL-E (dossier non approuvé : peut lire et déposer, DEC-020). Deux annonces : vente d'OTA (100 titres à 98, nominal 10 000), achat exprimé en facial et en maturité. Repère de marché posé ; écart maximal et facial minimum fixés par DIR (RC-T-26). **Bouchon : `TC`** : confirmation de la détention du vendeur à la modération `[SIMULÉ-TC]`.
- Étapes :
  1. CL-F ouvre `Place`, « déposer » : titre, taux, échéance, nominal, quantité, prix, teneur de compte (visible de la maison seule) ; relit puis publie.
  2. Le testeur relève l'annonce dans « Mes annonces » et dans « Le marché », et l'**anonymat** de l'annonceur.
  3. DK-1 ouvre `Place de marché` côté desk : relit l'annonce **après** publication ; la retire avec un motif.
  4. CL-F lit le motif ; renouvelle une autre annonce de 30 jours ; en retire une troisième.
  5. Laisser une annonce expirer ; laisser une annonce vivre grâce à une négociation ouverte (RC-T-25).
  6. DK-1 tente de modérer sa propre annonce de test.
- Résultat attendu : (K-13) OTA in fine, 100 titres à 98, au 2026-12-13 : **à régler 1 007 288, valeur 980 000, rendement 6,8535 %, couru 166 jours, 272,88 par titre, 27 288 au total**, trois paiements (coupon 60 000 ; dernier avec capital 1 000 000). États : **« publiée »** immédiatement (DEC-019) puis « refusée » | « retirée » | « expirée » | « conclue » (et « en modération » si la règle de modération avant publication est reprise : à définir avec le propriétaire). Le déposant est anonyme pour les autres clients ; le teneur de compte n'est lu que par la maison. Un écart au repère au-delà du maximum fixé : refus du prix (message : à définir avec le propriétaire). Une annonce reste en ligne au-delà de 30 jours tant qu'une négociation y est ouverte (DEC-022) ; renouvellement sans plafond de nombre. Aucun mouvement d'espèces ni de titres à la publication.
- Écritures et traces attendues : audit « annonce déposée », « publiée / refusée / retirée » (motif, acteur), « renouvelée » ; notification au retrait ; vérification de la détention au journal. Second regard : non (l'existant n'en exige pas ; modération après coup).
- Cas limites et refus : vendeur sans titres détenus : annonce retirée à la modération avec motif ; facial sous le minimum : refus ; **double clic** : une annonce ; modération de sa propre annonce par le desk : **refusée** (le desk n'est pas partie) ; renouvellement d'une annonce conclue : refusé ; client sans dossier approuvé : permis (DEC-020, validation de la conformité en attente) ; **reprise après coupure** : le dépôt n'est publié qu'une fois. Qualification d'un système de négociation : question de conformité, hors recette.
- Preuve de recette : captures de dépôt, de publication, de modération et du motif, export d'audit, comparaison à K-13.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-25 · Négocier par tours et conclure l'accord de principe
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-25)
- Préalable : rôle client, deux clients : CL-F (annonceur, vendeur) et CL-B (répondant). Annonce publiée de RC-T-24. Horloge pilotable pour les 48 h et 72 h. Notification `[SIMULÉ-notif]`. Pas de partenaire.
- Étapes :
  1. CL-B répond à l'annonce : prix (pas de 0,05) et quantité (partielle permise) : **tour 1**.
  2. CL-F **contre-propose** un autre prix : tour 2 ; CL-B contre-propose : tour 3 ; continuer jusqu'au tour 10.
  3. À un tour, l'autre partie **accepte** : l'accord de principe naît ; le testeur relève son échéance et la quantité retenue sur l'annonce.
  4. Répéter avec un **déclin** ; avec un tour qui **expire** (48 h) ; avec un accord non signé à 72 h.
  5. Tenter une seconde négociation du même répondant sur la même annonce dans l'année.
- Résultat attendu : chaque tour porte prix (pas de 0,05) et quantité, **engage son auteur 48 heures** ; dix tours au plus (au dixième : accepter ou décliner seulement) ; **une négociation ouverte par répondant et par an**. États d'un tour : **« ouverte » → « acceptée » | « refusée » | « retirée » | « expirée »**. À l'acceptation : **accord de principe valable 72 heures**, la quantité qu'il retient n'est plus offerte ; valeur de l'accord = **prix × facial / 100 pour une dette** (quantité × nominal × prix %), quantité × prix pour une action : valeur inventée de recette : 100 titres, nominal 10 000, prix 98 % → **980 000 XAF** (formule du domaine, à confirmer par exécution). Accord non signé à 72 h : **« expiré »**, la quantité revient à l'annonce. Anonymat préservé. Le desk n'est pas dans la négociation. La valeur juridique de l'engagement de 48 h et de l'accord de principe : « à confirmer par le juriste » (hors recette).
- Écritures et traces attendues : audit de chaque tour (auteur, prix, quantité, échéance), d'acceptation, de déclin, d'expiration (par le robot ou à la lecture) ; création de l'accord (état, échéance, parties, quantité) ; notifications « au mieux » aux deux parties ; rappel avant la fin des 72 h : **« pas encore fait »** dans l'existant (à définir avec le propriétaire). Second regard : non.
- Cas limites et refus : prix hors de l'écart au repère : refus ; quantité supérieure à la quantité offerte : refus ; accepter un tour **expiré** : refus (« Les 72 heures sont écoulées : l'accord est tombé. » pour l'accord ; message du tour expiré : à définir avec le propriétaire) ; **double clic** sur « accepter » : un seul accord ; annonce retirée pendant une négociation : à définir avec le propriétaire (l'existant garde l'annonce en ligne tant qu'une négociation est ouverte) ; client sous mesure : refus d'accepter ; **reprise après coupure** : jamais deux accords pour la même quantité. Engagement unilatéral de 48 h : question de conformité, hors recette.
- Preuve de recette : captures du fil de chaque tour, export d'audit, journal de l'horloge de test, notifications `[SIMULÉ-notif]`.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-26 · Contrat d'échange : frais convenus, signature, blocage et règlement
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-26)
- Préalable : rôle client (CL-F vendeur, CL-B acheteur, provision 2 000 000), desk (DK-1), direction (DIR). Un accord de principe de 980 000 XAF (RC-T-25). DIR a posé la **fourchette de frais** et les **réglages de la Place** (écart maximal au repère, facial minimum, séquestre éteint ou allumé) : valeurs inventées par le testeur, **non écrites dans ce dossier**. **Bouchons : `TC`** (blocage et livraison des titres du vendeur, confirmation) `[SIMULÉ-TC]` ; **`BQ`** (blocage des fonds de l'acheteur, virement au séquestre si le séquestre est allumé) `[SIMULÉ-BQ]`.
- Étapes :
  1. DK-1 convient des frais de chaque partie : une somme **dans la fourchette** avec un motif ; une somme **hors fourchette** sans dérogation ; avec la dérogation de DIR et son motif.
  2. CL-F et CL-B lisent le contrat : cinq blocs ; chacun ne lit que **sa propre ligne « Frais »**, jamais celle de l'autre ni leur décomposition.
  3. CL-F signe par le code du compte, puis CL-B (dans les 72 h de l'accord) ; le testeur relève l'état.
  4. DK-1 constate : blocage des fonds (référence), blocage des titres (numéro d'instruction de livraison), puis règlement avec la confirmation de livraison.
  5. Répéter avec : échec, annulation, signature manquante, séquestre allumé (référence du virement obligatoire).
- Résultat attendu : états de l'accord : **« accord de principe » → « signé » (deux signatures) → « bloqué » (fonds et titres, avec références) → « réglé » (confirmation de livraison obligatoire)** ; sorties : « échec », « annulé », « expiré ». Le contrat ne se signe que lorsque **chaque partie a ses frais convenus** ; frais hors fourchette sans dérogation : message **« Ces frais sortent de la fourchette (… à … FCFA) : la direction doit valider une dérogation. »** ; motif absent : **« Un motif est obligatoire : il dit pourquoi cette somme a été convenue. »** ; dérogation sans motif : **« La dérogation de la direction demande son motif. »** ; frais négatifs : **« Les frais sont une somme positive ou nulle. »** Les frais sont convenus **avant** la signature. **Règlement réel** (décision du propriétaire, cahier §3) : à « réglé », le **débit d'espèces de l'acheteur** (valeur de l'accord, plus sa ligne « Frais » selon la règle convenue), le **crédit d'espèces du vendeur** (valeur de l'accord, moins sa ligne « Frais » selon la règle convenue : sens exact du signe : à définir avec le propriétaire), et le **mouvement de titres** du vendeur vers l'acheteur s'écrivent **ensemble ou pas du tout** ; la comptabilité de la Place (ce qui revient à la maison) existe, voir fichier séparé confidentiel, et n'est pas testée ici. Le bloc 5 du contrat est aujourd'hui un **espace réservé** (« [Texte du juriste : à insérer avant l'ouverture.] ») : la recette vérifie que le texte validé par la conformité est en place avant l'ouverture : texte : à définir avec le propriétaire.
- Écritures et traces attendues : audit « frais convenus » (partie, montant, motif, dérogation), « signature » (partie, méthode : code du compte), « blocage fonds », « blocage titres », « règlement », « échec », « annulation » ; références des teneurs `[SIMULÉ-TC]` et de la banque `[SIMULÉ-BQ]` ; mouvements d'espèces et de titres à « réglé » ; notifications aux deux parties. L'existant n'écrit **aucun mouvement** ici : le règlement est un constat saisi (« l'application ne déplace aucun titre ») ; la recette de la cible exige le mouvement de bout en bout. Second regard : dérogation = direction seule ; autres gestes : à définir avec le propriétaire.
- Cas limites et refus : signature hors des 72 h : **« Les 72 heures sont écoulées : l'accord est tombé. »** ; une seule partie a signé : l'accord reste « accord de principe » ; **fonds insuffisants** chez l'acheteur au blocage : « échec » avec motif ; **titres non disponibles** chez le vendeur : « échec » ; règlement sans confirmation de livraison : refusé ; **double clic** : une signature ; client sous mesure : refus de signer ; **échec du partenaire** : `TC` ou `BQ` ne confirme pas : l'accord reste « bloqué » ; sortie par « échec » ou « annulé » : **libération du blocage** des deux côtés, aucun mouvement ; **reprise après coupure** : jamais un débit sans la livraison correspondante. Clause d'exclusivité, rôle d'arrangeur, déclaration au dépositaire central, responsabilité d'un échec de règlement : questions de conformité, hors recette (P11).
- Preuve de recette : captures de chaque étape et de chaque message, contrat PDF signé, export d'audit, références `[SIMULÉ-TC]` et `[SIMULÉ-BQ]`, journaux d'espèces et de titres des deux clients avant/après, recherche négative : aucune des deux lignes « Frais » n'est lisible par l'autre partie.
- Écart à combler (cahier de la cible) : Compléter

---

## 8. Garde, flux entrants de titres, transfert

### RC-T-27 · Garde des titres et droits de garde
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-27)
- Préalable : rôle direction (DIR : arrête le barème, émet), client (lit), desk (lit). Barème fictif de K-22 : 20 points de base, plancher 2 000, franchise 100 000 ; trimestre 2026-T3 (2026-07-01 à 2026-09-30, 92 jours). Positions de CL-F : ligne A 5 M nominal pendant 92 jours ; ligne B 2 M pendant 31 jours ; un fonds. Un second client sous la franchise (50 000) et un client au plancher (200 000). **Bouchon : `TC`** : relevé de positions du teneur de compte, pour contrôler que les positions de l'application font foi `[SIMULÉ-TC]` (rapprochement non fait dans l'existant : à définir avec le propriétaire).
- Étapes :
  1. Barème **fermé** (état par défaut) : DIR ouvre `Droits de garde`, l'aperçu par client : rien n'est dû.
  2. DIR arrête le barème fictif.
  3. DIR consulte l'aperçu de la période close ; le testeur relève chaque client.
  4. DIR émet les avis ; le testeur relève avis, journaux d'espèces, notifications.
  5. DIR tente d'émettre une seconde fois la même période.
  6. CL-F ouvre `Garde` et `Tarifs`.
- Résultat attendu : (K-22) **ligne A : 2 520,55** ; **ligne B : 339,73** ; **fonds : 0** (exempté) ; **assiette moyenne 5 673 913,04** ; **dû 2 860,27** ; cas 200 000 : brut 100,82, **dû 2 000** (plancher) ; cas 50 000 : **« sous la franchise »** ; barème fermé : **« barème fermé »**, rien n'est prélevé ; trimestre précédent du 2026-12-13 = **2026-T3**. L'avis est émis **ligne à ligne, même à zéro**, un seul par client et par période (`2026-T3`) ; le dû est prélevé sur la provision (écriture « frais »). Le client lit une ligne « Frais » et le détail de l'avis ; les droits n'ont aucune décomposition interne. Le calcul de l'avis ne dépend d'aucun module de ce que la maison reçoit de tiers.
- Écritures et traces attendues : audit « barème de garde » (avant/après, **avec le taux**, DIR) ; audit « avis de garde » par client ; écriture d'espèces « frais » unique par avis ; avis PDF ; notification. **Second regard : l'existant n'en exige pas (un seul responsable déclenche un prélèvement de masse, DK-36)** : à définir avec le propriétaire. **Atomicité** : l'émission est une boucle non atomique dans l'existant ; attendu de la cible : un échec à mi-liste n'en laisse aucun client à moitié traité (reprise sans doublon).
- Cas limites et refus : seconde émission de la même période : refusée (unicité sur l'avis et sur le mouvement) ; provision **insuffisante** pour le dû : le dû est-il prélevé en négatif, reporté ou facturé ? : à définir avec le propriétaire ; période non close : refus ; émission par un opérateur non responsable : refus ; **double clic** : une émission ; **reprise après coupure** : voir ci-dessus ; positions de l'application non rapprochées d'un registre externe (T-27 [PARTIEL]) : P7 de la fiche. Qui détient réellement les titres et quel agrément autorise la facturation : questions de conformité, hors recette.
- Preuve de recette : aperçu et avis, comparaison ligne à ligne à K-22, export d'audit, journal d'espèces avant/après.
- Écart à combler (cahier de la cible) : Reproduire

### RC-T-28 · Constat d'encaissement d'un coupon ou d'un remboursement
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-28)
- Préalable : rôle desk (DK-1), client (lit), robot de rappels. CL-F détient 100 titres d'OTA (nominal 10 000, coupon 6 %, échéance 2029-06-30) ; un coupon de 60 000 attendu au 2026-06-30 et un remboursement. **Bouchon : `TC`** : avis de crédit du teneur de compte ou de l'émetteur, pièce justificative fictive `[SIMULÉ-TC]`, montant reçu pouvant différer du montant annoncé.
- Étapes :
  1. Le robot envoie le rappel **J-3** et le **jour** ; le testeur relève les messages.
  2. CL-F ouvre `Échéances`, voit le coupon « attendu ».
  3. `TC` remet l'avis de crédit ; DK-1 ouvre `Encaissements`, saisit pièce, **montant reçu**, date de valeur, et porte l'écriture au journal ; tenter sans pièce, puis une seconde fois pour la même échéance.
  4. Le testeur relève le disponible, l'avis de coupon, l'état du flux.
  5. Répéter avec un montant reçu **différent** (58 000 pour 60 000 annoncés), puis avec un **remboursement**.
- Résultat attendu : (K-37) suivi : « **encaissé** (58 000 reçus) », « **attendu** (13 jours de retard) », « **à venir** » ; bilan : encaissé 60 000 (montant annoncé, **non** le reçu : incohérence n°11, à corriger ou à confirmer : à définir avec le propriétaire), attendu 60 000, à venir 1 060 000, retard maximal 13 jours ; clef du flux « i1|2026-06-30|60000 » ; nature « Coupon + capital » → « remboursement ». L'écriture est **de type « coupon » ou « remboursement »**, **unique par clef de flux**, et la **pièce est obligatoire** ; le message « Cette échéance est déjà portée au journal. » apparaît au second essai. Le montant reçu **crédite** la provision ; l'**écart** avec le montant annoncé est gardé. Aucun titre ne bouge. Un avis de coupon peut être émis.
- Écritures et traces attendues : audit « encaissement » (avant/après, montant reçu, écart, date de valeur, pièce) ; écriture d'espèces « coupon » / « remboursement » ; avis ; notification ; témoignage du client si le coupon n'est pas arrivé (flux signalé). Second regard : **l'existant n'en exige pas** : à définir avec le propriétaire.
- Cas limites et refus : sans pièce : refus (message : à définir avec le propriétaire) ; flux déjà porté : refus ; montant reçu > montant annoncé de plus d'un seuil : à définir avec le propriétaire ; **double clic** : un seul crédit ; **échec du partenaire** : aucun avis de crédit : le flux reste « attendu », le retard grandit, le client peut le signaler ; **reprise après coupure** : une écriture sans pièce ne se crée pas. La maison peut-elle attester un paiement qu'elle n'a pas reçu : question de conformité, hors recette.
- Preuve de recette : pièce `[SIMULÉ-TC]`, captures de l'écran d'encaissement et du suivi, export d'audit, journal d'espèces avant/après, comparaison à K-37.
- Écart à combler (cahier de la cible) : Compléter

### RC-T-29 · Ordre de transfert de titres et clôture de compte
- Source : `docs/transmission/existant/services-4-transactions.md` (fiche T-29)
- Préalable : rôle desk (DK-1), client (CL-F signe). Trois cas : transfert **total** vers un autre établissement, **partiel**, **clôture sans position** (CL-A, aucun titre). **Bouchon : `TC`** : le dépositaire ou le teneur de compte exécute le transfert et confirme `[SIMULÉ-TC]`. Cette fiche touche la nature 5 (clôture de compte, C-17) : cité ici car des titres sortent de la maison.
- Étapes :
  1. DK-1 ouvre le dossier de CL-F, prépare l'**ordre de transfert** (total) ; le PDF est produit.
  2. CL-F ouvre `Mon compte`, relit l'ordre, le **signe**.
  3. DK-1 marque « signé », lance le transfert chez `TC` (hors application), puis **confirme** à réception de `[SIMULÉ-TC]`.
  4. Le testeur relève le statut du dossier, les positions, le disponible.
  5. Répéter avec un transfert partiel et une clôture sans position ; essayer l'**abandon** à chaque étape.
- Résultat attendu : statut du dossier **« approuvé » → « en clôture » → « clos »** (transfert **partiel** : statut inchangé) ; étapes de clôture « signé » et « confirmé » datées. À la confirmation : les titres **sortent du journal de titres** ; le **disponible restant** est traité par la clôture : restitution ou transfert (RC-T-20) : règle exacte : à définir avec le propriétaire ; interdiction de clore avec un ordre ouvert, un transfert en cours ou un solde non restitué : à définir avec le propriétaire. Document d'ordre de transfert numéroté.
- Écritures et traces attendues : audit « transfert » et « clôture » (avant/après, étape, acteur) ; mouvement de titres à la confirmation ; avis au client ; document au registre ; notification. **Second regard sur une clôture de compte : à définir avec le propriétaire** (geste irréversible).
- Cas limites et refus : client non signataire ou sous mesure : refus ; ordre signé, jamais confirmé après un délai : à définir avec le propriétaire ; **double clic** : une étape ; **échec du partenaire** : `TC` refuse ou ne répond pas : le dossier reste « en clôture », les titres restent dans la maison ; abandon : retour à « approuvé » avec trace ; **reprise après coupure** : jamais « clos » avec des titres encore au journal. Responsabilités et délai du transfert avec le teneur de compte : question de conformité, hors recette.
- Preuve de recette : PDF de l'ordre signé, pièce `[SIMULÉ-TC]`, statuts avant/après, journal de titres avant/après, export d'audit.
- Écart à combler (cahier de la cible) : Compléter

---

## Parcours de bout en bout

Chaque parcours enchaîne des fiches déjà recettées : il vérifie que **l'argent, les titres et les écritures se rejoignent**. Un parcours n'est conforme que si, à la fin, **les trois journaux (audit, espèces, titres) racontent la même histoire** et que la somme des mouvements d'un client retombe sur son solde (K-33). Chaque parcours se joue deux fois : une fois sans panne, une fois avec une coupure et une reprise à l'étape indiquée.

### RC-PARCOURS-1 · Acheter un titre coté, de la déclaration de l'ordre au règlement
- Préalable : CL-B (provision 2 000 000, sous-compte titres ouvert), CL-A (sans provision). Action cotée à 5 100, obligation cotée (K-08). Barème fictif K-20. Bouchons : `SB` (lot et exécution), `TC` (règlement-livraison), `BQ` (virement de CL-A) ; notification : tous marqués `[SIMULÉ-xx]`.
- Étapes :
  1. CL-B déclare l'achat de 20 actions et d'une obligation (1 000 000 à 98,5) ; relève les estimations (RC-T-01).
  2. CL-B signe au code du compte ; l'ordre est couvert, la somme réservée (RC-T-02).
  3. CL-A fait de même sans provision : signature non couverte ; CL-A vire (`BQ`, RC-T-18) ; DK-1 rattache le crédit.
  4. DK-1 remet le lot à `SB`, passe « transmise » ; `SB` exécute ; DK-1 saisit prix et quantité ; « servie » (RC-T-05).
  5. À la date de valeur, `TC` confirme le règlement-livraison ; DK-1 passe « réglée ».
  6. Les deux clients lisent avis et positions.
- Résultat attendu : états **« reçue » → « confirmée » → « transmise » → « servie » → « réglée »**, un seul état à la fois. Obligation : 100 titres, décaissement 1 012 616,44, TRI 6,6401 % (K-08) ; action : principal 102 000, **Frais 1 000, total 103 000** (K-21). À « réglée » : **un** débit d'espèces par ordre égal au total du récapitulatif, **libération de la réserve de CL-B** (la somme réservée devient la somme débitée, jamais les deux : à vérifier contre l'hypothèse de double déduction de K-33), **entrée des titres** au journal de titres ; avis d'opéré.
- Écritures et traces attendues : audit de signature, de chaque transition, d'exécution, de règlement ; deux notifications par signature (e-mail, WhatsApp) ; mouvements d'espèces et de titres cohérents avec le récapitulatif ; trace de la remise du lot et de l'accusé `[SIMULÉ-SB]`.
- Cas limites et refus : prix servi au-dessus du plafond signé : refusé (servi à 101, K-27) ; ordre retiré avant signature ; **coupure du réseau entre « servie » et « réglée »** : reprise sans double écriture ; `SB` renvoie une exécution partielle : à définir avec le propriétaire ; CL-C : transmission refusée tant que le sous-compte n'est pas ouvert.
- Preuve de recette : dossier de bout en bout (captures, trois exports de journaux avant/après, PDF des avis, pièces `[SIMULÉ-SB]`, `[SIMULÉ-TC]`, `[SIMULÉ-BQ]`, tableau de rapprochement avec K-08, K-21, K-27).

### RC-PARCOURS-2 · Souscrire des parts de fonds puis les racheter
- Préalable : CL-B (provision 2 000 000), fonds ouvert au barème fictif K-15, VL 12 345,678. Bouchons : `SG` (centralisation, VL, parts, avis du dépositaire) ; `BQ` pour le virement du produit si repris.
- Étapes :
  1. CL-B souscrit 1 000 000 ; signe (RC-T-13).
  2. DK-1 génère le bordereau, le remet à `SG` ; `SG` confirme 78,64 parts ; DK-1 règle à l'avis du dépositaire.
  3. Le testeur relève l'avis d'allocation et d'opéré, le journal de parts.
  4. CL-B demande le rachat de 40 parts (RC-T-14) ; mêmes étapes ; le produit est crédité.
  5. CL-B demande la reprise du produit (RC-T-20) ; DK-1 paie ; `BQ` confirme.
- Résultat attendu : souscription : **net 970 873,53, Frais 29 126,47 à l'estimation** ; **parts 78,64, principal 970 864,12, Frais 29 126,28, total 1 000 000** au récapitulatif (K-15, K-25 ; écart 0,19 XAF toléré ou unifié : à définir avec le propriétaire). Rachat de 40 parts : **principal 493 827,12, Frais 7 407,27, total −486 419,85**, produit **486 420** (K-25) ; parts restantes 38,64. Le client lit, à chaque étape, **une seule ligne « Frais »** ; aucune décomposition. Solde final de CL-B = solde initial − 1 000 000 + 486 419,85 (ou 486 420 selon l'arrondi retenu : à définir avec le propriétaire) − reprise éventuelle.
- Écritures et traces attendues : deux jeux d'audit (souscription, rachat) ; deux mouvements d'espèces (débit, crédit) et deux de parts (entrée, sortie) ; avis des deux ordres ; pièces `[SIMULÉ-SG]` (VL, parts, avis du dépositaire) ; restitution `[SIMULÉ-BQ]` ; second regard sur toute modification des conditions du fonds pendant le parcours (RC-T-13).
- Cas limites et refus : VL de centralisation différente de la VL d'estimation : le récapitulatif recalcule et l'écart est expliqué au client (message : à définir avec le propriétaire) ; rachat supérieur aux parts détenues : refus ; **coupure entre « servie » et « réglée »** : aucun crédit de parts sans débit d'espèces ; `SG` rejette le bordereau : « non servie » et réserve libérée.
- Preuve de recette : estimations, récapitulatifs, bordereaux PDF, pièces `[SIMULÉ-SG]`, journaux avant/après, tableau de rapprochement avec K-15 et K-25, recherche négative de la décomposition des frais.

### RC-PARCOURS-3 · Participer à une adjudication d'État
- Préalable : CL-B (provision 2 000 000), CL-A (non couvert), CL-C (sous-compte non ouvert) ; une séance OTA et une séance BTA ; barème fictif K-20 (règle d'adjudication 0,8 %). Bouchons : `SB` (bordereau reçu, résultats poussés), `TC` (règlement-livraison), `BQ` (appel de fonds de CL-A).
- Étapes :
  1. Séance à venir : CL-B exprime un « appétit » ; la séance s'ouvre : CL-B passe une **prise ferme** de plafond 1 018 000 et signe (RC-T-07) ; idem BTA 10 000 000.
  2. DK-1 génère le **bordereau** et le remet à `SB` ; ordres « transmise » ; CL-C reste « confirmée » (RC-T-08).
  3. `SB` pousse les résultats : prix servi 98, allocation 37 % pour un ordre, 100 % pour un autre, non servi pour un troisième (prix 101) ; DK-1 saisit (RC-T-09).
  4. Avis d'allocation et de non-allocation partent ; au règlement `TC` confirme ; ordres « réglée ».
- Résultat attendu : **OTA** : décaissement 1 007 616,44, **Frais 8 061, total 1 015 677,44** ; **BTA** : 10 bons, **Frais 78 888, total 9 939 860,22** (K-03, K-05, K-21). Allocation 37 % de 100 titres → **37 titres servis** (K-30) ; ordre servi à 101 : coût 1 037 616,44 au-dessus du plafond **1 018 000** → **« non servie »**, réserve libérée, avis de non-allocation (K-27). États comme RC-T-09 ; mouvement d'espèces **proportionnel aux titres servis**, entrée des titres servis, avis d'opéré.
- Écritures et traces attendues : audit d'exécution par ordre (prix, quantité servie, pourcentage) ; audit de règlement ; mouvements d'espèces et de titres ; trace de la remise du bordereau `[SIMULÉ-SB]` et des résultats.
- Cas limites et refus : séance clôturée avant la signature ; CL-A non couvert : appel de fonds avant le règlement ; allocation 0 % : non-allocation ; résultat saisi deux fois : refus ou idempotence ; **coupure en milieu de saisie en masse** : reprise sans doublon d'avis ; `SB` ne remet pas les résultats : les ordres restent « transmise ».
- Preuve de recette : bordereau, pièces `[SIMULÉ-SB]`, tableau des résultats rapproché de K-27 et K-30, journaux avant/après, avis, export d'audit par ordre.

### RC-PARCOURS-4 · Conclure un échange sur la Place de marché
- Préalable : CL-F (vendeur, OTA 100 titres, nominal 10 000), CL-B (acheteur, provision 2 000 000), DK-1, DIR ; interrupteur de la Place posé ; fourchette et réglages posés par DIR (valeurs de recette non écrites ici) ; horloge pilotable. Bouchons : `TC` (blocage et livraison des titres), `BQ` (blocage des fonds, séquestre si allumé).
- Étapes :
  1. CL-F **dépose** l'annonce, publiée immédiatement (RC-T-24) ; DK-1 la relit après coup.
  2. CL-B répond, **négocie** par tours (RC-T-25), l'un des tours est accepté : l'**accord de principe** naît (72 heures).
  3. DK-1 **convient des frais** de chaque partie dans la fourchette (RC-T-26) ; chaque partie lit sa propre ligne « Frais ».
  4. CL-F puis CL-B **signent** le contrat au code du compte.
  5. DK-1 constate le **blocage des fonds** et le **blocage des titres** (`[SIMULÉ-BQ]`, `[SIMULÉ-TC]`), puis le **règlement** avec la confirmation de livraison.
  6. Les deux clients lisent l'avis et les positions.
- Résultat attendu : annonce « publiée » → accord « accord de principe » → « signé » → « bloqué » → « réglé » ; valeur de l'accord (inventée, formule du domaine) = 100 × 10 000 × 98 / 100 = **980 000 XAF** ; à « réglé » : débit de l'acheteur, crédit du vendeur, **100 titres** du vendeur à l'acheteur, **ensemble ou pas du tout** ; la quantité retenue par l'accord disparaît de l'annonce, qui devient « conclue » si elle est épuisée. Chaque partie ne lit **que sa ligne « Frais »**, jamais celle de l'autre ni leur décomposition.
- Écritures et traces attendues : audit de chaque tour, de l'accord, des frais convenus (motif, dérogation éventuelle), des signatures, des blocages, du règlement ; références des teneurs et de la banque ; mouvements d'espèces et de titres ; notifications aux deux parties.
- Cas limites et refus : tour expiré à 48 h ; accord non signé à 72 h (« Les 72 heures sont écoulées : l'accord est tombé. ») ; frais hors fourchette sans dérogation (message cité en RC-T-26) ; fonds ou titres absents au blocage : « échec », libération ; annulation avant règlement ; **coupure** après le blocage : reprise sans double blocage ; partenaires muets : « bloqué » reste « bloqué » ; modération de sa propre annonce par le desk : refusée.
- Preuve de recette : dossier de bout en bout (captures, export d'audit complet de l'annonce à l'accord, contrat signé, pièces `[SIMULÉ-TC]`, `[SIMULÉ-BQ]`, trois journaux avant/après).

### RC-PARCOURS-5 · Alimenter sa provision par mobile money puis la reprendre
- Préalable : CL-A (provision 0, dossier approuvé, compte bancaire déclaré à l'ouverture), tuile « mobile money » ouverte pour le Cameroun. Bouchons : `MM` (Orange, MTN) et `BQ` (virement sortant).
- Étapes :
  1. CL-A demande un versement de 1 500 XAF par Orange Money ; valide sur le téléphone simulé ; `MM` renvoie « réglé » **deux fois** (RC-T-19).
  2. Le testeur relève provision, disponible, avis.
  3. Même geste par MTN MoMo avec `MM` en « refusé », puis en « expiré » suivi d'un « réglé » tardif.
  4. CL-A demande la **reprise** de son disponible (RC-T-20) ; DK-1 paie ; `BQ` confirme le virement sortant.
  5. Le testeur relève le solde final.
- Résultat attendu : versement 1 : **un seul crédit de 1 500** malgré le double avis ; **Frais : 0 FCFA** (une ligne) ; versement « refusé » : aucun crédit ; versement « expiré » puis « réglé » tardif : **crédité** (DEC-026). Disponible final avant reprise = 1 500 + montant du versement tardif. Reprise : disponible recalculé au paiement, avis de versement, **solde à zéro** après paiement ; virement joué par `BQ` vers le compte déclaré **et vers lui seul**.
- Écritures et traces attendues : une ligne de demande par versement avec ses transitions (audit) ; deux mouvements « provision » ; un mouvement « restitution » ; avis reçus conservés avec leur signature vérifiée ; notifications ; lien entre mouvement et demande ou virement.
- Cas limites et refus : numéro invalide (message de RC-T-19) ; avis à signature fausse : refusé et tracé, aucune écriture ; `MM` sans réponse : la demande reste « en attente », aucun crédit ; reprise avec un disponible à zéro : « Rien à verser : votre disponible est à zéro, ou il attend le règlement d'un ordre en cours. » ; deuxième demande ouverte : refus ; **coupure** après paiement du desk avant confirmation de `BQ` : l'écriture n'est pas définitive : à définir avec le propriétaire.
- Preuve de recette : journal des échanges `[SIMULÉ-MM]` et `[SIMULÉ-BQ]`, captures, trois exports, avis PDF, comparaison à K-38 et K-33.

### RC-PARCOURS-6 · Épargne programmée avec prélèvement
- Préalable : CL-B avec compte bancaire déclaré et e-mail ; fonds destination ; horloge pilotable ; échéance du 2026-12-15 pour le mandat. Bouchons : `BQ` (fichier de remise, réponses), `SG` (souscription), notification.
- Étapes :
  1. CL-B signe un **mandat de prélèvement** de 100 000, jour 15 ; dépose la copie ; DK-1 la valide (RC-T-22).
  2. CL-B met en place l'**épargne programmée** (instruction signée, jour 15, destination) (RC-T-16).
  3. L'horloge avance au jour du préavis (2026-12-10) : préavis ; DK-1 prépare l'échéance (RC-T-23), remet le fichier à `BQ`.
  4. `BQ` répond « encaissé » : provision créditée ; au jour dû, le robot crée l'ordre de souscription « confirmée », couvert par la provision ; DK-1 le mène à « réglée » avec `SG` (RC-T-13).
  5. Mois suivant : `BQ` répond « rejeté, provision insuffisante » ; puis le mois d'après encore : mandat arrêté.
- Résultat attendu : **jour de tirage = 15 − 5 = 10** (K-36), préavis **2026-12-10**, **1 tirage à prélever** le 2026-12-15, fichier avec montants arrondis au franc, référence « RP-2612-15 » ; premier versement d'un plan de jour 5 créé le 2026-12-13 = **2027-01-05** (K-35) ; **un mois refusé est sauté** (prochaine 2027-01-15), **deux mois de suite refusés arrêtent le mandat** (le client lit « arrêté ») ; l'ordre mensuel naît sans signature du jour ; les frais du fonds se lisent en **une** ligne. Écritures cohérentes : crédit 100 000, débit de la souscription, entrée de parts ; aucun prélèvement avant validation de la copie.
- Écritures et traces attendues : audit du mandat, du plan, de l'échéance, de la remise, de l'encaissement, du rejet, de l'arrêt ; occurrences « annoncée → exécutée » ; mouvements d'espèces et de parts ; notifications de préavis et d'avis ; trace de la remise `[SIMULÉ-BQ]`.
- Cas limites et refus : mandat non actif : plan refusé ; double passage du robot : une seule occurrence ; remise complémentaire le même jour : refusée ; `BQ` sans réponse : « sans nouvelle » à 10 jours ; **coupure du robot** : rattrapage sans doublon ; jour 29 à 31 sur le mandat : refusé.
- Preuve de recette : mandat et copie de test, fichier de remise `[SIMULÉ-BQ]`, captures des préavis, journaux avant/après, tableau de rapprochement avec K-31, K-35, K-36.

---

## Ce que la recette ne peut pas prouver sans le partenaire réel

La recette avec bouchons prouve que **la plateforme réagit correctement à des réponses attendues**. Elle ne prouve rien de ce qui dépend du comportement réel de ces tiers ; chacun de ces points demande une **recette d'acceptation avec le partenaire réel**, à planifier avec lui :

1. **Banque partenaire (à choisir) :** le format réel du relevé et son rapprochement (RC-T-18) ; l'exécution réelle d'un virement sortant et ses rejets (RC-T-20) ; l'acceptation d'un fichier de remise de prélèvement, ses délais, ses codes de rejet, et l'opposabilité du mandat à la banque du client (RC-T-22, RC-T-23) ; la ségrégation des fonds des clients et le titulaire du compte de règlement ; le blocage des fonds d'un échange (RC-T-26). Le choix de la banque est lui-même [INCONNU].
2. **Orange et MTN (API) :** le schéma réel des avis, leur signature, leurs délais, leur ordre d'arrivée, les cas de doublon et de retard, les codes de refus et d'expiration, les plafonds de l'opérateur, la disponibilité par pays (aujourd'hui Cameroun seul, les cinq autres pays [HYPOTHÈSE]) ; le choix de l'agrégateur ou le contrat direct ; les frais réels (RC-T-19). **La recette du service « Rendre réel » ne sera pas close sans essais en bac à sable puis en production avec chaque opérateur.**
3. **Société de bourse partenaire (lots manuels) :** que le lot remis est lisible et accepté, que l'ordre atteint réellement le marché, les exécutions partielles, les refus de ligne, la remise des résultats d'adjudication dans un format exploitable, le délai réel de règlement-livraison (T+3) (RC-T-05, RC-T-07 à RC-T-09, RC-T-12). **Le format, la fréquence et la préparation des lots sont [INCONNU]** (question 5 du cahier) ; sans eux, le bouchon `SB` simule une interface qui n'est pas encore connue.
4. **Sociétés de gestion (lots manuels) :** la réception du bordereau de centralisation, la VL de centralisation réelle, les parts confirmées, l'avis du dépositaire et le délai de règlement du rachat (RC-T-13, RC-T-14, RC-T-17, RC-T-21, RC-T-15).
5. **Teneurs de compte et dépositaire :** que les titres inscrits au nom du client existent réellement et qu'ils concordent avec les positions de la plateforme (aujourd'hui non rapprochées d'un registre externe) ; les blocages et livraisons d'un échange de gré à gré ; les crédits de coupons et de remboursements ; les transferts et clôtures (RC-T-26 à RC-T-29, RC-T-24).
6. **Notifications (WhatsApp, e-mail) :** l'envoi réel des avis, des PDF et des préavis ; l'état de ces canaux en production est [INCONNU] (WhatsApp non configuré le 10 décembre selon la documentation interne).
7. **Régulateur et conformité :** la valeur probante d'une signature par code, la qualification des activités (réception-transmission, appariement, arrangeur, tenue de comptes espèces, collecte par portefeuille mobile, débit de comptes), l'agrément COSUMAF et le texte juridique de la Place sont des **questions que la recette ne tranche pas** : elle vérifie seulement que les textes validés par la conformité sont en place avant l'ouverture.
8. **Volumes, heures de service, tenue en charge, localisation des données, migration des données existantes :** [INCONNU] (bloc 4 de l'entretien) ; la recette n'en dit rien.

**Ordre de recette recommandé :** d'abord les fiches sans partenaire (RC-T-01 à RC-T-04, RC-T-10, RC-T-21, RC-T-24, RC-T-25), puis les parcours avec bouchons (RC-PARCOURS-1 à 6), puis les recettes d'acceptation partenaire par partenaire, dans l'ordre où leurs contrats seront signés. Un service marqué « Compléter » ou « Rendre réel » ne se déclare livré qu'après son recette partenaire ; avant cela, il est livré **« avec bouchon »**, et le procès-verbal le dit en toutes lettres.
