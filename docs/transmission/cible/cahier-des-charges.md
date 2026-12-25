# Cahier des charges : Guichet, version 1

> **Projet de cahier des charges, à compléter et à faire valider avant signature.** Rédigé le 14 décembre 2026 à partir du cahier de la cible (`cahier.md`), de l'entretien (`../entretien/notes.md`), du journal des décisions, du plan de recette, des exigences de sécurité et du dossier d'exploitation. Il met ces pièces sous la forme d'un document contractuel : des exigences numérotées, vérifiables, avec les conditions de livraison et de recette. **Il ne tient pas lieu de contrat** : tout ce qui est juridique ou financier y est un **modèle** que le propriétaire et son conseil complètent. Rien de ce qui touche au modèle économique, aux rétrocessions ou au commissionnement n'y est écrit : « existe, voir fichier séparé confidentiel », conservé hors du dépôt.

Marques : **[DÉCIDÉ]** (dit par le propriétaire), **[PROPOSÉ]** (proposé par l'auteur du dossier, à valider), **[INCONNU]** (réponse manquante), **[À COMPLÉTER]** (case que seul le propriétaire peut remplir : aucune valeur n'est inventée). Retour à l'[index](../README.md) ; le périmètre détaillé service par service est dans le [cahier de la cible](cahier.md).

## 1. Objet et contexte

**1.1 Objet.** Le présent cahier définit ce que **l'agence** (le prestataire) doit **auditer, concevoir, développer, livrer puis exploiter** pour le compte du **propriétaire** (le commanditaire) : la version 1 de la plateforme **Guichet**. [DÉCIDÉ]

**1.2 Contexte.** Guichet est une plateforme qui **connecte investisseurs et opportunités** : placements (titres du Trésor, actions, fonds), Place de marché de gré à gré, comptes, règlements, avec un desk interne qui opère. Elle existe aujourd'hui sous la forme d'un **prototype** (Next.js, Supabase, Vercel) que le propriétaire a décidé de **ne pas corriger** mais de **refondre** [DÉCIDÉ]. Le prototype est une **spécification vivante** : il dit ce que le produit fait, pas ce qu'il doit rester. L'agence n'est liée à aucune technologie [DÉCIDÉ].

**1.3 Public et zone.** Public : « tout le monde ». Pays ouverts à la livraison : les six pays de la CEMAC (Cameroun, Congo, Gabon, Guinée équatoriale, République centrafricaine, Tchad). Langues : français et anglais [DÉCIDÉ]. La maison opère sous une licence de la COSUMAF ; la nature et l'état de l'agrément sont [INCONNU].

**1.4 Documents du dossier.** Ils font partie du présent cahier, par renvoi :

| Pièce | Chemin | Ce qu'elle fixe |
|---|---|---|
| Cahier de la cible | `cible/cahier.md` | le périmètre de 116 services, l'écart à combler pour chacun, les partenaires, les règles de la maison |
| Catalogue des services | `existant/services.md` et ses trois relevés | ce que chaque service fait aujourd'hui, avec sa preuve dans le code |
| Calculs | `existant/calculs.md` | 45 calculs financiers avec exemples chiffrés (K-01 à K-45) |
| Données | `existant/donnees.md` | l'origine de chaque famille de données (réel, simulé, démonstration) |
| Journal des décisions | `decisions/journal.md` | 139 décisions (DEC-001 à DEC-139) |
| Plan de recette | `recette/*.md` | une fiche par service (RC-…) et les parcours de bout en bout |
| Sécurité | `securite/securite.md` | constats (S, X) et 24 exigences (E-01 à E-24) |
| Exploitation | `exploitation/exploitation.md` | l'exploitation actuelle, 20 incidents types, la liste de contrôle de bascule |
| Glossaire | `annexes/glossaire.md` | 90 termes |
| Points ouverts | `points-ouverts.md` | 50 questions sans réponse |

**1.5 Ordre de priorité en cas de contradiction** [PROPOSÉ] : (1) le présent cahier ; (2) les décisions du propriétaire datées postérieurement au dossier, consignées par écrit ; (3) le cahier de la cible ; (4) le plan de recette ; (5) la sécurité et l'exploitation ; (6) le catalogue, les calculs et les données ; (7) le code du prototype. **Une contradiction entre le code et le dossier se signale, elle ne se tranche pas seule** : l'agence la remonte au propriétaire (voir 12.2).

