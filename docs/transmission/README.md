# Dossier de transmission de Guichet (Purpose Capital)

**Destinataire :** l'agence qui reprend le prototype pour l'analyser, concevoir la version industrielle, la développer, la déployer, l'exploiter et la maintenir.
**Statut :** lot 1 sur 5. Ce fichier est le plan et l'état du dossier ; chaque lot ajoute ses fichiers à côté.

> Ce qui n'est pas écrit dans ce dossier n'existe pas pour l'agence. Ce qui est écrit sans preuve ou sans étiquette est à ne pas croire.

## 1. Comment lire le dossier

### Les étiquettes de certitude

| Étiquette | Sens | Comment on le sait |
|---|---|---|
| `[IMPLÉMENTÉ]` | présent et fonctionnel dans le code | fichier ou fonction cité |
| `[PARTIEL]` | commencé, incomplet ou non branché | fichier cité + ce qui manque |
| `[SIMULÉ]` | maquette, donnée fictive ou saisie à la main | source de la donnée citée |
| `[DÉCIDÉ]` | décision prise, pas encore réalisée | date et raison données |
| `[ENVISAGÉ]` | idée évoquée, non tranchée | — |
| `[HYPOTHÈSE]` | déduction de l'auteur du dossier | à confirmer par le propriétaire |
| `[INCONNU]` | information manquante | entre dans la liste des points ouverts |

### Les quatre couches

| Couche | Contenu | Écrite par | Peut être périmée ? |
|---|---|---|---|
| **1. Référence générée** | écrans et accès, routes, actions du serveur, tables, variables, tâches planifiées | un script, `npm run transmission` | **Non** : un test (`src/test/transmission-reference.test.ts`) échoue dès que le code et les fichiers divergent |
| **2. Carte de l'existant** | ce qui est réel, partiel, simulé ; calculs financiers avec exemples ; données réelles ou fictives ; dette | rédigée depuis le code, avec preuves | Oui : datée, à relire à chaque lot |
| **3. Cahier de la cible** | vision, segments, modèle économique, version 1 commercialisable, réglementaire, critères d'acceptation | le propriétaire, par entretien | Oui |
| **4. Journal des décisions** | décisions structurantes, raison, alternatives écartées | historique du dépôt + propriétaire | Oui |

## 2. État des lots

| Lot | Contenu | État |
|---|---|---|
| **1** | référence générée, installation vérifiée, plan | **fait** (ce fichier et `reference/`) |
| 2 | carte de l'existant : services, calculs, données réelles ou simulées, dette, écrans du desk | **fait pour sa première version** : sept fichiers sous `existant/` (voir 3 bis). Reste à approfondir : les écrans du client un à un, et les écrans du desk marqués « lus au niveau des en-têtes » |
| 3 | journal des décisions | **fait pour sa première version** : `decisions/journal.md`, 157 fiches ; reste à compléter avec ce que le propriétaire n'a écrit nulle part (entretien du lot 4) |
| 4 | entretien, puis cahier de la cible (vision, modèle économique, version 1, réglementaire) | **commencé** : entretien blocs 1 à 3 faits (`entretien/notes.md`), bloc 4 laissé ouvert pour l'agence ; cahier de la cible rédigé (`cible/cahier.md`) ; fichier confidentiel (modèle économique) **pas écrit**, hors dépôt |
| 5 | exploitation, sécurité, plan de recette, annexes, points ouverts | **fait pour sa première version** : plan de recette sur les 116 services (`recette/`), document de sécurité (`securite/`), exploitation et runbook (`exploitation/`), glossaire (`annexes/`), points ouverts consolidés (`points-ouverts.md`) |

## 3. Ce que contient le lot 1

| Fichier | Contenu |
|---|---|
| [`reference/ecrans.md`](reference/ecrans.md) | chaque écran, son adresse, qui peut l'ouvrir |
| [`reference/routes.md`](reference/routes.md) | routes du serveur (API, tâches, webhooks, exports), méthodes, garde |
| [`reference/actions.md`](reference/actions.md) | actions du serveur appelables depuis le navigateur |
| [`reference/tables.md`](reference/tables.md) | tables, colonnes, types, sécurité par ligne, énumérations |
| [`reference/variables.md`](reference/variables.md) | variables d'environnement : noms, visibilité, rôle (jamais de valeur) |
| [`reference/taches-planifiees.md`](reference/taches-planifiees.md) | les tâches de `vercel.json`, horaires en UTC |
| `README.md` (ce fichier) | plan, sources, constatations, points ouverts |

