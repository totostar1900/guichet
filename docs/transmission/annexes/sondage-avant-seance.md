# Le sondage d'avant séance : un service à part, pour des partenaires privilégiés

> **Annexe du dossier de transmission, écrite le 26 décembre 2026** après la description du propriétaire (DEC-141). Le sondage d'avant séance **n'est pas une phase de l'adjudication** : l'adjudication ne comporte que des prises fermes (DEC-140). C'est **un environnement distinct** de la plateforme, avec sa **page dédiée**. Cette annexe dit ce que le propriétaire a décrit, **ce que le prototype fait déjà**, **l'écart entre les deux**, et ce qu'il faut trancher.
>
> **Marques :** [DÉCIDÉ] dit par le propriétaire · [IMPLÉMENTÉ] vu dans le code du prototype · [INTERPRÉTÉ] lecture de l'auteur, à confirmer · [PROPOSÉ] proposition de l'auteur · [INCONNU] réponse manquante. Écrans réels : captures du prototype lancé en démonstration, le 26 décembre 2026, avec des données fictives.

Retour à l'[index](../README.md). Procédure de l'adjudication : `procedure-adjudication-sgi.md`.

## 1. En une page

**Ce que c'est.** Avant qu'un Trésor annonce quoi que ce soit, un **partenaire privilégié** veut savoir si une ligne **plairait**. Il la **pousse** sur la plateforme ; le **public** (les clients de la plateforme) **simule sa participation** à cette ligne en disant, **sans rien engager**, à quel **rendement**, à quelle **date**, pour quels **montants** il la prendrait. Les **intentions sont retenues** pour un **usage ultérieur**. OTA et BTA sont concernés.

**Ce que ce n'est pas.**

- **Pas une adjudication.** Dans l'adjudication il n'y a que des prises fermes (DEC-140). Ici, **aucun ordre, aucune signature, aucun argent, aucun titre**.
- **Pas ouvert à tous les acteurs.** Dans l'adjudication, toute société accréditée publie ; ici **seuls certains partenaires privilégiés ont le droit de sonder**.
- **Pas un classement ni un conseil** : la plateforme ne dit pas à un client quelle ligne prendre.

![Le sondage d'avant séance : un partenaire sonde une ligne, le public simule sa participation](schemas/sondage.svg)

| N° | Qui | Ce qui se passe | Contrainte |
|---|---|---|---|
| 1 | Partenaire privilégié | **compose la ligne à sonder** : OTA ou BTA, pays, ligne, rendement visé, date et taille de l'opération | avant que le Trésor n'annonce |
| 2 | Plateforme | contrôle la fiche, la **marque « simulation »**, **fixe la date de fermeture**, ouvre le sondage dans son espace et **prévient le public par notification push** | immédiat ; **durée limitée** (DEC-143) |
| 3 | Desk | peut **suspendre** un sondage avec un motif [PROPOSÉ, à confirmer] | à tout moment |
| 4 | Clients | voient la ligne ; indiquent leur **rendement minimum** (« je suis partant à partir de… »), une **plage de dates**, un **montant fixe** ; ou passent | aucun engagement |
| 5 | Plateforme | **retient** chaque intention (horodatée, modifiable, jamais signée), **conservée pour un usage ultérieur** [DÉCIDÉ] | |
| 6 | Plateforme | **ferme automatiquement le sondage à la date prévue** et **agrège** : combien de clients, pour quels montants, à chaque rendement et chaque date | à la date de fermeture, **sans geste humain** |
| 7 | Partenaire privilégié | lit la **demande agrégée** (jamais les noms, sauf accord du client [PROPOSÉ]) et ajuste sa ligne | |
| 8 | Partenaire privilégié | **pousse sa ligne vers le Trésor**, ou renonce | |
| 9 | Desk | **analyse le sondage fermé** ; **le cycle s'arrête là** (DEC-143) | après la fermeture |

**La vie d'un sondage, décidée le 26 décembre 2026 [DÉCIDÉ, DEC-143]** :

1. **Il a une durée limitée** : une **date de fermeture** est fixée **à l'ouverture**.
2. **Le public est prévenu par notification push** à l'ouverture.
3. **Il se ferme automatiquement à la date prévue** : aucun geste humain, aucune prolongation silencieuse.
4. **Le desk procède alors à l'analyse du sondage, et le cycle s'arrête là** : pas de relance, pas de réouverture, pas d'ordre qui en découle automatiquement.

**Ce que le prototype fait déjà** [OBSERVÉ] : un robot quotidien (6 h 40 UTC) clôt les attentes arrivées à leur date et **prévient le client dont l'attente est close** (`src/lib/notify/sondage.ts`) ; l'application sait envoyer des **notifications push** (abonnement sur le téléphone, clés VAPID ; `PushToggle`, `src/lib/notify/push.ts`). **Ce qu'il ne fait pas** : la **durée est celle de chaque attente**, pas celle d'un sondage ouvert par un partenaire ; **aucune notification à l'ouverture** ; **l'analyse du desk n'est pas une étape** (il y a un consensus recalculé à la lecture et une prise de position « portée au Trésor », sans état « analysé ») ; **il n'y a pas de clôture du sondage entier**.

**Ce qui est ouvert** (PO-59) : la **durée** (minimale, maximale, qui la fixe : le partenaire, ou la plateforme ?) ; **les clients qui n'ont pas activé le push** (second canal) ; **ce que contient** la notification (la ligne, la date de fermeture, rien d'un ordre) ; **ce que le desk fait de l'analyse** (rapport, transmission au partenaire, archivage) ; **une réponse tardive** après la date est refusée.

