# Catalogue des services : natures 1, 2 et 3 (informer, éduquer, outils)

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code (lecteur en lecture seule, aucune donnée de client lue), puis recoupé en partie par l'auteur du dossier : voir [`services.md`](services.md), section « Recoupements ». Une fiche non recoupée est une **lecture**, pas une preuve : le fichier cité fait foi.
>
> Les colonnes « Conformité » ne contiennent que des **questions** : rien n'est qualifié en droit. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à la [synthèse](services.md).

Relevé fait le 13 décembre 2026 sur le dépôt `/home/user/guichet`, en lecture seule. Aucune base n'a été interrogée, aucune commande qui écrit n'a été lancée, aucun test n'a été exécuté : tout ce qui suit vient de la lecture du code, des migrations et des tests existants. Là où l'état réel d'une base ou d'un compte serait nécessaire, c'est écrit [INCONNU].

## 0. Légende et règles de lecture

- **Étiquettes** : [IMPLÉMENTÉ], [PARTIEL], [SIMULÉ], [HYPOTHÈSE], [INCONNU]. Une seule par service.
- **Ce que le code fait** est distingué de **ce que le commentaire dit vouloir faire**. Chaque écart constaté est signalé « écart code / commentaire ».
- **Accès**. `src/lib/porte.ts` ouvre sans compte : `/`, `/aide`, `/placements`, `/a-propos`, `/connexion*`, `/ouvrir-un-compte`, `/ne-plus-recevoir`, la branche `/info/`, `/auth/`, `/api/`, les notes `/indice/notes` et `/indice/note/<trimestre>` (page et PDF), et `/offres/<id>` seul (aperçu : identité de la ligne, sans prix ni rendement : `src/app/offres/[id]/ApercuPartage.tsx`). Tout le reste est « connecté » : `src/proxy.ts` (matcher sur toutes les adresses sauf les fichiers statiques) renvoie vers `/connexion` toute adresse hors liste blanche. « Connecté » veut dire une session, quel que soit le niveau du dossier ; la page `src/app/Dossier.tsx` (ligne 144-160) confirme que « Le marché », « Les instruments », les notes sont ouverts à tout compte créé « sans attendre l'ouverture du compte-titres ».
- **Chaînes de chargement** (C1 à C10, §1) : chaque service renvoie à la sienne au lieu de la répéter.
- **Langues**. Le français est écrit dans le code ; l'anglais est un dictionnaire indexé par le français (`src/i18n/core.ts`, 50 fichiers `src/i18n/en-*.ts`). Une clef absente s'affiche en français sans erreur. Le test `src/test/francais-sans-anglais.test.ts` surveille tout `src` depuis le 2 octobre 2026, ce qui est une garde, pas une mesure de couverture. Je n'ai pas mesuré la couverture service par service : « FR + EN » signifie « branché sur le dictionnaire », pas « 100 % traduit ».
- **Droits de réutilisation** : voir §6. Réponse générale : [INCONNU] pour toutes les sources.
- **Ne pas confondre** : la table `reference` est lisible publiquement ; ce que la maison perçoit des partenaires ou émetteurs « existe, voir fichier séparé confidentiel » (rien n'est décrit ici). Voir `CLAUDE.md`.

## 1. Chaînes de chargement (provenance) réutilisées par les fiches

| Id | Source | Mode | Fréquence / déclencheur | Fichiers | Tables écrites |
|---|---|---|---|---|---|
| **C1** | BVMAC, « Bulletin Officiel de la Cote » (PDF `BOC-AAAAMMJJ.pdf`, adresse déterministe `bvm-ac.org/wp-content/uploads/AAAA/MM/`) | **Cron automatique**, lecture déterministe du PDF (texte puis lecture géométrique), sans IA | `/api/cron/boc` : `30 18 * * 1-5` UTC (soit 19 h 30 à Douala, lundi à vendredi) ; rattrape les séances manquantes de la semaine ; `?from=&to=` et `?arriere=1` pour l'historique ; secours : le desk dépose le PDF reçu par courriel | `src/app/api/cron/boc/route.ts`, `src/lib/market/boc.ts` (`ingestBoc`, `catchUp`, `validate`), `boc-parse.ts`, `boc-geometrie.ts`, `lecteur-version.ts` (version 6+ : chaque lecture porte le numéro de son lecteur) | `market_bulletins`, `quotes`, `fund_navs`, encours de dette (`beac_encours_lignes` / migration 0096 selon `encours-dette.ts`), `offers` (lignes cotées créées ou rafraîchies, `price_source = boc`) ; PDF gardé dans le bucket privé `sources` (`boc/…`) |
| **C2** | BEAC, page « Annonces et communiqués » (`beac.int/m-des-titres-publics/annonces-et-communiques/`) | **Cron automatique**, lecture du tableau HTML (titre du communiqué), pas d'IA ; ne publie rien | `/api/cron/beac` : `0 9 * * *` UTC, tous les jours | `src/app/api/cron/beac/route.ts`, `src/lib/market/beac.ts`, `beac-journal.ts` | journal `beac_observations`, dépôt « À valider » (`createIntake`), séances vides dans « Adjudications » ; PDF dans `sources` (`beac/…`) |
| **C3** | Communiqués de résultats des Trésors (scans PDF diffusés par la BEAC) et exports **OJA** (plateforme d'adjudication des Trésors) | **Extraction par IA proposée** (`auction-extract.ts`, modèle par défaut `claude-opus-5`, variable `AUCTION_READ_MODEL`) ; **import de fichier OJA** par le desk (`import-oja.ts`, lu dans le navigateur) ; saisie manuelle. **Rien n'est repris sans confirmation d'une personne** | `/api/cron/lire-adjudications` existe mais **n'est pas dans `vercel.json`** : appel manuel seulement ; le reste est fait au desk (`/desk/adjudications`, `/desk/adjudications/import`) | `src/lib/market/auction-extract.ts`, `auction-results.ts`, `import-oja.ts`, `oja.ts`, `adjudications-client.ts` | `auction_results` (44 colonnes ; `confirmedBy`, `setAsideAt`) |
| **C4** | BEAC : « Statistiques mensuelles du marché des valeurs du Trésor » (encours officiel par pays) et bulletin portant la courbe publiée (page 5, trois Trésors) | Encours : **script manuel** `scripts/lire-statistiques-mensuelles.mjs --ecrire` (chemin de bibliothèque Windows en dur). Courbe : **cron** qui relève le tracé vectoriel du PDF | `/api/cron/beac-courbe` : `0 5 3 * *` UTC, mensuel | `src/app/api/cron/beac-courbe/route.ts`, `src/lib/market/beac-bulletin.ts`, `beac-recuperation.ts`, `scripts/lire-statistiques-mensuelles.mjs` | `beac_encours_officiel`, `beac_cout_ressources`, `beac_curves`, `beac_yield_curves` |
| **C5** | FMI (Perspectives de l'économie mondiale, API `imf.org/external/datamapper`) et Banque mondiale (`api.worldbank.org`) | **Cron automatique** | `/api/cron/pays` : `0 6 5 * *` UTC, mensuel (le FMI publie deux fois par an, la Banque mondiale une) | `src/app/api/cron/pays/route.ts`, `src/lib/market/pays-lecture.ts`, `pays.ts` | `pays_indicateurs` (chaque valeur : année, source, drapeau « estimation ou prévision », date de lecture) |
| **C6** | Saisie manuelle du desk (pièces publiques citées) | Saisie au desk | Trimestrielle pour les faits d'agence ; à la demande pour budgets, actualités, annonce, référentiel | `/desk/pays`, `/desk/budgets`, `/desk/actualites`, `/desk/annonce`, `/desk/referentiel` | `entite_faits`, `budgets_etats`, `pieces_archivees`, `news`, `reference` (genre `annonce`, leçons, glossaire, types, sociétés) |
| **C7** | Données en dur dans le code, reprises à la main de pièces publiées | Code | À chaque modification (publication = déploiement) | `src/data/companies.ts`, `issuers.ts`, `issuer-registry.ts`, `bond-terms.ts`, `lessons*.ts`, `parcours.ts`, `risques.ts`, `services-risques.ts`, `src/lib/glossary.ts`, `src/data/docs/*.ts` | aucune (surchargé par `reference` quand le desk le décide : `src/lib/reference.ts`) |
| **C8** | Site de la BVMAC, page « sociétés cotées » (`espace-emetteurs/societes-cotees-a-la-bvmac/`) | **Cron automatique**, lecture des liens de documents et archivage | `/api/cron/emetteurs` : `0 6 * * 1` UTC, hebdomadaire | `src/app/api/cron/emetteurs/route.ts`, `src/lib/companies/collect.ts` | `issuer_documents` ; copie dans `sources` |
| **C9** | Flux RSS `bvm-ac.org/feed/` + flux de la variable `NEWS_FEEDS` + liens envoyés par un membre | **Cron** de veille (rien n'est publié seul) puis tri et rédaction au desk | `/api/cron/actualites` : `0 4 * * *` UTC (veille + test de chaque lien publié) | `src/lib/news/watch.ts`, `model.ts`, `index.ts` | `news` (statuts `recu`, `brouillon`, `publiee`, `ecartee`) |
| **C10** | Calcul interne à partir de C1 | **Cron** qui prépare, **personne ne diffuse sans relecture** (dit par le code et `docs/notes-de-marche.md`) | `/api/cron/note-indice` : `40 6 3 * *` ; `/api/cron/note-trimestre` : `0 7 5 1,4,7,10 *` | `src/lib/market/index-note.ts`, `index-quarter.ts`, `src/lib/documents/generate.ts` | `documents` (type `note_indice`) |

Chaînes de fond qui ne sont **pas** dans mon périmètre mais touchent les mêmes pages : `/api/cron/coupons`, `/api/cron/suivi` (envoi des alertes, voir O-04 et O-06), `/api/cron/actualites-hebdo` (I-19), `/api/chaud` (réchauffeur de fonctions toutes les 5 minutes de 5 h à 21 h UTC, n'écrit rien).

**Contrôles de qualité de C1** (`src/lib/market/boc.ts` `validate`, `coherence.ts`, `reconcile.ts`, `vl-coquille.ts`, `health.ts`) : nombre de lignes lues contre la séance précédente (seuils : 4 actions, 8 obligations, 10 OPCVM), clôture hors des seuils journaliers, cours obligataire hors de 50 à 130 %, coupon couru incohérent, date du cours précédent postérieure à la séance, écart de plus de 15 % avec le dernier cours, lignes présentes hier et absentes aujourd'hui, encours dont titres × nominal résiduel × cours ne rend pas l'encours imprimé, VL nulle ou antérieure à la création du fonds. `coherence.ts` porte cinq règles (chaînage, bande, nominal, saut, identité) ; `reconcile.ts` confronte les lignes publiées au bulletin ; `alertDesk()` prévient le desk à chaque tour du cron boc. Ces contrôles désignent, ils ne corrigent pas, sauf la coquille d'année de janvier des VL (`vl-coquille.ts`, réparée seule).

## 2. Ce qui est de démonstration et reste visible en production

À lire avant les fiches, car il revient dans presque toutes.

1. **Lignes marquées « exemple » dans l'instantané de production du 30 septembre 2026.** `src/data/reference.json` (produit par `scripts/semis-reference.mjs` depuis les tables `offers` et `auction_results`, « efface ce qui reste d'une personne ») contient 101 offres, dont **10 portent `isExample: true`** avec des statuts `published` ou `live` : `bhc-ipo-t1`, `bhc-ipo-t2`, `cg-bta-52-2027`, `cg-ota-2028`, `ex-cm-ota-2031` (une ligne du jeu d'essai, identifiant `ex-…`), `rca-ota-a-2028`, `rca-ota-b-2029`, `rca-ota-c-2028`, `rca-rachat-2026-11`, `rca-rachat-2026-12`. Preuve : ce fichier ; lecture : `src/data/reference.ts`. L'étiquette « exemple » n'est dessinée que sur la fiche (`src/app/offres/[id]/FicheHead.tsx` ligne 66) ; `src/lib/domain/listes.ts` ne filtre pas `isExample` et aucune carte de liste ne l'affiche. **Si ces lignes sont toujours en base aujourd'hui : [INCONNU]** (aucune requête de production). Sept d'entre elles correspondent à de vrais communiqués de septembre 2026 (`src/data/seed.ts`, en-tête) : elles sont donc **MIXTES** (chiffres réels, drapeau « exemple » posé en base).
2. **Trois comptes d'essai en production** (décision du 10 octobre 2026, `src/lib/domain/demo.ts`) : leurs ordres, positions et dossiers existent en base, sont écartés des comptes et rapports (`sansLaDemo`) et gardés dans le carnet du desk. Un client ne voit que ses propres données ; ces comptes sont donc la seule « démonstration » montrée côté client, à leur titulaire.
3. **Jeux de démonstration en mémoire** : `src/data/seed.ts`, `cote-seed.ts` (cours « inventés, ronds, ceux d'aucune séance » pour 7 lignes), `news-seed.ts`, `budgets-seed.ts`, `gestes-seed.ts` ne servent que le dépôt mémoire (`src/lib/data/index.ts` : Supabase dès que `NEXT_PUBLIC_SUPABASE_URL` est posé ; la branche `essai` force la mémoire, `src/lib/essai.ts`). **Ils ne sont pas visibles en production** tant que la variable est posée. `supabase/seed.sql` (offres exemples, 16 intentions de démonstration) est « facultatif » (`DEPLOY.md` ligne 12) : l'avoir exécuté en production est [INCONNU].
4. **Chiffres d'exemple dans les textes** : « Les chiffres sont des exemples » (`src/app/info/investir/page.tsx`), exemples chiffrés de la documentation du desk (`src/data/docs/indice.ts`, jamais publique). Aucun test ne vérifie qu'un exemple ne soit pas pris pour un relevé : question en §7.

## 3. INFORMER (nature 1)

### I-01 Cours et fiche d'une action cotée
- **Fait pour le client** : montre le cours de clôture, la variation, la courbe, les volumes, le dividende, la capitalisation et les repères de liquidité de chacune des sept actions de la BVMAC.
- **Écrans / fichiers** : `/titres` (liste, `src/app/TitresBody.tsx`), `/offres/[id]` (fiche : `src/app/offres/[id]/FicheAction.tsx`, `SeancesDeLAction.tsx`, `src/components/CourbeDuCours.tsx`), `/societes` (voir I-09). Calculs de lecture : `src/lib/market/fiche-action.ts`, `periodes.ts`, `performe.ts`, `dividende-brut.ts`, `src/lib/domain/listes.ts`.
- **Accès** : connecté ; la fiche seule est ouverte aux visiteurs en aperçu sans chiffre (`porte.ts`, `ApercuPartage.tsx`).
- **Provenance** : source BVMAC (C1). Mode : cron quotidien à 18 h 30 UTC ; données réelles. Champ par champ : cours, volumes, seuils, dividende (colonne « dernier dividende » du BOC), flottant et capital : BOC ; **dividende brut** : le brut publié par la société remplace le net du bulletin quand les deux se correspondent (`dividende-brut.ts`, bornes 0,85 à 1,02) ; identités (nombre de titres, flottant) : saisie en dur (`src/data/companies.ts`, C7). Fraîcheur affichée : « Dernière transaction » avec sa date, et séance de la donnée (`SeancesDeLAction.tsx`) ; une ligne absente d'un bulletin garde son dernier cours daté (`src/data/docs/sources.ts`, chapitre « bulletin »). Contrôles : voir C1. Donnée : **RÉELLE** pour le cours ; **MIXTE** pour les ratios (cours réel × comptes copiés à la main). Démonstration visible en production : non pour la cote (cours de `cote-seed.ts` en mémoire seulement) ; lignes « exemple » : voir §2 point 1 (aucune action de la cote n'y figure dans l'instantané, hors `bhc-ipo-*` qui sont des offres primaires BGFI).
- **Tables lues** : `offers`, `quotes`, `market_bulletins` (lecture réservée aux `authenticated` : migration `0010_boc.sql` lignes 79-83).
- **Calcul** : `rendementDividendePct`, `capitalisation`, `rapportCoursBenefice`, `coursSurValeurComptable` (`src/lib/finance.ts`). Exemple vérifié : `src/lib/finance.test.ts` « la capitalisation… (SAFACAM, démonstration) » : 32 000 FCFA × 1 242 000 titres = 39 744 000 000 ; cours/bénéfice 12,35 ; cours/fonds propres 1,79 ; rendement du dividende 2 200 / 32 000 = 6,875 %. Le test lui-même dit « démonstration » : ce n'est pas un relevé.
- **Langues** : FR + EN (dictionnaire).
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/market/boc.ts` (`ingestBoc`), `src/app/api/cron/boc/route.ts`, `vercel.json`, `src/lib/market/fiche-action.test.ts`.
- **Point pour la conformité** : (a) la fiche compare le titre à l'indice sur 3 mois, 6 mois et 1 an avec un écart en points (`contreLIndice`, `fiche-action.ts`) alors que la page Marché dit que Guichet « ne mesure personne contre lui » (`src/app/marche/page.tsx` ligne 280) : ce comparatif est-il compatible avec cette phrase et avec l'engagement écrit dans `docs/courrier-bvmac-indice.md` ? (b) La mention « les performances passées ne préjugent pas » est présente sur la fiche (`FicheAction.tsx`) : l'est-elle assez près de chaque variation de la liste `/titres` ? Je n'ai trouvé la mention que dans `TitresBody.tsx`, pas à côté de chaque chiffre.

### I-02 Cours et fiche d'une obligation cotée (marché secondaire)
- **Fait pour le client** : montre le cours en pourcentage du nominal, le coupon couru, le rendement actuariel calculé, l'échéance et l'échéancier d'une obligation cotée.
- **Écrans / fichiers** : `/titres`, `/offres/[id]` (`FicheReading.tsx`), `src/lib/domain/summary.ts`, `src/lib/market/yield.ts`, `src/data/bond-terms.ts`.
- **Accès** : connecté (aperçu sans chiffre pour le visiteur).
- **Provenance** : BVMAC (C1) pour le cours, le nominal restant, le coupon couru, l'encours ; **échéance exacte, périodicité, différé** : fiches signalétiques des émetteurs reprises **à la main** dans `src/data/bond-terms.ts` (72 lignes ; sources datées d'août 2026 et au-delà, C7) ; l'échéance de l'intitulé est utilisée à défaut et marquée (`maturitySource: "intitulé"`, `reconcile.ts`). Fraîcheur affichée : « Dernière séance cotée » (une obligation n'a pas de volume au BOC : preuve plus faible, `src/lib/domain/market.ts` `tradedSession`). Contrôles : C1 + `reconcile.ts` (sortie de cote après cinq séances d'absence, `ABSENCE_SESSIONS`). Donnée : **MIXTE** (cours réel, modalités copiées). Démonstration en production : lignes `mkt-ecmr-2031` et `ex-cm-ota-2031` sont des exemples du jeu d'essai (`seed.sql`) ; la seconde figure dans l'instantané de production (§2 point 1).
- **Tables lues** : `offers`, `quotes`.
- **Calcul** : `bondCalc` (`src/lib/finance.ts`), convention Exact/Exact ; `amortCalc` pour les lignes amortissables. Exemple chiffré : `src/lib/finance.test.ts` « Ligne C : réouverture, 6,50 %, 14/02/2028, 214 jours courus → 10,422 % » à 95 %, sur 10 000 000 FCFA : décaissement 9 881 096, coupon couru 381 096. (Cas de ligne primaire du 16 septembre 2026, même fonction que pour le cours coté.)
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/market/boc-geometrie.ts` (lecture géométrique), `src/data/bond-terms.ts`, `src/lib/market/reconcile.ts`, `src/lib/finance.ts`.
- **Point pour la conformité** : le rendement affiché est brut ; le texte « Rendements bruts, avant frais et fiscalité » est présent dans le comparateur et le simulateur (O-01, O-02), mais je n'ai pas vérifié qu'il l'est à côté du chiffre de tête de chaque carte de `/titres`. Question : cette mention doit-elle figurer sur chaque carte ?

### I-03 Indice BVMAC All Share
- **Fait pour le client** : montre le niveau de l'indice publié par la BVMAC, sa variation sur la séance, un mois, depuis le 1er janvier et douze mois, le poids de chaque société et le négoce de chaque séance.
- **Écrans / fichiers** : `/indice` (`src/app/indice/IndiceBody.tsx`), pouls `src/components/IndexPulse.tsx` (sur `/marche`, `/actualites`), `/indice/serie.csv` (`src/app/indice/serie.csv/route.ts`, téléchargement de la série), `src/lib/market/index.ts`, `index-data.ts`.
- **Accès** : connecté. **Écart code / commentaire** : la route CSV dit « Public, like the page » ; `porte.ts` n'ouvre que `/indice/notes` et `/indice/note/…`, donc `/indice` et `/indice/serie.csv` sont fermés (le matcher de `src/proxy.ts` couvre les routes). Idem pour `src/app/societes/[mnemo]/rapport/route.ts` et `src/app/offres/[id]/fiche/route.ts` (« Public, comme la page ») : fermés tant que la liste blanche ne les cite pas.
- **Provenance** : BVMAC (C1) : le niveau et la variation sont ceux que le bulletin imprime (`market_bulletins.index_value`, `index_variation_pct`), repris sans retraitement ; **poids, flottant, rotation, contrôle de reconstitution** : calcul interne à partir des cotations. Fraîcheur : « lu depuis le bulletin du … » et séance de chaque ligne. Contrôles : `indexCheck` (`index.ts` ligne 98), `src/lib/market/sante-indice.ts`, page desk Santé. Donnée : **RÉELLE** (niveau) / calcul interne (poids). Démonstration : non en production.
- **Tables lues** : `market_bulletins`, `quotes`, `offers`.
- **Calcul** : variation et pondération dans `index.ts` ; rotation du flottant `rotationDuFlottantPct` (`finance.ts`), exemple `src/lib/finance.test.ts` : 250 000 000 / 7 950 000 000 = 3,145 %.
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ], avec une question ouverte côté source : la méthodologie de l'indice n'est pas confirmée par la BVMAC. `docs/courrier-bvmac-indice.md` (version du 23 septembre 2026) est un courrier **à envoyer** ; je n'ai trouvé aucune réponse versée (« Ce qu'il faut faire de la réponse »). Les pages disent « Publié par la BVMAC à chaque séance » (`IndiceBody.tsx` ligne 113) et la vue « Flottant » est une lecture Guichet. La phrase « lecture Guichet, non publiée » citée par le courrier n'a pas été retrouvée par recherche textuelle dans `src` : [INCONNU] si l'étiquette est à l'écran.
- **Preuve** : `src/lib/market/index.ts`, `src/lib/market/index-data.ts`, `docs/courrier-bvmac-indice.md`, `src/app/indice/serie.csv/route.ts`.
- **Point pour la conformité** : (a) l'indice est présenté avec variation sur douze mois sans la mention « passé » dans `IndiceBody.tsx` ni `IndexPulse.tsx` (recherche de « passé » et « préjug » : aucun résultat dans ces fichiers) ; une mention est-elle requise près de ces chiffres ? (b) l'indice étant celui d'un tiers, la citation de la source et l'autorisation de reprise sont-elles acquises (§6) ?

### I-04 Notes de marché sur l'indice
- **Fait pour le client** : publie une note par trimestre clos qui dit ce que l'indice a fait, les sociétés derrière le chiffre et ce qui s'est échangé, en page et en PDF.
- **Écrans / fichiers** : `/indice/notes` (archive), `/indice/note/[trimestre]` et `/indice/note/[trimestre]/pdf`, `src/lib/market/index-quarter.ts`, `index-note.ts`, `docs/notes-de-marche.md`. La note **mensuelle** n'est que pour le desk.
- **Accès** : **public** (`porte.ts` : `NOTES`).
- **Provenance** : calcul interne à partir de C1 ; cron C10 prépare le PDF le 5 du mois qui suit le trimestre ; phrases écrites par le code à partir des chiffres ; passage réglementaire de fin de note lu du Référentiel › Modèles (`note_indice`). Fraîcheur : un trimestre clos ne change plus. Contrôles : séances « à éclaircir » (variation non reconstituable), relues au desk. Donnée : **RÉELLE** (calculée). Démonstration : non.
- **Tables lues** : `market_bulletins`, `quotes`, `offers`, `documents`, `reference`.
- **Calcul** : `quarterNote` (`index-quarter.ts`) ; pas de fonction de `finance.ts`.
- **Langues** : FR + EN (clefs de phrases traduites : `page.tsx` `say`).
- **Étiquette** : [PARTIEL]. **Ce qui manque** : le code et le document disent des choses différentes sur la relecture. Le commentaire du cron (`note-trimestre/route.ts`) dit « Le desk relit et publie la page » et `docs/notes-de-marche.md` dit « rien ne part à un client sans qu'une personne l'ait lu » ; mais le même document (§4, « Publier ») précise que « la page publique existe déjà avant la publication, elle se calcule à la demande », et `src/app/indice/note/[trimestre]/page.tsx` appelle `quarterNote()` sans aucune condition de publication. **Ce que fait le code : toute note de trimestre clos est publique dès que le trimestre est lu, qu'elle ait été relue ou non**. Autre manque : `methodOpen` (`index-quarter.ts` lignes 118, 205) dit que la méthode est « en cours de confirmation » auprès de la BVMAC, donc la note publique porte une réserve tant que le courrier n'a pas de réponse.
- **Preuve** : `src/app/indice/note/[trimestre]/page.tsx`, `src/lib/market/index-quarter.ts`, `src/app/api/cron/note-trimestre/route.ts`, `docs/notes-de-marche.md`.
- **Point pour la conformité** : une note générée automatiquement et lisible sans validation humaine est-elle acceptable comme « note de marché » publique (« une publication qu'on ne peut pas citer n'en est pas une », `porte.ts`) ? La maison la décrit comme pédagogique, sans recommandation : à faire confirmer.

### I-05 Courbe des taux de la zone
- **Fait pour le client** : devrait montrer la courbe des taux de la zone ; ce que le client lit réellement est un repère « dernière séance comparable » sur le formulaire d'une adjudication.
- **Écrans / fichiers** : repère : `src/lib/market/repere.ts` et `niveau-marche.ts`, affiché dans `IntentForm` (`/offres/[id]`). Construction de la courbe : `src/lib/market/curve.ts`, `nelson-siegel.ts`, `zero-coupon.ts`, `courbe-vue.ts`, `src/components/market/CourbeFusion.tsx`, `EcartTresors.tsx`, `PointsCourbe.tsx`. **Les composants de courbe ne sont importés que par `src/app/desk/analyses/page.tsx`** (recherche d'import faite sur `src/app` hors `desk` : aucun résultat).
- **Accès** : repère : connecté. Courbe : **desk seulement**.
- **Provenance** : séances relues de `auction_results` (C3, « seules les séances relues entrent », `curve.ts`) ; filigrane de la BEAC relevé dans son bulletin (C4, trois Trésors : Cameroun, Congo, Gabon, `src/data/beac-courbe.ts`) ; modèle Nelson-Siegel interne. Donnée : **RÉELLE** (séances) / déduction interne (modèle).
- **Tables lues** : `auction_results`, `beac_curves`, `beac_yield_curves`.
- **Calcul** : `bondCalc` / `auctionYield` (`yield.ts`), `ajuster` (`nelson-siegel.ts`). Exemple : `src/test/courbe-fusion.test.tsx`, `src/lib/market/beac-courbes-page.test.ts` (non rejoués).
- **Langues** : FR + EN pour les composants.
- **Étiquette** : [PARTIEL]. **Ce qui manque** : aucune page client ne trace la courbe. **Écart texte / code** : `src/app/placements/page.tsx` ligne 42 (page publique) dit « elle se lit sur la courbe des taux que nous publions » ; `src/app/Dossier.tsx` ligne 154 annonce, sous « Le marché », « La courbe des taux de la zone » ; or `src/app/marche/page.tsx` ne contient ni le mot « courbe » ni le mot « taux » (recherche textuelle) et seul le desk dispose de la figure. La vitrine `src/components/accueil/FormesDeLaDonnee.tsx` ne dessine la courbe que « sans graduation ni valeur ».
- **Preuve** : `src/app/desk/analyses/page.tsx`, `src/app/placements/page.tsx`, `src/app/Dossier.tsx`, `src/app/marche/page.tsx`.
- **Point pour la conformité** : deux pages affirment l'existence d'une courbe publiée aux clients alors qu'elle ne l'est pas : est-ce un risque d'information trompeuse à corriger côté texte, ou la courbe doit-elle être ouverte ?

### I-06 Calendrier des adjudications
- **Fait pour le client** : liste les séances d'emprunt des six Trésors encore ouvertes ou annoncées, avec leur clôture, et permet de les suivre.
- **Écrans / fichiers** : `/calendrier` (`src/app/calendrier/page.tsx`), `/echeances` (voir O-10), bande de fiche `CalendrierDeLaLigne.tsx`, `src/lib/domain/listes.ts` (`seancesAnnoncees`).
- **Accès** : connecté.
- **Provenance** : les séances de la page sont des **lignes du catalogue** (`offers`), pas les communiqués de la BEAC. Chaîne : C2 (annonces de la BEAC) dépose dans « À valider » ; le desk relit, **fixe prix et ticket minimum** (`CLAUDE.md`) et publie. Fraîcheur : la BEAC annonce « environ une semaine avant » la clôture ; aucune date de dernière mise à jour affichée sur la page. Contrôles : journal des observations de la BEAC (`beac-journal.ts`), alerte de santé « silence de la BEAC » (`fraicheur.ts`). Donnée : **MIXTE** (annonce réelle, prix posé par le desk). Démonstration en production : lignes `exemple` possibles (§2 point 1) ; **les séances de `seed.ts` calculent leur propre date** (`cloture(+n)`) et sont donc toujours « ouvertes » dans le jeu en mémoire : en production, seules des lignes insérées par `seed.sql` le seraient : [INCONNU].
- **Tables lues** : `offers`, `watches`.
- **Calcul** : `displayStatus` (`src/lib/domain/status.ts`) pour l'état ; pas de fonction `finance.ts`.
- **Langues** : FR + EN (méta-description comprise).
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/app/calendrier/page.tsx`, `src/app/api/cron/beac/route.ts`, `src/lib/market/beac.ts`.
- **Point pour la conformité** : aucun chiffre de prix n'est montré par cette page ; question : un taux « indicatif » posé par le desk sur une ligne de la liste est-il une recommandation ? (le texte de `CLAUDE.md` dit que seul le desk fixe prix et ticket.)

### I-07 Résultats d'adjudications
- **Fait pour le client** : montre, pour chaque séance close confirmée, ce que le communiqué du Trésor imprime (montant annoncé, soumis, servi, taux ou prix min, max, limite, moyen, couverture).
- **Écrans / fichiers** : `/marche/adjudications` (`src/app/marche/adjudications/page.tsx`), projection `src/lib/market/adjudications-client.ts` (`vueClient`, liste blanche `CHAMPS_CLIENT`), carte de la dernière séance sur `/marche`.
- **Accès** : connecté.
- **Provenance** : C3 : scans des communiqués lus par IA (proposition), importés d'OJA ou saisis ; **seules les séances relues par une personne et non écartées passent** (`vueClient` : `compteDansLesResultats(r) && r.confirmedBy`). Instantané du 30 septembre 2026 (`reference.json`) : 249 séances, **241 confirmées**, 8 non, du 21 août 2019 au 15 septembre 2026. Fraîcheur : « Séance du {date}, telle que le Trésor l'a publiée ». Contrôles : `anomaliesVues` par séance, `COUVERTURE_FIABLE_DEPUIS = 2023-02-01`. La source des chiffres et le carnet d'offres restent au desk (test `adjudications-client.test.ts`). Donnée : **RÉELLE**. Démonstration : non.
- **Tables lues** : `auction_results`, `offers`.
- **Calcul** : rendement actuariel recalculé quand le Trésor ne l'imprime pas (`src/lib/market/yield.ts` `auctionYield`), son origine étant affichée (« imprimé » ou « calculé »). Exemple : `src/test/adjudications-client.test.ts`, `src/test/echelle-adjudication.test.ts` (non rejoués ; pas de chiffre extrait).
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/market/adjudications-client.ts`, `src/app/marche/adjudications/page.tsx`, `src/data/reference.json`.
- **Point pour la conformité** : les rendements « calculés » à partir d'un prix ou d'un taux précompté sont des chiffres de la maison présentés à côté de chiffres du Trésor ; l'étiquette de leur origine suffit-elle ?

### I-08 Valeurs liquidatives et fiches des fonds
- **Fait pour le client** : liste les fonds de la zone avec leur dernière valeur liquidative, leurs performances passées, leurs catégories et la courbe de la VL.
- **Écrans / fichiers** : `/fonds` (`FondsBody.tsx`, `FundsBrowser.tsx`, `FundCard.tsx`), fiche `FicheFonds.tsx`, `NavChart.tsx`, `NavHistory.tsx`, `src/lib/domain/fund-perf.ts`, `fund-curve.ts`.
- **Accès** : connecté.
- **Provenance** : VL lues au BOC (C1, `fund_navs`) ; fiche du fonds (gestionnaire, dépositaire, droits) : saisie au desk dans `offers.fund`. Instantané : 45 lignes `FONDS` (`reference.json`). Fraîcheur : date de VL affichée ; ce que la page ne sait pas dire est dit : « douze mois vide » pour un fonds trop jeune ou dont nos VL ne remontent pas assez (`fund-perf.ts` `RaisonSansDouzeMois`). **L'historique que nous lisons commence le 3 mars 2023** (`PREMIERE_SEANCE_LUE`). Contrôles : `vl-coquille.ts` (4 règles : antérieure à la création, plus de 7 jours dans le futur, plus de 400 jours dans le passé, nulle), `src/test/vl-en-double.test.ts`, `sante-fonds.test.ts`. Donnée : **RÉELLE**. Démonstration : deux fonds d'exemple (`fcp-monetaire`, `fcp-obligataire`, « Corridor Asset Management », `is_example`) n'existent que dans `seed.sql` et la mémoire ; absents de l'instantané de production.
- **Tables lues** : `offers`, `fund_navs`.
- **Calcul** : `rendementAnnualisePct` (`finance.ts` : 365 jours, rien sous 30 jours). Exemple : `src/lib/finance.test.ts` : 10 000 → 10 463 en 365 jours = 4,63 % ; 10 000 → 11 000 en 730 jours = 4,88 %.
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/market/boc.ts`, `src/app/fonds/FondsBody.tsx` (ligne 64 : « Les performances passées ne préjugent pas… »), `src/lib/domain/fund-perf.ts`.
- **Point pour la conformité** : les frais d'un fonds sont montrés comme une seule ligne (règle de la maison, `src/lib/domain/frais-fonds.ts`) ; je n'ai pas lu cette règle plus avant. Question : l'avertissement de la liste couvre-t-il aussi la courbe de VL de la carte retournée ?

### I-09 Sociétés cotées : états financiers et dividendes
- **Fait pour le client** : présente chacune des sept sociétés cotées : identité, actionnaires, chiffres clés des exercices, dividende, ratios, documents publiés.
- **Écrans / fichiers** : `/societes`, `/societes/[mnemo]` (`SocieteBody.tsx`), `/societes/[mnemo]/rapport` (PDF), `src/lib/companies/analysis.ts`, `src/data/companies.ts`.
- **Accès** : connecté (voir I-03 : l'écart avec le commentaire « public » de la route rapport).
- **Provenance** : sociétés cotées via la BVMAC. **Mode : chiffres recopiés à la main** dans `src/data/companies.ts` (C7), « tels qu'imprimés, unité et année indiquées » (`src/data/docs/sources.ts`) ; liens de documents tenus à jour par le cron `emetteurs` (C8) ; surcharge possible au desk (`reference`). Dernier exercice saisi : 2025 pour SEMC, SAF, SOCAP et BHC ; **2024 pour REG, BANGE et SCGRE** (lecture de `companies.ts`). Fraîcheur : chaque ligne porte `source` et, quand elle existe, `publieLe`. Contrôles : ratios non rendus quand ils seraient trompeurs (`margeNettePct` rend `null` si le résultat net dépasse les produits : « BHC 2025 : 196 % n'est pas une marge », `finance.test.ts`). Une lecture par IA des 48 états financiers existe (`scripts/lire-etats-financiers.mjs`, table `issuer_financials`) mais **ne nourrit que le desk** (`src/components/desk/SanteIndice.tsx`) : la page client utilise `companies.ts`. Donnée : **RÉELLE saisie à la main** ; cours : réel. Démonstration : non.
- **Tables lues** : `offers`, `quotes`, `market_bulletins`, `reference` (surcharge), `issuer_documents`.
- **Calcul** : `margeNettePct`, `rentabiliteFondsPropresPct`, `partFondsPropresPct`, `rapportCoursBenefice`, `coursSurValeurComptable`, `rendementDividendePct`. Exemple : `src/lib/finance.test.ts` : marge 840 686 520 / 10 456 986 789 = 8,04 % ; rentabilité 17,63 % ; part des fonds propres 60,74 %.
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/data/companies.ts`, `src/lib/companies/collect.ts`, `src/app/societes/[mnemo]/SocieteBody.tsx`, `src/test/societe-cotee.test.ts`.
- **Point pour la conformité** : la page affiche un PER de la société à partir de comptes copiés à la main, certains datés de 2024 (voir ci-dessus) : la date des comptes est-elle assez visible près du PER ? Le commentaire de `src/lib/market/cours-sur-benefice.ts` note déjà que « un P/E d'ensemble est une somme de millésimes ».

### I-10 Émetteurs obligataires
- **Fait pour le client** : présente un émetteur de dette cotée (famille, pays, activité, chiffres clés, ses lignes cotées).
- **Écrans / fichiers** : `/emetteurs/[slug]` (`src/app/emetteurs/[slug]/page.tsx`), `src/data/issuers.ts`, `src/data/issuer-registry.ts`.
- **Accès** : connecté.
- **Provenance** : fiches signalétiques de la BVMAC, documents de l'émetteur, calendrier de la BEAC ; **registre tenu dans le code**, « une ou deux phrases sourcées par émetteur » (`src/data/docs/sources.ts`, C7). Les six Trésors, la BDEAC et la BEAC ont une identité mais **aucun lien de fiche** (décision, `issuer-registry.ts`). Fraîcheur : source citée par émetteur ; pas de date de page. Contrôles : aucun automatique repéré. Donnée : **RÉELLE saisie à la main**.
- **Tables lues** : `offers`, `reference`.
- **Calcul** : croissance du chiffre d'affaires et marge calculées dans la page (pas via `finance.ts`) : `page.tsx` lignes 33-38.
- **Langues** : FR + EN. Titre de page non traduit (`${i.shortName} : émetteur`, `generateMetadata`).
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/app/emetteurs/[slug]/page.tsx`, `src/data/issuers.ts`.
- **Point pour la conformité** : **écart avec `CLAUDE.md`** : « `src/lib/finance.ts` est la référence pour tout calcul ; ne pas recalculer ailleurs » ; la page recalcule marge et croissance en ligne alors que `margeNettePct` existe (avec garde contre une marge trompeuse). Ce n'est pas une question de droit mais de cohérence : la garde n'est pas appliquée ici.

### I-11 Pays : fiches (indicateurs, notations, budgets, encours)
- **Fait pour le client** : présente, pour chacun des six États et deux institutions, des faits économiques et financiers (dette, solde, croissance, inflation, notations citées, budget de l'État, titres en circulation, séances) sans commentaire de la maison.
- **Écrans / fichiers** : `/pays/[slug]` (`src/app/pays/[slug]/page.tsx`), `src/lib/market/pays.ts`, `pays-lecture.ts`, `budget.ts`, `pieces.ts`.
- **Accès** : connecté.
- **Provenance** : (a) indicateurs : FMI et Banque mondiale, **cron mensuel** (C5), chacun avec année, source et mention « estimation ou prévision » ; (b) notations d'agences, comptes de la BEAC et de la BDEAC : **saisie desk trimestrielle**, avec date et lien de la pièce, aucun commentaire (C6, `entite_faits`) ; (c) budgets des États : chargés par le desk depuis le relevé des pièces officielles (`budgets_etats`, montants en milliards, solde jamais recalculé) ; (d) titres en circulation : encours officiel de la BEAC (C4, **script manuel**) ; (e) copie de chaque pièce citée gardée avec son empreinte SHA-256 (`pieces_archivees`, `/pieces/[id]`). Fraîcheur : année de chaque valeur ; « Encours au dernier mois connu » avec mois et BEAC. Contrôles : un échec de source ne vide rien (`pays-lecture.ts`), 502 si aucune valeur lue, écarts entre pièces nommés. Donnée : **MIXTE** (lecture automatique, saisie, script). Démonstration : `src/data/budgets-seed.ts` ne sert qu'en mémoire.
- **Tables lues** : `pays_indicateurs`, `entite_faits`, `budgets_etats`, `beac_encours_officiel`, `pieces_archivees`, `offers`.
- **Calcul** : `enMilliards`, `porteDesTitres`, `sommeDes` (`budget.ts`), pas de fonction de `finance.ts`.
- **Langues** : FR + EN (`src/i18n/en-pays.ts`, 295 lignes).
- **Étiquette** : [IMPLÉMENTÉ]. Réserve : la mise à jour de l'encours officiel dépend d'un **script manuel avec un chemin de bibliothèque Windows en dur** (`scripts/lire-statistiques-mensuelles.mjs` ligne 24) : sa fraîcheur n'est pas garantie par un cron.
- **Preuve** : `src/app/pays/[slug]/page.tsx`, `src/lib/market/pays-lecture.ts`, `src/app/api/cron/pays/route.ts`, `src/data/docs/sources.ts`.
- **Point pour la conformité** : « les chiffres décrivent le passé et des projections de leur source ; ils ne sont ni un conseil ni une prévision de Guichet » est présent (`page.tsx` ligne 642). Question : la citation d'une notation d'agence sur une page publique de la maison demande-t-elle l'autorisation de l'agence ?

### I-12 Actualités du marché
- **Fait pour le client** : liste des liens vers ce que publient les Trésors, la BVMAC, la COSUMAF, la presse et les sociétés cotées, avec deux lignes « pourquoi ça compte » écrites par le desk, jamais l'article.
- **Écrans / fichiers** : `/actualites` (`page.tsx`), bande liée `RelatedNews.tsx` sur les fiches, `src/lib/news/*`.
- **Accès** : connecté.
- **Provenance** : C9 (veille de nuit du flux RSS de la BVMAC et de flux choisis, tri et rédaction au desk). Les cinq rubriques : Trésors, BVMAC, Sociétés, Fonds, Réglementation. Visible 30 jours par défaut (`DEFAULT_VISIBLE_DAYS`) puis archive. Fraîcheur : date de publication par article ; contrôle des liens de la nuit (`linkOk`, `linkCheckedAt`). Donnée : **RÉELLE** (rédaction desk). Démonstration : `news-seed.ts` en mémoire seulement.
- **Tables lues** : `news` (lecture publique des seules `publiee`, migration `0025_news.sql` ligne 34), `offers`, `intents` (pour « ce qui concerne vos lignes »).
- **Calcul** : aucun.
- **Langues** : FR + EN **par article** (`titleEn`, `whyEn` optionnels, `titreLu`/`pourquoiLu`).
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/news/watch.ts`, `src/lib/news/model.ts`, `src/app/api/cron/actualites/route.ts`, `src/app/actualites/page.tsx`.
- **Point pour la conformité** : « Pourquoi ça compte » est un jugement de la maison sur une publication d'un tiers : le texte doit-il passer une relecture de conformité avant publication ? Le code interdit des mots dans l'annonce (`PHRASE_INTERDITE`, `annonce.ts`) ; je n'ai pas vu d'équivalent pour ce champ.

### I-13 Le marché (page d'ensemble)
- **Fait pour le client** : rassemble le pouls de l'indice, les trois sociétés qui pèsent l'essentiel, la dernière séance d'adjudication, la dernière note, une leçon et le comparateur.
- **Écrans / fichiers** : `/marche` (`src/app/marche/page.tsx`), `ChoisirDeuxLignes.tsx`.
- **Accès** : connecté.
- **Provenance** : agrège I-03, I-04, I-07, I-12 ; rien de propre. Donnée : **RÉELLE**.
- **Tables lues** : `market_bulletins`, `quotes`, `news`, `offers`, `auction_results`, `reference`.
- **Calcul** : parts de capitalisation (`fmtPct`) ; pas de `finance.ts`.
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/app/marche/page.tsx`.
- **Point pour la conformité** : voir I-03 (variations sans mention de passé) et I-05 (courbe annoncée ailleurs, absente ici).

### I-14 Bulletin de la BVMAC (la pièce)
- **Fait pour le client** : rien directement : le client lit les chiffres que le bulletin porte (I-01 à I-03, I-08) ; le PDF n'est pas servi aux clients.
- **Écrans / fichiers** : `src/app/desk/depot/boc/[date]/route.ts` (« desk only »), `/desk/bulletins`, `/desk/depot`.
- **Accès** : desk.
- **Provenance** : C1. Droit de réutilisation du bulletin lui-même : [INCONNU].
- **Étiquette** : [IMPLÉMENTÉ] (côté desk). Absent du côté client **par choix visible dans le code** (PDF réservé, `docs/transmission` : « PDF : le desk »).
- **Preuve** : `src/app/desk/depot/boc/[date]/route.ts`, `src/data/docs/sources.ts`.
- **Point pour la conformité** : aucun ; voir §6 sur la citation de la source dans les écrans.

### I-15 Encours de dette
- **Fait pour le client** : montre seulement, sur la fiche pays, l'encours officiel du dernier mois connu des titres publics du pays (BEAC).
- **Écrans / fichiers** : `/pays/[slug]` (lignes 253-262, 389-393). L'analyse complète (encours coté et adjugé, mur d'échéances, alertes) est `/desk/dette` (`src/lib/market/dette-souveraine.ts`, `encours-dette.ts`, `mur-echeances.ts`, `alertes-dette.ts`) : desk seulement.
- **Accès** : connecté pour le mois officiel ; desk pour le reste.
- **Provenance** : C4 (script manuel) pour le mois officiel ; C1 pour l'encours ligne par ligne (stock publié par la BVMAC à chaque séance, avec contrôle titres × nominal résiduel × cours). Donnée : **RÉELLE**. Fraîcheur : « Encours au dernier mois connu » ; alerte de silence côté desk (`fraicheur.ts`).
- **Tables lues** : `beac_encours_officiel`, `beac_encours_lignes`.
- **Calcul** : `principalDuCoupon` (coupon ÷ taux pour reconstituer l'adjugé, « vérifié 69 fois sur 80 », `dette-souveraine.ts`) : desk.
- **Langues** : FR + EN.
- **Étiquette** : [PARTIEL]. **Ce qui manque** côté client : tout sauf le chiffre du mois (pas de page de dette, pas de mur d'échéances) ; la mise à jour de ce chiffre est manuelle.
- **Preuve** : `src/app/desk/dette/page.tsx`, `src/app/pays/[slug]/page.tsx`, `scripts/lire-statistiques-mensuelles.mjs`.
- **Point pour la conformité** : aucun propre au client.

### I-16 Données de la BEAC (annonces, statistiques, courbes)
- **Fait pour le client** : indirectement, par I-06 (calendrier), I-07 (résultats), I-11 (encours) ; directement rien.
- **Écrans / fichiers** : desk : `/desk/beac`, `/desk/courbes-beac`, `/desk/adjudications`. Code : C2, C3, C4.
- **Accès** : desk ; client par les pages citées.
- **Provenance** : voir C2, C3, C4. Droit de réutilisation : [INCONNU]. Le journal `beac_observations` ne s'écrit que depuis la mise en service du robot (« chaque jour sans ce journal est un jour d'histoire absent », `cron/beac/route.ts`).
- **Étiquette** : [IMPLÉMENTÉ] pour les annonces (cron quotidien) ; [PARTIEL] pour les statistiques mensuelles (script manuel) et pour la lecture des résultats par IA (cron `lire-adjudications` non planifié). Cette fiche est transverse : elle ne compte pas comme service client à part entière.
- **Preuve** : `vercel.json`, `src/app/api/cron/beac/route.ts`, `src/app/api/cron/beac-courbe/route.ts`, `src/app/api/cron/lire-adjudications/route.ts`.

### I-17 Annonce de la maison (bandeau)
- **Fait pour le client** : affiche une phrase au-dessus des pages (séance annoncée, fermeture, incident), une seule à la fois.
- **Écrans / fichiers** : `src/app/Annonce.tsx`, `src/components/BandeauDAnnonce.tsx`, `src/lib/domain/annonce.ts` (8 à 140 caractères, 30 jours au plus), `/desk/annonce`.
- **Accès** : connecté [HYPOTHÈSE : le bandeau est monté dans la mise en page ; je n'ai pas vérifié qu'il l'est pour le visiteur].
- **Provenance** : saisie manuelle du desk (C6), table `reference` genre `annonce`, une ligne par annonce, rien n'est effacé. Donnée : **RÉELLE** (texte de la maison). Contrôle : expression régulière `PHRASE_INTERDITE` (« meilleur, recommand, conseill, à saisir, profitez, garanti, sûr, … urgent »).
- **Tables lues** : `reference`.
- **Calcul** : aucun.
- **Langues** : [INCONNU] : le texte est saisi dans une seule langue (champ `texte`) ; je n'ai pas lu de champ anglais.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/domain/annonce.ts`, `src/lib/domain/annonce.test.ts`.
- **Point pour la conformité** : le filtre est lexical ; une annonce peut dire autrement ce que les mots interdits disent. Qui relit ?

### I-18 « À la une » et « Sélection du desk »
- **Fait pour le client** : met en avant jusqu'à trois lignes avec une raison factuelle et une date de fin.
- **Écrans / fichiers** : `src/components/SelectionDuDesk.tsx`, badges de `summary.ts`, `src/lib/domain/featured.ts`, desk › carnet › « À la une ».
- **Accès** : connecté.
- **Provenance** : choix manuel du desk, raison tirée d'une liste (`FEATURE_REASONS`) ou texte libre « factuel ». Donnée : **RÉELLE**. Audit `offer.feature`.
- **Tables lues** : `offers`.
- **Langues** : FR + EN pour les raisons de la liste.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/domain/featured.ts` ; README « Cartes de chiffres, à la une, alertes » (mots interdits « meilleur / recommandé / garanti… »).
- **Point pour la conformité** : la liste de raisons contient **« Rendement le plus élevé du primaire en ce moment »** (`featured.ts` ligne 2) : un classement par rendement placé sur une ligne choisie par la maison peut-il se lire comme une recommandation ? La sélection passe en tête du tri par défaut (README).

### I-19 Brève hebdomadaire des actualités
- **Fait pour le client** : envoie le vendredi la liste des liens publiés dans la semaine (huit au plus) aux clients qui ont accepté les messages promotionnels.
- **Écrans / fichiers** : `/api/cron/actualites-hebdo` (`0 16 * * 5` UTC), `sendWeeklyNews` dans `src/lib/news/watch.ts`, consentement `src/lib/notify/consent.ts`.
- **Accès** : réservé : reçue par un client consentant (WhatsApp ou e-mail, canal par canal) ; type `digest` classé « promotionnel » (`consent.ts`).
- **Provenance** : voir I-12. **Fraîcheur** : sept derniers jours. Donnée : **RÉELLE**.
- **Tables lues** : `news`, `profiles` / contacts (`listContacts`), `notifications` (écrite).
- **Langues** : **FR seulement** : le texte est composé en français (`watch.ts` ligne 92) quelle que soit la langue du lecteur.
- **Étiquette** : [IMPLÉMENTÉ] sous réserve : sans clefs d'envoi, rien ne part (le message est « skipped » ou « préparé », `dispatch.ts` ligne 61) ; **si les clefs sont posées en production : [INCONNU]**.
- **Preuve** : `src/lib/news/watch.ts`, `src/lib/notify/dispatch.ts`, `src/lib/notify/consent.ts`.
- **Point pour la conformité** : la brève reprend des liens de tiers sans l'avis de conformité ; le désabonnement est une consigne « Répondez STOP » dans le corps du texte et `/ne-plus-recevoir` (public). Question : est-ce suffisant pour un message promotionnel ?

*Frontière non classée (hors nature 1 à 3, à confirmer par l'équipe qui rédige les autres natures)* : l'« Opportunité du moment » (diffusion d'une ligne à la une par push, WhatsApp, e-mail, `src/lib/notify/broadcast.ts`) et les rappels de coupon (`/api/cron/coupons`) relèvent plutôt de la relation (6). Elles sont mentionnées pour qu'elles ne tombent pas entre deux catégories.

## 4. ÉDUQUER (nature 2)

Les textes éducatifs sont écrits dans le code, en français et en anglais (C7), « relus avant chaque mise en production » (`src/data/docs/sources.ts`), sauf indication contraire ci-dessous. Aucune table n'est lue pour leur contenu sauf la table `reference` qui peut surcharger les leçons, le glossaire et les types (`src/lib/reference.ts`). Tous sont **RÉELS** au sens « rédigés par la maison » ; ils ne portent pas de donnée de marché sauf là où une leçon joue sur une vraie ligne (E-04). Droit de réutilisation : les textes sont ceux de la maison.

### E-01 Aide (questions et chapitres)
- **Fait** : répond aux questions des clients, rangées en 14 chapitres, dont six « par peur » (« Est-ce sûr ? », « Est-ce risqué ? », « Comment ça marche ? », « La monnaie », « Combien ça coûte ? », « Si ça se passe mal ») puis huit classiques.
- **Écrans / fichiers** : `/aide` (siège, public), `/info/aide` (renvoie à `/aide`), `/info/aide/[chapitre]`, `src/data/docs/aide.ts`, `src/lib/guide-index.ts`, `src/app/aide/QuestionsDuJour.tsx`.
- **Accès** : **public**. « Nous contacter » n'est offert qu'aux connectés (`aide/page.tsx`).
- **Langues** : **partiel**. Les 29 réponses « par peur » (`aide.ts`, fonction `fr(s)` = même texte en `fr` et `en`) sont **en français seulement, par décision** (« l'anglais attend la validation du français »), et `src/test/aide-rassurer.test.ts` impose que le compte de réponses sans anglais soit exactement celui de la banque. Les 45 lignes des huit chapitres classiques sont écrites avec `l(fr, en)`.
- **Étiquette** : [PARTIEL] (traduction) ; contenu [IMPLÉMENTÉ]. Ce qui manque : l'anglais des six chapitres « par peur », dans `src/data/docs/aide.ts`.
- **Preuve** : `src/data/docs/aide.ts` (`checkedOn: "2026-12-11"`), `src/test/aide-rassurer.test.ts`, `src/test/aide-dit-vrai.test.ts`.
- **Point pour la conformité** : les réponses « Est-ce sûr ? » et « Puis-je perdre de l'argent ? » portent « risque de perte en capital » et « ne préjugent pas des performances futures » (test imposé) ; la maison a décidé de ne pas parler de commission ni de rétrocession (test `dit « Frais » comme une seule ligne`). Le texte a-t-il été validé par la conformité avant l'anglais (« d oui » : validation par la direction et la conformité annoncée dans le fichier) ?

### E-02 Comprendre en cinq minutes
- **Fait** : parcours de cinq étapes qui range des questions de l'Aide, sans rien écrire de plus.
- **Écrans** : `/info/comprendre` (`src/app/info/comprendre/page.tsx`), `PARCOURS_COMPRENDRE` dans `src/lib/guide-index-shared.ts`.
- **Accès** : public. **Langues** : FR + EN pour le cadre, FR pour les questions « par peur » (E-01).
- **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/app/info/comprendre/page.tsx`.
- **Conformité** : la page suit ETALON § 10 (« risque de perte en capital » en toutes lettres, un seul lien vers « Risques et limites »).

### E-03 Comprendre l'investissement et « Guichet en bref »
- **Fait** : explique ce qu'on peut acheter, comment lire une page, comment se passe un ordre, en dix sections ; « En bref » dit ce que fait la maison et comment lire les chiffres d'une ligne.
- **Écrans** : `/info/investir` (`src/data/comprendre-investir.ts`), `/info/en-bref` (`PageDeTexte`, blocs `services`, `instruments`, `chiffres`), bouton « En bref » des listes (`EnBrefInstruments.tsx`).
- **Accès** : public. **Langues** : FR + EN (`l`/`Bi`, `src/i18n/en-comprendre.ts`).
- **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/app/info/investir/page.tsx`, `src/app/info/en-bref/page.tsx`.
- **Conformité** : « Les chiffres sont des exemples » est écrit sous le titre (`investir/page.tsx`) ; aucun test ne vérifie que ces exemples ne reprennent pas un relevé réel.

### E-04 Éclairages (huit leçons de deux à trois minutes)
- **Fait** : huit leçons sur rendement, coupon, adjudication, bons précomptés, durée et risque, action cotée, fonds, quatre risques ; chacune avec un widget interactif alimenté par une vraie ligne publiée et une question.
- **Écrans** : `/info/eclairages`, `/info/[key]`, `src/data/lessons.ts` (`FIRST_COURSE`, 8 leçons), `src/app/info/[key]/LessonWidget.tsx`, `Quiz.tsx`, `src/components/lessons/Diagrams.tsx`. `pickLive` (page `[key]`) choisit une ligne ouverte puis toute ligne publiée du bon type.
- **Accès** : public (la ligne choisie vient de `offers`, **y compris une ligne marquée exemple** : `pickLive` ne filtre que `hidden` et le type, `src/app/info/[key]/page.tsx`).
- **Tables lues** : `offers`, `reference`. **Calcul** : `bondCalc` (widget « curseur prix → rendement ») ; exemple `finance.test.ts` (ligne A à 95 % : 9,096 %). **Langues** : FR + EN (`src/i18n/en-lessons.ts`).
- **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/data/lessons.ts`, `src/app/info/[key]/page.tsx`.
- **Conformité** : le widget montre un rendement sur une ligne réelle ; la mention « éducatif, jamais un conseil » est dite dans le README (`explain.ts`), non vérifiée dans le widget.

### E-05 Parcours « Le marché CEMAC »
- **Fait** : cours de cinq sections (acteurs, instruments, risques, …) avec barre de progression ; acquis marqués sur l'appareil.
- **Écrans** : `/info/parcours`, `src/data/parcours.ts` (`SECTIONS`), `src/data/lessons-parcours.ts` (**21 leçons dans le fichier**), `lessons-economie.ts` (8 leçons), `src/components/parcours/`.
- **Écart code / commentaire** : la page et ses commentaires parlent de « vingt leçons » ; `lessons-parcours.ts` en porte 21 ; le catalogue total est 8 + 21 + 8 = **37 éclairages** (`lessons.ts` : « trente-sept éclairages »).
- **Accès** : public. **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/app/info/parcours/page.tsx`, `src/data/lessons.ts`.
- **Conformité** : aucune propre ; voir E-04.

### E-06 Glossaire
- **Fait** : définit chaque terme tel qu'il est employé dans les fiches, avec bulles « i » liées.
- **Écrans** : `/info/glossaire`, `src/lib/glossary.ts` (**77 entrées par défaut**, comptées par `short:`), surcharge `reference`. **Écart code / commentaire** : la page dit « les soixante-six mots » ; le fichier en compte 77.
- **Accès** : public. **Langues** : FR + EN. **Garde** : `src/test/glossaire-sans-desk.test.ts` (aucun terme interne). **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/lib/glossary.ts`, `src/app/info/glossaire/page.tsx`.
- **Conformité** : la définition du rendement dit « brut » ; aucune question.

### E-07 Bulles d'information « i » et cartes de chiffres expliquées
- **Fait** : explique chaque chiffre d'une fiche par une décomposition issue du moteur réel, ce qu'il ne comprend pas, la définition et la leçon liée.
- **Écrans / fichiers** : `src/components/Info.tsx`, `KpiCard.tsx`, `src/lib/domain/explain.ts`, `en-clair.ts`.
- **Accès** : tel que la page qui les porte (connecté pour les fiches). **Langues** : FR + EN.
- **Provenance** : calcul interne de la fiche. **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : README « Cartes de chiffres » ; `src/lib/domain/explain.ts`.
- **Conformité** : ETALON § 8.10 décide que « i » dit ce que la section dit, **sans nommer d'où vient la donnée** (provenance). Question : cette règle de présentation est-elle compatible avec l'obligation de citer la source d'un tiers (§6) ?

### E-08 Risques et limites, avertissements et pieds de page
- **Fait** : dit, par opération, ce que chaque geste engage et sa limite ; le pied de fiche et la mention courte « Communication à caractère promotionnel. Risque de perte en capital. » accompagnent les chiffres.
- **Écrans / fichiers** : `/info/risques` (public, `src/data/risques.ts`, version `2026-09-30`, 6 identifiants), `src/data/services-risques.ts` (« Services et risques associés »), `src/app/offres/[id]/PiedDeFiche.tsx`, `FicheAction.tsx`, `FicheFonds.tsx`, `src/lib/config.ts`, `ETALON.md` § 10.
- **Accès** : public pour la page ; connecté pour les pieds de fiche. **Langues** : FR + EN (`Deux {fr,en}`).
- **Étiquette** : [PARTIEL]. **Ce qui manque** (dit par le code lui-même) : `services-risques.ts` écrit que ce qui concerne une « garantie d'investisseurs » ou une « assurance » « reste à écrire avec la conformité ». La mention courte n'est présente que sur les fiches d'action et de fonds et dans le pied de fiche (recherche textuelle).
- **Preuve** : `src/data/services-risques.ts` (commentaire d'en-tête), `src/data/risques.ts`, `src/test/aide-rassurer.test.ts`.
- **Point pour la conformité** : l'ensemble des avertissements est la matière de la conformité ; question centrale : la mention de risque doit-elle figurer sur les pages de liste, d'indice, de marché, de comparaison (voir I-01, I-03, I-13) ?

### E-09 Coachs et visites guidées
- **Fait** : projecteur en arrêts sur la fiche et les listes (« Comment lire cette page ? »), écrans de démarrage animés (« Premiers pas ») à la première visite de l'appareil.
- **Écrans / fichiers** : `src/components/mobile/CoachMarks.tsx` (utilisé par `OfferBrowser`, `FundsBrowser`, `aide`, `actualites`, `info/*`), `EcranDeDemarrage.tsx`, `DemarrageTermine.tsx`, `src/i18n/en-visite.ts` ; `DeskTour.tsx` est pour le desk. Mémoire : `localStorage` clef `guichet:coach:…`, une fois par appareil.
- **Accès** : tel que la page. **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/components/mobile/CoachMarks.tsx`.
- **Conformité** : la visite dit « une performance passée, hors dividendes, qui ne préjuge pas de l'avenir » (`en-visite.ts`) : bien.

### E-10 Pages `/info/*` à caractère juridique (frontière avec la nature 5)
- **Fait** : mentions, conditions générales, convention, réclamations, données personnelles, sommaire public « Textes et conditions ».
- **Écrans** : `/info/textes`, `/info/mentions`, `/info/conditions`, `/info/conditions-generales`, `/info/convention`, `/info/reclamations`, `/info/donnees`, `src/data/legal.ts`, `conditions-generales.ts`. **Accès** : public. **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ] ; **à classer par l'équipe qui rédige la nature 5** : ce ne sont pas de l'éducation au sens du brief mais de l'information opposable. La page `/info/textes` dit elle-même qu'elle est un sommaire (« un sujet, un domicile ») et ne signe rien.
- **Preuve** : `src/app/info/textes/page.tsx`.

## 5. OUTILS (nature 3)

### O-01 Comparateur de deux lignes
- **Fait** : compare deux lignes du catalogue côte à côte : rendement, échéance, ticket, calcul de référence, poids dans l'indice pour une action ; ou, en mode « Sur une période passée », mesure ce que chaque ligne a rendu sur des dates communes.
- **Écrans / fichiers** : `/comparer` (`ComparerBody.tsx`, `LinePicker.tsx`, `PeriodePassee.tsx`, `periode.ts`), `src/lib/domain/comparaison.ts`, `src/lib/market/comparatif.ts`, `comparer.ts`. Raccourci `ChoisirDeuxLignes.tsx` sur `/marche`.
- **Accès** : connecté.
- **Tables lues** : `offers`, `quotes`, `fund_navs`, `market_bulletins`, `auction_results`.
- **Calcul** : `bondCalc`, `btaCalc`, `rendementAnnualisePct`, `rendementCumulePct`, `facteurBancaire`, `prixDuBonEnPartDuNominal` (`finance.ts`) ; règles du comparatif (`comparaison.ts` : fonds = variation de VL ; action ou obligation cotée = variation de cours **hors dividendes ni coupons** ; bon = roulement hypothétique au taux moyen pondéré avec temps non placé au taux bancaire ; **OTA : aucune mesure sur période**). Exemple vérifié : `src/test/comparaison.test.ts` « un bon roulé » : un placement à 4 % escompté sur 91 jours donne `(1 / (1 − 0,04 × 91/360) − 1) × 100` (pas de chiffre rond écrit dans le test) ; et « valeurAu » : VL 100 puis 110 sur un an = 10 % cumulé et annualisé.
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/domain/comparaison.ts` (en-tête : « Brut, avant frais et fiscalité. Le passé ne préjuge pas de l'avenir »), `src/app/comparer/PeriodePassee.tsx` ligne 35.
- **Point pour la conformité** : le mode « À partir d'aujourd'hui » affiche un repère **« rendement le plus élevé »** (`ComparerBody.tsx` ligne 190) et une phrase « Plus proche de {ligne} » (ligne 173). Une mise en avant d'une ligne sur le critère du rendement peut-elle être prise pour une recommandation personnalisée ? La mention « avant frais et fiscalité » est dans la phrase d'en-tête ; est-elle assez proche du tableau ?

### O-02 Simulateur d'obligation et calcul de référence d'une ligne
- **Fait** : montre comment le prix, le coupon et la durée fabriquent le rendement, pour une obligation ou un bon ; et, sur chaque fiche, le « calcul de référence » pour un montant (titres, décaissement, gain, échéancier).
- **Écrans / fichiers** : `/info/simulateur` (public, `src/components/Simulator.tsx`), calcul de la fiche : `src/lib/domain/estimate.ts`, `src/components/RefTotals.tsx`, `FlowsChart.tsx`.
- **Accès** : simulateur **public** ; calcul de référence : connecté.
- **Tables lues** : aucune pour le simulateur (saisies locales) ; `offers` pour le calcul de référence.
- **Calcul** : `bondCalc`, `btaCalc` (`Simulator.tsx` lignes 76 et 121 ; `estimate.ts` lignes 24, 36, 234). Exemples vérifiés : `src/lib/finance.test.ts` « BTA précompté : 52 semaines à 5,50 % » : 364 jours, prix par bon 944 388,9 FCFA, rendement supérieur à 5,8 % ; « Ligne C à 94 % ≈ 11,2 % et 2 500 titres coûtent 24 452 740 » ; « au pair, le rendement égale le coupon (6,25 %) ».
- **Langues** : FR + EN.
- **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/finance.ts`, `src/lib/finance.test.ts`, `src/app/info/simulateur/page.tsx` (« Résultats bruts, avant fiscalité, convention Exact/Exact. Ne constitue ni une offre ni un conseil »).
- **Point pour la conformité** : le simulateur public affiche un rendement sur des valeurs par défaut qu'il faudrait voir : sont-elles proches d'une ligne réelle en cours, ce qui pourrait se lire comme une offre ? (non vérifié : je n'ai pas lu les valeurs initiales.)

### O-03 Recherche
- **Fait** : cherche, en un champ, dans l'aide, le glossaire, les éclairages et les pages de l'application ; sur les listes, un champ de recherche plein texte filtre les lignes.
- **Écrans / fichiers** : `/recherche` (`src/app/recherche/page.tsx`, `InfoSearch.tsx`), index `src/lib/guide-index.ts` (`buildGuideIndex`), recherche dans `OfferBrowser.tsx`, `/actualites?q=`.
- **Accès** : `/recherche` : connecté ; la recherche du guide public est à `/info` (« Le guide public a la sienne », `recherche/page.tsx`) ; une entrée du guide public ne doit pas mener à une page fermée (test `src/test/recherche.test.ts`, incident du 24 octobre 2026).
- **Tables lues** : aucune pour l'index (construit de tables du code et de `reference`) ; `offers` pour les listes.
- **Calcul** : aucun. **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/guide-index.ts`, `src/test/recherche.test.ts`.
- **Conformité** : aucune propre.

### O-04 Suivi d'une ligne
- **Fait** : prévient le client quand une ligne suivie change de chiffre ou d'état, ou, pour une séance, rappelle chaque jour le temps qui reste jusqu'à la clôture.
- **Écrans / fichiers** : bouton `WatchButton.tsx`, `/moi/suivies`, `src/lib/watch.ts` (`runWatchAlerts`, `watchMessage`, `rappelMessage`), `src/lib/domain/suivies.ts`, `/api/cron/suivi` (`15 7 * * *` UTC).
- **Accès** : connecté (réservé à son titulaire).
- **Provenance** : calcul interne ; lit les chiffres déjà chargés par C1. Fraîcheur : une fois par jour, le matin (07 h 15 UTC), après le bulletin de la veille ; **pas d'alerte en cours de séance**. Donnée : **RÉELLE**.
- **Tables lues** : `watches`, `offers`, `profiles` / contacts, `notifications`.
- **Calcul** : `summarize` (`summary.ts`) pour le chiffre de tête. **Langues** : le message part en **français quelle que soit la langue de lecture** (`watch.ts` lignes 49-52 : choix assumé dans le commentaire). **Étiquette** : [IMPLÉMENTÉ] (envoi réel soumis aux clefs : [INCONNU] en production).
- **Preuve** : `src/lib/watch.ts`, `src/test/suivi-deux-cadences.test.ts`, `src/test/lignes-suivies.test.ts`.
- **Conformité** : le message ne contient pas de conseil ; il porte un lien « Déclarer une intention » (`rappelMessage`, `?intent=ferme`) : un rappel de clôture qui invite à déclarer une intention d'achat est-il à considérer comme une sollicitation ?

### O-05 Favoris
- **Fait** : garde les lignes (par le suivi, « une seule étoile ») et les pages du client dans une liste.
- **Écrans / fichiers** : `/favoris` (`ListeDesFavoris.tsx`, `actions.ts`), `src/lib/domain/favoris.ts` (`cheminDeFavori` : chemin interne seulement, jamais un domaine ni le desk), table `favoris` (migration `0123_favoris.sql`, 3 politiques).
- **Accès** : connecté (les siens). **Langues** : FR + EN. **Calcul** : aucun. **Tables lues** : `favoris`, `watches`, `offers`. **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/domain/favoris.ts`, `src/test/favoris.test.ts`.
- **Conformité** : aucune.

### O-06 Alertes de seuil et de série
- **Fait** : prévient quand le cours d'une action, la VL d'un fonds ou le rendement d'une obligation cotée franchit un niveau fixé par le client (une fois, puis s'éteint), et quand une nouvelle séance du même Trésor et du même instrument est annoncée.
- **Écrans / fichiers** : `src/components/AlertesDeLaLigne.tsx`, `src/lib/alertes-fiche.ts`, `src/lib/domain/alertes.ts` (`PLAFOND_SEUILS = 10`, `valeurSurveillee`, `seuilFranchi`), `runAlertesDeMarche` (`watch.ts` ligne 86), `/api/cron/suivi`.
- **Accès** : connecté (les siennes).
- **Provenance** : évaluées **une fois par jour** par le cron suivi (« la cote ne change qu'une fois par séance », `watch.ts`) ; une séance n'a pas de seuil (son taux n'est publié qu'à la fin). Donnée : **RÉELLE**.
- **Tables lues** : `threshold_alerts`, `serie_follows` (migration `0129_alertes_serie_et_seuil.sql`, 0 politique indiquée : lecture par le service), `offers`.
- **Calcul** : seuil franchi (`alertes.ts`), pas de `finance.ts`. **Langues** : message en français. **Étiquette** : [IMPLÉMENTÉ] (envoi : [INCONNU] en production).
- **Preuve** : `src/lib/domain/alertes.ts`, `src/lib/watch.ts`, `src/test/alertes-de-marche.test.ts`.
- **Point pour la conformité** : `seuilMessage` écrit « sans conseil ni urgence » (commentaire) et donne le chiffre et le niveau fixé ; il ne porte pas de mention « les performances passées… ». Est-ce requis dans un message d'alerte ?

### O-07 Performance (lecture) : « Ce que mon épargne a rapporté »
- **Fait** : calcule le rendement pondéré par les montants et le temps pour le client, ligne par ligne, avec les coupons échus comptés comme échus et non comme reçus.
- **Écrans / fichiers** : `/moi/performance` (`src/app/moi/performance/page.tsx`, `Repartition.tsx`, `Echeancier.tsx`), `src/lib/domain/performance.ts` (`xirr`, `linePerformance`, `portfolioPerformance`), `src/lib/performance-report.ts`, `src/lib/domain/familles-actifs.ts`, `courbe-portefeuille.ts`.
- **Accès** : connecté, **ses propres ordres réglés** (`requireSession`) ; sans ordre réglé, rien n'est rendu (« un zéro se lirait comme une performance nulle »).
- **Provenance** : calcul interne sur les ordres réglés et le dernier cours ou VL. Démonstration : les trois comptes d'essai (§2 point 2), visibles de leur seul titulaire.
- **Tables lues** : `intents`, `offers`, `cash` (journal d'espèces).
- **Calcul** : `xirr` (`performance.ts`). Exemples vérifiés : `src/test/performance.test.ts` : l'argent qui double en un an = 100 % ; récupérer exactement sa mise = 0 ; un versement resté trois semaines ne pèse pas comme un versement resté onze mois ; un coupon échu non constaté n'est pas compté et le dit.
- **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/domain/performance.ts`, `src/app/moi/performance/page.tsx` (ligne 241 : « Les performances passées ne préjugent pas des performances futures. »).
- **Point pour la conformité** : le commentaire d'en-tête affirme que le rapport « ne conseille pas » et n'oriente aucune allocation (« la maison n'a pas l'agrément qui permettrait d'orienter une allocation ») ; la page `Repartition.tsx` montre une répartition par famille : à faire relire pour s'assurer qu'aucun libellé n'oriente.

### O-08 Portefeuille (lecture) : tableau de bord et positions
- **Fait** : montre ce que le client détient (positions dérivées de ses ordres réglés), la valeur au dernier cours ou VL, le prochain flux, ce qui attend.
- **Écrans / fichiers** : `/` pour un client actif (`src/app/Console.tsx`, 615 lignes, `TotalCollant.tsx`), `src/lib/positions.ts` (`positionsFrom`, « dérivées, jamais stockées »), `src/lib/market/valorisation.ts`. **`/portefeuille` n'est qu'une redirection temporaire vers `/`** (`src/app/portefeuille/page.tsx`, 307).
- **Accès** : connecté ; pour un compte dont le dossier n'est pas ouvert, `/` rend `Dossier.tsx` à la place.
- **Provenance** : calcul interne ; valorisation « au dernier cours de clôture BVMAC ou à la dernière VL » (README). Une ligne de primaire tenue jusqu'à l'échéance n'a pas de valeur de marché : l'écran dit « Pas encore de valorisation » plutôt que « 0 FCFA » (`Console.tsx` ligne 215). Démonstration : voir §2 point 2.
- **Tables lues** : `intents`, `offers`, `quotes`, `fund_navs`, `cash`.
- **Calcul** : `positionFor` (`src/lib/documents/position.ts`), `bondCalc`, `btaCalc` ; exemple : `src/test/ce-qu-on-detient.test.ts`, `src/test/cote-et-performance.test.ts` (non rejoués).
- **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/app/Console.tsx`, `src/lib/positions.ts`.
- **Conformité** : voir O-07.

### O-09 Échéancier des flux
- **Fait** : montre, sur douze mois, ce que les lignes détenues doivent verser (coupons, remboursements), mois par mois, avec le détail du mois.
- **Écrans / fichiers** : `src/app/moi/performance/Echeancier.tsx`, `src/lib/domain/echeancier.ts`, frise `CalendrierDeLaLigne.tsx` sur la fiche, `FlowsChart.tsx`.
- **Accès** : connecté. **Provenance** : calcul interne ; **ce sont des échéances, pas des encaissements** (l'application connaît la date de paiement de l'émetteur, pas l'arrivée de l'argent : commentaire de `echeancier.ts` et page). Donnée : calcul sur modalités en partie copiées à la main (`bond-terms.ts`).
- **Tables lues** : `intents`, `offers`.
- **Calcul** : `echeancier`, `totalDeLEcheancier`. Exemple vérifié : `src/test/echeancier.test.ts` « additionne ce qui tombe dans le même mois » : 300 000 + 12 500 en octobre 2026 = 312 500 ; « rend douze mois, même quand rien n'y tombe ».
- **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ].
- **Preuve** : `src/lib/domain/echeancier.ts`, `src/test/echeancier.test.ts`.
- **Conformité** : la mention « échéances, pas encaissements » est dite à l'écran ; question : comme le client peut lire un échéancier comme une promesse de paiement, est-elle assez visible ?

### O-10 « Ce qui ferme bientôt »
- **Fait** : liste toutes les séances qui ferment dans les 30 prochains jours, avec le temps qui reste.
- **Écrans / fichiers** : `/echeances` (`src/app/echeances/page.tsx`), `src/lib/domain/echeances.ts` (`JOURS_URGENT = 7`, `JOURS_BIENTOT = 14`, `JOURS_FENETRE = 30`), bande de l'accueil `CeQuiFermeBientot.tsx`.
- **Accès** : connecté (`requireSession`). **Tables lues** : `offers`. **Calcul** : `joursAvant`. Exemple vérifié : `src/test/echeances.test.ts` : `urgenceDe(7)` = « urgent », `urgenceDe(8)` = « bientôt », `urgenceDe(30)` = « calme ».
- **Langues** : FR + EN. **Étiquette** : [IMPLÉMENTÉ]. **Preuve** : `src/lib/domain/echeances.ts`.
- **Conformité** : les paliers « urgent / bientôt » sont des couleurs de décision sur des lignes à souscrire ; l'urgence est factuelle (date), mais `PHRASE_INTERDITE` (annonce) interdit « urgent » comme mot de communication : cohérence à confirmer.

### O-11 Sondage d'avant séance (frontière : nature 3 ou 6, [HYPOTHÈSE])
- **Fait** : recueille ce que le client prendrait (montant, délai, ligne attendue) avant qu'une séance existe, sans montrer le consensus.
- **Écrans / fichiers** : `/sondage` (`src/app/sondage/page.tsx`, `Formulaires.tsx`), `src/lib/domain/sondage.ts`, cron `/api/cron/sondage` (`40 6 * * *`, expire les attentes échues).
- **Accès** : connecté (`requireSession`). **Tables lues** : `lignes_sondees` (migration `0117_sondage_avant_seance.sql`), `auction_results`. **Calcul** : `bondCalc` (rendement de la ligne sondée). **Langues** : FR + EN (`src/i18n/en-sondage.ts`, 383 lignes).
- **Étiquette** : [HYPOTHÈSE] pour la classification : le service recueille une intention du client et la porte au desk (« le consensus est au desk, et il n'en sort que porté à un Trésor ») ; il ne s'agit pas d'un outil de décision au sens de la nature 3. À arbitrer avec l'équipe qui rédige les natures 4 et 6.
- **Preuve** : `src/app/sondage/page.tsx` (en-tête), `src/lib/domain/sondage.ts`.
- **Conformité** : un sondage de montant sur une ligne à venir, avec rappel avant clôture, peut-il constituer un acte de commercialisation ?

## 6. Droits de réutilisation connus

- **BVMAC (bulletin, indice, fiches signalétiques, états financiers, flux RSS)** : [INCONNU]. Le seul document de la maison qui aborde la question est `docs/courrier-bvmac-indice.md` : il annonce que les éléments serviront « exclusivement à décrire l'indice dans nos pages d'information… en citant la BVMAC comme source » et que Guichet « ne calcule ni ne diffuse d'indice propre ». Ce courrier est **à envoyer** (version du 23 septembre 2026) ; aucune réponse n'est versée au dépôt. Il traite de la méthodologie, pas de licence de reprise.
- **BEAC (annonces, communiqués, statistiques mensuelles, courbe)** : [INCONNU]. Le code lit la page publique de la BEAC avec un `user-agent` identifié (`Mozilla/5.0 (compatible; Guichet/1.0; +https://guichet.purposecapital.africa)`) ; `src/lib/market/beac.ts` dit que « la source est publique » : c'est une qualification factuelle du code, non une licence.
- **Trésors nationaux (communiqués de résultats)** : [INCONNU].
- **OJA** (exports d'adjudication) : [INCONNU] ; le module note que les exports portent des comptes acheteurs et qu'ils sont réduits dans le navigateur avant envoi (« on n'envoie que des comptes »).
- **FMI et Banque mondiale** : API publiques « sans clef » (`pays-lecture.ts`) ; conditions de réutilisation non lues : [INCONNU].
- **Agences de notation, Banque centrale de la zone** : les faits sont saisis avec le lien de leur pièce ; autorisation de citer : [INCONNU].
- **Sociétés cotées** : états financiers copiés à la main ; autorisation : [INCONNU].
- **Presse et sites tiers (actualités)** : seuls des liens et deux lignes de la maison sont publiés, jamais l'article (`model.ts`) ; autorisation : non nécessaire en principe, mais [INCONNU] côté conformité.

## 7. Points ouverts (questions, jamais des réponses)

**À trancher par la conformité**
1. Les notes trimestrielles sont publiques dès que le trimestre est lu, avant toute relecture (`src/app/indice/note/[trimestre]/page.tsx` ne teste aucune publication), alors que le cron et `docs/notes-de-marche.md` parlent de relecture avant diffusion. Quel est le statut voulu d'une note non relue ?
2. Deux pages affirment une « courbe des taux que nous publions » (`src/app/placements/page.tsx`, public ; `src/app/Dossier.tsx`) que le client ne voit pas. Corriger le texte ou ouvrir la courbe ?
3. Mentions de risque ou de performance passée : absentes à côté des variations de l'indice (`IndiceBody.tsx`, `IndexPulse.tsx`) et de `/marche`, dans le message d'alerte de seuil, et non vérifiées sur chaque carte de `/titres`. Où sont-elles exigées ?
4. Libellés de mise en avant : « Rendement le plus élevé du primaire en ce moment » (`featured.ts`), « rendement le plus élevé » et « Plus proche de » (`ComparerBody.tsx`), la sélection en tête du tri par défaut : recommandation ou information ?
5. « Pourquoi ça compte » des actualités et les annonces de la maison : relecture de conformité avant publication ? (`PHRASE_INTERDITE` est lexical.)
6. Citation d'une notation d'agence, d'un indice ou d'états financiers de tiers sur des pages publiques ou ouvertes à tout compte : autorisations à obtenir (§6) ? ETALON § 8.10 demande de ne pas nommer la provenance dans les bulles « i » : compatible avec une obligation de citer la source ?
7. Une comparaison « titre contre indice » sur la fiche d'action (`contreLIndice`) est-elle compatible avec la phrase « ne mesure personne contre lui » et avec le courrier à la BVMAC ?
8. Chiffres d'exemple du texte `/info/investir` et valeurs initiales du simulateur public : sont-ils assez éloignés d'une offre réelle ?
9. La brève hebdomadaire reprend des liens de tiers ; le désabonnement par « STOP » et `/ne-plus-recevoir` suffit-il ?

**À établir par l'équipe technique ou le desk (état réel, non lisible dans le dépôt)**
10. **Lignes marquées « exemple » toujours en base de production ?** (10 lignes dans l'instantané du 30 septembre 2026, dont 8 issues de vrais communiqués : pourquoi sont-elles marquées exemple ? `ex-cm-ota-2031` est une ligne du jeu d'essai). Aucune requête n'a été faite.
11. `supabase/seed.sql` a-t-il été exécuté en production ? Les clefs d'envoi (WhatsApp, e-mail, push) sont-elles posées en production, c'est-à-dire les alertes (O-04, O-06) et la brève (I-19) partent-elles réellement ?
12. Le cron `/api/cron/lire-adjudications` n'est pas planifié (`vercel.json`) : est-il lancé à la main, et par qui ? Le script `lire-statistiques-mensuelles.mjs` (encours officiel de la BEAC) dépend d'un chemin Windows en dur : qui le lance, à quelle fréquence ?
13. La courbe de la BEAC n'est relevée que pour trois Trésors (Cameroun, Congo, Gabon) : les trois autres n'ont pas de filigrane (`src/data/beac-courbe.ts`).
14. Les routes `/indice/serie.csv`, `/societes/[mnemo]/rapport` et `/offres/[id]/fiche` sont commentées « publiques » mais fermées par `porte.ts` : est-ce le comportement voulu ?
15. **La table `offers` est lisible par quiconque porte la clef publique** (politique `"offres publiées visibles"`, `supabase/migrations/0001_init.sql` ligne 130, aucune migration ultérieure ne la modifie dans mon relevé) alors que la porte de l'application cache prix et rendements aux visiteurs. `CLAUDE.md` le sait pour la fiche d'un fonds ; la portée sur les autres colonnes (taux, prix servi, dernier prix) est à vérifier sur la base réelle. Ce point relève de la sécurité, noté ici parce qu'il touche l'accès des services d'information.
16. Le texte de `src/data/docs/*.ts` dit que le bandeau d'annonce, le courrier à la BVMAC et le « i » obéissent à des règles ; je n'ai pas vérifié l'anglais des annonces (I-17).
17. Comptes de démonstration en production : leur nombre exact et leur contenu actuel : [INCONNU].

**Écarts code / texte relevés (sans effet juridique, mais à corriger dans la documentation)**
18. Glossaire : « soixante-six mots » dit la page, 77 entrées dans `glossary.ts`. Parcours : « vingt leçons » dit la page, 21 dans `lessons-parcours.ts`.
19. `src/app/emetteurs/[slug]/page.tsx` recalcule marge et croissance en ligne alors que `CLAUDE.md` impose `src/lib/finance.ts` ; `margeNettePct` y a une garde que la page n'applique pas.
20. `src/app/Dossier.tsx` annonce « les séances annoncées », « l'indice », « la courbe » dans « Le marché » ; la courbe n'y est pas.

**Hors périmètre signalés** : `/trader` et `/instruments` ne sont que des redirections vers `/activite` ; `/portefeuille` redirige vers `/` ; `/activite`, `/moi/*`, `/place/*`, `/ouvrir-un-compte` relèvent des natures 4 à 6. Les coupons, l'épargne programmée, les relances et les arbitrages (crons `coupons`, `epargne`, `relances`, `arbitrages`) ne sont pas décrits ici.