Les décomptes figurent en tête de chaque fichier (ils changent avec le code, donc ne sont pas répétés ici). Pour les régénérer : `npm run transmission`. Pour vérifier qu'elles sont à jour : `npm test` (le test `transmission-reference` échoue sinon).

## 3 bis. Ce que contient le lot 2 jusqu'ici

| Fichier | Contenu |
|---|---|
| [`existant/services.md`](existant/services.md) | catalogue des services aux clients en **sept natures** (informer, éduquer, outils, transactions, compte et conformité, relation, interne) : synthèse, recoupements, relevés non recoupés, questions pour la conformité |
| [`existant/services-1-3-informer-eduquer-outils.md`](existant/services-1-3-informer-eduquer-outils.md) | fiches des natures 1 à 3, avec la provenance des données (dix chaînes de chargement) |
| [`existant/services-4-transactions.md`](existant/services-4-transactions.md) | fiches de la nature 4 : qui exécute chaque étape, cycle de vie, intégrations |
| [`existant/services-5-7-compte-relation-interne.md`](existant/services-5-7-compte-relation-interne.md) | fiches des natures 5 à 7, annexe des champs du dossier KYC (noms seulement) |

| [`existant/calculs.md`](existant/calculs.md) | 45 calculs (K-01…K-45), chacun avec un exemple **exécuté** sur la vraie fonction avec des valeurs inventées, les cas limites, le test qui le garde ; incohérences entre deux calculs de la même chose |
| [`existant/donnees.md`](existant/donnees.md) | l'origine de chaque famille de données (réel, simulé, démonstration, saisi à la main), les chaînes d'alimentation, ce que l'application montre sans `.env.local`, les droits de réutilisation des sources ([INCONNU]) |
| [`existant/dette.md`](existant/dette.md) | 45 fiches de dette technique (D-01…D-45), par gravité et effort ; attention : `docs/plan-dette.md` traite de la dette du **marché**, pas de la dette technique |
| [`existant/desk-A-L.md`](existant/desk-A-L.md), [`existant/desk-M-Z.md`](existant/desk-M-Z.md) | 81 écrans du desk (DK-01…DK-43, DM-01…DM-38) : accès, lectures, écritures, audit, second regard, dépendances |
| [`decisions/journal.md`](decisions/journal.md) | couche 4 : 157 décisions datées (DEC-001…DEC-157), dix-huit renversements, chronologie, questions ouvertes |

Les tests `src/test/transmission-services.test.ts` et `src/test/transmission-releves.test.ts` gardent la forme de ce catalogue (identifiants uniques, étiquette et preuve par fiche, synthèse alignée, aucun secret, aucun chiffre de ce que la maison perçoit de tiers).

## 3 ter. Ce que contient le lot 4 jusqu'ici

| Fichier | Contenu |
|---|---|
| [`entretien/notes.md`](entretien/notes.md) | réponses du propriétaire par bloc, avec leur certitude ([DÉCIDÉ], [INTERPRÉTÉ], [INCONNU]), et les questions restées ouvertes |
| [`cible/cahier-des-charges.md`](cible/cahier-des-charges.md) | le **projet de cahier des charges** (14 décembre 2026, complété le 26 par la **place de marché des sociétés de bourse**, EM-01 à EM-13) : exigences numérotées (fonctionnelles EF et EM, données ED, partenaires EP, sécurité ES, non fonctionnelles EN), livrables, exploitation, recette et critères d'acceptation, gouvernance, planning, modèle de clauses ; **les cases que seul le propriétaire peut remplir restent [À COMPLÉTER]** (parties, budget, jalons, niveaux de service, garantie, pénalités), rien n'y est inventé |
| [`cible/cahier.md`](cible/cahier.md) | ce que l'agence doit faire, vision, périmètre (les 116 services, tous dans le périmètre, avec l'écart à combler pour chacun), partenaires et passerelles, règles de la maison à conserver, calendrier et risques, questions ouvertes |

Le test `src/test/transmission-cible.test.ts` garde le cahier : il liste exactement les services du catalogue, sans secret ni chiffre de ce que la maison perçoit de tiers.

