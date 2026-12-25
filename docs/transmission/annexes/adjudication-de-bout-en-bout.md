# L'adjudication de bout en bout : le parcours de l'argent, les rôles, les opérations à construire

> **Annexe du dossier de transmission**, rédigée le 25 décembre 2026 pour comprendre le service avant de l'implémenter. Elle suit un ordre d'adjudication (OTA ou BTA) de l'annonce de la séance jusqu'au remboursement, et dit à chaque étape **qui fait quoi, où est l'argent, où sont les titres, ce que la plateforme doit écrire**. Les services concernés sont T-07, T-08 et T-09 (`../existant/services-4-transactions.md`), avec I-06 et I-07 pour l'information et T-10 pour le sondage ; leurs fiches de recette sont RC-T-07, RC-T-08, RC-T-09 (`../recette/transactions.md`).
>
> **Comment lire les marques.** **[IMPLÉMENTÉ]** : lu dans le code du prototype ou dans ses textes d'aide. **[DÉCIDÉ]** : dit par le propriétaire. **[CIBLE]** : exigence de la refonte déjà écrite dans le dossier. **[INCONNU]** : le dossier ne le sait pas ; chaque inconnue est reprise en section 10 avec la question à poser. **[CALCULÉ]** : calcul de l'auteur à partir d'un calcul du dossier, non exécuté dans le prototype. Rien ici ne tient lieu d'avis juridique ou de conformité. Ce que la maison perçoit d'un partenaire ou d'un émetteur n'est pas décrit : « existe, voir fichier séparé confidentiel ».

> **Mise à jour du 26 décembre 2026.** Cette annexe décrit le service **tel que le prototype le fait**, avec la maison pour seule intermédiaire. La cible n'est plus celle-là : plusieurs sociétés de bourse publieront leurs annonces sur une place de marché (DEC-134 à DEC-138). Voir `procedure-adjudication-sgi.md`. Les sections 3 à 7 restent valables pour les annonces **de la maison pour compte propre**.

Retour à l'[index](../README.md).

## 1. En une page

Une **adjudication** est la vente aux enchères par un Trésor d'un titre public : un **BTA** (bon du Trésor, court, vendu avec un taux de précompte) ou une **OTA** (obligation du Trésor, plus longue, avec un coupon). Pour le client de Guichet, le service est : *dire à quel prix il veut des titres, signer, et recevoir les titres servis à la séance, contre le règlement de ce qui lui est servi.*

La plateforme **ne tient pas la séance** et **ne parle pas au Trésor** : la séance est tenue par la BEAC (donnée de marché lue), les ordres y sont déposés par un **SVT** (la banque agréée qui dépose les ordres à l'adjudication du Trésor, glossaire de l'aide), et, selon le propriétaire, l'acheminement et les résultats passent à la main, par lot, par une **société de bourse partenaire** [DÉCIDÉ]. La plateforme **prépare, contrôle, signe, groupe, enregistre le résultat, règle et tient les comptes du client**.

```
 Trésor ──annonce──► BEAC ──communiqué──► DESK (publie la ligne)
                                              │
 CLIENT ◄── ligne, estimation ────────────────┘
   │ 1. appétit (sans engagement) ou prise ferme à plafond
   │ 2. signature (PIN)  ─► ordre « confirmée »  ─► somme réservée / appel de fonds
   ▼
 DESK : bordereau groupé (1 ligne par ordre) ─► « transmise » (irréversible)
   │ lot, avant l'heure limite
   ▼
 SOCIÉTÉ DE BOURSE PARTENAIRE / SVT ──ordres──► BEAC : SÉANCE (prix ou taux servi, allocation)
   │ résultats, par lot
   ▼
 DESK : saisie prix servi + allocation par ordre ─► « servie » / « non servie » ─► avis au client
   ▼
 Date de valeur : règlement-livraison ─► espèces débitées, titres inscrits ─► « réglée » ─► avis d'opéré
   ▼
 Vie du titre : coupons, remboursement à l'échéance, relevés
```

## 2. Les intervenants et leur rôle