## 2. Ce que le propriétaire a décrit [DÉCIDÉ]

Le 26 décembre 2026, après avoir demandé de retirer tout sondage de l'adjudication :

1. Le sondage consiste à **sonder le public sur l'attractivité d'une certaine ligne**.
2. C'est **un service différent de l'adjudication**, **un environnement distinct dans la plateforme**, qui **mérite une page dédiée** (dans le dossier HTML, cette page).
3. **Seuls certains partenaires privilégiés ont le droit de sonder**, **en simulant la participation du public à la ligne qu'ils poussent**.
4. **Les intentions sont retenues pour utilisation ultérieure.**
5. **OTA et BTA** sont concernés.
6. Le sondage **capture** : les **rendements demandés**, la **date de l'opération**, **la ligne**, **le pays**, **les montants**, « … » (la liste est ouverte : voir § 5).
7. **Précisé le même jour (DEC-142) : plus de marge ±.** Le client dit le **rendement minimum** pour lequel il serait partant ; le **montant est fixe** ; la **date est une plage**.

## 3. Ce qui existe déjà dans le prototype [IMPLÉMENTÉ]

Le prototype contient **un sondage d'avant séance complet**, demandé par le propriétaire le 26 octobre 2026 (commentaires de `src/lib/domain/sondage.ts` et de la migration `0117_sondage_avant_seance.sql`). Il est dans le catalogue sous **O-11** (outils) et **T-10** (transactions).

### 3.1 Ce que le client voit (`/sondage`)

![Le sondage vu par un client : questions du desk, « Je serais preneur », ma ligne, mes intentions (prototype, démonstration, téléphone)](sondage/prototype-client-mobile.jpg)

- **« Combien investiriez-vous ? »** : les questions que le desk pose, avec un état (**à répondre**, **répondu**) et un bouton « Je serais preneur ».
- **« Proposer votre propre ligne »** : le client pousse la ligne qu'il cherche.
- **« Mes intentions »** : ce qu'il a déjà dit, avec le montant, le niveau (coupon minimum, taux), la date de disponibilité.
- **Rien n'engage** (« rien ne vous engage ») ; **le client ne voit pas le consensus** : savoir qui prendrait combien est ce qu'un concurrent voudrait lire, et le montrer ferait d'un renseignement une enchère (doctrine écrite dans `src/app/sondage/page.tsx`).

### 3.2 Ce que le desk voit (`/desk/sondage`)