## 3 quater. Ce que contient le lot 5

| Fichier | Contenu |
|---|---|
| [`recette/informer-eduquer-outils.md`](recette/informer-eduquer-outils.md), [`recette/transactions.md`](recette/transactions.md), [`recette/compte-relation-interne.md`](recette/compte-relation-interne.md) | une fiche de recette par service (RC-…), avec étapes, résultat attendu, traces, cas limites, preuve à archiver et écart à combler ; onze parcours de bout en bout ; quinze scénarios négatifs de sécurité ; la liste de ce que la recette ne peut pas prouver sans le partenaire réel |
| [`securite/securite.md`](securite/securite.md) | modèle de menace, authentification, autorisation, base, intégrité, secrets (noms seulement), intégrations ; registre de 37 constats (S-01…S-37) et 19 observations (X-01…X-19) ; 24 exigences pour la refonte (E-01…E-24) reliées aux constats |
| [`exploitation/exploitation.md`](exploitation/exploitation.md) | architecture d'exécution, déploiement, base et migrations, tâches planifiées, variables (dont les noms réellement posés en production le 13 décembre 2026), supervision, runbook de vingt incidents, opérations manuelles du desk, liste de contrôle avant l'ouverture, classement des 368 scripts |
| [`annexes/communiques-du-tresor.md`](annexes/communiques-du-tresor.md) | les **communiqués d'annonce** des Trésors (OTA et BTA) : cinq pièces lues (Congo, RCA, Guinée équatoriale), ce qu'ils contiennent, une ligne ou plusieurs, abondement, rachat, syndication, **le temps dont on dispose**, d'où ils viennent, anomalies relevées |
| [`annexes/adjudication-de-bout-en-bout.md`](annexes/adjudication-de-bout-en-bout.md) | le service d'adjudication de l'annonce de la séance au remboursement : intervenants et rôles, états d'un ordre, **parcours de l'argent** (deux modèles à trancher), écritures à chaque étape, calculs chiffrés, seize modules à construire, écarts du prototype, douze questions à poser |
| [`annexes/procedure-adjudication-sgi.md`](annexes/procedure-adjudication-sgi.md) | la **procédure cible** du communiqué à la livraison des titres, avec **cinq schémas en couloirs par rôle** (échéances, publication d'un communiqué, annonce à l'ordre, fonds et soumission, règlement-livraison), quand des sociétés de bourse accréditées publient leurs annonces : acteurs, dix phases, états de l'ordre, parcours de l'argent en trois variantes, documents, échanges, frictions, **discussion du rôle de la plateforme après l'intérêt du client** (mise en relation, service de fonds et de titres, ou orchestration sans garde), quatorze questions bloquantes |
| [`annexes/sondage-avant-seance.md`](annexes/sondage-avant-seance.md) | le sondage d'avant séance, service à part pour des partenaires privilégiés : ce qui est décrit, ce que le prototype fait déjà (écrans réels), l'écart, les questions |
| [`annexes/partenaires.md`](annexes/partenaires.md) | les partenaires (adjudication, marché boursier, banques, fonds, sondage) : identité, rôle, logins, cycle de vie, gestion déléguée, grille des standards internationaux |
| [`annexes/architecture-des-services.md`](annexes/architecture-des-services.md) | les **cinq services principaux** et les **fonctionnalités transversales** : descriptif, points importants, points d'attention (PO-82) |
| [`annexes/diaspora-et-rapatriement.md`](annexes/diaspora-et-rapatriement.md) | l'**audit du rapatriement des fonds d'un investisseur de la diaspora** : quatre couches, douze risques, parcours en quatorze étapes, ce que l'on peut promettre (PO-84 à PO-88) |
| [`annexes/procedure-marche-boursier.md`](annexes/procedure-marche-boursier.md) | la **procédure cible d'un ordre sur la cote** : intermédiaire agréé, compte d'opérations, écarts avec le prototype (PO-69, PO-70) |
| [`annexes/procedure-marche-secondaire.md`](annexes/procedure-marche-secondaire.md) | la **procédure cible du gré à gré professionnel** (ex-marché secondaire) : contact entre les parties, règlement par l'intermédiaire (PO-71, PO-72) |
| [`annexes/procedure-marche-secondaire-particuliers.md`](annexes/procedure-marche-secondaire-particuliers.md) | le **gré à gré particuliers** (service à part, appariement assisté) : vente validée, compte titres dédié, messagerie anonyme, échange par le partenaire (PO-76 à PO-79) |
| [`annexes/glossaire.md`](annexes/glossaire.md) | 90 termes de la zone, des instruments, du marché, des ordres et de la conformité, avec leur mention d'origine |
| [`points-ouverts.md`](points-ouverts.md) | les 88 questions restées ouvertes dans tout le dossier, par destinataire : tranchées, à fermer par la refonte, propriétaire, conformité, agence |