## 2. Parties et rôles

| Rôle | Qui | Ce qu'il fait |
|---|---|---|
| Propriétaire (commanditaire) | [À COMPLÉTER : raison sociale, représentant] | décide, répond aux questions de l'agence, personnellement ; valide chaque livrable ; prononce la recette |
| Agence (prestataire) | [À COMPLÉTER : raison sociale, représentant, chef de projet nommé] | audite, conçoit, développe, livre, exploite |
| Direction de la maison | le propriétaire ou son délégué | détient les gestes réservés (barèmes, règlement, mesures, commissionnement) |
| Conformité | [À COMPLÉTER : nom ou fonction] | valide les textes juridiques, la durée de conservation, la signature d'acte, le dispositif de lutte contre le blanchiment |
| Partenaires | banque partenaire (à choisir), Orange et MTN, société de bourse, sociétés de gestion, teneur de compte | voir section 6 |

Le dossier est lu par des **développeurs** et un **chef de projet** [DÉCIDÉ]. Le propriétaire est l'interlocuteur unique de l'agence : toute question reçoit une réponse écrite, datée, versée au journal des décisions.

## 3. Périmètre

**3.1 Ce qui est dans le périmètre.** Les **116 services** du catalogue, **sans découpage dans le temps** : « les délais sont les mêmes pour la totalité » [DÉCIDÉ]. Les cinq services d'abord classés « après » en font partie : robot WhatsApp, espace des gestionnaires de fonds, appariement automatique de deux ordres, sondage d'avant séance, commissionnement [DÉCIDÉ le 13 décembre 2026]. Le tableau service par service, avec l'écart à combler, est dans `cahier.md`, section 3 (Reproduire 59, Compléter 33, À qualifier 14, Reproduire puis qualifier 6, Rendre réel 4).