| Intervenant | Rôle dans l'adjudication | Dans le prototype | Marque |
|---|---|---|---|
| **Client** (investisseur) | exprime un appétit, passe et signe une prise ferme à plafond, fournit les fonds, reçoit les titres | saisie, signature par le PIN du compte, avis, relevés | [IMPLÉMENTÉ] |
| **Plateforme Guichet** | publie la ligne, estime, contrôle, fait signer, réserve les fonds, tient le journal d'espèces et de titres, produit les documents, notifie | entièrement dans le code ; aucune transmission automatique à l'extérieur | [IMPLÉMENTÉ] |
| **Desk, opérateur** | confirme, génère le bordereau, remet le lot, saisit les résultats, constate le règlement | gestes manuels, journalisés (`transitionIntent`, `generateBordereauAction`, `applyResultsAction`, `applySettlementAction`) | [IMPLÉMENTÉ] |
| **Desk, responsable (direction)** | fixe le barème des frais, pose les mesures sur un compte, règle les gestes réservés | rôle à deux niveaux | [IMPLÉMENTÉ] |
| **Société de bourse partenaire** | reçoit le lot d'ordres, les achemine, renvoie les résultats de séance (prix ou taux servi, allocation) | **absente du code** ; échange manuel par lot | [DÉCIDÉ] ; format [INCONNU] |
| **SVT** (spécialiste en valeurs du Trésor) | banque agréée qui dépose les ordres à l'adjudication ; un par pays dans la configuration (`SVT_BY_COUNTRY`, `src/lib/config.ts`) ; destinataire du bordereau papier ; le compte-titres nominatif du client y est ouvert à l'approbation du dossier (texte d'aide) | destinataire d'un PDF remis hors application | [IMPLÉMENTÉ] pour le texte ; lien contractuel [INCONNU] |
| **BEAC** | tient la séance d'adjudication pour les Trésors ; publie communiqués et résultats | lue (communiqués, résultats), jamais écrite | [IMPLÉMENTÉ] (lecture) |
| **Trésor** (un par pays) | émetteur : annonce la séance, fixe les conditions, adjuge, rembourse à l'échéance, paie les coupons | donnée lue | [IMPLÉMENTÉ] (lecture) |
| **Teneur de compte, dépositaire** | inscrit les titres au nom du client, confirme le règlement-livraison | **absent** ; le texte dit « inscrits à votre nom au dépositaire » | [INCONNU] qui il est |
| **Banque partenaire** | détient l'argent des clients, reçoit les virements, paie les retraits | à choisir ; le prototype affiche des coordonnées de règlement saisies par le desk (`src/lib/domain/reglement.ts`) | [DÉCIDÉ] ; choix [INCONNU] |
| **Opérateurs mobile money** (Orange, MTN) | alimentent la provision du client, par API | simulé | [DÉCIDÉ] ; réel à construire |
| **Conformité, COSUMAF** | agrément, validation des textes, lutte contre le blanchiment, conservation des preuves | hors code | [INCONNU] (état de l'agrément) |
| **BVMAC** | publie les cours de marché (bulletin) ; ne sert pas à l'adjudication | bulletin ingéré chaque soir | [IMPLÉMENTÉ] |

**Deux sociétés de bourse ?** Le dossier dit que la maison opère sous une licence COSUMAF, **et** que les adjudications sont « poussées par une société de bourse partenaire ». Quel est le rôle exact de chacune, et le partenaire est-il lui-même SVT, ou passe-t-il par un SVT ? [INCONNU] (question 1 de la section 10). Tout le découpage des responsabilités en dépend.

## 3. Le parcours étape par étape

Les états d'un ordre sont : **À traiter** (`recue`) → **Confirmée** (`confirmee`) → **Transmise** (`transmise`, irréversible) → **Servie** ou **Non servie** (`servie`, `non_servie`) → **Réglée** (`reglee`) ; côtés : **Contre-proposition** et **Annulée** (`src/lib/domain/intent.ts`) [IMPLÉMENTÉ]. L'état « transmise » et l'état « réglée » sont les deux passages qui sortent de la maison : on n'en revient pas.

### Étape 0 · La séance est annoncée

- **Qui :** le Trésor et la BEAC annoncent ; le desk ingère.
- **Ce qui se passe :** un communiqué (PDF, photo, courriel, WhatsApp) arrive. Un robot en extrait dates, coupon, nominal, heure limite ; l'opérateur relit une liste de contrôle, fixe le prix, publie. La ligne naît « à venir », puis s'ouvre, puis passe (`allowedIntents` : à venir → appétit, rappel, information ; ouverte → prise ferme, appétit, rappel, information ; passée → information, rappel) [IMPLÉMENTÉ].
- **Argent :** aucun mouvement.
- **À construire :** ingestion des communiqués, statut « à valider », publication versionnée, calendrier (I-06), notification aux clients.

### Étape 1 · Le client sonde ou s'engage

- **Appétit (sans engagement) :** le client dit qu'il serait preneur à tel taux ou prix ; aucune signature, aucune réserve, aucun engagement. Le desk lit l'**échelle de la demande** de la séance, et peut poser une question (sondage d'avant séance, T-10) [IMPLÉMENTÉ].
- **Prise ferme :** le client choisit un montant et un **prix limite** (OTA) ou un taux (BTA). La plateforme calcule l'estimation (voir section 6), **fige un plafond** (la dépense maximale), et exige : dossier approuvé, compte-titres ouvert chez le SVT, plafond du compte respecté, limite d'indivision de 25 M XAF pour un compte à plusieurs mains [IMPLÉMENTÉ] (RC-T-07).
- **Argent :** aucun mouvement. Le client lit une seule ligne « Frais ».
- **Le taux d'un BTA s'adjuge, il ne se promet pas** : le chiffre est toujours accompagné du conditionnel (DEC-029).

### Étape 2 · Le client signe ; l'argent est réservé ou attendu

- **Qui :** le client, avec le code personnel (PIN à six chiffres du compte), vérifié côté serveur (DEC-072). Le PDF « bulletin d'ordre » part par e-mail et par WhatsApp.
- **Effet :** la signature **fait passer l'ordre de « reçue » à « confirmée »** : le desk ne valide pas un ordre signé, il constate (DEC-074).
- **Argent, deux cas :**
  - **Cas A, provision suffisante.** La somme du plafond est **réservée** : le disponible baisse, **aucune ligne n'est écrite au journal d'espèces** (réservée, pas débitée). Message : « rien à virer » (K-33, RC-T-02).
  - **Cas B, provision absente ou insuffisante.** Aucune réserve (couverture partielle = non couvert, tout ou rien) ; l'ordre attend le règlement par **appel de fonds** (PDF avec les coordonnées de règlement) ; le client choisit son moyen de règlement, le virement après signature compris : la provision n'est jamais obligatoire (DEC-056).
- **Fonds d'entrée dans la provision :** virement (rattaché à la main par le desk depuis un relevé collé, avec une référence personnelle stable : RC-T-18) ou mobile money (simulé aujourd'hui : RC-T-19, à rendre réel) [IMPLÉMENTÉ] / [CIBLE].
- **À construire :** signature, plafond, réserve, grand livre d'espèces avec clé d'idempotence, génération du bulletin et de l'appel de fonds, canaux d'envoi.

### Étape 3 · Le desk groupe et transmet (T-08)

- **Qui :** l'opérateur, avant l'**heure limite** de la séance.
- **Ce qui se passe :** il génère le **bordereau de soumission** : un PDF groupé, une ligne par ordre ferme ou cession « confirmée » de la séance, avec une annexe par client et le compte du teneur de chacun. Ces ordres passent à **« transmise »**, **irréversible** : le prix retenu et le montant servi ne dépendent plus de la maison. L'appétit n'est pas transmis [IMPLÉMENTÉ].
- **Puis, hors application :** le desk remet le lot à la société de bourse partenaire ou au SVT. **La remise n'est pas dans le code** [IMPLÉMENTÉ] / [DÉCIDÉ : manuelle, par lot].
- **Argent :** aucun mouvement ; la réserve reste posée.
- **Écarts du prototype à ne pas reproduire :** un ordre dont le sous-compte n'est pas ouvert est tout de même transmis par le lot (point P5) ; la génération du bordereau n'est pas auditée (DK-29). **Attendu de la cible :** filtrer ces ordres, auditer chaque transition, et **ne jamais laisser des ordres « transmise » sans bordereau** si la génération est interrompue.
- **À construire :** génération du lot (format [INCONNU]), exclusions, trace de la remise et de l'accusé du partenaire, reprise après échec.

### Étape 4 · La séance (hors plateforme)

- **Qui :** le SVT dépose les ordres à la BEAC ; la BEAC tient la séance pour le Trésor ; le Trésor retient des soumissions (prix ou taux, quantités).
- **La plateforme n'agit pas.** Elle attend le résultat. **Comment la BEAC fixe le prix servi et répartit l'allocation** (prix unique ou prix demandés, soumissions concurrentielles et non concurrentielles, quota par SVT) **n'est pas décrit dans le dossier** : [INCONNU] (question 3).

### Étape 5 · Les résultats entrent (T-09)

- **Qui :** la société de bourse partenaire remet les résultats ; le desk les saisit, ou accepte la proposition rapprochée d'un communiqué (extraction, `src/lib/results/depouillement.ts`) [IMPLÉMENTÉ].
- **Ce qui se saisit, par ligne :** le **prix** (OTA) ou le **taux** (BTA) servi, et le **pourcentage d'allocation** de chaque ordre.
- **Ce que la plateforme calcule :** quantité servie = plancher (quantité demandée × allocation / 100) ; coût au prix servi ; **comparaison au plafond signé** : si le coût dépasse le plafond (plus un franc de tolérance), l'ordre devient **« non servie »** et est signalé au desk (K-27, K-30). Exemple dossier : plafond 1 018 000, servi à 98 → coût 1 007 616,44, servi ; servi à 101 → 1 037 616,44, **non servi**.
- **États :** « transmise » → « servie » ou « non servie ». La ligne passe à « résultats ».
- **Avis au client :** avis d'allocation (titres servis, prix) ou de **non-allocation** ; la réserve est libérée pour un ordre non servi.
- **Argent :** **toujours aucun mouvement** à ce stade : on a seulement fixé ce qui sera réglé.
- **Écarts du prototype :** la saisie est entièrement humaine ; l'écriture de la ligne se fait sans verrou de version (DM-27) ; aucun second regard sur une opération en masse. **Attendu de la cible :** verrou, second regard à définir avec le propriétaire, **idempotence** (rejouer un dépouillement ne double ni avis ni mouvement).

### Étape 6 · Le règlement-livraison (T-09, suite)

- **Date de valeur :** celle de la ligne (`settleOn`). C'est le **jour où l'argent et les titres changent de main**.
- **Qui :** le desk constate, après la confirmation du teneur de compte ou du dépositaire (`applySettlementAction`) [IMPLÉMENTÉ : constat manuel] ; **la confirmation externe n'est branchée à rien** [INCONNU] (questions 4 et 5).
- **Écritures attendues pour chaque ordre servi** (la cible l'exige, le prototype ne le fait que par une des trois voies, point P3) :

| Quoi | Écriture | Sens |
|---|---|---|
| Espèces, titres servis × prix servi, plus coupon couru pour une OTA | mouvement d'espèces **débit** au journal d'espèces du client | l'argent sort de la provision |
| Frais (barème de la maison, une ligne pour le client) | inclus dans le débit ; **une seule ligne « Frais »** côté client | |
| Réserve posée à la signature | **libérée** (en totalité, puis le débit réel s'applique) | |
| Titres | **entrée** au journal de titres du client, au prix de revient | les titres sont à lui |
| Appel de fonds ou virement | si le client règle par virement, le crédit de la provision précède le débit (rapprochement du relevé) | |
| Avis d'opéré | document envoyé ; relevé mis à jour | |

- **Où est l'argent à ce moment, vu de l'extérieur :** le débit du journal d'espèces est une **écriture de la maison** ; le **mouvement réel** de fonds entre la banque des clients et la contrepartie du règlement (SVT ou BEAC) **est un autre fait**, qui doit être rapproché. Aujourd'hui rien ne le fait de façon automatique (DM-38). **Le rapprochement bancaire sur relevé importé est une exigence de la cible** (E-17).
- **État final :** « réglée » : l'ordre est clos.

### Étape 7 · La vie du titre

- **OTA :** avis de coupon à J-3 et J, **crédit d'espèces** à chaque coupon, **remboursement du nominal** à l'échéance (crédit d'espèces, sortie des titres). **BTA :** pas de coupon ; le gain est la différence entre le prix précompté payé et le nominal remboursé (K-05).
- **Cours :** le bulletin BVMAC chaque soir valorise la position quand une cotation existe.
- **Argent :** les crédits passent par le journal d'espèces ; le client peut les laisser en provision ou demander une restitution (K-33).
- **À construire :** calendrier des flux, avis, crédits idempotents, relevé de position (K-39).

### Étape 8 · Les cas qui ne suivent pas la route

| Cas | Ce qui doit se passer |
|---|---|
| Client sous mesure (restriction, gel) | l'ordre n'est pas transmis ; décision de la direction |
| Sous-compte non ouvert | ordre accepté mais **non transmissible** ; reste « confirmée », signalé au desk |
| Signature après clôture de séance | refus ; l'ordre ne se signe plus |
| Retrait avant signature | permis ; après transmission : impossible |
| Allocation à 0 % ou plafond dépassé | « non servie », réserve libérée, avis, aucun mouvement d'espèces |
| Allocation partielle | seule la part servie est réglée ; l'excédent de réserve est libéré |
| Le partenaire n'envoie pas les résultats | les ordres restent « transmise » ; aucune écriture ; relance |
| Le partenaire refuse le lot | les ordres restent « transmise » (irréversible) : **procédure de reprise à définir** |
| Résultat corrigé après règlement | **annulation de l'écriture à définir** |
| Le client n'a pas de provision au jour de valeur | appel de fonds ; règlement en attente ; délai et pénalités [INCONNU] |
| Coupure pendant une saisie en masse | jamais une ligne « résultats » sans ordres servis, ni un ordre « servie » sans prix |
| Double clic, rejeu, double avis | un seul ordre, un seul bordereau, un seul débit |

## 4. Le parcours de l'argent, de bout en bout

> **Deux modèles coexistent dans le dossier, et le propriétaire n'a pas dit lequel est la cible pour l'adjudication.** C'est la décision d'architecture la plus lourde de ce service. Les deux sont décrits ; la section 10 pose la question.

### Modèle A, celui que dit l'aide du prototype : l'argent va du client au SVT

Le texte « Ce que Guichet ne fait jamais » dit : « il n'exécute pas d'ordre et ne touche pas à l'argent : le règlement se fait par virement au SVT, sur appel de fonds ». Dans ce modèle :

1. Le client signe ; la plateforme émet un **appel de fonds** ;
2. le client **vire à l'adresse indiquée** (le SVT ou son teneur de compte) ;
3. le SVT livre les titres au compte-titres nominatif du client à la date de valeur ;
4. la plateforme **constate** et informe. Aucun argent de client ne passe par un compte de la maison.

*Conséquence IT :* pas de provision obligatoire, pas de rapprochement bancaire interne ; mais il faut **savoir que le SVT a bien reçu et livré** (confirmation externe), et les coupons et remboursements sont versés **par le teneur de compte au client**, pas par la maison.

### Modèle B, celui que le code fait en pratique : la provision du client, chez la maison

Le prototype tient un **journal d'espèces par client** (`client_cash`) : un solde, une part affectée à des ordres ouverts, une réserve pour les ordres couverts, un disponible (K-33). La provision est alimentée par virement sur le **compte de règlement de la maison** ou par mobile money, la signature d'un ordre couvert **réserve** la somme, le règlement **débite**, les coupons et le remboursement **créditent**. C'est ce modèle que le propriétaire confirme pour la cible : « une banque partenaire, à choisir, détient l'argent des clients » [DÉCIDÉ].

```
 CLIENT ──virement / mobile money──► BANQUE PARTENAIRE (compte clients)      [argent réel]
                                      │ rapprochement (relevé importé)
                                      ▼
                         JOURNAL D'ESPÈCES DU CLIENT  (grand livre de la plateforme)
                           solde = entrées − sorties
                           affecté + réserve ─► disponible
                                      │ ordre signé et couvert : RÉSERVE (pas de ligne)
                                      │ date de valeur : DÉBIT (titres servis × prix + couru + Frais)
                                      ▼
 BANQUE PARTENAIRE ──paiement du règlement──► SVT / dépositaire / BEAC       [argent réel]
                                      ▲
 Trésor ──coupons, remboursement──► teneur de compte ──► BANQUE ──► CRÉDIT du journal du client
```

*Conséquence IT :* le **grand livre d'espèces est un système de vérité comptable** qui doit rester égal à la banque. Il faut : écritures **en ajout seul** avec **clé d'idempotence** ; **rapprochement quotidien** entre le relevé de la banque et la somme des soldes clients ; **séparation des fonds clients** de ceux de la maison ; contrôle quand deux ordres couverts se partagent une même provision. L'argent réel et ses écritures sont **deux choses** à tenir ensemble : une erreur de l'un sans l'autre est un incident.

### Dans les deux modèles : ce que le client voit

Une **seule ligne « Frais »** par transaction (estimation, récapitulatif, avis, annexe), jamais sa destination ni sa décomposition (DEC-045, DEC-049, DEC-050).

## 5. Qui détient quoi, à chaque instant (modèle B)

| Moment | Argent du client | Titres | Écriture plateforme |
|---|---|---|---|
| Provision alimentée | en banque ; crédité au journal après rapprochement | — | « provision » (+) |
| Ordre signé, couvert | en banque ; **réservé** (indisponible) | — | réserve, **pas de ligne** |
| Ordre signé, non couvert | chez le client | — | aucune ; appel de fonds émis |
| Ordre transmis | idem | — | état « transmise » |
| Résultat « servie » | idem ; part non servie de la réserve **libérée** | — | allocation, prix, quantité servie |
| Règlement (date de valeur) | **sort** de la banque vers la contrepartie | **inscrits** au nom du client | débit d'espèces, entrée de titres, état « réglée » |
| Coupon | **entre** en banque | — | crédit d'espèces |
| Échéance | **entre** en banque (nominal) | **sortent** | crédit d'espèces, sortie de titres |

## 6. Les calculs qui portent l'argent

Tous sont dans `src/lib/finance.ts` et `src/lib/domain/` (référence du dossier : `../existant/calculs.md`). Les exemples sont **exécutés** dans le prototype, sauf mention [CALCULÉ].

**OTA (K-03).** Nominal 10 000, coupon 6 %, règlement 2026-12-15, échéance 2029-06-30, dernier coupon 2026-06-30, montant 1 000 000 à 98 % du nominal : **100 titres** (plancher du montant divisé par le nominal), 168 jours courus, couru 27 616,44, prix par titre 9 800, **décaissement 1 007 616,44** (prix plus couru), gain 172 383,56, TRI 6,8629 %.

**Frais (K-20, K-21).** Règle « adjudication » du barème de la maison, 0,8 %, appliquée au décaissement : **Frais 8 061**, **total à payer 1 015 677,44** (exemple fictif du dossier).

**Plafond (K-27).** Plafond proposé = coût au prix limite, arrondi au millier supérieur : prix limite 99 → coût 1 017 616,44 → **plafond 1 018 000**. À la signature, la somme réservée est le plafond ; le **coût servi** est ensuite comparé à lui.

**BTA (K-05).** Nominal 1 000 000, 91 jours, précompte 5,5 % : prix en part du nominal 0,98609722 ; 10 bons → décaissement 9 860 972,22, remboursement 10 000 000, gain 139 027,78, rendement linéaire 5,6550 %. Frais 78 888, total 9 939 860,22.

**Allocation (K-30).** Quantité servie = plancher (demandée × pourcentage servi / 100) : 37 % de 100 titres → **37 titres**.

**Exemple de bout en bout, ordre partiellement servi** [CALCULÉ à partir de K-03 et K-21, non exécuté] : l'ordre OTA ci-dessus est servi à 98 pour 37 % ; 37 titres ; prix 362 600 ; couru 37 × 276,1644 ≈ 10 218,08 ; décaissement ≈ 372 818,08 ; Frais 0,8 % ≈ 2 983 ; **total ≈ 375 801,08** à débiter. La réserve de 1 018 000 est **libérée pour la différence**. À vérifier contre le code avant de s'y fier : l'arrondi du couru sur une quantité servie, et si les Frais portent sur la part servie, sont à confirmer par un essai (voir RC-T-09).

**Incohérences connues à trancher avant de coder** (dossier, `calculs.md`) : trois rendements différents pour un même bon à 6 % (6,177 / 6,322 / 6,091 %), deux TRI voisins pour une même OTA (6,8629 / 6,8552) ; le « Total à décaisser » du formulaire n'inclut pas les Frais du barème ; la double déduction possible réserve plus affecté pour un même ordre (K-33). Le propriétaire dit lequel est juste (EF-02 du cahier des charges).

## 7. Les opérations à construire (vue IT)

| # | Module | Ce qu'il fait | Entrées | Sorties | Contrôles essentiels |
|---|---|---|---|---|---|
| 1 | **Ingestion de la séance** | lit communiqués et calendriers, propose une ligne à valider | PDF, e-mail, classeur, saisie | ligne « à valider », publiée, versionnée | second regard sur la publication ; aucune publication sans validation |
| 2 | **Ligne et calendrier** | état à venir / ouverte / passée, heure limite | ligne | calendrier, notifications | horodatage fiable ; fuseau horaire |
| 3 | **Estimation** | OTA, BTA, couru, plafond, Frais | ligne, montant, prix limite | estimation, plafond | un seul module de calcul (EF-03) ; tests sur K-03, K-05, K-27 |
| 4 | **Prise d'ordre et contrôles** | appétit, prise ferme, éligibilité | client, ligne | ordre « à traiter » | dossier approuvé, compte-titres, plafond du compte, indivision, mesures, double clic |
| 5 | **Signature** | PIN, horodatage, empreinte | ordre | ordre « confirmée », bulletin PDF | limites d'essais ; preuve exportable ; session forte (E-09, E-14) |
| 6 | **Provision et réserve** | solde, affecté, réserve, disponible | virements, mobile money | réserve ; journal d'espèces | grand livre en ajout seul ; idempotence ; concurrence (deux ordres, une provision) |
| 7 | **Entrées de fonds** | virement rapproché, mobile money réel | relevé bancaire, avis signés | crédits | rapprochement sur relevé importé ; signature des avis vérifiée avant lecture ; doublons et désordre tolérés |
| 8 | **Bordereau et lot** | groupe les ordres confirmés, génère le fichier | ordres « confirmée » | lot, PDF, états « transmise » | exclusions (sous-compte non ouvert, mesure) ; transition atomique avec le lot ; reprise |
| 9 | **Passerelle partenaire (sortie)** | remet le lot à la société de bourse ou au SVT | lot | accusé de réception | interface remplaçable : fichier manuel aujourd'hui, appel automatique demain (EP-06) |
| 10 | **Passerelle partenaire (entrée)** | reçoit résultats et confirmations | fichier, saisie | résultats bruts | validation de format ; rapprochement avec les ordres transmis ; refus des lignes inconnues |
| 11 | **Dépouillement** | prix servi, allocation, plafond | résultats, ordres | « servie » / « non servie », avis | verrou de version ; second regard ; idempotence ; calcul des quantités servies |
| 12 | **Règlement-livraison** | débit, entrée de titres, clôture | confirmation externe, date de valeur | « réglée », avis d'opéré | **trois chemins de passage à « réglée » doivent écrire les mêmes mouvements (P3)** ; atomicité espèces plus titres |
| 13 | **Rapprochement** | banque contre grand livre, titres contre dépositaire | relevés | écarts | quotidien ; alerte ; rien n'est « déclaré » à la main |
| 14 | **Vie du titre** | coupons, remboursement | échéancier | crédits, avis | idempotence ; calendrier sûr ; jours fériés |
| 15 | **Documents et avis** | accusé, bulletin, appel de fonds, bordereau, avis de résultat, de non-allocation, d'opéré, de coupon, relevé | événements | PDF, e-mail, WhatsApp | ligne « Frais » unique ; version bilingue ; numérotation ; conservation |
| 16 | **Journal d'audit** | avant / après de chaque transition | tout | journal chaîné | complet, inviolable (E-15) ; aucune donnée de ce que la maison reçoit d'un tiers |

**Événements à publier à l'intérieur de la plateforme** (utile à une architecture pilotée par événements) : ligne publiée, séance ouverte, ordre signé, réserve posée, bordereau généré, lot remis, résultat reçu, ordre servi / non servi, fonds reçus, règlement constaté, titres inscrits, coupon crédité, titres remboursés.

## 8. Les écarts du prototype que la refonte ne doit pas reproduire

| Écart | Où | Attendu de la cible |
|---|---|---|
| Un seul chemin de passage à « réglée » écrit le mouvement d'espèces ; deux autres non (**P3**) | T-05, T-09 | tous les chemins écrivent les mêmes écritures, par une seule fonction |
| Les ordres dont le sous-compte n'est pas ouvert sont transmis par le lot (**P5**) | T-08 | filtrés avant génération |
| Génération du bordereau non auditée (DK-29) | T-08 | chaque transition et chaque lot audités |
| Résultats écrits sans verrou de version, sans second regard (DM-27) | T-09 | verrou ; second regard sur une opération qui engage plusieurs clients |
| « Transmise » et « servie » sont des états posés à la main, sans lien avec un partenaire | T-08, T-09 | rapprochés d'une confirmation du partenaire |
| Virements reçus sans sécurité par ligne (**P7**) | T-18 | un client ne lit jamais ceux d'un autre, même en appelant la base directement |
| L'aide dit que Guichet ne touche pas à l'argent alors que le code tient un journal d'espèces | `src/data/docs/fonctionnement.ts` | un seul discours, aligné sur le modèle retenu en section 4 |

## 9. La conformité : ce que la plateforme ne tranche pas

Ces questions reviennent dans les fiches ; **la conformité décide**, l'agence ne présume rien (`../securite/securite.md`, 9.2).

- Purpose Capital agit-il en négociateur, en réception-transmission d'ordres, ou en apporteur auprès d'un SVT ? Le bordereau groupe les ordres de plusieurs clients : agent ou prête-nom ?
- L'avis d'opéré émis par la plateforme, sans pièce externe jointe, vaut-il confirmation d'exécution ?
- Le prix « fixé par le desk » sur une ligne d'adjudication est-il une recommandation ?
- L'allocation appliquée par pourcentage est-elle conforme à ce que le SVT confirme par écrit ? Qui conserve la preuve du règlement-livraison ?
- Séparation des fonds clients, durée de conservation, accès de l'autorité.

## 10. Questions à poser pour pouvoir construire (à traiter avec le propriétaire et l'agence)

| # | Question | Pourquoi elle bloque |
|---|---|---|
| 1 | Rôle exact de la **société de bourse partenaire** et de la **maison** : qui est membre du marché, qui est SVT ou passe par un SVT, qui signe avec la BEAC ? | découpe toutes les responsabilités et les interfaces |
| 2 | **Modèle de l'argent** : A (client vers SVT, la maison ne touche pas l'argent) ou B (provision chez la banque partenaire, règlement par la maison) ? Pour l'adjudication précisément. | détermine le grand livre, le rapprochement, la séparation des fonds |
| 3 | **Règles de la séance** : prix unique ou prix demandés, soumissions concurrentielles ou non, quotas, heure limite par pays, montant minimum, multiples | détermine le calcul du prix servi et de l'allocation |
| 4 | **Teneur de compte, dépositaire** : qui inscrit les titres, comment on lui parle, quelle preuve de règlement-livraison | détermine l'état « réglée » et le rapprochement des titres |
| 5 | **Règlement-livraison** : à quelle date de valeur, par quel système, avec quelle confirmation | détermine la date et la preuve des écritures |
| 6 | **Format, fréquence et canal des lots** avec la société de bourse (sortie des ordres, entrée des résultats) | détermine les modules 9 et 10 |
| 7 | **Six pays** : un SVT par pays, des règles locales, des Trésors différents ; la plateforme les traite-t-elle tous à la livraison ? | multiplie les cas de la section 3 |
| 8 | **Ordres non servis, rejetés, annulés** par le partenaire : procédure de reprise et de rectification | section 3, étape 8 |
| 9 | **Délai maximal** entre la clôture de la séance et la saisie des résultats ; ce qui arrive au client en attendant | notification, réserve, support |
| 10 | **Responsabilité** en cas d'erreur de saisie du desk qui produit un mauvais débit | second regard, annulation, assurance |
| 11 | **Frais** : sur quelle base (décaissement, couru inclus ou non), sur la part servie ou demandée | les montants affichés et débités |
| 12 | **Mode de signature** et valeur probante pour un ordre qui engage plusieurs milliers de clients à la fois | conformité, preuve |

Ces douze questions complètent les points ouverts (`../points-ouverts.md`) ; elles sont à reprendre avec l'agence au même titre que le bloc 4 de l'entretien.

## 11. Pour recetter

La recette vérifie ce parcours avec les bouchons `SB` (société de bourse) et `TC` (teneur de compte), `BQ` (banque), `MM` (mobile money) : `../recette/transactions.md`, fiches RC-T-07, RC-T-08, RC-T-09, RC-T-02 (signature), RC-T-18 et RC-T-19 (alimenter la provision), et le parcours de bout en bout du même fichier. Ce que ces fiches **ne peuvent pas prouver sans le partenaire réel** : la transmission réelle à la BEAC ou au SVT, la confirmation de règlement-livraison, la valeur probante de l'avis d'opéré, le rapprochement bancaire réel.