Le test `src/test/transmission-lot5.test.ts` garde ces fichiers : la recette couvre exactement les 116 services avec l'écart du cahier, les constats de sécurité et leurs exigences se renvoient l'un à l'autre, les points ouverts n'ont pas de doublon et couvrent ceux que le dossier cite.

## 4. Inventaire des sources

### Accessibles à l'auteur du dossier

| Source | Utilisation |
|---|---|
| Le dépôt (`src/`, `supabase/migrations/`, `scripts/`, `vercel.json`, `.env.example`) | couches 1 et 2 |
| Les documents du dépôt : `README.md`, `ETALON.md` (doctrine de design, 1 029 lignes), `CLAUDE.md` (règles de la maison), `OPERATIONS.md`, `DEPLOY.md`, `CHANTIERS.md`, `docs/`, `src/data/docs/*.ts` (pages d'aide et de documentation, datées) | couches 2 et 4 |
| L'historique git (1 623 commits depuis le 14 septembre 2026) | couche 4 |
| Les commentaires du code qui datent leurs décisions (« décidé le… ») | couche 4 |
| La base Supabase de production, en **lecture de structure** (liste des tables, sécurité par ligne) | contrôle de la couche 1 |
| Le projet Vercel : déploiements, noms des variables posées en production | contrôle des couches 1 et 8 |

### Non accessibles : à fournir ou à demander

| Manque | Conséquence |
|---|---|
| Les conversations des sessions antérieures à celle-ci (le projet date de plus de trois mois) | les raisons et les options écartées des premiers mois sont reconstituées depuis les commits, ou restent `[INCONNU]` |
| Les contrats, l'agrément, les échanges avec la COSUMAF, la BVMAC, la BEAC, les banques, les sociétés de gestion | cahier de la cible : vous seul |
| Le dispositif LBC/FT réel, les validations juridiques des textes du site | cahier de la cible, annexe conformité : vous seul |
| Les comptes (domaine, hébergement, base, messagerie) : propriétaires et accès réels | exploitation : vous seul |
| Les données de clients réels | **non lues, volontairement** |
| Les documents que vous avez fournis hors dépôt (bulletins, communiqués, textes) | listés au lot 5 si vous m'en donnez l'inventaire |

## 5. Constatations du lot 1 (faits vérifiés le 13 décembre 2026)

### Installation

| Fait | Étiquette |
|---|---|
| Depuis un clone vierge du dépôt : `npm ci` installe 614 paquets en environ 20 secondes. | `[IMPLÉMENTÉ]` |
| Sans fichier `.env.local`, le serveur de développement démarre sur les données de démonstration en mémoire (`src/data/seed.ts`) et les pages `/`, `/aide`, `/connexion`, `/placements` répondent 200. | `[IMPLÉMENTÉ]` |
| `npm run poste` (le contrôle de poste du dépôt) déclare **bloquant** l'absence de `.env.local`, alors que l'application tourne sans. Le message demande de le copier « depuis l'autre poste », ce qui n'a pas de sens pour l'agence. | `[PARTIEL]` : à reformuler ; point ouvert **PO-02** |
| Version de Node : plancher 20.9, référence 22 (`.nvmrc`). Les essais ont tourné ici sous Node 22.23. | `[IMPLÉMENTÉ]` |

### Documentation du dépôt : écarts constatés

| Document | Ce qu'il dit | Ce qui est vrai |
|---|---|---|
| `README.md`, « Reprendre le développement » | « les 110 migrations, les essais, les 357 scripts » | **137 fichiers de migration** (numérotés de 0001 à 0138, le **numéro 0069 n'existe pas**), **368 scripts** |
| `README.md`, « Brancher Supabase » | exécuter `0001_init.sql`, `0002_auth.sql`, puis `seed.sql` | il faut **toutes** les migrations dans l'ordre ; le chemin décrit est celui du 16 septembre |
| `DEPLOY.md` | « 30 minutes », migrations « `0001` … `0011` » | même écart ; une grande partie des variables est apparue depuis (voir `reference/variables.md`) |
| `OPERATIONS.md` | cahier d'exploitation du desk, détaillé | à relire page par page contre le code (lot 5) |

Ces écarts ne sont **pas corrigés** par le lot 1 : ils entrent dans la carte de l'existant (lot 2), où chaque affirmation sera relue contre le code.

### Base de données : code contre production

| Fait | Étiquette |
|---|---|
| Les 66 tables de la base de production sont toutes déclarées par les migrations du dépôt. | `[IMPLÉMENTÉ]` |
| Le code en déclare 67 : **`mobile_money_payments`** (migration `0138_versements_mobile_money.sql`) **n'est pas en production**. La passerelle de paiement est donc non branchée. | `[PARTIEL]` |
| Sur les 66 tables en production, la sécurité par ligne est activée **sur toutes**. Mais cinq migrations ne l'écrivent pas : `debit_batches`, `debit_draws`, `direct_debit_mandates`, `incoming_transfers`, `relectures_mesurees`. Une base reconstruite par les seules migrations les laisserait ouvertes à la clé publique. D'où elle vient en production (réglage du projet ou action manuelle) : on ne le sait pas. | `[INCONNU]` : point ouvert **PO-03** |
| Le lecteur de migrations n'écrit pas les politiques de sécurité, les fonctions, les déclencheurs ni les vues : `reference/tables.md` n'en dit que le nombre de politiques par table. Le schéma complet en SQL exigerait un export de la base ; il n'est pas dans le dépôt. | `[PARTIEL]` : point ouvert **PO-04** |

### Routes : ce que la référence montre déjà

| Fait | Étiquette |
|---|---|
| 8 routes n'ont aucune garde reconnue au texte : `/auth/callback`, `/auth/session`, `/indice/note/[trimestre]/pdf`, `/indice/serie.csv`, `/offres/[id]/doc/[n]`, `/offres/[id]/fiche`, `/pieces/[id]`, `/societes/[mnemo]/rapport`. Sauf `/auth/*`, elles sont derrière la porte de connexion du proxy (`src/proxy.ts`). La route `/pieces/[id]` se dit publique par nature (copie d'une source publique) et est servie sous bac à sable. Ce n'est pas un défaut démontré : c'est une liste à relire dans l'audit de sécurité. | `[HYPOTHÈSE]` : point ouvert **PO-05** |

## 5 bis. Constatations du lot 2 (lectures du 13 décembre 2026, non toutes recoupées)

Chaque ligne renvoie à la fiche qui la porte ; une fiche non recoupée est une **lecture** du code, le fichier cité fait foi. Le propriétaire a décidé de **ne pas corriger** pour l'instant CV-01 et CV-02 ; les constats ci-dessous sont dans le même cas tant qu'il n'a pas décidé.

| Constat | Où |
|---|---|
| Les actions de publication, de suppression et de remise à zéro du Référentiel n'exigent que le rôle desk et acceptent tous les types, dont le compte de règlement, le barème et le registre des personnes écartées : elles contournent les écrans réservés à la direction | `existant/desk-M-Z.md`, DM-14 |
| Trois fonctions exportées de fichiers « use server » (`clientCash`, `demandesOuvertes`, `preferredChannel`) ne vérifient aucun accès ; les deux premières rendent des positions d'espèces. Leur appel de l'extérieur n'a pas été testé | `existant/desk-A-L.md` et `desk-M-Z.md`, DM-13 |
| `arreterRegle` écrit dans le journal d'audit la règle de frais entière avant et après, champs « reçu de tiers » compris : le journal est lu par tout opérateur du desk | `existant/desk-A-L.md` (frais) |
| Écritures sans `audit()` : ingestion du bulletin, note d'indice publiée, génération et marquage « signé » des documents, robot en mode « live » | `existant/desk-A-L.md`, `desk-M-Z.md` |
| Des mouvements d'espèces (encaissement, versement, règlement d'ordre) se font d'une seule main, sans second regard | `existant/desk-A-L.md`, `desk-M-Z.md` |
| Trois calculs du rendement d'un même bon donnent trois résultats (6,177 %, 6,322 %, 6,091 % pour 6 % sur 91 jours) ; le TRI d'une même OTA diffère entre deux fonctions ; les frais d'un fonds diffèrent entre l'estimation et `positionFor` | `existant/calculs.md`, section « Incohérences » |
| Le mobile money peut tourner sur une passerelle simulée en production par une variable, et crédite alors la provision sans le dire à l'écran | `existant/donnees.md` |
| Cinq tables sans sécurité par ligne dans les migrations ; aucun essai de sécurité contre une vraie base ; aucune sauvegarde restaurable ; aucune intégration continue ; 25 alertes `npm audit` dont une critique sur `next` | `existant/dette.md` |
| L'article 4 de la convention dit encore « code à usage unique » alors que la signature est passée au PIN du compte le 23 novembre 2026 | `decisions/journal.md`, DEC-073 |