![Le sondage vu par le desk : ce qui s'accumule, répartition du taux demandé, réponses une par une, questions ouvertes, poser une question (prototype, démonstration)](sondage/prototype-desk-bureau.jpg)

- **« Ce qui s'accumule »** : une rangée par ligne (instrument, pays, durée), avec **le nombre de clients, le montant ferme et possible, taux minimum, moyen et maximum**, et la dernière réponse.
- **Répartition du taux demandé** et **échelle « à ce taux ou mieux »** : la demande tenue à chaque niveau de taux.
- **Les réponses, une par une** (client, segment, montant, taux, date de disponibilité) et un **export CSV**.
- **« Poser une question à la place »** : compartiment (OTA ou BTA), Trésor, durée, coupon ou prix indicatif, montant cherché, **à partir du** (date) **ou dans** (jours), un texte pour le client.

### 3.3 Le modèle et les règles du prototype

| Sujet | Ce que fait le prototype |
|---|---|
| **Qui sonde** | **Le desk** pose la question ; **un client peut aussi pousser sa propre ligne**. **Aucun rôle de partenaire.** |
| **Qui répond** | tout client connecté |
| **Une table, trois rôles** | `survey_lines` : la **question du desk**, la **réponse d'un client**, la **ligne qu'un client pousse** (`origine`, `reponse_a`) |
| **Instruments** | **OTA et BTA seulement** ; durées choisies **dans une liste** (BTA : 13, 26, 52 semaines ; OTA : 2 à 10 ans) |
| **Pays** | un des six |
| **Niveau** | **un seul chiffre**, lu comme un **taux** : le **coupon** attendu pour une OTA, le **taux précompté** pour un BTA ; un **prix indicatif** facultatif pour une OTA. **Pas de marge.** |
| **Date** | **une date visée, ou un délai en jours, jamais les deux** (contrainte de la base). **Pas de marge.** |
| **Montant** | **un montant** par ligne ; **les « sœurs »** d'une même proposition (alternatives) **ne s'additionnent pas** (`familleId`) |
| **Consensus** | **fonction pure** recalculée à chaque lecture ; **« mur »** quand le montant ferme atteint **100 M FCFA et 3 clients** (`SEUIL_MONTANT`, `SEUIL_CLIENTS`) |
| **États** | `ouverte` → `consolidee` ou `close` ; le **desk statue** (portée au Trésor, ou close, avec motif) et **le client est prévenu** |
| **Durée de vie** | une attente **expire** à sa date (`jusquA`) ; **robot quotidien** (6 h 40 UTC) qui **clôt les attentes échues** et prévient quand un consensus est mûr |
| **Engagement** | **aucun** : le sondage n'appelle pas la signature d'un ordre |
| **Le Trésor** | « porté au Trésor » est un **état**, **aucun envoi** n'existe dans le code |

### 3.4 L'« appétit » de l'adjudication

Le prototype a **un second mécanisme** : sur une séance **déjà annoncée**, le client peut déposer un **appétit sans engagement** (`intents`, type `appetit`) à côté de la **prise ferme**. **C'est ce que DEC-140 retire de l'adjudication** : il n'y reste que des prises fermes. Ce qui devient du sondage, ou disparaît, est à décider (question 7).

## 4. L'écart entre ce qui existe et ce qui est demandé

| Sujet | Prototype (26 octobre) | Demandé (26 décembre) | Ce que cela change |
|---|---|---|---|
| **Qui sonde** | le **desk**, et le client qui pousse sa ligne | **certains partenaires privilégiés** seulement | **nouveau rôle**, accréditation, droits ; que devient le sondage par le desk ? (question 1) |
| **Qui répond** | les clients | le **public**, qui **simule sa participation** | même public, mais l'**étiquette « simulation »** et la lecture par le partenaire sont nouvelles (question 2) |
| **Environnement** | une page client `/sondage`, un écran `/desk/sondage` | **environnement distinct**, **page dédiée** | un espace propre, des écrans pour le partenaire, un accès par rôle |
| **Niveau demandé** | **taux / coupon**, un chiffre | **rendement minimum** pour lequel le client serait partant (DEC-142) | **deux notions différentes** : un **rendement** (actuariel) n'est **ni** un coupon **ni** un taux précompté ; formule non arrêtée (PO-45) ; **plus de marge** : le chiffre devient un **plancher** |
| **Date** | **une date ou un délai**, exclusifs | **plage de dates** (du … au …), DEC-142 | une **fenêtre** explicite ; **date de l'opération** (séance ? valeur ?) à préciser |
| **Ligne** | instrument + pays + **durée** (liste) | **la ligne**, **le pays** | « la ligne » est-elle **un type** (OTA 5 ans du Congo) ou **une ligne existante** à abonder (un code d'émission) ? (question 4) |
| **Montant** | **un** montant | **montant fixe** (DEC-142) | **déjà conforme** ; pas de fourchette, pas de minimum (le minimum de DEC-140 est propre à l'adjudication) |
| **Conservation** | l'attente **expire**, le robot la **clôt** | **retenues pour utilisation ultérieure** | **changer l'expiration en archivage** ; durée, consentement, finalités (question 6) |
| **Ce que voit celui qui sonde** | le desk voit tout, **y compris les noms** | le **partenaire** lit la demande | **agrégat sans noms** par défaut [PROPOSÉ] ; ce qui sort vers le partenaire doit être décidé |
| **Alternatives** | les « sœurs » ne s'additionnent pas | un client qui sonde plusieurs lignes ne doit pas compter plusieurs fois le même argent | **à conserver** |

**Ce qui se réutilise tel quel** : l'enregistrement des intentions, les listes de durées, l'agrégation, l'échelle « à ce niveau ou mieux », le robot d'expiration, l'export, la doctrine « rien n'engage », la **non-exposition du consensus au client**, l'audit.

## 5. La capture demandée : ce qu'une intention contient [DÉCIDÉ, DEC-142]

| Champ | Contenu | Remarque |
|---|---|---|
| **Ligne** | instrument (OTA, BTA), **pays**, **durée** ou **ligne existante** | une ligne poussée par un partenaire ; le client y répond |
| **Rendement minimum** | **un seul chiffre** : le rendement **à partir duquel** le client serait partant (par exemple 6,25 %) | **plancher** : toute ligne à ce rendement **ou plus** lui convient ; **aucune marge** |
| **Plage de dates** | **du … au …** (par exemple du 5 au 25 février 2027) | l'opération doit tomber **dans la plage** |
| **Montant** | **un montant fixe** (par exemple 10 M FCFA) | pas de fourchette ni de minimum |
| **Réserve** | « d'autres champs » (« … ») | par exemple l'**horizon**, une **note** : à compléter par le propriétaire |
| **Qui, quand** | client, segment, horodatage, version | **modifiable**, jamais signée |

**Règle de lecture.** Une intention **compte** pour une hypothèse de ligne (rendement R, date D) si **R est au moins égal au rendement minimum** du client **et** que **D est dans sa plage de dates**. Elle compte alors pour **son montant fixe, en entier**. Le résultat pour le partenaire est une **courbe de la demande** : plus le rendement offert monte, plus la demande croît (§ 7).

**Ce que cela simplifie** : plus d'ambiguïté sur la marge, un seul chiffre à saisir, un calcul sans interprétation. **Ce que cela ne dit pas encore** : si le **maximum** n'existe pas, un client prêt à 6,25 % l'est aussi à 9 % ; la courbe est donc **toujours croissante**, ce qui est le comportement attendu d'un plancher.

## 6. Ce que l'on fait des intentions retenues : à décider

Le propriétaire a dit « retenues pour utilisation ultérieure » **sans dire laquelle**. Cinq usages sont **plausibles** ; **aucun n'est décidé** [INCONNU] :

| Usage | Ce que cela suppose | Risque |
|---|---|---|
| **Éclairer le partenaire** qui a sondé (demande agrégée) | agrégat sans noms | faible |
| **Préremplir un ordre** quand une séance correspondante s'ouvre : le client est **prévenu** et **confirme** | **rappel** ; l'intention reste **non engageante** tant qu'il ne signe pas | acte de **sollicitation** (conformité) |
| **Constituer un historique de la demande** (études, statistiques, tarification des annonces) | durée de conservation ; données anonymisées | données personnelles |
| **Fournir une demande agrégée à un Trésor ou à un SVT** (« portée au Trésor », que le prototype prévoit sans l'envoyer) | **consentement** ; cadre avec le tiers | **prise de position pour compte de tiers** (question de conformité déjà posée) |
| **Alimenter le sondage des mois suivants** (même client, même ligne) | rappel et mise à jour | fatigue |

**Contraintes à écrire quel que soit l'usage** [PROPOSÉ] : le client **sait** que ce qu'il dit est **conservé** et **à quoi cela sert** ; il peut **retirer** ses intentions ; une durée de conservation est arrêtée par la conformité (E-21) ; **l'identité n'est jamais transmise à un partenaire sans accord**.

## 7. Un exemple, avec des personnes fictives

> **Tout est fictif** : la société « **Brazza Valeurs** », les clients et les montants sont **inventés**. Règle de lecture du § 5.

**La ligne poussée.** Brazza Valeurs, **partenaire privilégié**, veut savoir si une **OTA du Congo à 5 ans** plairait : **rendement visé 6,50 %**, opération **vers le 15 février 2027**, taille **2 000 M FCFA**. Elle la compose dans l'espace sondage ; la plateforme l'ouvre au public avec la mention **« simulation : rien n'engage »**.

**Les cinq intentions des clients** :

| Client (fictif) | Rendement minimum | Plage de dates | Montant fixe |
|---|---|---|---|
| M. Ngoma | 6,25 % | du 5 au 25 févr. | 10 M |
| Mme Okemba | 6,50 % | du 14 févr. au 16 mars | 20 M |
| Groupe Mbaïki SARL | 6,10 % | du 26 janv. au 7 mars | 120 M |
| Assur-Vie Centrale | 6,00 % | du 5 au 15 févr. | 250 M |
| M. Mabiala | 6,75 % | du 31 janv. au 2 mars | 30 M |

**Ce que lit le partenaire**, pour deux hypothèses de la ligne :

| Hypothèse | Clients dont le minimum est atteint **et** dont la plage contient la date | Demande agrégée |
|---|---|---|
| **A : 6,50 % le 15 février** | M. Ngoma, Mme Okemba (6,50 = son minimum), Groupe Mbaïki, Assur-Vie Centrale (15 févr. = fin de sa plage) | **4 clients, 400 M** (10 + 20 + 120 + 250) ; M. Mabiala **hors** (il veut 6,75 %) |
| **B : 6,75 % le 1ᵉʳ mars** | Mme Okemba, Groupe Mbaïki, M. Mabiala (6,75 = son minimum) | **3 clients, 170 M** (20 + 120 + 30) ; M. Ngoma et Assur-Vie **hors** (leurs plages finissent avant le 1ᵉʳ mars) |

**La courbe de la demande au 15 février** (rendement offert → demande) :

| Rendement offert | 6,00 % | 6,10 % | 6,25 % | 6,50 % | 6,75 % |
|---|---|---|---|---|---|
| **Demande cumulée** | 250 M | 370 M | 380 M | 400 M | **430 M** |

**Ce que le partenaire en déduit** : à 6,50 % le 15 février, la ligne attire **400 M** pour une taille visée de **2 000 M**, soit **un cinquième** ; monter à 6,75 % n'ajoute que **30 M**, et **250 M** (Assur-Vie Centrale) sont déjà acquis dès 6,00 %. **Aucun nom** ne lui est montré (§ 6) ; **aucun client n'a rien signé**.

## 8. Ce qu'il faut pour le construire

**Nouveautés** [PROPOSÉ] :

1. **Un rôle « partenaire privilégié »** (accréditation, nom, droits, journal), distinct des sociétés de bourse ordinaires de l'adjudication, même si un partenaire peut être l'une d'elles.
2. **Un environnement distinct** : navigation propre, accès par rôle, **page dédiée** pour le client (« Sondages ») et **espace du partenaire** (composer, suivre, lire l'agrégat).
3. **Le gabarit d'une intention** (§ 5) : **rendement minimum**, **plage de dates**, **montant fixe** ; **conserver** l'enregistrement.
4. **Le calcul d'agrégat** par hypothèse de la ligne (rendement et date au choix du partenaire), **sans noms**.
5. **La mention « simulation »** visible partout, **jamais** un vocabulaire d'ordre.
6. **Un journal d'audit** : qui sonde, qui répond, qui lit, avant et après.

**Ce qui est réutilisé** : voir la fin du § 4. **Ce qui change** : l'expiration devient un **archivage** ; la **colonne « taux » unique** devient **rendement minimum** (PO-45 pour la formule) ; la **date exclusive** devient une **plage**.

**Exigences correspondantes dans le cahier des charges** : section 4.3, SO-01 à SO-08.

## 9. Questions bloquantes pour le propriétaire

| N° | Question | Ce qui en dépend |
|---|---|---|
| 1 | **Qui sont les « partenaires privilégiés »** : sociétés de bourse accréditées, SVT, Trésors, sociétés de gestion, arrangeurs ? Comment sont-ils choisis, combien de sondages à la fois, un tarif particulier ? **Le desk continue-t-il de sonder** comme aujourd'hui ? | accréditation, droits, modèle économique (PO-52) |
| 2 | **« Simuler la participation du public »** : (a) le partenaire pousse une ligne et **les clients réels** répondent comme s'ils participaient ; (b) le partenaire **entre lui-même** des intentions fictives pour tester ; (c) la plateforme **simule** un public. **Je lis (a).** Le public est-il **informé** qu'il s'agit d'une simulation ? | tout le service (PO-53) |
| 3 | ~~La marge ±~~ **Tranchée le 26 décembre (DEC-142)** : pas de marge ; rendement minimum, montant fixe, plage de dates. | : |
| 4 | **« La ligne »** : un **type** (OTA 5 ans du Congo) ou une **ligne existante** à abonder (un code d'émission) ? Les abondements peuvent-ils être sondés ? | modèle de données |
| 5 | ~~Les montants~~ **Tranchée (DEC-142)** : montant fixe. | : |
| 6 | **« Utilisation ultérieure »** : laquelle (§ 6) ? durée de conservation ? consentement ? | conformité, données personnelles (PO-55) |
| 7 | **L'appétit de l'adjudication** (prototype) : supprimé, ou **déplacé** dans ce sondage ? | catalogue (T-07, T-10, O-11) |
| 8 | **Ce que voit le partenaire** : agrégat seulement, ou identités avec accord ? Peut-il **écrire** au client ? | confidentialité, démarchage |
| 9 | **Risque de manipulation** : un partenaire qui sonde la ligne qu'il pousse a un **intérêt** ; qui contrôle que la « demande » n'est pas sollicitée ou fabriquée ? | confiance, conformité (PO-56) |
| 10 | **Le statut de l'opération** : un sondage lancé par un partenaire sur **sa ligne** est-il une **communication promotionnelle**, une **sollicitation**, un **conseil** ? | conformité (déjà posé pour le prototype, DEC-138 : pas de consultation prévue) |

## 10. Ce que cela change dans le dossier

- **Catalogue** : **O-11** et **T-10** décrivent le prototype ; **le service demandé les modifie** sans les remplacer. Le catalogue de 116 services **n'est pas renuméroté** ; l'écart est dans la section 4.3 du cahier des charges.
- **Adjudication** : **aucun changement** à la procédure au-delà de DEC-140.
- **Journal** : DEC-141 ; **points ouverts** : PO-52, PO-53, PO-55, PO-56.
- **Sécurité** : le sondage est un **nouveau périmètre** (un rôle, des données de demande qui sont **sensibles** pour un partenaire concurrent) ; les essais E-01, E-16 et la séparation par rôle s'y appliquent.