**3.2 Ce qui doit devenir réel.** Le **mobile money** (aujourd'hui simulé) et le **règlement des opérations** (aujourd'hui, un seul des trois chemins de passage à « réglée » écrit le mouvement d'espèces) [DÉCIDÉ].

**3.3 Hors périmètre.** Les pays hors CEMAC ; le modèle économique et la tarification (fichier séparé confidentiel) ; l'avis juridique (tout texte juridique est un **projet** que la conformité fait valider) ; l'exploitation commerciale (acquisition de clients, marketing) [PROPOSÉ].

**3.4 Ce que le périmètre ne dit pas.** Si un service demandé n'est pas dans le catalogue, la procédure de changement du 12.3 s'applique. Aucun service du catalogue n'est facultatif.

## 4. Exigences fonctionnelles

> **Principe.** Chaque service du catalogue est une exigence fonctionnelle, identifiée par le même numéro dans le catalogue, le cahier et le plan de recette. L'exigence est satisfaite quand la **fiche de recette correspondante** passe. Le présent cahier ne recopie pas les 116 fiches : il fixe les règles qui valent pour toutes.

| Id | Exigence | Vérification |
|---|---|---|
| **EF-01** | Chaque service du catalogue est livré avec le comportement décrit par sa fiche de recette (`recette/*.md`, RC-<id>), à l'écart près que `cahier.md` déclare (Reproduire, Compléter, Rendre réel, À qualifier). Pour un service « À qualifier », l'agence propose le comportement et le propriétaire le valide **avant** le développement. | Fiche de recette du service passée |
| **EF-02** | **Les calculs financiers donnent les résultats du dossier** (K-01 à K-45) pour les exemples chiffrés. Là où le dossier relève des incohérences (rendement 6,177 / 6,322 / 6,091 %, TRI 6,8629 / 6,8552, frais d'un fonds), l'agence **demande au propriétaire laquelle est juste** avant de coder ; elle ne choisit pas. | Tests unitaires reprenant les exemples ; décision écrite pour chaque écart |
| **EF-03** | **Un calcul a une seule source** dans le code, et chaque calcul porte un test. | Revue ; test de non-duplication |
| **EF-04** | **Une seule ligne « Frais » pour le client** sur toute transaction (estimation, récapitulatif, avis, annexe) : jamais la décomposition, jamais le mot « commission », jamais la destination. Ce que la maison reçoit d'un tiers n'apparaît dans aucune page, aucune table lisible par un client ou un visiteur, aucun journal d'audit (DEC-045, DEC-049, DEC-050, DEC-052). | Test commun à toutes les fiches de transaction (recette 0.4) ; essai de lecture sans authentification (E-01, E-16) |
| **EF-05** | **La signature d'une transaction** se fait dans l'application par un code personnel vérifié côté serveur, et le PDF part par e-mail et par WhatsApp (DEC-072, DEC-073). La signature fait passer l'ordre de « reçue » à « confirmée » ; le desk constate, transmet ou annule, il ne valide pas (DEC-074). Le texte de l'article 4 de la convention est mis en accord avec le mode de signature réel. | Fiches de transaction ; revue du texte par la conformité |
| **EF-06** | **Second regard (« quatre yeux »)** : deux personnes distinctes pour les gestes sensibles listés en E-06. Le propriétaire dit lesquels s'ajoutent à ceux de l'existant. | Essai paramétré sur la matrice des gestes |
| **EF-07** | **Mesures sur un compte** (restriction, gel) posées par la direction seule, avec motif et durée, et levées par elle. | Fiche de recette des mesures |
| **EF-08** | **Aucun chiffre sans date ni unité**, aucune urgence artificielle sur un ordre qui engage de l'argent réel. | Revue d'écran |
| **EF-09** | **Les mises en garde rassurent sans rien retirer** : le geste avant la menace, les mentions obligatoires écrites en toutes lettres (`ETALON.md` § 10 du prototype, repris par le propriétaire). La conformité décide du fond, l'agence n'en retire aucune. | Revue par la conformité |
| **EF-10** | **Bilingue** : toute l'interface, les messages d'erreur, les e-mails, les documents PDF d'ordre et l'aide existent en français et en anglais ; les textes juridiques sont traduits **et validés** par la conformité. Une chaîne sans traduction est refusée par un test. | Test de couverture ; relecture des textes juridiques |
| **EF-11** | **Six pays** : l'ouverture de compte, les devises, les marchés et les documents fonctionnent pour chacun des six pays à la livraison. Les différences par pays (formats, pièces, règles locales) sont listées par l'agence à l'audit et validées. | Parcours d'ouverture de compte rejoué pour chaque pays |
| **EF-12** | **Voix de la maison** : « Mes » pour ce qui est au client, « Votre » pour la maison. | Revue d'écran |
| **EF-13** | **Accessibilité et appareils** : l'usage est d'abord sur téléphone, souvent sur réseau lent. Les écrans clients fonctionnent à 390 px de large, au pouce (cibles d'au moins 44 px), lisibles sans la couleur seule. | Essais sur appareils et réseau ralenti |
| **EF-14** | **Le desk** (écrans d'opération, de conformité, de direction) offre au moins les fonctions des 81 fiches du desk relevées (`existant/desk-A-L.md`, `desk-M-Z.md`), sauf celles que le propriétaire écarte par écrit. | Fiches de recette du desk |

## 5. Exigences sur les données et la migration

| Id | Exigence |
|---|---|
| **ED-01** | **Migration ou départ à neuf : [INCONNU].** L'agence propose les deux scénarios à l'audit, avec leur coût et leur risque, et le propriétaire tranche. Aucune donnée réelle de client n'est lue ni copiée avant cette décision. |
| **ED-02** | Les données de **démonstration et de simulation** ne se mêlent jamais aux données réelles ; chaque famille de données porte son origine (`existant/donnees.md`). |
| **ED-03** | Les **données de marché** (cours, bulletins, adjudications, courbes) gardent leur source, leur date et leur droit de réutilisation. Les droits de réutilisation des sources sont [INCONNU] : l'agence ne republie rien dont le droit n'est pas établi. |
| **ED-04** | Le **modèle de données** est documenté (schéma, dictionnaire) et livré avec le code. |
| **ED-05** | **Localisation des données :** [INCONNU]. L'agence chiffre les options et le propriétaire arrête. |
| **ED-06** | **Conservation et effacement :** durées par catégorie approuvées par la conformité (E-21). Les textes actuels parlent de dix ans pour l'identification et les ordres ; aucune durée n'est codée aujourd'hui. |

## 6. Exigences sur les partenaires et les passerelles

> **Mise à jour du 26 décembre 2026 (à intégrer après validation du propriétaire).** Il n'y aura plus une seule société de bourse partenaire mais plusieurs, accréditées, qui publient leurs annonces sur une place de marché où le prix varie selon le vendeur, sans frais pour le client et contre un abonnement (DEC-134 à DEC-138). Les sections qui parlent d'« **une** société de bourse partenaire » sont à lire à la lumière de `../annexes/procedure-adjudication-sgi.md`.


| Partenaire | Rôle | Mode à la livraison | Exigence |
|---|---|---|---|
| Banque partenaire | détient l'argent des clients | **à choisir** ; [À COMPLÉTER : banque et calendrier] | **EP-01** : rapprochement bancaire sur relevé importé, non déclaré à la main ; séparation des fonds clients (E-17) |
| Orange et MTN | mobile money | **par API**, réel | **EP-02** : versement et retrait réels, avis signés vérifiés, doublons, retards et désordre tolérés ; la couverture par pays est à établir (le code actuel ne couvre que le Cameroun) |
| Société de bourse | exécution des ordres de bourse ; résultats d'adjudication | **lots manuels** | **EP-03** : la plateforme prépare les lots, enregistre les retours, rapproche les exécutions |
| Sociétés de gestion | souscriptions et rachats de fonds | **lots manuels** | **EP-04** : bordereaux, valeur liquidative de centralisation, parts confirmées |
| Teneur de compte, dépositaire | titres | confirmations | **EP-05** : blocage, livraison, transfert, crédit des coupons |

**EP-06 — Passerelles remplaçables** [PROPOSÉ]. Le propriétaire veut automatiser le plus possible à long terme, sans date. Chaque échange avec un partenaire est donc conçu comme une **interface remplaçable** : aujourd'hui un lot (fichier ou saisie par le desk), plus tard un appel automatique, sans toucher au reste. Le **format des lots** est [INCONNU] et se fixe avec chaque partenaire ; tant qu'il manque, la recette utilise les bouchons décrits en `recette/transactions.md`, 0.2.

## 7. Exigences de sécurité et de conformité

**ES-01.** Les **24 exigences de sécurité E-01 à E-24** de `securite/securite.md`, section 9, sont des exigences du présent cahier, chacune avec sa vérification. L'agence peut proposer une autre réponse à une exigence ; elle ne la supprime pas sans accord écrit.

**ES-02. Les constats connus se ferment par construction.** Le propriétaire a décidé de ne pas corriger l'existant (13 décembre 2026) et demande à la refonte de les fermer. À la recette, l'agence **prouve** pour chacun de ces constats, par un essai contre une vraie base jetable, qu'il n'existe plus : un client ne peut pas modifier son propre statut de conformité, son palier ni ses mesures (PO-08) ; aucune donnée de conformité n'est lisible sans authentification (PO-09) ; les codes et signatures utilisent un générateur cryptographique, et tout webhook est vérifié (PO-10) ; les accès du Référentiel, les fonctions sans garde, l'audit des frais et le second regard sur les espèces sont corrigés (PO-11).

**ES-03. Revue externe.** Une revue de sécurité par un tiers indépendant avant l'ouverture est **recommandée** [PROPOSÉ] ; le propriétaire dit s'il l'exige et qui la paie (point ouvert).

**ES-04. Régulateur.** Les thèmes de `securite/securite.md`, 9.2 (traçabilité des ordres, conservation, séparation des fonds, lutte contre le blanchiment, gouvernance, données personnelles, continuité, intégrité de l'information publiée, accès de l'autorité) sont **instruits avec la conformité** ; l'agence ne cite aucune disposition qu'elle n'a pas vue écrite, et la conformité décide.

**ES-05. Aucune clef, aucun secret dans le code, dans le dépôt ni dans la documentation** ; les secrets vivent dans un coffre d'équipe, avec leurs détenteurs et leur rotation documentés (E-07).

## 8. Exigences non fonctionnelles

Toutes les valeurs cibles ci-dessous sont **[À COMPLÉTER]** : le propriétaire n'a donné ni volumes, ni heures de service, ni taille de l'équipe de support (`../entretien/notes.md`, bloc 4). **L'agence propose des valeurs chiffrées à l'audit ; le propriétaire les arrête par écrit ; elles deviennent alors des critères de recette.** Une exigence sans valeur arrêtée n'est pas recevable.

| Id | Sujet | Valeur cible | Mesure |
|---|---|---|---|
| **EN-01** | Utilisateurs simultanés, clients inscrits, ordres par jour | [À COMPLÉTER] | essai de charge |
| **EN-02** | Disponibilité, heures de service (séance de bourse, heures du desk) | [À COMPLÉTER] | supervision externe |
| **EN-03** | Temps de réponse des écrans clients sur réseau lent | [À COMPLÉTER] | essai à 390 px, réseau ralenti |
| **EN-04** | **RPO** et **RTO** (perte et durée d'interruption admissibles) | [À COMPLÉTER] (E-20 les exige écrits) | essai de restauration daté |
| **EN-05** | Support : canaux, horaires, délais de prise en charge par gravité | [À COMPLÉTER] | contrat de service, section 10 |
| **EN-06** | Hébergement et région | [À COMPLÉTER] | revue d'architecture |
| **EN-07** | Navigateurs et appareils pris en charge | [À COMPLÉTER] | matrice d'essai |

## 9. Livrables

| Id | Livrable | Contenu | Validé par |
|---|---|---|---|
| **L-1** | **Rapport d'audit** | confirmation ou correction de chaque constat du dossier (catalogue, calculs, dette, sécurité) ; écarts entre le dossier et le prototype ; liste des questions à poser | le propriétaire |
| **L-2** | **Dossier de conception** | architecture, modèle de données, interfaces avec les partenaires (format des lots), plan de migration ou de départ à neuf, plan de sécurité, plan de recette adapté, valeurs de la section 8 proposées | le propriétaire, la conformité |
| **L-3** | **Version 1** | la plateforme complète du périmètre 3.1, déployée sur une préproduction puis en production, code source, schéma, scripts d'installation | recette (section 11) |
| **L-4** | **Documentation** | installation depuis zéro (rejouée sur un poste vierge), exploitation, runbook, schéma de données, matrice des rôles, journal des décisions tenu à jour | le propriétaire |
| **L-5** | **Preuves de sécurité** | résultats des essais E-01 à E-24, rapport d'audit des dépendances, procès-verbal d'essai de restauration | le propriétaire ; l'évaluateur externe si ES-03 |
| **L-6** | **Bouchons de partenaires** | les simulateurs BQ, MM, SB, SG, TC de la recette (`recette/transactions.md`, 0.2) | la recette |
| **L-7** | **Exploitation** | service rendu après la livraison, section 10 | le propriétaire |
| **L-8** | **Transfert de connaissances** | sessions de formation du desk et de la direction ; remise des accès et des secrets selon la section 14 | le propriétaire |

## 10. Exploitation après la livraison

Le propriétaire attend de l'agence qu'elle **exploite** la plateforme après la livraison [DÉCIDÉ]. Quand elle commence, pour quelle durée et à quel prix sont [INCONNU] / [À COMPLÉTER] (PO-15).

**EX-01 — Ce que l'exploitation couvre** [PROPOSÉ] : supervision (disponibilité, erreurs, tâches planifiées, coûts), gestion des incidents selon le runbook (`exploitation/exploitation.md`, section 8, vingt incidents types), mises à jour de sécurité et des dépendances, sauvegardes et **essais de restauration périodiques**, application des migrations par un outil, rotation des secrets, support au desk.

**EX-02 — Ce qui était absent du prototype et qui est exigé de la livraison** : intégration continue obligatoire ; préproduction séparée avec données fictives ; sauvegarde restaurable ; suivi d'erreurs et sonde externe ; astreinte et escalade nommées, **avec au moins deux personnes** pour ne plus dépendre d'une seule ; plafonds et alertes de budget sur les services payants.

**EX-03 — Niveaux de service** : [À COMPLÉTER] (EN-02, EN-05). Pénalités : [À COMPLÉTER] ou aucune, au choix du propriétaire.

**EX-04 — Liste de contrôle de bascule.** Avant l'ouverture au public, la liste de `exploitation/exploitation.md`, section 10, est parcourue point par point : aucun mode démonstration atteignable, aucun compte de démonstration, secrets neufs, sauvegarde essayée, chaîne de livraison en place, canaux et supervision en service. Un procès-verbal signé la clôt.

## 11. Recette

**11.1 Principe.** La plateforme est **recettée contre le plan de recette du dossier** : une fiche par service (RC-…), les parcours de bout en bout, les essais de sécurité E-01 à E-24. Les partenaires réels n'étant pas tous disponibles, la recette s'exécute **d'abord sur les bouchons** (`[SIMULÉ-xx]`), puis sur chaque partenaire réel quand il est branché. `recette/transactions.md`, « Ce que la recette ne peut pas prouver sans le partenaire réel », dit ce qui reste à prouver en réel.

**11.2 Comptes et données de recette.** Comptes fictifs `RECETTE-…`, sans donnée de client réel ; les rôles et l'état de chaque compte sont fixés en `recette/transactions.md`, 0.1.

**11.3 Déroulement** [PROPOSÉ] : (1) l'agence dépose une version et son rapport d'essais ; (2) le propriétaire ou son délégué rejoue les fiches par lots ; (3) chaque fiche est « passée », « non passée » ou « non vérifiable » ; (4) les anomalies sont classées en trois gravités (voir 11.4) ; (5) un procès-verbal est signé à chaque lot.

**11.4 Gravité des anomalies** [PROPOSÉ] :

| Gravité | Définition | Effet |
|---|---|---|
| **Bloquante** | argent ou titres mal comptés, donnée de client exposée, signature contournable, impossibilité de passer un ordre, fuite de ce que la maison reçoit d'un tiers | pas de recette tant qu'elle n'est pas corrigée et rejouée |
| **Majeure** | un service du catalogue ne fait pas ce que sa fiche dit, sans perte d'argent ni d'information | correction exigée avant la mise en service ; le propriétaire peut accepter une réserve par écrit |
| **Mineure** | libellé, présentation, confort | correction dans un délai convenu ; ne retient pas la recette |

**11.5 Critères d'acceptation de la version 1** [PROPOSÉ] : aucune anomalie bloquante ouverte ; aucune anomalie majeure ouverte sans réserve écrite du propriétaire ; 100 % des fiches des services « Rendre réel » (mobile money, règlement) passées sur le partenaire réel ou, à défaut, sur bouchon avec réserve écrite ; 100 % des essais de sécurité ES-02 passés ; essai de restauration réussi ; procès-verbal de bascule signé ; textes juridiques validés par la conformité.

**11.6 Garantie** : durée et étendue [À COMPLÉTER] ; pendant la garantie, toute anomalie bloquante ou majeure se corrige sans frais.

## 12. Gouvernance et conduite de projet

**12.1 Instances** [PROPOSÉ] : un point hebdomadaire propriétaire / chef de projet de l'agence (avancement, questions, risques) ; un compte rendu écrit à chaque point ; un jalon formel à chaque livrable.

**12.2 Questions et contradictions.** L'agence **pose ses questions par écrit** ; le propriétaire répond par écrit ; chaque réponse est versée au journal des décisions avec sa date. Une contradiction entre le dossier et le prototype, ou entre deux pièces du dossier, est remontée, non tranchée par l'agence.

**12.3 Changements.** Tout ajout, retrait ou modification d'un service ou d'une exigence passe par une demande de changement écrite, chiffrée en délai et en coût, acceptée par le propriétaire avant exécution. Un changement sans accord écrit n'est pas facturable.

**12.4 Rapports** : l'agence tient à jour, visible du propriétaire, l'état de chacun des 116 services (non commencé, en cours, livré, recetté) et la liste des risques.

## 13. Planning

**13.1 Échéance du propriétaire.** **31 janvier 2027** [DÉCIDÉ]. Est-ce la **livraison** de la version 1 ou la **mise en service** ? [INCONNU] (PO-15) : tant que ce n'est pas tranché, le planning ci-dessous n'est pas arrêté.

**13.2 Jalons à fixer** (dates : [À COMPLÉTER] avec l'agence) : J0 signature ; J1 rapport d'audit (L-1) ; J2 dossier de conception validé (L-2) ; J3 préproduction livrée ; J4 recette des services par lots ; J5 recette de sécurité et de bascule ; J6 mise en service ; J7 début de l'exploitation.

**13.3 Risque déclaré** [PROPOSÉ]. Environ sept semaines séparent la rédaction de ce cahier de l'échéance. Elles doivent contenir l'audit, la conception, le développement des 116 services, les flux d'argent réels et l'ouverture dans six pays. La date peut être bornée par des tiers que l'agence ne contrôle pas : la banque partenaire (à choisir), les contrats mobile money, la société de bourse et les sociétés de gestion, l'avis de la conformité, l'agrément. **L'agence dit à l'audit, par écrit, ce qui est tenable à la date et ce qui ne l'est pas**, et le propriétaire décide (réduire, repousser, ouvrir en deux temps). Le propriétaire a refusé tout découpage dans le temps ; ce refus est respecté tant qu'il n'est pas levé par écrit.

## 14. Propriété, confidentialité, réversibilité (modèle à valider par un conseil)

> Cette section est un **modèle** : elle dit ce que le propriétaire est présumé vouloir, pour que son conseil la rédige. Elle n'a aucune valeur juridique en l'état.

- **Propriété du code et des livrables** [PROPOSÉ] : propriété du propriétaire dès paiement ; l'agence reste libre de ses outils et composants préexistants, qu'elle déclare à l'audit avec leur licence. [À COMPLÉTER]
- **Licences tierces** : l'agence tient l'inventaire des composants et de leurs licences ; aucun composant dont la licence interdit un usage commercial.
- **Confidentialité** : le dossier de transmission est confidentiel (il contient des constats de sécurité). Il n'est partagé qu'avec les personnes nommées de l'agence. **Le fichier confidentiel du modèle économique n'est jamais remis à l'agence sans décision écrite du propriétaire** [PROPOSÉ]. Les commissionnements et rétrocessions, s'ils doivent être mis en œuvre, le sont par un chemin que le propriétaire désigne.
- **Données personnelles** : l'agence agit pour le compte du propriétaire ; elle n'utilise aucune donnée de client réel avant la décision ED-01 ; aucun traitement hors de la zone décidée en ED-05. [À COMPLÉTER]
- **Sous-traitance** : toute sous-traitance est déclarée et acceptée par écrit.
- **Accès et secrets** : l'agence reçoit les accès strictement nécessaires, nominatifs, retirés à la fin de la mission ; **tous les secrets sont remplacés à la fin** (rotation).
- **Réversibilité** : à tout moment et à la fin du contrat, l'agence remet le code, le schéma, les données exportées dans un format ouvert, la documentation à jour et les accès, et accompagne le transfert pendant [À COMPLÉTER].

## 15. Conditions financières

**Aucune valeur n'est proposée dans ce projet : le propriétaire n'a donné ni budget ni mode de prix.** Cases à remplir :

| Sujet | Choix du propriétaire |
|---|---|
| Mode de prix (forfait, régie, mixte) | [À COMPLÉTER] |
| Prix de l'audit, de la conception, de la version 1 | [À COMPLÉTER] |
| Jalons et échéancier de paiement | [À COMPLÉTER] |
| Prix de l'exploitation, durée, reconduction | [À COMPLÉTER] |
| Frais des services tiers (hébergement, e-mail, WhatsApp, IA, mobile money) : qui les porte | [À COMPLÉTER] |
| Pénalités de retard et plafond | [À COMPLÉTER] |
| Révision des prix, taxes, monnaie de facturation | [À COMPLÉTER] |

## 16. Risques majeurs

| Risque | Effet | Parade proposée |
|---|---|---|
| Échéance du 31 janvier trop proche pour la totalité du périmètre | livraison partielle ou retard | verdict écrit de l'agence à l'audit, décision du propriétaire (13.3) |
| Banque partenaire non choisie, contrats mobile money non signés | règlement et mobile money non réels | décision rapide du propriétaire ; recette sur bouchons avec réserve écrite |
| Agrément COSUMAF d'état inconnu | impossible d'ouvrir au public | le propriétaire instruit auprès de la conformité avant J3 |
| Données de marché sans droit de réutilisation établi | publication illicite | ED-03 ; l'agence ne republie que ce qui est établi |
| Constats de sécurité repris dans la refonte | exposition de données de clients | ES-02, preuve par essai à la recette |
| Calculs incohérents repris tels quels | mauvais chiffres affichés aux clients | EF-02 : le propriétaire tranche chaque écart |
| Personne unique pour la connaissance du produit | blocage de l'agence | questions écrites, journal des décisions, réponses sous délai convenu |

## 17. Ce qui reste à faire pour que ce cahier soit signable

1. Répondre aux **questions ouvertes** du cahier de la cible (section 10) et des points ouverts, en particulier PO-15 (31 janvier : livraison ou mise en service ?).
2. Compléter toutes les cases **[À COMPLÉTER]** : parties, budget, jalons, niveaux de service, garantie, pénalités.
3. Faire arrêter les **valeurs de la section 8** après la proposition de l'agence.
4. Faire valider par la **conformité** : agrément, textes juridiques, conservation, signature d'acte, lutte contre le blanchiment.
5. Faire relire les sections 12, 14 et 15 par un **conseil juridique** : elles sont des modèles.
6. Décider du sort du **fichier confidentiel** (support, qui y accède).