## 6. Points ouverts du lot 1

> **Version consolidée de tous les lots : [`points-ouverts.md`](points-ouverts.md).** Ce tableau garde les points tels qu'ils ont été écrits au lot 1.

| Id | Question | Pour qui |
|---|---|---|
| PO-01 | Quelle est la forme exacte de l'attente de l'agence : audit seul, conception, développement, exploitation ? (Le dossier suppose « audit, conception de la version industrielle, développement ».) | le propriétaire |
| PO-02 | Faut-il reformuler `npm run poste` pour un poste qui n'a pas de `.env.local` (cas de l'agence) ? | le propriétaire, puis l'agence |
| PO-03 | D'où vient la sécurité par ligne des cinq tables citées, en production ? Faut-il écrire une migration qui l'active ? | le propriétaire |
| PO-04 | Export du schéma complet de production (SQL) à joindre au dossier. | le propriétaire |
| PO-05 | Relire les 8 routes sans garde reconnue (liste ci-dessus) lors de l'audit de sécurité. | l'agence |
| PO-06 | Confidentialité : le modèle économique, les rétrocessions et le commissionnement iront dans un fichier séparé à ne transmettre qu'après accord de confidentialité (recommandation acceptée le 13 décembre 2026). | le propriétaire |
| PO-08 | **Sécurité, priorité haute.** Un client connecté peut, d'après les politiques et les droits de colonne en production, modifier lui-même `status`, `screening` et `review` de son dossier KYC et `tier`, `mesure*` de son profil (voir CV-01 dans `existant/services.md`). Confirmer sur une base de test, puis corriger par une migration. | le propriétaire, puis l'agence |
| PO-09 | **Sécurité.** Le registre des personnes écartées est prévu pour la table `reference`, lisible par tous (CV-02). Aucune inscription n'existe aujourd'hui : le déplacer vers `desk_prive` avant la première. | le propriétaire |
| PO-10 | Code de signature tiré par `Math.random` (CV-03) et webhook WhatsApp sans vérification de signature (CV-04). | l'agence |
| PO-11 | Les constats de la section 5 bis (accès trop large du Référentiel, fonctions sans garde, audit des frais, espèces sans second regard) : à traiter ou à laisser à l'agence. | le propriétaire |
| PO-12 | Quel calcul du rendement et des frais d'un fonds fait foi quand deux fonctions divergent ? (`existant/calculs.md`) | le propriétaire, puis l'agence |
| PO-13 | Droits de réutilisation des données BVMAC, BEAC et des pièces d'émetteurs : aucune autorisation n'est versée au dépôt. | le propriétaire, la conformité |
| PO-14 | L'article 4 de la convention de signature dit « code à usage unique » alors que la signature est au PIN : à corriger (texte juridique). | la conformité |
| PO-07 | Où versionner ce dossier : dans le dépôt (`docs/transmission/`, choix retenu) ou hors dépôt ? | le propriétaire |

## 7. Règles du dossier

- **Aucun secret** n'y est écrit : seulement le nom, le rôle et le lieu de stockage des variables.
- **Aucune donnée personnelle** de client réel.
- **Rien de ce qui touche à ce que la maison perçoit** (rétrocessions, part des droits, commissionnement) ne s'écrit dans les fichiers de ce dossier destinés à tous : cela ira dans le fichier séparé du lot 4 (voir PO-06).
- Une affirmation sans fichier cité et sans étiquette est une erreur du dossier : la signaler.
