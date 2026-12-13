# Guichet : relevé de la dette technique (dossier de transmission, lot 2)

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code, en lecture seule (aucune base ni donnée de client lue). Les constats n'ont pas tous été recoupés : une fiche non recoupée est une **lecture**, pas une preuve ; le fichier cité fait foi. Les colonnes de conformité ne contiennent que des **questions**. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

Relevé fait le 13 décembre 2026, en lecture seule, sur le dépôt local (branche `master`, 1625 commits, 2889 fichiers suivis, `.git` de 75 Mo). Aucune écriture dans le dépôt, aucune requête vers la production, aucune donnée de client lue, aucune valeur de secret recopiée (les secrets éventuels sont donnés en `chemin:ligne` et en nature seulement).

## Lecture préalable

**Attention à la confusion de vocabulaire.** `docs/plan-dette.md` traite de la *dette souveraine du marché CEMAC* (encours, adjudications, courbes BEAC) : c'est un plan de données de marché, pas la dette technique du logiciel. Il n'est cité ici que pour ce qu'il dit de l'exploitation (fiche D-30 : sauvegardes) et de sa propre péremption (D-38). Tout le reste de ce relevé parle de la dette technique de l'application.

**Mesures prises pendant le relevé** (commandes locales de lecture) :

| Mesure | Résultat |
|---|---|
| `npx tsc --noEmit` | exit 0, 60 s : le typage passe |
| `eslint src` | 0 erreur, 0 avertissement (1820 fichiers, 102 s) |
| Fichiers TS/TSX sous `src/` | 1820, dont 508 fichiers de test (`*.test.ts*`) |
| Migrations | 137 fichiers (`0001` à `0138`, `0069` absent) |
| Scripts | 368 fichiers dans `scripts/`, 15 scripts npm dans `package.json` |
| `npm audit` | 25 vulnérabilités : 2 critiques, 8 hautes, 15 modérées (dont 5 directes : `next`, `exceljs`, `postal-mime`, `zod`, `vitest`) |
| `npm outdated` | 20 paquets en retard (mineurs pour la plupart ; majeures : voir D-34) |
| Dossier `.github/` | absent : aucune intégration continue dans le dépôt |
| Instrumentation (Sentry, OpenTelemetry, `instrumentation.ts`) | aucune |
| Tests de la suite complète | **non lancés** (ils peuvent écrire sur le disque ; interdit par la consigne) : durée et fragilité jugées sur la lecture de `vitest.config.mts` et des tests |

**Étiquettes de certitude** : celles du dossier (`[IMPLÉMENTÉ]`, `[PARTIEL]`, `[HYPOTHÈSE]`, `[INCONNU]`). Ici `[IMPLÉMENTÉ]` veut dire « le constat se lit ou se mesure dans le dépôt », pas « la chose est saine ».

**Les quatre constats déjà connus du propriétaire** (D-01 à D-04) sont écrits en gravité haute avec la mention « connu, non traité » : le propriétaire a décidé de ne pas les corriger maintenant. Ils sont ici pour que l'agence les reçoive en main propre, pas pour réclamer un correctif immédiat.

---

# Famille 1. Sécurité et conformité

(Les quatre premières fiches sont les constats connus, non traités.)

## D-01. Un client connecté peut en théorie modifier son statut KYC et son palier (RLS et droits de colonne) — CONNU, NON TRAITÉ

| | |
|---|---|
| **Où** | `supabase/migrations/0006_kyc.sql:26-27` (politique « le client voit et édite son dossier », `for all` avec `user_id = auth.uid()`) ; `supabase/migrations/0002_auth.sql:46-47` (politique de mise à jour de `profiles`, qui ne garde que la colonne `role`) ; colonnes ajoutées depuis, par exemple `supabase/migrations/0082_mesures_sur_un_compte.sql:13-17` (`mesure`, `mesure_motif`, `mesure_jusqu_au`), `0080_compte_de_demonstration.sql:11` (`demo`), `0026_channels_devices.sql:4` (`phone_verified_at`), `0027_terms.sql:2-3` |
| **Constat** | La politique de `client_files` laisse au client toutes les opérations sur sa ligne, **sans restriction de colonne** : `status` (brouillon, approuvé, refusé), `review` (risque, notes du desk, prochaine revue) et `profile` sont des colonnes de la même ligne. Pour `profiles`, la clause `with check` ne compare que `role` : `mesure` (mesure prise sur un compte), `demo`, `phone_verified_at`, `terms_*` restent modifiables par leur titulaire. Je n'ai trouvé dans aucune migration de `revoke update (...)`, de `grant update (colonne)` ni de déclencheur qui fige ces colonnes. Le dépôt n'a pas de test qui exerce les politiques sur une vraie base (voir D-19). |
| **Mitigation lue** | Le serveur de l'application utilise la clef de service et fait lui-même les contrôles (`src/lib/data/supabase.ts:1011`) ; l'exposition réelle suppose que le client puisse appeler PostgREST directement avec son jeton, ce que la clef publique permet par construction. |
| **Risque pour un repreneur** | Un client malveillant, avec son propre jeton, pourrait se déclarer « approuvé » ou lever une mesure prise sur son compte, sans passer par l'application ni par le journal d'audit. C'est un risque de conformité (KYC, LCB-FT) avant d'être un risque technique. |
| **Effort** | M : une migration (retirer l'écriture de ces colonnes au rôle `authenticated`, ou passer par une fonction `security definer`), plus un test sur base réelle ; la difficulté est de ne pas casser l'écriture légitime du dossier par le client. |
| **Gravité** | **haute** (connu, non traité) |

Certitude : [IMPLÉMENTÉ] (l'absence de restriction se lit dans les migrations ; l'exploitabilité réelle en production est [INCONNU] faute de requête à la base, que je n'ai pas le droit de faire)
Preuve : `supabase/migrations/0006_kyc.sql`

## D-02. Le registre des personnes écartées vit dans la table publique `reference` — CONNU, NON TRAITÉ

| | |
|---|---|
| **Où** | `src/lib/reference.ts:22` (`ecartes: "ecarte"` parmi les genres de `reference`) ; `src/app/desk/referentiel/registre/actions.ts:64,86,111` (brouillon, levée, publication via `saveReferenceDraft` / `publishReference`) ; `src/lib/desk/registre-data.ts:19,28` ; `supabase/migrations/0016_reference.sql:12` (« reference : lecture publique », `using (true)`) |
| **Constat** | `CLAUDE.md` pose la règle « la table `reference` est en lecture publique : ni ce que la maison reçoit de tiers, ni un relevé de gestionnaire, ni un code porteur n'y entrent » et déplace ces trois familles vers `desk_prive` (migration 0130). Le registre des personnes écartées (nom, date de naissance, type et numéro de pièce, motif, note) n'a pas suivi : il est écrit dans `reference` sous le genre `ecarte`, donc lisible par quiconque détient la clef publique une fois publié. |
| **Risque pour un repreneur** | Données personnelles sensibles, de nature quasi judiciaire, lisibles sans compte ; risque d'atteinte à la vie privée (RGPD si des résidents européens, lois camerounaise et CEMAC sur les données personnelles), de diffamation si une inscription est erronée, et d'alerte donnée aux personnes écartées. |
| **Effort** | M : déplacer le genre vers `desk_prive` (mécanisme et politique existent déjà), adapter les deux lecteurs, migrer l'existant en une migration, ajouter le garde-fou au test `registre-et-prive.test.ts`. |
| **Gravité** | **haute** (connu, non traité) |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/reference.ts`

## D-03. Le code de signature à usage unique est tiré avec `Math.random` — CONNU, NON TRAITÉ

| | |
|---|---|
| **Où** | `src/lib/signature/code.ts:25` (`nouveauCode`), appelé à `src/app/ouvrir-un-compte/actions.ts:226` (convention d'ouverture) et `src/app/moi/prelevements/actions.ts:155` (mandat de prélèvement) ; la même fonction signe aussi un ordre (commentaire d'en-tête de `code.ts`) |
| **Constat** | Un code à 6 chiffres tiré par `Math.random()`, générateur non cryptographique dont l'état est en principe prévisible à partir de sorties observées. Les bornes autour sont saines (empreinte SHA-256 salée, dix minutes, cinq essais, 45 s avant renvoi, `code.ts:19-23`), ce qui limite fortement l'attaque par force brute ; il reste que l'entropie vient d'un mauvais générateur. |
| **Risque pour un repreneur** | Un acte juridiquement engageant (convention, mandat, ordre) signé par un secret mal tiré : mauvaise pièce dans un litige sur la preuve de la signature. |
| **Effort** | S : remplacer par `crypto.randomInt(100000, 1000000)` (le module `node:crypto` est déjà importé dans le même fichier) et ajouter un test qui interdit `Math.random` sous `src/lib/signature`. |
| **Gravité** | **haute** (connu, non traité) |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/signature/code.ts`

## D-04. Le webhook WhatsApp (POST) n'authentifie pas l'expéditeur — CONNU, NON TRAITÉ

| | |
|---|---|
| **Où** | `src/app/api/whatsapp/webhook/route.ts:33` (`POST`) ; la poignée de main GET est protégée par `WHATSAPP_VERIFY_TOKEN` (`:15-21`) |
| **Constat** | Aucune lecture de l'en-tête `X-Hub-Signature-256` ni de secret d'application Meta : `grep` de `x-hub` et `APP_SECRET` dans `src/` ne rend rien, et `.env.example` n'a pas de variable pour ce secret. N'importe qui connaissant l'URL peut poster un faux message : journal du desk (`logEvent`), création d'un message entrant, réponse du robot, et, quand l'expéditeur annoncé est un numéro du personnel, **dépôt d'une pièce dans la file du desk** (`handleMedia`, `:64-80`). À contraster avec `src/app/api/inbound/resend/route.ts:35`, qui vérifie la signature Svix, et `src/app/api/mobile-money/avis/route.ts` (signature vérifiée avant toute lecture). |
| **Risque pour un repreneur** | Usurpation d'un numéro du personnel pour injecter une pièce ou polluer la file ; consommation de crédits du modèle par le robot (coût) ; faux messages dans les journaux utilisés comme preuve. |
| **Effort** | S : HMAC-SHA256 du corps brut avec le secret d'application, comparaison à temps constant ; il faut lire le corps en texte avant `JSON.parse` (le code actuel appelle `req.json()`), donc ajuster la lecture. |
| **Gravité** | **haute** (connu, non traité) |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/api/whatsapp/webhook/route.ts`

## D-05. Cinq tables créées sans RLS dans les migrations

| | |
|---|---|
| **Où** | `supabase/migrations/0074_mandats_de_prelevement.sql` (`direct_debit_mandates`), `0075_virements_entrants.sql` (`incoming_transfers`), `0076_remises_de_prelevement.sql` (`debit_batches`, `debit_draws`), `0109_relectures_mesurees.sql` (`relectures_mesurees`) |
| **Constat** | Sur les 67 tables que créent les migrations, 62 ont un `enable row level security` ; ces cinq n'en ont aucun, ni dans leur fichier ni dans un fichier ultérieur (comparaison mécanique `create table` / `enable row level security`, résultat gardé dans `/tmp/claude-0/s/164317320203/scratchpad/lot2/`). Sur Supabase, une table sans RLS du schéma `public` est lisible et modifiable par la clef publique tant qu'aucun droit n'a été retiré. Les mandats, virements entrants et remises de prélèvement contiennent des données de paiement des clients. |
| **Réserve** | L'état réel de la base de production est [INCONNU] : la RLS a pu être activée à la main dans l'éditeur SQL (les migrations sont appliquées à la main, voir D-12). Je n'ai pas le droit de le vérifier. |
| **Risque pour un repreneur** | Fuite ou falsification de mandats et de virements par un tiers muni de la clef publique ; défaut d'audit si la base se reconstruit depuis les migrations (le dépôt ne sait pas reconstruire une base sûre). |
| **Effort** | S : une migration `enable row level security` plus politiques desk ; M avec la vérification sur la base de production et un test qui compare tables et RLS. |
| **Gravité** | **haute** |

Certitude : [PARTIEL] (le défaut est mesuré dans les migrations ; son existence en production est inconnue)
Preuve : `supabase/migrations/0076_remises_de_prelevement.sql`

## D-06. Aucune politique RLS n'est testée sur une base : les essais lisent le texte du SQL

| | |
|---|---|
| **Où** | `src/test/desk-only.test.ts:93-96`, `src/test/registre-et-prive.test.ts`, `src/test/versement-mobile-money.test.ts:177`, `src/test/sondage-modele.test.ts` |
| **Constat** | Les tests de sécurité des données (« le desk seul lit `desk_prive` ») lisent les fichiers `.sql` et vérifient des motifs (`toMatch(/create policy .../)`). Aucun essai ne s'exécute contre un Postgres, local ou jetable. Le dépôt n'a ni `supabase/config.toml` ni script de base locale. Les politiques peuvent donc être textuellement présentes et fonctionnellement fausses, ce que D-01 illustre. |
| **Risque pour un repreneur** | Fausse assurance : « les tests passent » ne dit rien de l'étanchéité réelle. |
| **Effort** | L : monter une base de test (Supabase CLI ou conteneur Postgres), rejouer 137 migrations, écrire des essais « avec le jeton d'un client » pour les tables sensibles. |
| **Gravité** | **haute** |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/test/desk-only.test.ts`

## D-07. Paquets vulnérables, dont `next` (critique) en production

| | |
|---|---|
| **Où** | `package.json` : `next` 16.3.5, `exceljs`, `postal-mime`, `zod`, `vitest`, `eslint-config-next` ; résultat de `npm audit` du 13 décembre 2026 |
| **Constat** | 25 alertes (2 critiques, 8 hautes, 15 modérées). Directes : `next` (plage 16.0.0 à 16.4.4 : exécution de code dans `next/og`, fuite du mode brouillon avec `use cache`, empoisonnement de cache SSG/ISR en auto-hébergement ; correctif disponible en 16.5.1, mineur), `postal-mime` 3.x (consommation CPU quadratique à l'analyse d'un en-tête ; correctif en 4.2.1, majeur ; **ce paquet lit le courrier entrant**), `zod` (épuisement mémoire sur collections surdimensionnées ; correctif 4.6.6, patch), `exceljs` (chaîne `archiver`, `unzipper`, `glob`, `uuid` ; la correction proposée est un **retour arrière** vers 1.7.0), `vitest` (via `vite`, développement seulement). Indirectes : `cross-spawn` (critique, Windows), `sharp`, `brace-expansion`. Plusieurs alertes ne visent que Windows ou l'outillage de développement ; je n'ai pas évalué l'exposition de chacune. |
| **Risque pour un repreneur** | Un audit externe ou une assurance cyber échoue sur « critique ouverte ». |
| **Effort** | S pour `next`, `zod`, `vitest` (patchs et mineurs, tests existants comme filet) ; M pour `postal-mime` 4 (API à relire dans `src/lib/intake/`) ; M pour `exceljs` (paquet peu entretenu : prévoir un remplaçant). |
| **Gravité** | **haute** pour `next`, moyenne pour le reste |

Certitude : [IMPLÉMENTÉ] (la liste vient de `npm audit` ; l'exploitabilité par alerte est [HYPOTHÈSE])
Preuve : `package-lock.json`

## D-08. Valeurs par défaut en dur pour des secrets de signature

| | |
|---|---|
| **Où** | `src/lib/auth/dev.ts:11` (secret de la session de démonstration, valeur par défaut écrite dans le code quand `AUTH_SECRET` est absent) ; `src/lib/signature/code.ts:23` (sel de l'empreinte du code, valeur par défaut courte quand `AUTH_SECRET` est absent) |
| **Constat** | Le recensement de motifs (clefs de fournisseurs, jetons, clefs privées, en-têtes `Bearer` longs) dans `src`, `scripts`, `supabase/migrations`, `docs`, `*.md`, `*.json` n'a trouvé **aucune clef réelle**. Il reste deux valeurs par défaut en clair qui rendent un secret **devinable** si la variable manque. Le mode de démonstration est censé ne tourner que sans Supabase (`dev.ts:8-9`), mais rien n'empêche, par une erreur de configuration, d'arriver en production avec Supabase **et** sans `AUTH_SECRET` : le sel de signature serait alors public. `src/lib/data/supabase.ts:1011` se replie aussi sur la clef publique si la clef de service manque, sans bruit. |
| **Risque pour un repreneur** | Une variable oubliée au déploiement dégrade silencieusement la sécurité. |
| **Effort** | S : refuser de démarrer en production (`NODE_ENV=production`) quand `AUTH_SECRET` ou la clef de service manquent ; un test de configuration existe déjà pour les noms de clefs (`clefs:env`), il faut y ajouter l'obligation. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/auth/dev.ts`

## D-09. Aucun en-tête de sécurité HTTP, aucune limitation de débit

| | |
|---|---|
| **Où** | `next.config.ts` (pas de `headers()`), `src/proxy.ts` (pas d'en-têtes) |
| **Constat** | Pas de `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`. Pas de limiteur de débit applicatif sur les routes publiques (webhooks, `connexion`, envoi de code) ; les seules bornes trouvées sont les cinq essais du code de signature et la file des robots. Vercel apporte HSTS et une protection de base sur son domaine, mais pas les politiques propres à l'application. |
| **Risque pour un repreneur** | Exposition aux injections de contenu et au clickjacking ; abus d'envoi de messages (coût Resend/WhatsApp) et de codes. |
| **Effort** | M : une CSP stricte demande de traiter les styles et scripts en ligne de Next et de l'`img` brut (7 `no-img-element` désactivés) ; le limiteur demande un stockage partagé (Redis/Upstash ou table). |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ] (l'absence se mesure ; l'effet en production est [HYPOTHÈSE] car Vercel peut ajouter des en-têtes au niveau projet)
Preuve : `next.config.ts`

## D-10. Comparaisons de jetons non constantes, tirages d'identifiants avec `Math.random`

| | |
|---|---|
| **Où** | `src/app/api/inbound/email/route.ts:32` (`Authorization !== \`Bearer ${secret}\``) ; `Math.random` pour des identifiants : `src/lib/intake/ingest.ts:71` (clef de pièce), `src/app/desk/referentiel/registre/actions.ts:51` (identifiant d'inscription), `src/lib/news/model.ts:168`, `src/lib/data/supabase.ts:405,454` et `src/lib/data/memory.ts:887,908` (queue de 4 caractères de la référence de paiement) |
| **Constat** | Aucun de ces usages n'est un secret à lui seul, sauf la référence de paiement : 4 caractères sur 31 symboles donne environ 923 000 combinaisons, tirées d'un mauvais générateur, et la référence est reprise par le client dans ses virements (rapprochement du relevé). La comparaison du jeton du courrier entrant est faisable en temps constant (`timingSafeEqual` est déjà utilisé dans `src/lib/auth/dev.ts:23`). |
| **Risque pour un repreneur** | Collisions de références ou références devinables ; effet minime sur le jeton (réseau bruité). |
| **Effort** | S |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/app/api/inbound/email/route.ts`

## D-11. Journaux et sorties de travail suivis par git

| | |
|---|---|
| **Où** | `dev.log` (71 lignes, suivi), `.sorties/Qualite des donnees BVMAC 2023-01-04 a 2026-10-13.xlsx` (32 Ko, suivi), `.sorties/courbes-lisibles.json` (12 Ko, suivi) ; `.gitignore` n'exclut ni `dev.log` ni `.sorties/` |
| **Constat** | Un journal de serveur de développement et des classeurs de sortie sont dans l'historique. Je n'ai relevé aucun `Bearer`, `apikey` ni `authorization` dans `dev.log` (comptage 0), mais je n'ai pas lu les valeurs. Les classeurs sont, d'après leur nom, des données de marché publiques ; [HYPOTHÈSE] qu'ils ne contiennent aucune donnée de client. |
| **Risque pour un repreneur** | Hygiène : un journal de développement peut un jour contenir une adresse de client ou un jeton et partir dans l'historique pour toujours. |
| **Effort** | S : `.gitignore` et `git rm --cached` ; purger l'historique n'est utile que si une relecture y trouve une donnée sensible. |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `.gitignore`

---

# Famille 2. Données et migrations

## D-12. Les migrations s'appliquent à la main, sans registre d'application

| | |
|---|---|
| **Où** | `DEPLOY.md` (section « Mises à jour » : « à exécuter à la main dans Supabase avant le déploiement ») ; `docs/notes/guichet-supabase-migrations.md` (appliquées une à une dans l'éditeur SQL de Supabase, pilotées par un navigateur, sans accès direct à la base) ; absence de `supabase/config.toml` |
| **Constat** | Aucun outil de migration (Supabase CLI, Flyway, etc.) : l'état de la base de production n'est lisible que dans la base elle-même ; le dépôt ne dit pas quelles migrations y sont posées. Trois d'entre elles sont à l'état « à relire » dans leur propre en-tête (D-13, D-14), et 34 endroits du code se protègent d'une migration non posée (D-15). |
| **Risque pour un repreneur** | Impossible de reconstruire ou de comparer deux environnements (production, préproduction, poste local) ; une migration oubliée casse en silence ; aucun environnement de préproduction n'est décrit. |
| **Effort** | M : adopter la CLI Supabase, enregistrer l'historique réel de la production (table `supabase_migrations`), automatiser l'application dans la chaîne de déploiement. |
| **Gravité** | **haute** |

Certitude : [IMPLÉMENTÉ]
Preuve : `DEPLOY.md`

## D-13. La migration 0137 dit « NON APPLIQUÉE » dans son en-tête alors qu'elle l'est en production

| | |
|---|---|
| **Où** | `supabase/migrations/0137_place_de_marche.sql:1` |
| **Constat** | L'en-tête dit « À RELIRE, NON APPLIQUÉE tant que la direction ne l'a pas autorisé ». Le propriétaire indique qu'elle est appliquée en production : le fichier ment sur son propre état. Le dépôt n'a aucun autre endroit où cet état est noté (D-12). Elle contient la protection de la direction sur les données de la place de marché (`desk_prive`) ; un repreneur qui lit l'en-tête pourrait la ré-appliquer ou la croire absente. |
| **Risque pour un repreneur** | Décisions de sécurité prises sur un état faux. |
| **Effort** | S : corriger l'en-tête dans un commit daté ; M si l'on met en place un registre (D-12). |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ] (en-tête lu) ; l'état de production est une information du propriétaire, non vérifiée par moi
Preuve : `supabase/migrations/0137_place_de_marche.sql`

## D-14. La migration 0138 (versements par mobile money) n'est pas appliquée, et le code vit avec

| | |
|---|---|
| **Où** | `supabase/migrations/0138_versements_mobile_money.sql:1` ; `src/lib/data/supabase.ts:1973-1980` (liste vide si la table manque), `:3723` (section « migration 0138 ») ; `src/app/api/mobile-money/avis/route.ts` (501 sans agrégateur) |
| **Constat** | La table `mobile_money_payments` n'existe pas en production selon le propriétaire ; le code tolère l'absence en rendant une liste vide. Une fonction livrée dans l'interface (`src/app/moi/mobile-money/`) n'a donc pas son stockage : [INCONNU] si les pages sont atteignables par un client ou masquées par un drapeau. La passerelle simulée existe (`src/lib/mobile-money/passerelle.ts`), pas de fournisseur réel branché d'après `MOBILE_MONEY_PROVIDER`. |
| **Risque pour un repreneur** | Fonction à moitié livrée, argent en jeu (crédit de provision) ; le test du code ne prouve pas l'idempotence face à une vraie base (voir D-06). |
| **Effort** | M : relecture de la migration, application, essais bout en bout avec un fournisseur en bac à sable. |
| **Gravité** | moyenne |

Certitude : [PARTIEL]
Preuve : `supabase/migrations/0138_versements_mobile_money.sql`

## D-15. Le code contourne les migrations manquantes : 34 replis « pas encore appliquée »

| | |
|---|---|
| **Où** | `src/lib/data/supabase.ts:272` (0131), `:1204` (0043), `:1222` (0042), `:1736` (0130), `:1755`, `:1814` (0074), `:1874` (0075), `:1901` (0076), `:1978` (0138), `:2039` (0041), `:2072` (0065), `:2104` (0063), etc. (34 occurrences sous `src/`, hors tests) |
| **Constat** | À chaque ajout de colonne ou de table, le dépôt Supabase attrape l'erreur « n'existe pas » et rend une valeur vide ou le message d'origine. Cela a protégé les déploiements décalés, mais c'est aussi un réflexe qui **masque une panne réelle** : une table absente par accident ressemble à « aucune donnée ». Les replis anciens (migrations 0041 à 0076) ne servent plus si ces migrations sont posées partout : personne ne sait lesquels. |
| **Risque pour un repreneur** | Des listes vides silencieuses à la place d'erreurs ; code mort qui s'accumule ; difficulté de raisonner sur l'état attendu. |
| **Effort** | M : une fois D-12 réglé, supprimer les replis des migrations posées partout et ne garder qu'une vérification au démarrage (`src/lib/domain/schema-attendu.ts` existe déjà pour cela). |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/data/supabase.ts`

## D-16. Numérotation : la migration 0069 manque

| | |
|---|---|
| **Où** | `supabase/migrations/` (`0068_suivi_quotidien.sql` puis `0070_mouvements_de_la_cote.sql`) |
| **Constat** | Un seul trou dans la suite `0001` à `0138` ; pas de doublon de numéro. La cause n'est écrite nulle part ; [HYPOTHÈSE] une migration retirée ou jamais commitée. `scripts/schema-attendu.ts` génère le schéma attendu depuis les fichiers existants, donc un test ne signale pas le trou. |
| **Risque pour un repreneur** | Doute : « manque-t-il une migration en production ? » ; la base de production peut porter un objet que le dépôt ne décrit pas. |
| **Effort** | S : comparer avec l'historique réel de la production et noter la cause, ou ajouter un `0069_vide.sql` explicite. |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ] (le trou) ; sa cause est [INCONNU]
Preuve : `supabase/migrations/0068_suivi_quotidien.sql`

## D-17. Migrations non rejouables à vide, et correctifs de production hors série

| | |
|---|---|
| **Où** | `supabase/reparations/2026-10-06-fonds-bgfi-dedouble.sql` (réparation de données, hors de la série) ; 6 migrations sans `if [not] exists` ni `or replace` ; 2 occurrences de `drop table`/`drop column`/`truncate` dans les migrations ; `supabase/seed.sql` (15,5 Ko, daté du 30 octobre 2026, comme `src/data/seed.ts`) |
| **Constat** | La reconstruction d'une base neuve par rejeu des 137 fichiers n'a pas été essayée (aucune base d'essai, D-06) : [INCONNU] qu'elle réussisse. Les migrations qui touchent à des données (rattrapages) sont mêlées aux changements de schéma. Les dossiers `supabase/reparations` et `scripts/reparer-*`, `corriger-*` (21 scripts) montrent une habitude de corriger la production à la main. |
| **Risque pour un repreneur** | Pas de procédure de reprise après sinistre testée (voir D-30) ; environnement local divergent de la production. |
| **Effort** | M : rejouer les migrations sur une base vide, noter les échecs, séparer schéma et rattrapage de données. |
| **Gravité** | moyenne |

Certitude : [PARTIEL]
Preuve : `supabase/reparations/2026-10-06-fonds-bgfi-dedouble.sql`

## D-18. L'accès aux données est un fichier de 3833 lignes, doublé d'une version mémoire de 1938 lignes

| | |
|---|---|
| **Où** | `src/lib/data/supabase.ts` (3833 lignes), `src/lib/data/memory.ts` (1938), `src/lib/data/repository.ts` (859, l'interface), `src/lib/data/index.ts:11-33` |
| **Constat** | Toute fonctionnalité nouvelle s'écrit **deux fois** (version Supabase, version mémoire) et se déclare une troisième fois dans l'interface. Le moindre oubli donne un comportement différent entre le poste de développement sans configuration et la production. Les deux implémentations contiennent des logiques métier dupliquées : par exemple la génération de la référence de paiement (`supabase.ts:405,454` et `memory.ts:887,908`, quatre copies). `src/lib/data/index.ts:25` charge le dépôt par `require` dynamique (une dispense de lint). |
| **Risque pour un repreneur** | Coût de chaque évolution doublé ; le « mode mémoire » (sans `.env.local`) est un confort qui devient un second produit à maintenir. |
| **Effort** | L : découper `supabase.ts` par domaine (ordres, KYC, marché, place, référentiel), extraire la logique commune hors des deux dépôts, décider si le mode mémoire reste. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/data/supabase.ts`

## D-19. La base est lue avec la clef de service : la RLS ne protège que l'accès direct

| | |
|---|---|
| **Où** | `src/lib/data/supabase.ts:1008-1015` (`db()`, clef de service, repli sur la clef publique) ; `src/components/DeskLive.tsx` (client navigateur Supabase pour le temps réel) |
| **Constat** | Toutes les lectures et écritures de l'application passent par un client à la clef de service, qui **ignore la RLS** : l'étanchéité entre clients repose sur le code serveur (`requireDesk`, `requireResponsable`, `getSession`). Les 78 fichiers `"use server"` examinés appliquent tous une garde, sauf `src/app/connexion/actions.ts` (porte d'entrée, normal) et `src/app/journal-actions.ts` (journal). Choix défendable, mais il fait de chaque oubli de garde dans un nouveau fichier une fuite totale, et de D-01 / D-05 le seul rempart contre l'accès direct. |
| **Risque pour un repreneur** | Pas de défense en profondeur ; un nouveau développeur qui oublie une garde expose toute la base. |
| **Effort** | M : un test qui échoue si un fichier `"use server"` ou une route n'appelle aucune garde (le dépôt a déjà plusieurs tests de ce type, à étendre). |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/data/supabase.ts`

---

# Famille 3. Architecture

## D-20. Gros fichiers (plus de 800 lignes)

| | |
|---|---|
| **Où** | Hors données et traductions : `src/lib/data/supabase.ts` 3833, `src/lib/data/memory.ts` 1938, `src/lib/market/boc-geometrie.ts` 1702, `src/components/OfferBrowser.tsx` 1650, `src/components/IndexChart.tsx` 1525, `src/components/IntentForm.tsx` 1263, `src/components/market/CourbeFusion.tsx` 1255, `src/app/desk/analyses/page.tsx` 1221, `src/data/seed.ts` 1212, `src/lib/domain/types.ts` 1134, `src/app/fonds/FundsBrowser.tsx` 1091, `src/lib/domain/services.ts` 1072 ; tests : `src/test/budgets.test.ts` 1111. Les 14 fichiers de plus de 800 lignes du dépôt (mesure par `wc -l`) |
| **Constat** | Cinq composants d'interface de plus de 1200 lignes mêlent état, effets et rendu ; ils portent à eux seuls 12 des 37 désactivations de règle de lint (D-24). `types.ts` (1134 lignes) est à la fois le modèle de données de référence et un fichier lu par le navigateur. |
| **Risque pour un repreneur** | Modifier ces fichiers est risqué (peu de lecteurs les connaissent) ; temps de relecture et de compilation. |
| **Effort** | L : un découpage par composant et par hook, couvert par les essais existants. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/components/OfferBrowser.tsx`

## D-21. Environ 6600 lignes de traductions écrites à la main, indexées par le texte français

| | |
|---|---|
| **Où** | `src/i18n/en-desk.ts` (3762 lignes), `src/i18n/en-rest.ts` (1586), `src/i18n/en-templates.ts` (675), `src/i18n/en-content.ts` |
| **Constat** | L'interface est en français, avec une traduction anglaise **indexée par le texte français** (par exemple `"Appétits à convertir": "Interests to convert"` dans `en-desk.ts:367`). Toute retouche d'un libellé français casse la correspondance en silence (la clef change) ; il n'y a pas de numéro de clef stable. Ces fichiers pèsent environ 6600 lignes. |
| **Risque pour un repreneur** | Une relecture du français (le propriétaire en fait souvent) laisse un texte non traduit sans erreur de compilation ; [HYPOTHÈSE] il existe des tests de couverture (les noms `clefs-a-traduire`, `clefs-manquantes` dans `scripts/`) mais ce sont des scripts à lancer, pas un contrôle de chaîne d'intégration continue. |
| **Effort** | M : clefs stables ou contrôle automatique dans la suite de tests. |
| **Gravité** | basse |

Certitude : [PARTIEL]
Preuve : `src/i18n/en-desk.ts`

## D-22. Logique de calcul et tarification recopiée hors de `finance.ts`

| | |
|---|---|
| **Où** | `CLAUDE.md` (règle : « `src/lib/finance.ts` est la référence pour tout calcul ; ne pas recalculer ailleurs ») ; `src/lib/domain/services.ts` (1072 lignes), `src/lib/market/*` (rendements, courbes) |
| **Constat** | La règle est posée et partiellement tenue par des essais (par exemple `frais.test.ts`). Je n'ai pas fait l'inventaire exhaustif des calculs hors de `finance.ts` : des tests colocalisés sous `src/lib/market/` (par exemple `boc.test.ts`, `coherence.test.ts`) portent la charge de la preuve pour le marché. [INCONNU] s'il reste des doublons de formule. |
| **Risque pour un repreneur** | Deux chiffres différents pour la même opération dans deux écrans : risque d'image et de conformité (frais, rendement). |
| **Effort** | M : un balayage ciblé (recherche de `* 0.`, `Math.round` sur montants) et un essai de cohérence. |
| **Gravité** | moyenne |

Certitude : [HYPOTHÈSE]
Preuve : `src/lib/finance.ts`

## D-23. Modes de test et branches provisoires restés dans le code

| | |
|---|---|
| **Où** | `src/lib/place-donnees.ts:85-91,178,423,777,799,826` (bloc « TEST-DESK » : le desk négocie pour son compte propre, « fonction de test, retirable ») ; `src/test/place-desk-compte-propre.test.ts:5` ; `src/lib/essai.ts` (branche d'essai qui force la mémoire) ; `WHATSAPP_DEMO`, `NOTIFY_DEMO`, `dev:memory` |
| **Constat** | Le bloc TEST-DESK est annoncé retirable mais sert une fonctionnalité de production : cinq appels `partieAuDesk` dans la place de marché (dernier commit : « Place : le desk négocie pour son compte propre (mode test, retirable) »). La procédure de retrait est écrite en tête du bloc (bon réflexe), mais le moment du retrait ne l'est pas. Les drapeaux de démonstration (`*_DEMO`) sont des interrupteurs qui, mal posés en production, coupent l'envoi réel. |
| **Risque pour un repreneur** | Le prototype contient des chemins « test » dans le code de production, et l'on ne sait pas lesquels le métier utilise vraiment. |
| **Effort** | S pour retirer TEST-DESK en suivant le mode d'emploi écrit ; M pour auditer les autres drapeaux. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/place-donnees.ts`

---

# Famille 4. Qualité et tests

## D-24. 37 désactivations de règle de lint, dont 28 sur les dépendances d'effets React

| | |
|---|---|
| **Où** | `src/components/OfferBrowser.tsx:786,947,975,980,985,999,1056` ; `src/app/fonds/FundsBrowser.tsx:406,516,548,650` ; `src/components/Colonne.tsx:150,176,203,246,307` ; `src/components/IndexChart.tsx:227`, `YieldRange.tsx:36-37`, `DureeRange.tsx:59-60`, `DeskTour.tsx:118`, `mobile/CoachMarks.tsx:99,107`, `mobile/SwipeActions.tsx:269`, `PaletteSwitch.tsx:108`, `CompareCharts.tsx:96`, `PageOutline.tsx:94`, `src/lib/ui/ferme-dehors.ts:28`, `EpargneParcours.tsx:102` ; `react-hooks/set-state-in-effect` (5) ; `@next/next/no-img-element` (7) ; `@typescript-eslint/no-require-imports` (1, `src/lib/data/index.ts:25`) |
| **Constat** | Zéro `@ts-ignore`, `@ts-expect-error` ni `@ts-nocheck` (point à conserver). Les dispenses ESLint sont toutes locales et sans justification écrite à côté, sauf deux dispenses globales **motivées** dans `eslint.config.mjs` (excellente pratique). Les 28 `exhaustive-deps` signalent des effets dont la liste de dépendances est volontairement incomplète : ce sont les endroits où des bugs d'état obsolète apparaissent. |
| **Risque pour un repreneur** | Bogues d'affichage intermittents (valeurs périmées dans un effet) difficiles à reproduire. |
| **Effort** | M : revue effet par effet, avec essais de comportement. |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/components/OfferBrowser.tsx`

## D-25. Aucune mesure de couverture, et une suite lente qui se règle sur la machine

| | |
|---|---|
| **Où** | `vitest.config.mts:11-22` (délai de 90 s par test et par hook, `maxWorkers: "50%"`) ; `package.json` (pas de `@vitest/coverage-*`) |
| **Constat** | 508 fichiers de test ; pas de rapport de couverture, donc pas de seuil. Le commentaire de la configuration avoue que des tests qui prennent six secondes seuls en prennent trente quand la machine est chargée, et que d'autres lisent de vrais PDF pendant quarante secondes : la suite est **sensible à la charge** et le plafond de 90 s est un réglage de confort, pas une garantie. Le test de « mille lignes » (`src/test/mille-lignes.test.ts`) lit les clefs dans les migrations. Je n'ai pas lancé la suite complète (consigne de lecture seule) : durée totale [INCONNU]. |
| **Risque pour un repreneur** | Échecs intermittents en intégration continue ; impossibilité de dire quelle part du code est couverte. |
| **Effort** | S pour ajouter la couverture ; M pour séparer les essais lourds (PDF) des essais rapides. |
| **Gravité** | moyenne |

Certitude : [PARTIEL]
Preuve : `vitest.config.mts`

## D-26. Beaucoup d'essais lisent le texte du code source plutôt que son comportement

| | |
|---|---|
| **Où** | `src/test/espace-page.test.ts`, `src/test/etalon.test.ts`, `src/test/docs.test.ts`, `src/test/skills.test.ts`, `src/test/budgets.test.ts` (1111 lignes), `src/test/lecture-de-la-page.test.ts` (779 lignes), `src/test/desk-only.test.ts` |
| **Constat** | De nombreux « cliquets » font des `readFileSync` et des expressions régulières sur les sources, la CSS et les migrations pour faire respecter des règles de maison (écarts, en-têtes, frais, jetons de couleur). Utile pour tenir un style, fragile face à un renommage et trompeur comme preuve de comportement (voir D-06). 27 fichiers de test utilisent `existsSync` sur l'arbre. |
| **Risque pour un repreneur** | Une refonte légitime casse des dizaines d'essais qui ne testent aucun comportement ; l'agence passera du temps à les réécrire ou à les supprimer. |
| **Effort** | M |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/test/espace-page.test.ts`

## D-27. Modules et routes à couverture douteuse

| | |
|---|---|
| **Où** | `src/lib/auth/supabase.ts` (99 lignes, aucun test ne le cite) ; routes `src/app/api/inbound/email`, `src/app/api/push`, `src/app/api/prelevements/[dueOn]` (aucun test ne les nomme) ; `src/lib/market/boc-geometrie.ts` (1702 lignes) |
| **Constat** | Mon heuristique par nom d'import classe 85 modules de `src/lib` sans test sur 394, mais elle produit des faux positifs (`policy.ts`, `bot/reply.ts`, `notify/broadcast.ts` sont cités par d'autres tests) : je ne retiens que les trois cas nets ci-dessus. Les zones sensibles (frais, signature, KYC, mandats) sont, elles, bien couvertes. Le fichier `src/lib/auth/supabase.ts` est la porte d'authentification de la production. |
| **Risque pour un repreneur** | Régressions sur la connexion sans essai qui les attrape. |
| **Effort** | S à M |
| **Gravité** | moyenne |

Certitude : [HYPOTHÈSE]
Preuve : `src/lib/auth/supabase.ts`

## D-28. Pas d'essai bout en bout dans un navigateur

| | |
|---|---|
| **Où** | `package.json` (ni Playwright ni Cypress) ; `scripts/guide-shots.mjs` (captures du guide) |
| **Constat** | Les essais s'exécutent sous Vitest, sur des fonctions et du texte. Les parcours (ouvrir un compte, signer un ordre, verser) ne sont pas joués dans un navigateur ; `guide:shots` les photographie pour la documentation sans rien vérifier. Un risque connu, écrit dans `scripts/frontiere-client.mjs`, est qu'une fonction passée d'un composant serveur à un composant client n'échoue **qu'en production** (« A server error occurred »). |
| **Risque pour un repreneur** | Les défauts de rendu n'apparaissent qu'en ligne. |
| **Effort** | L : une dizaine de parcours pour commencer. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `scripts/frontiere-client.mjs`

## D-29. 368 scripts de mesure et de réparation, dont 336 cités nulle part

| | |
|---|---|
| **Où** | `scripts/` (368 fichiers : 361 `.mjs`, 2 `.ts`, 2 `.cjs`, 1 `.sh`…) ; `package.json` n'en expose que 15 ; 21 scripts nommés `reparer-*`, `corriger-*`, `deposer-*`, `trancher-*`, `vider-*` |
| **Constat** | `scripts/` mêle des outils d'exploitation (`poste.mjs`, `transmission.mjs`, `seed-sql.ts`) et des **notes d'enquête exécutables** à usage unique (`trou-cameroun-26.mjs`, `cameroun-10-fevrier-2021.mjs`, `pourquoi-vingt-trois.mjs`). 336 fichiers ne sont référencés par aucun autre fichier du dépôt (recherche par nom). 315 lisent la clef de service ou `.env.local`, donc touchent la production ; pour environ 268 d'entre eux je n'ai pas trouvé de mode « à blanc » visible (heuristique : absence de `--ecrire`, `--apply` ou `dry`). Le répertoire est exclu de `tsconfig.json` (`exclude: ["scripts"]`) : **aucun de ces 368 fichiers n'est typé**. Aucun script npm ne pointe vers un fichier absent. |
| **Risque pour un repreneur** | Un script de réparation lancé « pour voir » peut écrire dans la production ; le savoir historique (ce qui a été corrigé, pourquoi) est dans des scripts, pas dans un journal. |
| **Effort** | M : archiver les scripts à usage unique (dossier `scripts/historique/` ou étiquette git), garder un « mode à blanc » par défaut pour ceux qui restent, noter leur raison dans un index. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ] (comptes) ; le sens de « mode à blanc absent » est [HYPOTHÈSE] (heuristique de recherche)
Preuve : `scripts/`

---

# Famille 5. Exploitation et déploiement

## D-30. Pas de sauvegarde restaurable de la base

| | |
|---|---|
| **Où** | `docs/plan-dette.md` (tableau « Ce qui attend une décision humaine » : « Supabase au gratuit, donc aucune sauvegarde restaurable, alors que la donnée se multiplie : permanent ») ; `OPERATIONS.md` et `DEPLOY.md` (aucune procédure de sauvegarde ni de restauration : le mot ne figure qu'à propos de la restauration d'une version d'offre) |
| **Constat** | Le plan de dette dit lui-même que le projet Supabase est au palier gratuit sans sauvegarde restaurable. Aucun export planifié (`pg_dump`), aucun test de restauration, aucune cible de reprise (RPO/RTO) n'est écrit. La base contient des dossiers KYC, des ordres, des mandats, le journal d'audit et les pièces du stockage (`sources`, `kyc`). Le journal d'audit est signé en chaîne (`scripts/verif-chaine-audit.mjs`), mais il vit dans la même base. |
| **Risque pour un repreneur** | Perte de données définitive sur incident ; obligations de conservation (LCB-FT, tenue des comptes) non tenables. C'est le risque d'exploitation le plus lourd du dossier. |
| **Effort** | M : passer au palier avec sauvegardes quotidiennes et restauration à date, ou planifier un export chiffré externe ; faire un essai de restauration. |
| **Gravité** | **haute** |

Certitude : [IMPLÉMENTÉ] (l'aveu écrit) ; l'état exact de l'abonnement Supabase est [INCONNU] (non vérifié)
Preuve : `docs/plan-dette.md`

## D-31. Aucune intégration continue : rien ne vérifie un commit avant qu'il parte en production

| | |
|---|---|
| **Où** | Absence de `.github/` ; `DEPLOY.md` (« Chaque `git push` sur `master` redéploie ») ; `CLAUDE.md` (« Avant de conclure : `npm run typecheck && npm run lint && npm test` », à la main) |
| **Constat** | Le déploiement part de `master` à chaque push (intégration Git de Vercel). Typage, lint et 508 fichiers de test ne sont lancés que par le développeur ; les garde-fous « avant le commit » (par exemple `docs-exactes`) ne s'exécutent donc que s'il pense à les lancer. 1625 commits, dont 302 depuis le 1er novembre 2026 : rythme élevé, sans filet. La branche `main` du dépôt distant (dernier commit du 14 septembre 2026 : « Delete README.md ») a divergé de `master` (2 commits à elle, 1625 de retard) : deux branches par défaut possibles. |
| **Risque pour un repreneur** | Une régression part en production sans qu'aucun test ne tourne ; l'agence ne peut pas accepter de livraisons sans automatisation. |
| **Effort** | S pour une chaîne minimale (typage, lint, tests, `npm audit`) ; M pour des déploiements de prévisualisation reliés à une base de préproduction. |
| **Gravité** | **haute** |

Certitude : [IMPLÉMENTÉ]
Preuve : `DEPLOY.md`

## D-32. Observabilité réduite aux journaux et à une page de santé maison

| | |
|---|---|
| **Où** | `src/lib/health.ts` (923 lignes), `src/lib/cron/tour.ts`, `src/app/global-error.tsx` ; 12 `console.*` hors tests (dont 6 `console.error`) ; absence de `instrumentation.ts` et de tout SDK de suivi d'erreurs |
| **Constat** | Pas de suivi d'erreurs (ni Sentry ni équivalent), pas de traces, pas d'alerte externe : l'équipe apprend une panne par le « point du matin » par e-mail (`/api/cron/point`), par la page desk › Santé ou par un client. C'est une pratique soignée **en interne** (chaque robot écrit un « tour » avec son résultat, `src/lib/cron/tour.ts`; une alerte e-mail part si un contrôle de bulletin passe au rouge), mais elle dépend du bon fonctionnement de l'application elle-même : un plantage au démarrage, une panne de Resend ou un cron mort ne préviennent personne. Le point du matin tourne à 6 h 30 UTC, un seul canal. |
| **Risque pour un repreneur** | Une panne nocturne ou un cron arrêté n'est vu qu'au matin, ou jamais. |
| **Effort** | S pour brancher un suivi d'erreurs et un moniteur d'URL externe (sonde sur `/api/chaud` ou une route de santé) ; M pour des alertes sur les crons manqués. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/lib/health.ts`

## D-33. Tâches planifiées : le plan de Vercel, un cron hors liste et une documentation divergente

| | |
|---|---|
| **Où** | `vercel.json` (18 crons, dont `/api/chaud` toutes les 5 minutes entre 5 h et 21 h UTC) ; `DEPLOY.md` (« Les deux tâches planifiées de `vercel.json` », « Plan Hobby : les crons tournent une fois par jour au plus ») ; `src/app/api/cron/lire-adjudications/route.ts` (existe, absente de `vercel.json`, voir `src/test/robots.test.ts:127`) ; `vercel.json` (région unique `dub1`) |
| **Constat** | `DEPLOY.md` décrit deux crons et un palier Hobby ; le fichier en déclare dix-huit, dont un cron à la minute 5, ce qui n'existe pas sur Hobby : le projet est donc sur un palier payant [HYPOTHÈSE], non noté. Dix-sept fichiers `route.ts` de cron plus `chaud`. Le cron `lire-adjudications` est déclenché à la main, et c'est un fait connu et testé (`robots.test.ts`). Une région unique, sans reprise. |
| **Risque pour un repreneur** | Le propriétaire du compte Vercel porte seul l'abonnement et les limites de durée de fonction (lecture de PDF lourds) ; la documentation induit en erreur sur le coût. |
| **Effort** | S pour la documentation ; M pour auditer les durées de fonction (`maxDuration`) des crons lourds. |
| **Gravité** | basse |

Certitude : [PARTIEL]
Preuve : `vercel.json`

## D-34. Dépendances en retard et paquets à surveiller

| | |
|---|---|
| **Où** | `package.json` ; résultat de `npm outdated` du 13 décembre 2026 |
| **Constat** | Retards de patch ou de mineur : `next` 16.3.5 vers 16.5.1, `react` 19.2.8 vers 19.3.1, `@supabase/supabase-js` 2.116 vers 2.120, `@simplewebauthn/*` 14.0 vers 14.2, `vitest` 5.0.0 vers 5.1.2, `zod`, `canvas`, `@react-pdf/renderer`. Retards **majeurs** : `@anthropic-ai/sdk` 0.125 vers 1.20, `pdfjs-dist` 4.10 vers 6.5 (épinglé exprès en externe, voir `next.config.ts`), `pdf-parse` 1.1.1 vers 2.4.5 (paquet connu pour être peu entretenu ; type écrit à la main `src/types/pdf-parse.d.ts`), `web-push` 3.6 vers 4.0, `postal-mime` 3 vers 4 (D-07), `typescript` 5.9 vers 7.0, `eslint` 9 vers 10, `@types/node` 22 vers 26. `npm ls` signale deux paquets en trop (`@emnapi/runtime`, `@img/sharp-wasm32`, « extraneous »), sans gravité. La version de Node (`.nvmrc` : 22 ; `engines` : 20,9 ou plus) n'est pas contrainte côté Vercel dans le dépôt. |
| **Risque pour un repreneur** | Dette de montée de version (surtout `pdfjs-dist` et `pdf-parse` qui portent la lecture des bulletins) ; le modèle codé en dur et la clef du fournisseur sont des points de rupture. |
| **Effort** | M pour les mineurs groupés ; L pour pdfjs et pdf-parse (la lecture géométrique des bulletins est le cœur du marché et dépend d'un « worker » chargé par chemin calculé, `next.config.ts`). |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `package.json`

## D-35. Un projet, un compte, des identifiants aux mains d'une seule personne

| | |
|---|---|
| **Où** | `README.md` (section « Ce qui ne voyage pas avec git » : `.env.local`, bibliothèque partagée, accès GitHub, Supabase et Vercel) ; `DEPLOY.md` (dépôt `…/guichet` d'un compte personnel GitHub, projet Vercel d'une équipe) ; `OPERATIONS.md` |
| **Constat** | Quatre éléments critiques ne sont pas dans le dépôt et manquent « en silence » : le fichier d'environnement (`.env.local`, à copier par un canal sûr), un dossier SharePoint synchronisé (`BIBLIOTHEQUE_DISQUE`), les accès aux trois plateformes et les clefs de fournisseurs (Anthropic, Resend, Meta). L'outil `npm run poste` aide (`scripts/poste.mjs`), et `npm run clefs:env` compare les clefs. Le dépôt GitHub appartient à un compte individuel. Le procédé de migration passe par la session de navigateur du propriétaire (D-12). Il n'existe ni gestionnaire de secrets d'équipe décrit, ni rotation, ni liste des personnes ayant accès. |
| **Risque pour un repreneur** | Facteur de bus de un : la reprise dépend d'une personne et d'un poste. |
| **Effort** | M : transférer le dépôt à une organisation, inventorier les secrets et les rôles, documenter la rotation. |
| **Gravité** | haute |

Certitude : [IMPLÉMENTÉ]
Preuve : `README.md`

---

# Famille 6. Dépendances

(La plupart des constats de dépendances sont à D-07 et D-34, classés en sécurité et en exploitation parce qu'ils appellent une action ; cette famille garde les risques de choix de paquets.)

## D-36. Dépendances à risque de pérennité et de licence

| | |
|---|---|
| **Où** | `package.json` : `exceljs` ^4.4.0 (dernier correctif d'audit proposé : retour arrière), `pdf-parse` ^1.1.1, `canvas` ^3.2.3 (module natif, en `devDependencies`), `@anthropic-ai/sdk` ^0.125.0 (version 0.x) ; `src/lib/intake/` (modèle par défaut écrit dans le code, voir `.env.example`) |
| **Constat** | Quatre paquets reposent sur des projets peu actifs ou natifs (`canvas` demande une compilation) ; `exceljs` traîne un arbre d'archivage vulnérable (D-07). Le fournisseur de modèle est appelé directement (SDK 0.x) sans couche d'abstraction ni budget : la maîtrise du coût passe par une variable d'environnement et des plafonds codés (`robots.test.ts`). Je n'ai pas fait d'inventaire de licences : [INCONNU] que toutes soient compatibles avec une cession commerciale. |
| **Risque pour un repreneur** | Verrouillage et incidents de chaîne d'approvisionnement ; coût imprévu du modèle. |
| **Effort** | M : inventaire de licences (outil automatique), choix de remplacement pour `exceljs` et `pdf-parse`. |
| **Gravité** | basse |

Certitude : [PARTIEL]
Preuve : `package.json`

## D-37. Version de Next.js qui diffère de celle que connaît la plupart des développeurs

| | |
|---|---|
| **Où** | `CLAUDE.md` (bloc « This is NOT the Next.js you know » : lire `node_modules/next/dist/docs/` avant d'écrire) ; `src/proxy.ts` (le « middleware » s'appelle `proxy` dans cette version) ; `next.config.ts` (`experimental.staleTimes`, `experimental.serverActions`) |
| **Constat** | Le projet est sur Next 16.3 avec React 19.2 et utilise des options **expérimentales** (`staleTimes.dynamic: 300`, taille de corps de 25 Mo pour les actions de serveur) dont le comportement peut changer à une mise à jour mineure. Le réglage `staleTimes` fait garder les pages dynamiques cinq minutes côté navigateur : c'est un choix du client, daté et documenté (bon), mais il masque les mises à jour de données. |
| **Risque pour un repreneur** | Une montée de version de Next peut changer le comportement du cache sans erreur visible. |
| **Effort** | S pour un essai par montée ; M pour une couche d'essais de rendu. |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `next.config.ts`

---

# Famille 7. Documentation

## D-38. `docs/plan-dette.md` n'est plus à jour, et ne parle pas de dette technique

| | |
|---|---|
| **Où** | `docs/plan-dette.md` (état « Mesuré le 2026-10-17 », lecteur v24 ; 12 contrôles tenus sur 14) |
| **Constat** | Ce document est le plan de données de la **dette souveraine CEMAC**, pas de dette technique (voir la lecture préalable). Son tableau d'état se régénère par `plan-etat.mjs --ecrire` et date de deux mois. Il porte deux contrôles en échec à la date de mesure (fraîcheur de la source : 25 jours ; complétude de la série d'encours : 71 lignes sur 18 759). Le nom du fichier induira en erreur un repreneur qui cherche la dette technique. |
| **Risque pour un repreneur** | Confusion de vocabulaire ; état du marché périmé. |
| **Effort** | S : renommer (par exemple `plan-donnees-dette-souveraine.md`) et régénérer. |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `docs/plan-dette.md`

## D-39. README.md : compteurs, étapes d'installation et description de l'architecture périmés

| | |
|---|---|
| **Où** | `README.md:32` (« les 110 migrations, les 357 scripts de mesure »), `README.md:45` (étape d'installation : `0001_init.sql`, `0002_auth.sql`, puis `seed.sql`), `README.md:149` (« migrations `0001` → `0011` »), `README.md:89` (« schéma SQL (offers, offer_versions, intents, events, RLS, realtime) »), `README.md:240` (migration `0013` « tant qu'elle n'est pas appliquée ») |
| **Constat** | Mesure du jour : **137** migrations (et non 110) et **368** scripts (et non 357). Les étapes d'installation ne mentionnent que deux ou onze migrations sur 137 : un repreneur qui les suit obtient une base inutilisable. Le fichier fait 251 lignes et mêle architecture, règles et historique. Le dépôt n'a pas de test qui rapproche les nombres cités de la réalité (alors que `docs-exactes` garde les pages sous `src/data/docs`). |
| **Risque pour un repreneur** | Première heure perdue sur une installation qui échoue ; perte de confiance dans le reste du texte. |
| **Effort** | S : corriger les nombres et ajouter un contrôle mécanique (comptage dans un test). |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `README.md`

## D-40. DEPLOY.md : décrit l'état de septembre, avec des étapes fausses aujourd'hui

| | |
|---|---|
| **Où** | `DEPLOY.md:11` (« `0001_init.sql` … `0011_opcvm.sql` »), `DEPLOY.md` (section 2.4 : « deux tâches planifiées », « Plan Hobby »), `DEPLOY.md` (« État au 16 septembre 2026 » : trois crons, domaine `*.vercel.app` ; l'adresse de production réelle figure ailleurs, `OPERATIONS.md:178-180`) |
| **Constat** | Le guide « 30 minutes » exécute **11 migrations sur 137**. Trois crons contre dix-huit dans `vercel.json`. Les variables de l'étape 2 omettent `INBOUND_SECRET`, `RESEND_WEBHOOK_SECRET`, `MOBILE_MONEY_PROVIDER`, `BOT_ENABLED`, `NEXT_PUBLIC_DESK_HOST` et d'autres que `.env.example` nomme. Aucune mention de l'authentification à second facteur du desk, ni du deuxième hôte (`desk.`, `gestion.`). |
| **Risque pour un repreneur** | Une mise en service suivant ce guide aboutit à une application incomplète et mal sécurisée. |
| **Effort** | S à M : réécrire en s'appuyant sur `.env.example` et `npm run clefs:env`, ajouter une vérification mécanique. |
| **Gravité** | moyenne |

Certitude : [IMPLÉMENTÉ]
Preuve : `DEPLOY.md`

## D-41. Documentation interne volumineuse, dispersée, sans index d'entrée unique

| | |
|---|---|
| **Où** | `CHANTIERS.md` (1380 lignes), `ETALON.md` (1029), `OPERATIONS.md` (210), `README.md` (251), `docs/notes/*.md` (notes de travail indexées par `MEMORY.md`), `docs/*.md` (place de marché, courriers, modèles), `src/data/docs/*.ts` (19 pages produites en code, datées par `checkedOn`), `.claude/skills/` |
| **Constat** | La matière est riche et souvent excellente (règles justifiées, dates, mesures), mais elle est répartie sur au moins six emplacements et deux langues de travail ; `CHANTIERS.md` dépasse 1300 lignes sans table des matières visible ici. `docs/notes/` est lu depuis le disque par une route desk (`next.config.ts`, `outputFileTracingIncludes`) : de la documentation de travail embarquée dans la fonction de production. Une partie de la connaissance vit dans des **compétences d'assistant** (`.claude/skills/`) propres à l'outil de l'auteur, pas dans une documentation neutre pour une équipe humaine. Le dossier de transmission (`docs/transmission/`) est précisément la réponse à ce problème, au lot 2 sur 5. |
| **Risque pour un repreneur** | Temps d'appropriation long ; règles oubliées. |
| **Effort** | M : un index d'entrée, une carte des documents, l'extraction des règles des skills. |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `CHANTIERS.md`

## D-42. Le référentiel de pages de documentation exige une datation manuelle à chaque commit

| | |
|---|---|
| **Où** | `CLAUDE.md` (« Toucher une page de `src/data/docs/*.ts`, c'est porter son `checkedOn` au jour même, dans le même commit ») ; `src/data/docs/administration.ts:11`, `aide.ts:20`, `analyses.ts:18` |
| **Constat** | Règle gardée par un test (`docs-exactes`) qui échoue sans la date ; cela garantit une datation, non une exactitude : la date prouve qu'on a relu, pas que la page est juste (aucune référence ne l'est vis-à-vis du code). Les trois pages relues montrent des dates de novembre et décembre. |
| **Risque pour un repreneur** | Bruit de commit ; fausse confiance dans la fraîcheur des pages. |
| **Effort** | S |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/data/docs/aide.ts`

---

# Famille 8. Produit inachevé

## D-43. Pages non converties à l'étalon d'espacement, et chantiers en cours

| | |
|---|---|
| **Où** | `src/test/espace-registre.ts:59` (`A_CONVERTIR`, **vide** aujourd'hui ; `VITRINE` garde deux feuilles hors règle) ; `src/test/etalon.test.ts:323` (plafond de 0 en-tête à la main atteint) ; `CHANTIERS.md` (1380 lignes) |
| **Constat** | Le registre des pages à convertir est vide : la migration d'espacement annoncée est terminée pour ce qu'il suit (bon point). Il reste deux feuilles « vitrine » (`src/app/a-propos`, `src/app/placements`) volontairement hors règle, et dix fichiers qui écrivent encore leur `h1`, chacun avec sa raison. Je n'ai pas relevé de `TODO`/`FIXME`/`HACK` dans le code (seules les occurrences « à convertir » du métier, par exemple « Appétits à convertir » : ce n'est pas de la dette). |
| **Risque pour un repreneur** | Faible ; surtout une règle de maison très codifiée que l'agence devra apprendre ou remplacer. |
| **Effort** | S |
| **Gravité** | basse |

Certitude : [IMPLÉMENTÉ]
Preuve : `src/test/espace-registre.ts`

## D-44. Fonctions « prêtes » qui dépendent d'un fournisseur ou d'une décision non prise

| | |
|---|---|
| **Où** | `src/lib/mobile-money/passerelle.ts` (fournisseur simulé seulement, D-14) ; `.env.example` (`WHATSAPP_*`, `RESEND_*`, `NOTIFY_DEMO`, `WHATSAPP_DEMO`) ; `docs/modeles-whatsapp.md` ; `docs/plan-dette.md` (lots 3, 7, 8 « en attente d'une décision humaine » : accord sur le coût du modèle, maquette, signature de la direction) ; migration 0138 non appliquée |
| **Constat** | Sans variables, les messages sont « préparés » et journalisés, jamais envoyés ; le versement par mobile money est simulé ; plusieurs lots de données de marché attendent une validation. L'état réel de chaque canal en production (WhatsApp, e-mail, SMS) est [INCONNU] sans accès à la production : l'agence doit le confirmer avec le propriétaire avant de chiffrer. |
| **Risque pour un repreneur** | Croire livré ce qui est simulé. |
| **Effort** | M : une matrice « fonction × état × fournisseur » (le dossier de transmission en tient une dans la carte de l'existant). |
| **Gravité** | moyenne |

Certitude : [PARTIEL]
Preuve : `src/lib/mobile-money/passerelle.ts`

## D-45. Droit à l'effacement et conservation : aucune politique écrite

| | |
|---|---|
| **Où** | `src/app/api/cron/purge-gestes/route.ts` (purge mensuelle des « gestes ») ; `OPERATIONS.md:38` (« Rien n'est jamais supprimé ») ; `supabase/migrations/0006_kyc.sql` (`on delete cascade` sur `user_id`) |
| **Constat** | Une purge mensuelle existe pour un journal d'usage ; pour les dossiers KYC, ordres, journaux d'audit, courriels entrants et pièces du stockage, je n'ai pas trouvé de durée de conservation ni de procédure d'effacement ou d'export à la demande d'une personne. La règle « rien n'est jamais supprimé » côté offres s'oppose à un effacement demandé. [HYPOTHÈSE] qu'une politique existe hors du dépôt. |
| **Risque pour un repreneur** | Non-conformité aux lois de protection des données applicables à la zone et à l'Union européenne ; obligation légale de conservation (en général 5 ans après la clôture de la relation, à confirmer par un juriste). |
| **Effort** | M : inventaire des données personnelles, durées, procédure et journal. |
| **Gravité** | moyenne |

Certitude : [HYPOTHÈSE]
Preuve : `src/app/api/cron/purge-gestes/route.ts`

---

# Tableau de synthèse (gravité puis effort)

| Fiche | Titre | Famille | Gravité | Effort | Connu, non traité |
|---|---|---|---|---|---|
| D-03 | `Math.random` pour le code de signature | Sécurité | haute | S | oui |
| D-04 | Webhook WhatsApp POST sans signature | Sécurité | haute | S | oui |
| D-05 | Cinq tables sans RLS dans les migrations | Sécurité | haute | S | non |
| D-31 | Aucune intégration continue | Exploitation | haute | S | non |
| D-01 | Statut KYC et palier modifiables par le client (RLS, colonnes) | Sécurité | haute | M | oui |
| D-02 | Registre des personnes écartées dans `reference` publique | Sécurité | haute | M | oui |
| D-12 | Migrations appliquées à la main, sans registre | Données | haute | M | non |
| D-30 | Pas de sauvegarde restaurable | Exploitation | haute | M | non |
| D-35 | Accès et secrets aux mains d'une personne | Exploitation | haute | M | non |
| D-07 | Paquets vulnérables, `next` critique | Sécurité | haute | S/M | non |
| D-06 | Aucun essai de RLS sur une base réelle | Sécurité | haute | L | non |
| D-08 | Valeurs par défaut en dur pour des secrets de signature | Sécurité | moyenne | S | non |
| D-13 | En-tête 0137 faux (« NON APPLIQUÉE ») | Données | moyenne | S | non |
| D-23 | Mode TEST-DESK et drapeaux de démonstration | Architecture | moyenne | S | non |
| D-39 | README : compteurs et installation périmés | Documentation | moyenne | S | non |
| D-40 | DEPLOY : 11 migrations sur 137, crons faux | Documentation | moyenne | S/M | non |
| D-32 | Observabilité sans suivi d'erreurs externe | Exploitation | moyenne | S/M | non |
| D-25 | Pas de couverture, suite sensible à la charge | Qualité | moyenne | S/M | non |
| D-27 | Modules et routes à couverture douteuse | Qualité | moyenne | S/M | non |
| D-09 | Pas d'en-têtes de sécurité ni de limiteur | Sécurité | moyenne | M | non |
| D-14 | 0138 non appliquée, fonction à moitié livrée | Données | moyenne | M | non |
| D-15 | 34 replis « migration pas encore appliquée » | Données | moyenne | M | non |
| D-17 | Reconstruction à vide non essayée, réparations hors série | Données | moyenne | M | non |
| D-19 | Clef de service partout : RLS non exercée | Données | moyenne | M | non |
| D-22 | Calculs possiblement recopiés hors `finance.ts` | Architecture | moyenne | M | non |
| D-29 | 368 scripts dont 336 cités nulle part, non typés | Qualité | moyenne | M | non |
| D-34 | Dépendances en retard, majeures à planifier | Exploitation | moyenne | M | non |
| D-44 | Fonctions simulées ou en attente de fournisseur | Produit | moyenne | M | non |
| D-45 | Pas de politique de conservation et d'effacement | Produit | moyenne | M | non |
| D-18 | `supabase.ts` 3833 lignes doublé de `memory.ts` | Données | moyenne | L | non |
| D-20 | 14 fichiers de plus de 800 lignes | Architecture | moyenne | L | non |
| D-28 | Aucun essai bout en bout navigateur | Qualité | moyenne | L | non |
| D-10 | Comparaison de jeton non constante, `Math.random` pour des identifiants | Sécurité | basse | S | non |
| D-11 | `dev.log` et `.sorties/` suivis par git | Sécurité | basse | S | non |
| D-16 | Migration 0069 absente | Données | basse | S | non |
| D-33 | Crons : documentation divergente, un cron manuel | Exploitation | basse | S/M | non |
| D-37 | Next 16 expérimental, cache de cinq minutes | Dépendances | basse | S/M | non |
| D-38 | `plan-dette.md` : mauvais nom, état périmé | Documentation | basse | S | non |
| D-42 | Datation manuelle des pages de documentation | Documentation | basse | S | non |
| D-43 | Pages à convertir (registre vide), vitrine hors règle | Produit | basse | S | non |
| D-21 | Traductions anglaises indexées par le texte français | Architecture | basse | M | non |
| D-24 | 37 désactivations de lint, dont 28 `exhaustive-deps` | Qualité | basse | M | non |
| D-26 | Essais qui lisent le texte des sources | Qualité | basse | M | non |
| D-36 | Paquets à pérennité douteuse, licences non inventoriées | Dépendances | basse | M | non |
| D-41 | Documentation dispersée, sans index | Documentation | basse | M | non |

Le comptage (45 fiches) par famille : sécurité et conformité 11 (D-01 à D-11), données et migrations 8 (D-12 à D-19), architecture 4 (D-20 à D-23), qualité et tests 6 (D-24 à D-29), exploitation et déploiement 6 (D-30 à D-35), dépendances 2 (D-36, D-37), documentation 5 (D-38 à D-42), produit inachevé 3 (D-43 à D-45). Par gravité : 11 hautes (dont les quatre connues, non traitées), 21 moyennes, 13 basses.

---

# Ce qui m'a surpris en bien (à conserver)

1. **Le typage et le lint passent à zéro** : `tsc --noEmit` sort en 60 s sans erreur ; ESLint sur 1820 fichiers ne rend ni erreur ni avertissement ; **aucun** `@ts-ignore`, `@ts-expect-error` ni `@ts-nocheck` dans le code. Les deux dispenses globales de lint sont écrites avec leur raison mesurée (`eslint.config.mjs`).
2. **La frontière navigateur / serveur est propre** : j'ai suivi la fermeture transitive des imports des 335 fichiers `"use client"` ; aucun n'atteint un module `server-only`, le dépôt de données, `next/headers` ou `node:*` (les actions de serveur étant exclues, car légitimes). 104 fichiers portent `import "server-only"`.
3. **Des garde-fous automatiques qui tiennent la maison** : cliquets de style et de règles (`etalon.test.ts`, `docs-exactes`, `skills.test.ts`, `frontiere-client.test.ts`, `clefs-d-environnement.test.ts`, `mille-lignes.test.ts`, `schema-attendu.test.ts`), avec des plafonds qui ne peuvent que baisser. La règle « toute lecture est bornée » (les mille lignes de PostgREST) est tenue par un test qui lit les migrations.
4. **Les droits côté serveur sont systématiques** : les 78 fichiers `"use server"` appellent tous une garde, hors la porte de connexion et le journal ; les écritures passent par `audit()` avec avant/après, et la chaîne d'audit est vérifiable (`scripts/verif-chaine-audit.mjs`). Le principe « le desk seul voit ce que la maison reçoit de tiers » est écrit, et testé, pour `desk_prive`.
5. **Les autres entrées publiques sont authentifiées** : courrier entrant par jeton (503 si absent), webhook Resend par signature Svix (`src/lib/intake/webhook-resend.ts`), avis mobile money signé avant toute lecture, crons par `CRON_SECRET`. Le webhook WhatsApp est l'exception (D-04), ce qui le rend facile à corriger sur le modèle des autres.
6. **Aucun secret réel trouvé** dans le code, les scripts, les migrations ni la documentation (recherche de motifs de clefs et de jetons) ; `.env.local` est ignoré ; `.env.example` nomme chaque variable en disant ce qu'on perd sans elle ; `npm run clefs:env` compare le code et l'exemple.
7. **Les commentaires disent le pourquoi et datent la décision** : chaque règle de maison (cache de cinq minutes, `pdfjs-dist` hors du paquet, frais sous le seul mot « Frais ») porte sa date, sa mesure et son coût. Les migrations sont courtes, commentées, majoritairement idempotentes (131 sur 137 avec `if [not] exists` ou `or replace`).
8. **Les robots sont journalisés** : chaque tâche planifiée écrit un « tour » (`src/lib/cron/tour.ts`), avec une page Santé et un point du matin ; `robots.test.ts` nomme même le cron sans appelant.
9. **La documentation de transmission est déjà en route** : référence générée par un script et gardée par un test (`transmission-reference.test.ts`), étiquettes de certitude, `npm run poste` pour l'installation d'un poste.

# Ce qui n'est pas relevé

- **La production** : état réel de la base (RLS, migrations posées, 0137 / 0138, droits de colonne), sauvegardes du fournisseur, abonnement Vercel et Supabase, variables d'environnement posées, journaux de production, vulnérabilités réellement exploitables en ligne. Interdit par la consigne, donc marqué [INCONNU] ou [HYPOTHÈSE] chaque fois que cela comptait.
- **Les données de clients** : aucune lecture ; la qualité et le contenu des tables KYC, ordres et mandats ne sont pas évalués.
- **Le chiffrement de ce que la maison reçoit de tiers** (rétrocessions, parts de droits) : non chiffré, non évalué, non relevé (consigne). Les fiches ne citent aucun montant ni taux de cette nature.
- **L'exécution de la suite de tests complète** : non lancée (risque d'écriture sur le disque) ; sa durée, ses échecs intermittents et son taux de succès réel sont inconnus. Les constats D-25 à D-27 viennent de la configuration et de la lecture.
- **Performance et accessibilité** : temps de réponse, poids des pages, requêtes lentes, contraste, lecteurs d'écran ; pas de mesure.
- **Conformité réglementaire (COSUMAF, BEAC, COBAC, LCB-FT) et licences logicielles** : pas d'avis juridique ; D-36 et D-45 ne sont que des repères.
- **La justesse des calculs financiers** et de l'extraction des bulletins (cœur de la valeur) : relevée seulement par la structure des tests, pas par recalcul.
- **La qualité de la donnée de marché** (`docs/plan-dette.md` : encours, adjudications, courbes) : c'est la dette du marché, pas la dette technique, hors périmètre de ce relevé.
- **Le contenu des 368 scripts et des 508 fichiers de test** : comptés et échantillonnés, pas relus un à un.
- **Les images et ressources** (`public/`, `docs/design-refs/` : plusieurs images de plus de 700 Ko suivies par git, dépôt de 75 Mo) : poids relevé, droits d'usage des captures de concurrents non évalués.
