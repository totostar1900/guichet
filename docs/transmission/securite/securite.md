# Sécurité : modèle actuel, constats et exigences de la cible

> **Couche 5, sécurité.** Relevé du 13 décembre 2026 par lecture du code et des migrations ; le propriétaire a décidé de **ne pas corriger l'existant** et de faire une refonte : les constats sont donc « connus, non traités » et les exigences de la section 9 s'adressent à la cible. Les constats n'ont pas tous été recoupés (voir la section 10). Aucune valeur de secret n'est écrite. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

> **Dossier de transmission de Guichet, lot 5.** Document destiné à l'agence qui audite puis refait la plateforme. Relevé du 13 décembre 2026, **par lecture du code seule** (dépôt `/home/user/guichet`, dernier commit `bda90964`). Aucune base, aucun service externe, aucune production n'a été interrogé ; aucune donnée de client n'a été lue ; aucune valeur de clé, de mot de passe, de jeton ou d'adresse n'est écrite ici (les secrets sont désignés par leur **nom** et par `chemin:ligne`). Ce que la maison reçoit de tiers (parts de droits, rétrocessions, relevés de gestionnaires) **existe, voir fichier séparé confidentiel** : il n'est ni décrit ni chiffré ici.
>
> **Étiquettes** : `[IMPLÉMENTÉ]` (se lit dans le code) · `[PARTIEL]` · `[HYPOTHÈSE]` (déduction à confirmer par essai) · `[INCONNU]` (non vérifiable sans la production) · `[PROPOSÉ]` (recommandation du rédacteur pour la refonte, pas un fait).
>
> **Statut des constats du registre (section 8).** Le propriétaire a décidé de **ne pas corriger l'existant** : tous les constats sont « connu, non traité ». La refonte doit les résoudre ; ils sont donnés pour que l'agence ne les redécouvre pas. Les fiches sources ne sont pas toutes recoupées : une fiche non recoupée est une **lecture**, pas une preuve.
>
> **Sources citées** : `docs/transmission/existant/dette.md` (fiches `D-nn`), `desk-A-L.md` (`DK-nn`, constats transverses `C1` à `C9`), `desk-M-Z.md` (`DM-nn`, « constats saillants »), `services-5-7-compte-relation-interne.md` (`C-nn`, `R-nn`, `D-nn` de la nature 7, à ne pas confondre avec les fiches de dette : elles sont écrites ici « services C-nn »), et `docs/transmission/reference/*.md` (générés). Retour à l'[index](../README.md).

---

## 1. Modèle de menace en bref

### 1.1 Acteurs

| Acteur | Ce qu'il est dans le code | Ce qu'il peut légitimement faire | Preuve |
|---|---|---|---|
| **Visiteur** (anonyme) | Aucun compte. Liste blanche : accueil, `/info/*`, aide, notes publiées, aperçu d'une fiche de ligne, connexion, ouverture de compte, `/api/*`, `/auth/*` | Lire l'aperçu public ; s'inscrire ; **appeler directement la base avec la clef publique** (le projet Supabase expose PostgREST) | `src/lib/porte.ts:30-65` ; `supabase/migrations/0001_init.sql:130`, `0016_reference.sql:12` |
| **Client** | Rôle `client` (`src/lib/auth/types.ts:9`). Palier 1 (identifié) ou 2 (compte-titres ouvert), `peutOPCVM` / `peutTitres` (`types.ts:90-92`) | Son dossier, ses ordres, sa provision, ses documents | `src/lib/auth/index.ts:27-64` |
| **Client à plusieurs mains** | Même rôle `client`, mais la session **bascule de compte** : `userId` devient celui du compte, `agissant` garde la personne ; rôles d'accès `representant`, `cotitulaire`, plafond par ordre | Agir sur un compte qui n'est pas le sien, jusqu'au plafond | `src/lib/auth/index.ts:85-123` ; `src/lib/domain/acces-nomme.ts:31` ; table `acces_compte` (`0085_acces_nomme.sql`) |
| **Gestionnaire de fonds** | Pas un rôle : une session `client` dont **l'adresse e-mail figure** dans une liste tenue par la direction (`desk_prive`, genre « accès gestionnaire »), avec second facteur exigé comme au desk | Lire les fonds de sa société de gestion et les mouvements de parts (comptage, sans identité de porteur) | `src/lib/gestionnaire-donnees.ts:20-40` ; `0137_place_de_marche.sql` |
| **Desk (opérateur)** | Rôle `desk` | Toute l'exploitation courante, sauf les écrans « direction » | `src/lib/auth/types.ts:94` |
| **Direction (responsable)** | Rôle `responsable` : `requireResponsable` = `requireDesk` + rôle | Équipe, approbations, commissionnement, gestionnaires, barème, règlement, mesures sur un compte | `src/lib/auth/index.ts:148-152` |
| **Robots / crons** | 18 tâches Vercel (`vercel.json`) + `lire-adjudications` lancée à la main ; s'authentifient par `Authorization: Bearer <CRON_SECRET>` ; écrivent avec la **clef de service** | Ingestion de marché, avis de coupon, épargne programmée, relances, purge | `src/lib/cron/tour.ts:55-57` ; `docs/transmission/reference/taches-planifiees.md` |
| **Partenaires entrants** | Meta (WhatsApp), Resend (courrier entrant), un agrégateur de mobile money **non branché** | Envoyer des événements à nos routes publiques | `src/app/api/whatsapp/webhook/route.ts`, `api/inbound/*`, `api/mobile-money/avis/route.ts` |
| **Sous-traitants sortants** | Supabase (base, auth, stockage), Vercel (hébergement), Resend (e-mail), Meta (WhatsApp), Anthropic (extraction et robot), OpenSanctions (criblage, optionnel) | Reçoivent des données personnelles | `reference/variables.md` ; `services-5-7` points ouverts 14 |

### 1.2 Actifs, du plus au moins critique

1. **L'argent et ce qui l'engage** : provision des clients (`client_cash`, grand livre sans mise à jour ni suppression, `0041_client_cash.sql:42-52`), ordres signés, mandats de prélèvement, versements, coordonnées de règlement affichées aux clients (écrites dans l'application, modifiables : voir S-08).
2. **Identité et KYC** : dossiers (`client_files`, pièces d'identité dans le stockage), statut d'approbation, palier, mesures prises sur un compte.
3. **Le registre des personnes écartées** (noms, naissance, pièce, motif, dont, d'après les fiches, un motif de déclaration de soupçon) : donnée quasi judiciaire (`services-5-7` D-07 ; `D-02`).
4. **Ce que la maison reçoit de tiers** : confidentiel, hors de ce document ; sa **frontière** est l'actif : il ne doit jamais atteindre le client, le navigateur, la table `reference` ni la table `offers` (règle de `CLAUDE.md`).
5. **Données de marché et publications** : intégrité des cours, des indices, des notes publiées (faux chiffres = risque d'image et de conformité).
6. **Le journal d'audit** : preuve opposable de qui a fait quoi.
7. **Secrets d'exploitation** : clef de service Supabase, `AUTH_SECRET`, secrets de cron et de webhooks.

### 1.3 Frontières de confiance

```
Internet ─► [Vercel : proxy.ts « la porte »] ─► Next.js (layouts, pages, actions, routes)
                                                    │  clef de service : IGNORE la RLS
Navigateur ── jeton utilisateur / clef publique ──► Supabase (PostgREST, Auth, Storage, Realtime)
                                                    │  seule frontière où la RLS compte
Webhooks (Meta, Resend, agrégateur) ─► routes /api/* publiques par la porte
Desk (navigateur) ─► mêmes pages que le client, sous /desk (hôte dédié si NEXT_PUBLIC_DESK_HOST)
```

Trois frontières décident de tout :

- **F1 : le serveur applicatif est l'autorité**, et il utilise la clef de service partout (`src/lib/data/supabase.ts:1008-1015`) : la RLS n'y joue aucun rôle (`D-19`). L'étanchéité entre clients tient au code de garde de chaque action et de chaque route.
- **F2 : la clef publique Supabase est publique par construction.** Quiconque la détient parle à la base avec ses propres droits : c'est la seule frontière où les politiques RLS, les droits de colonne et les politiques de stockage s'appliquent (`D-01`, `D-02`, `D-05`).
- **F3 : l'intérieur du desk n'est pas homogène.** Opérateur et direction n'ont pas les mêmes droits, mais l'application ne l'impose pas partout (S-08, S-09, S-22).

---

## 2. Authentification et sessions

### 2.1 Le client : code à usage unique, sans mot de passe

- **Connexion par e-mail** : `sendCode` demande à la plateforme de frapper un jeton (`admin.generateLink`), le code à 6 chiffres et un lien partent par un e-mail écrit par la maison ; `verifyCode` le vérifie par `verifyOtp` (`src/lib/auth/email-code.ts:32-64`, `src/app/connexion/actions.ts:18-47`). Il n'y a **pas de mot de passe** (`src/data/docs/aide.ts:160`). « Se connecter » n'ouvre pas de compte : une adresse inconnue est refusée avec un message qui **dit qu'elle est inconnue** (`actions.ts:29`) [énumération de comptes, X-13]. `[IMPLÉMENTÉ]`
- **Connexion par téléphone** : `sendPhoneCode` / `verifyPhoneCode` par SMS ou WhatsApp via Supabase (`actions.ts:51-75`), activée par `PHONE_OTP_ENABLED`. `[IMPLÉMENTÉ]` ; fournisseur réel en production `[INCONNU]`.
- **Lien magique** : `/auth/callback` (échange de code, ou `token_hash`) et `/auth/session` (pose les jetons venus du fragment d'URL) ; la redirection `next` n'accepte qu'un chemin local (`auth/callback/route.ts:21`, `connexion/actions.ts:14`). `[IMPLÉMENTÉ]`
- **Preuve de canal** : le numéro WhatsApp est prouvé par un code à 6 chiffres, 10 minutes, 5 essais, empreinte HMAC avec `AUTH_SECRET` (`src/lib/channels.ts:15-25`) ; un numéro = un compte.
- **Création de compte et dossier KYC** : voir `services-5-7` C-01, C-06.

**Limites de débit et durées sur les codes** : validité 10 minutes, 5 essais, 45 s avant renvoi pour le code de **signature** (`src/lib/signature/code.ts:18-20`) ; pour le code de **connexion**, ces bornes sont celles de Supabase Auth, **non lisibles dans le dépôt** `[INCONNU]`. Il n'existe aucune limitation de débit applicative (`D-09`).

### 2.2 La session

- **Mode Supabase** : cookies de session posés par `@supabase/ssr` (`src/lib/auth/supabase.ts:23-38`). Le jeton est renouvelé par la porte (`src/proxy.ts:62-72`) ; la vérification de signature du jeton se fait **localement** (`getClaims`), sans aller-retour réseau, avec un délai de 4 s après lequel **la porte laisse passer toute requête qui porte un cookie dont le nom commence par `sb-`** (`proxy.ts:68-72`) ; la page tranche ensuite (X-19). **Durée de vie du jeton et du refresh : réglage Supabase, `[INCONNU]`.** Attributs des cookies (`HttpOnly`, `Secure`, `SameSite`) : valeurs par défaut de la bibliothèque, non fixées dans le dépôt `[HYPOTHÈSE]`.
- **Chaque lecture de session** interroge Supabase (`getUser`), le profil (rôle, téléphone, palier), puis, pour un client, le dossier KYC (statut, palier, plafond) ; coupée à 4 s (`auth/supabase.ts:11-15`). `[IMPLÉMENTÉ]`
- **Mode « dev »** (démonstration) : cookie `guichet_dev_session`, HMAC avec `AUTH_SECRET`, `HttpOnly`, `SameSite=Lax`, 7 jours, **sans attribut `Secure`** (`src/lib/auth/dev.ts:11,43`). La porte n'y vérifie que la **présence** du cookie ; la mise en page vérifie la signature (`proxy.ts:78`).
- **Déconnexion** : `logout`, `logoutVersLaPorte`, `logoutEverywhere` (révocation globale côté Supabase) (`actions.ts:122-156`).

### 2.3 Le desk : session par code + second facteur TOTP

- Le desk se connecte **comme un client** (code par e-mail), puis doit présenter un **TOTP** (Supabase MFA, facteur `totp`) : `requireDesk` exige `mfaEnrolled` puis `mfaVerified` (niveau `aal2`) (`src/lib/auth/index.ts:136-145`). Enrôlement : QR affiché une fois ; audit `mfa.enrol` (`src/app/connexion/mfa/actions.ts:30-46`). `[IMPLÉMENTÉ]`
- **Interrupteur de désactivation** : `DESK_MFA=off` coupe le second facteur pour tous (`auth/index.ts:133`) ; aucun contrôle ne l'interdit en production (services C-04 question). `[IMPLÉMENTÉ]`
- **Amorçage des responsables** : toute adresse listée dans `DESK_EMAILS` devient `responsable` à sa connexion si son rôle en base est `client`, et **à chaque connexion tant que l'adresse reste dans la variable** (`auth/supabase.ts:64-71`, X-09).
- **Réinitialisation d'un second facteur perdu** : aucune action trouvée ; probablement à la main dans le tableau de bord Supabase (services C-04 `[HYPOTHÈSE]`).
- **Mode dev** : `mfaEnrolled` et `mfaVerified` sont posés à `true` d'office (`actions.ts:103-104`).

### 2.4 Appareils de confiance, code du compte, passkey, verrou

| Mécanisme | Ce qu'il fait | Limites codées | Preuve |
|---|---|---|---|
| **Code du compte** (6 chiffres) | Lève le **verrou** de l'application sur tout appareil où une session existe ; **n'ouvre aucune session à lui seul** | 5 essais faux : le code et les codes d'appareil sont supprimés, le client est prévenu sur ses deux canaux ; empreinte = HMAC(`AUTH_SECRET`, compte, code) | `src/lib/auth/devices.ts:260-306` |
| **Code d'appareil** (« pin ») | Un navigateur reconnu rouvre une **session** avec son jeton d'appareil + le code à 6 chiffres | jeton de 32 octets aléatoires gardé par le navigateur **et** par un cookie serveur `HttpOnly` de 400 jours ; 5 essais faux : l'appareil est oublié ; ajout et retrait annoncés sur deux canaux | `devices.ts:176-217` ; `src/lib/auth/appareil-cookie.ts:11-24` ; `actions.ts:162-176` |
| **Passkey (WebAuthn)** | Enrôlement conservé ; **connexion par clé retirée le 20 novembre 2026** (le code d'écran du téléphone ouvrirait le compte) | `userVerification` exigée à l'ouverture | `devices.ts:88-165` ; commentaire `actions.ts:160` ; `[PARTIEL]` |
| **Verrou d'inactivité** | Verrouille l'application après 5 minutes d'absence ou d'inertie (10 minutes après l'envoi d'un code) | **Fonction pure exécutée dans le navigateur** (`VerrouDeLApp.tsx`) : aucune lecture côté serveur trouvée ; un cookie volé n'est pas arrêté par le verrou (X-06) | `src/lib/verrou.ts:12-34` ; `src/components/VerrouDeLApp.tsx` |

Ouvrir une session par le code d'appareil passe par `mintSession` : le serveur frappe un lien magique pour l'utilisateur avec la clef de service, puis le vérifie dans le navigateur (`devices.ts:63-84`). Le niveau obtenu est `aal1` : le desk reste donc soumis au TOTP. `[IMPLÉMENTÉ]`

### 2.5 Robots : secret de cron

`routeDuRobot` compare l'en-tête `Authorization` à `Bearer <CRON_SECRET>` **seulement si la variable existe** : `if (secret && …)` (`src/lib/cron/tour.ts:56-57`, `src/app/api/chaud/route.ts:23-24`). **Sans la variable, la route est ouverte à tout le monde** (X-04). La comparaison n'est pas à temps constant. La route de courrier entrant fait l'inverse, et c'est le bon réflexe : sans `INBOUND_SECRET`, elle répond 503 (`src/app/api/inbound/email/route.ts:30-31`).

### 2.6 Ce qui protège chaque geste engageant

| Geste | Protection codée | Preuve |
|---|---|---|
| Déposer un ordre, signer, accepter une contre-proposition, créer une épargne, réinvestir, créer ou signer un mandat | `garde(geste)` : session, mesure sur le compte (prépaiement, suspension), couverture, **plafond par ordre** (le plus bas de l'accès et du dossier) | `src/lib/garde.ts:30-54` ; appels : `app/offres/[id]/actions.ts:115`, `app/moi/ordres/[id]/actions.ts:88`, `moi/standing-actions.ts`, `moi/prelevements/actions.ts` |
| **Signer** un ordre ou un mandat | Code à 6 chiffres envoyé sur l'un des deux canaux prouvés, empreinte SHA-256 salée, 10 min, 5 essais ; ou reçu d'un paiement authentifié ; la signature crée l'exemplaire PDF, l'audit `intent.sign` et l'envoi sur deux canaux | `src/lib/signature/code.ts` ; `app/moi/ordres/[id]/actions.ts:66-130` ; CG 8.2 |
| Poser une mesure sur un compte | Direction + second regard | services C-13 ; `desk/clients/mesure-actions.ts` |
| Publier une ligne, remettre en ligne, accorder un accès nommé, décider une approbation | `quatreYeux` / file `approvals` | `src/lib/desk/quatre-yeux.ts` ; DK-11 |
| Tout le reste du desk (approbation KYC, versement, rôles, droits de garde…) | **Aucun second regard** | S-10 |

**Défauts de ces protections** : le code de signature est tiré par `Math.random` (S-04) ; l'empreinte retombe sur un sel court lisible dans le dépôt si `AUTH_SECRET` manque (S-15) ; le quatre-yeux compare des **noms d'affichage** et passe « seul » s'il n'y a qu'un responsable (X-10) ; la politique qui règle son déclenchement peut être éteinte par un opérateur (X-11).

### 2.7 Ce qui est simulé : `devLogin`

- `devLogin` crée une session de **n'importe quel rôle, y compris `responsable`**, sans code ni second facteur, à partir d'un formulaire (`src/app/connexion/actions.ts:90-108`) ; `devLoginGestionnaire` crée un gestionnaire de démonstration (`:111-117`). Les deux sortent immédiatement si `authMode() !== "dev"`.
- `authMode()` vaut `dev` dès que `NEXT_PUBLIC_SUPABASE_URL` est absente **ou** que `estEssai()` est vrai (branche Git `essai`, ou `GUICHET_ESSAI=1`) (`src/lib/auth/index.ts:10`, `src/lib/essai.ts:24-32`). **Aucun contrôle de `NODE_ENV`** : une production déployée sans cette variable bascule en démonstration ouverte, sur dépôt mémoire (`src/lib/data/index.ts:35`). Les données y sont fictives, mais l'écran de connexion de production offrirait un accès « responsable » sans preuve (X-08, S-28). L'environnement de prévisualisation de Vercel **hérite par défaut** des variables de production : `src/lib/essai.ts` existe pour cela (commentaire d'en-tête) ; la protection d'accès des déploiements de prévisualisation est `[INCONNU]`.
- Autres simulations qui touchent à la sécurité : passerelle de mobile money simulée qui **règle et crédite sans argent réel** si `MOBILE_MONEY_PROVIDER=simulee` ou dépôt mémoire (`src/lib/mobile-money/passerelle.ts:67-72`, `versement.ts:120-130`) ; `WHATSAPP_DEMO=1` **affiche le code de preuve à l'écran** (`src/lib/channels.ts:27`) ; `NOTIFY_DEMO` coupe l'envoi réel (X-15).

---

## 3. Autorisation

### 3.1 Les rôles exacts

| Rôle | Définition | Détail |
|---|---|---|
| `client` | `Role = "client" \| "desk" \| "responsable"` (`auth/types.ts:9`) | Sous-états : palier 1 ou 2, `kycStatus`, `conventionAccepted`, `agissant` (accès nommé), `accesRetire` |
| `desk` (opérateur) | `isDesk` = `desk` ou `responsable` (`types.ts:94`) | Passe `requireDesk` |
| `responsable` (direction) | `isResponsable` (`types.ts:112`) | Passe `requireResponsable` |
| Gestionnaire | **pas un rôle** : une session `client` avec une adresse listée dans `desk_prive` | `requireGestionnaire` (`gestionnaire-donnees.ts:32-40`) |
| Système / robot | **pas une session** : secret de cron + clef de service | acteur « système » dans l'audit (`audit.ts:13`) |
| Côté base | `is_desk()` (`desk` ou `responsable`) et `is_responsable()` | `0018_roles.sql:7-15` ; **ne testent pas le niveau `aal2`** (X-05) |

### 3.2 Où la garde est appliquée (cartographie)

| Couche | Ce qu'elle fait **seule** | Ce qu'elle ne fait pas | Chiffres et preuves |
|---|---|---|---|
| **L1. La porte** (`src/proxy.ts`) | Renvoie un visiteur vers `/connexion` pour toute adresse **hors liste blanche** ; redirige entre l'hôte client, l'hôte desk et l'hôte gestionnaire ; ne fait **aucun contrôle de rôle** | Ne distingue ni client ni desk ; 4 s de délai : elle laisse passer un cookie `sb-*` ; ne s'applique pas aux chemins qui finissent par `.svg .png .jpg .ico .css .js .html` (`proxy.ts:90`) ; en mode dev, ne lit que la présence du cookie | 34 écrans sont « derrière la porte seule » (`reference/ecrans.md`) ; la doc Next du dépôt recommande de ne pas s'y fier seule |
| **L2. Layout du desk** (`src/app/desk/layout.tsx`) | `requireDesk()` : session, rôle desk, TOTP ; vaut pour les **pages** `/desk/*` | Ne couvre **ni les actions ni les routes GET** ; un layout ne se re-rend pas à la navigation (doc Next citée en `desk-A-L` § 0) | 14 pages sans garde propre (C6) |
| **L3. Page** | `requireDesk` / `requireResponsable` / `requireGestionnaire` / `requireSession` dans la page | Redirige seulement ; pas de journal | 185 écrans : 30 publics, 61 desk, 10 direction, 1 gestionnaire, 49 avec garde de session (`reference/ecrans.md`) |
| **L4. Action serveur** (`"use server"`) | Chaque fichier d'actions appelle sa garde ; 78 fichiers examinés par `D-19`, tous gardés sauf la porte d'entrée et le journal | La garde est **lue au niveau du fichier** : une fonction exportée sans garde dans un fichier gardé n'est pas distinguée (`reference/actions.md`) ; 4 fonctions exportées sans garde relevées (S-18) | 83 fichiers, 263 actions |
| **L5. Route** | `getSession` + `isDesk` (**sans second facteur**), ou secret de cron / signature de tiers | Une route n'appelle pas `requireDesk` : **le TOTP n'y est pas exigé** (S-09) | 60 routes, 8 sans garde détectée au texte (`reference/routes.md`) |
| **L6. Domaine** | `garde()` (mesures, plafond) ; `quatreYeux` ; `approvalReason` ; `peutLireLeDocument` (desk, ou propriétaire ; dossier SVT et bordereau jamais côté client) | Dépend de l'appelant : chaque geste doit l'appeler | `src/lib/garde.ts`, `lib/desk/quatre-yeux.ts`, `lib/policy.ts:187`, `lib/documents/acces.ts:17` |
| **L7. Base (RLS)** | N'agit que sur l'accès **direct** avec un jeton (clef publique ou jeton utilisateur) | **Ignorée par le serveur** (clef de service). Plusieurs politiques sont trop larges ou absentes (voir section 4) | 67 tables : 62 avec RLS, dont 38 sans aucune politique (refus pour tout sauf service) ; 5 sans RLS |

### 3.3 Écarts d'autorisation connus entre pages et actions

- Page « direction seule », action « tout le desk » : `saisirLeRecu` (C2/S-22) ; **actions du Référentiel** (`policy`, `bareme`, `ecarte`) ouvertes à tout le desk alors que les écrans sont réservés à la direction (S-08).
- Navigation : quatre onglets masqués aux non-responsables, mais cinq pages du Référentiel restent visibles à tout le desk et redirigent au clic ; le masquage est **cosmétique** (DM-01, S-39).
- Place de marché : `src/lib/place-donnees.ts` porte des mentions « à faire valider par la conformité » sur l'accès de tout client connecté ; l'écran de modération n'est pas filtré par le drapeau `PLACE_DE_MARCHE` (DM-09). Question de conformité, rapportée en section 10.

---

## 4. Données et base

### 4.1 Vue d'ensemble `[IMPLÉMENTÉ]` (lecture des 137 migrations, `reference/tables.md`)

- 67 tables ; 62 `enable row level security` ; **38 tables avec RLS et zéro politique** (donc refus total pour la clef publique et les jetons : seul le serveur, par la clef de service, y accède : `client_cash`, `standing_orders`, `channel_codes`, `cash_payouts`, `cash_reconciliations`, `acces_compte` hors une politique de lecture, etc.) ; 24 tables avec 1 à 3 politiques ; **5 tables sans RLS** (S-05).
- Le dépôt ne sait pas reconstruire une base sûre (`D-12`, `D-17`) : la base de production est la seule vérité, et elle n'a pas été lue.

### 4.2 Tables publiques (lisibles avec la clef publique)

| Table | Politique de lecture | Ce qui y vit | Risque |
|---|---|---|---|
| `offers` | `status <> 'draft'` (`0001_init.sql:130`) | La fiche de chaque offre publiée (54 colonnes), qui « part telle quelle vers le navigateur » (`CLAUDE.md`) | Colonne `commission_pct` et JSON `fund` lisibles par tout visiteur ; ce que `commission_pct` porte est `[INCONNU]`, à rapprocher du fichier confidentiel (X-02) |
| `offer_versions` | **`using (true)`** (`0002_auth.sql:65`) | Chaque version publiée, avec `commission_pct`, **`snapshot` (fiche entière)**, nom de l'auteur de la publication, note (`0019_audit.sql:33-35`) | Lisible **y compris pour une offre en brouillon** ; la migration 0136 a retiré une donnée confidentielle de `offers.fund` mais **n'a pas nettoyé les instantanés antérieurs** (X-02) |
| `reference` | **`using (true)`** (`0016_reference.sql:12`) | Types, échéanciers, glossaire, sociétés, émetteurs, barème client, **politiques de la maison (dont fenêtre d'approbation et compte de règlement), registre des personnes écartées** | S-02 ; **les colonnes `draft`, `draft_by`, `draft_at`** (`0031_reference_drafts.sql`) sont dans la même ligne publique : un brouillon non publié est lisible (X-01) |
| `quotes`, `fund_navs`, `market_bulletins`, `issuer_documents` | `auth.role() = 'authenticated'` | Données de marché | Tout compte connecté lit ; voulu |
| `news` | publiées, ou desk | Actualités | — |

### 4.3 Tables privées et politiques par table sensible

| Table | Politiques lues | Ce que cela garantit | Ce que cela ne garantit pas |
|---|---|---|---|
| `profiles` | lecture de soi ou desk ; **mise à jour de soi** avec `with check` qui ne verrouille que `role` (`0002_auth.sql:45-48`) | Un client ne devient pas desk | Colonnes ajoutées depuis (`mesure`, `mesure_motif`, `mesure_jusqu_au`, `demo`, `phone_verified_at`, `terms_*`, `tier`, `segment`, `display_name`) modifiables par leur titulaire (S-01) ; `display_name` sert d'identité au quatre-yeux (X-10) |
| `client_files` | `for all` pour le propriétaire (`user_id = auth.uid()`) **sans restriction de colonne** ; `for all` pour le desk (`0006_kyc.sql:26-28`) | Un client ne lit pas le dossier d'un autre | Il peut écrire `status`, `review`, `profile`, `documents` de **son** dossier (S-01) ; le desk, même sans second facteur, lit et écrit tous les dossiers (X-05) |
| `intents` | insertion de « les siennes » (`client_id = auth.uid()`) ; lecture des siennes ou desk ; mise à jour : desk (`0002_auth.sql:50-56`) | Pas de lecture croisée | **Aucune restriction de colonne à l'insertion** : un client muni de son jeton peut écrire un état, une signature, une couverture dans une ligne qu'il crée (X-03) `[HYPOTHÈSE]` |
| `offers` / `offer_versions` (écriture) | desk (`for all`) | Un client n'écrit pas | Le desk sans TOTP écrit (X-05) ; **le prix et la publication ne passent par le quatre-yeux que dans l'application**, non dans la base |
| `reference` (écriture) | desk (`for all`) | — | Un **opérateur** écrit toute la table directement (politiques de la maison comprises) ; même constat côté application (S-08) |
| `desk_prive` | 0130 : desk seul ; **0136 puis 0137 : opérateurs sauf les genres d'argent de tiers, place et accès gestionnaires ; direction : tout** (`is_responsable()`) | Un opérateur muni de son jeton ne lit pas les genres réservés | Le contenu de la migration 0137 est annoncé « non appliquée » dans son propre en-tête alors qu'elle l'est, selon le propriétaire (S-25) : l'état réel est `[INCONNU]` |
| `audit` | lecture : desk ; **déclencheur** interdisant `update` et `delete`, y compris pour la clef de service (`0019_audit.sql:22-30`) ; index unique sur `prev_hash` (`0040`) | Les lignes ne se réécrivent pas | Pas de protection contre `truncate`, ni contre le propriétaire de la table ; tout le desk lit tout le journal (S-21) ; la chaîne n'est pas ancrée hors base (X-16) |
| `documents` | desk ; le client lit les siens (par `client_id`, ou relevés) (`0004`, `0007`) | Pas de lecture croisée | Pièces PDF dans le stockage (voir 4.4) |
| `client_cash` | RLS **sans politique**, déclencheur d'immutabilité (`0041`) | Seul le serveur écrit ; un mouvement ne se modifie pas | Pas de clé d'unicité : l'idempotence d'un mouvement dépend de l'appelant (X-17) |
| `trusted_devices` | lecture : le propriétaire **ou le desk** (`0026:42`) ; écritures par le serveur | — | Le desk lit toutes les empreintes d'appareils et de codes de compte ; leur solidité dépend de `AUTH_SECRET` (X-18) |
| `acces_compte` | lecture : la personne ou le compte | — | — |
| `inbound_messages`, `notifications`, `intake_items`, `approvals` | desk | — | — |
| Les cinq tables sans RLS | aucune | — | `direct_debit_mandates`, `incoming_transfers`, `debit_batches`, `debit_draws`, `relectures_mesurees` : lisibles et modifiables avec la clef publique **si l'état de production est celui des migrations** (S-05) |

### 4.4 Stockage des pièces

- **Un seul bucket privé `sources`** (`0003_intake.sql:33-36`) sert à la fois les **sources publiques de marché** et les **pièces KYC** (clé `kyc/<userId>/…`, `src/app/ouvrir-un-compte/actions.ts:137`). Le bucket `kyc` et ses politiques (`0006_kyc.sql:31-36`) **ne sont pas utilisés** par le code (services C-06).
- Politiques de stockage : lecture et écriture du bucket `sources` par `is_desk()` (aucun second facteur exigé). Le serveur lit et écrit par la clef de service (`src/lib/intake/storage.ts:38-53`).
- **Dépôt par le client** : taille 15 Mo, type MIME **déclaré par le navigateur** parmi PDF et images, extension prise dans le nom du fichier ; aucune vérification de contenu, aucun antivirus ; corps de requête de serveur jusqu'à 25 Mo (`next.config.ts:31`) (X-12).
- **Lecture par le desk** : `/desk/clients/piece/[fileId]/[kind]` sert l'octet brut avec le type déclaré, `inline`, `Cache-Control: private, max-age=300` (`route.ts:18`), **sans second facteur, sans journal de lecture, sans `nosniff`** (S-09, S-24, X-12). À l'inverse, `/pieces/[id]` et la copie de mandat posent `X-Content-Type-Options: nosniff` et une CSP `sandbox` (`app/pieces/[id]/route.ts:27-28`) : le bon patron existe dans le dépôt.
- **Chiffrement annoncé et chiffrement réel** : les conditions générales (art. 14.7) disent « les pièces d'identité sont conservées de façon chiffrée » (`src/data/conditions-generales.ts:233`) ; la documentation technique dit « base Postgres… chiffrée au repos » (`src/data/docs/technique.ts:38`) ; la notice légale dit que les codes ne sont gardés que sous forme de « condensé chiffré irréversible » (`src/data/legal.ts:130`). **Dans le code, les octets partent bruts vers le stockage** : aucun chiffrement applicatif ; le chiffrement au repos est une propriété de la plateforme, `[INCONNU]` pour ce projet (S-34). Pour les codes, ce sont des HMAC d'un espace de 10^6 valeurs : « irréversible » ne tient que si `AUTH_SECRET` est secret et posé (X-18).

### 4.5 Ce qui n'est PAS garanti par la base (à établir par essai contre une vraie base)

1. Qu'un client muni de son seul jeton ne puisse écrire ni `status`, ni `review`, ni `mesure`, ni une ligne d'`intents` forgée (S-01, X-03).
2. Qu'un visiteur muni de la clef publique ne lise ni le registre des personnes écartées, ni les brouillons de `reference`, ni les instantanés d'`offer_versions`, ni `commission_pct` (S-02, X-01, X-02).
3. Que les cinq tables sans RLS soient protégées en production (S-05).
4. Qu'un jeton de desk **au niveau `aal1`** soit refusé par la base et par le stockage : les fonctions `is_desk()` et `is_responsable()` ne regardent pas `aal` (`grep aal supabase/migrations` : aucune occurrence) (X-05).
5. Que les politiques posées par la migration 0137 existent en production (S-25).
6. Que le déclencheur de l'audit empêche aussi les opérations du propriétaire de la table et `truncate` (X-16).
7. Que les 137 migrations rejouées sur une base vide produisent exactement la base de production (`D-17`, `D-16` : la 0069 manque).

Aucun de ces points n'a d'essai automatisé : les tests de sécurité lisent le texte des fichiers SQL (`src/test/desk-only.test.ts:93-96`, `registre-et-prive.test.ts`) (S-06).

---

## 5. Intégrité et traçabilité

### 5.1 Journal d'audit chaîné

- `audit(action, entité, id, {avant, après, motif, acteur})` : acteur (nom, e-mail ou « système »), identifiant utilisateur, **IP** et agent (`src/lib/audit.ts:12-37`). La ligne porte `prev_hash` et `hash = SHA-256(prev_hash + JSON(ligne))` (`src/lib/data/supabase.ts:1395-1413`) ; deux écritures concurrentes sont départagées par l'index unique sur `prev_hash` et une reprise (`0040_audit_chain_unique.sql`). `[IMPLÉMENTÉ]`
- **Vérification** : la page du journal vérifie une **tranche non filtrée** (`src/lib/audit-chain.ts:29-35`) ; un script hors ligne contrôle toute la chaîne (`scripts/verif-chaine-audit.mjs`, cité par `D-30`). `[PARTIEL]` : pas de contrôle continu ni d'alerte.
- **Limites** : empreinte **sans clef** et sans ancrage externe : qui écrit dans la base et neutralise le déclencheur peut recalculer toute la chaîne ; le journal vit dans la **même base que les données** et celle-ci n'a pas de sauvegarde restaurable (S-12) ; l'IP lue dans `x-forwarded-for` n'est fiable que derrière la plateforme (X-16).
- **Ce qui n'y passe pas** (S-20) : décisions d'approbation KYC (écrites dans `events`), publication des notes mensuelle et trimestrielle, génération et marquage « signé » des documents, relectures de bulletins, avis de coupon, brouillons de séance, robot en mode live, préparation d'envoi à une cohorte… (`desk-A-L` C3 ; `desk-M-Z` constat saillant 3 ; services C-08). La règle de `CLAUDE.md` (« toute écriture métier passe par `audit()` ») n'est donc pas tenue partout.
- **Ce qui y entre et ne devrait pas** (S-21) : la règle de frais entière avec ses champs « tiers » (`arreterRegle`, DK-33) et le montant reçu d'un tiers (`saisirLeRecu`, DK-34) ; l'adresse e-mail d'une personne (`after.email`, DK-31) ; l'e-mail d'un invité comme identifiant d'entité (DK-37). Tout le desk lit le journal (DK-42).

### 5.2 Quatre yeux

- **Règle** : la personne qui propose ne peut pas approuver ; un responsable propose comme les autres, un **autre responsable** écrit (`src/lib/desk/quatre-yeux.ts:1-58`). Quand il n'y a pas de second responsable, le geste **passe « seul » et se dit** (audit `quatre_yeux.seul`, ligne au journal, compteur en Santé). Un opérateur ne passe jamais seul.
- **Où il s'applique** : publication et remise en ligne d'une ligne, accès nommés, mesures sur un compte, décision d'approbation (`desk-A-L` C7). **Où il manque** : approbation KYC (le même opérateur atteste le criblage et approuve), versement à un client, droits de garde (prélèvement de masse par un seul responsable), changement de rôle et ajout d'un responsable, retrait d'une ligne, conditions de commissionnement, confirmation d'une adjudication, encaissement de prélèvement, rattachement de virement, règlement d'ordre et règlement-livraison (S-10).
- **Faiblesses** : comparaison par **nom d'affichage** (`quatre-yeux.ts:50-55`), le nom étant un champ du profil que le titulaire peut modifier (X-10) ; la fenêtre déléguée est un réglage de `reference` que tout opérateur peut publier (`approvalReason` rend `null` si `enabled` est faux, `policy.ts:188`) (X-11).

### 5.3 `expectedVersion`

L'écriture d'une offre accepte `expectedVersion` : `update … where version = expected`, `ConflictError` sinon (`src/lib/data/supabase.ts:1349-1356`). **Absent** pour les ordres (« les ordres n'ont pas de version », DK-01) et pour `upsertOffer` à l'application des résultats et du règlement (DM-27) ; `saveDraftAction` écrit sans verrou de version (DK-03). `[PARTIEL]`

### 5.4 Idempotence des écritures d'argent

- **Versement mobile money** : clé d'idempotence fournie par le navigateur, `unique` sur la clé (`src/lib/mobile-money/versement.ts:37-75`) ; avis idempotent par transition d'état conditionnelle ; crédit « réclamé » par écriture conditionnelle (`:83-102`) ; **fonction non livrée** : table absente en production selon le propriétaire (S-26). `[PARTIEL]`
- **Avis de garde** : idempotent par le nom de la période (`src/lib/domain/garde.ts:78`, `cash.ts:111`). `[IMPLÉMENTÉ]`
- **Grand livre `client_cash`** : append-only (déclencheur) mais **sans clé d'unicité** : un geste du desk rejoué deux fois écrit deux mouvements (X-17) `[HYPOTHÈSE]`. Les crédits du desk (versement, virement, encaissement de prélèvement) reposent sur une saisie manuelle sans rapprochement avec un relevé bancaire lu par la machine (DM-11, DM-38, DM-13).
- **Transactions** : `emettreAvis` n'a pas de transaction (DK-36). Les écritures multi-lignes (ordre + espèces + document) se font par appels successifs : les échecs de génération sont journalisés, non bloquants (`desk-M-Z` DM-02).

---

## 6. Secrets et configuration

### 6.1 Variables par nom (48, `reference/variables.md`)

**Secrets**

| Nom | Protège | Où elle vit | Remarque |
|---|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Tout : ignore la RLS, administre `auth` | Variables Vercel ; `.env.local` du développeur | **Repli silencieux sur la clef publique si absente** (`src/lib/data/supabase.ts:1011`) (S-15) ; usage direct dans `devices.ts:66`, `email-code.ts:35`, `storage.ts:41` |
| `AUTH_SECRET` | Cookie de session de démonstration ; **sel/poivre de** : code d'appareil, code du compte, preuve de téléphone, empreinte de la signature par code | Idem | Libellé trompeur dans `.env.example:10` (« session de démonstration ») : il protège aussi des mécanismes de **production** (X-07) |
| `CRON_SECRET` | Les 18 robots et `/api/chaud` ; reprise d'arriéré lancée depuis le desk (`desk/bulletins/actions.ts:121`) | Idem | **Optionnel de fait** : absent = routes ouvertes (X-04) |
| `INBOUND_SECRET` | Courrier entrant (jeton porteur) | Idem | Comparaison non constante (S-37) ; fail-closed (503) |
| `RESEND_WEBHOOK_SECRET` | Signature Svix du courrier entrant Resend | Idem | Vérifiée (HMAC, fenêtre de temps, comparaison constante) `src/lib/intake/webhook-resend.ts:47-62` |
| `RESEND_API_KEY`, `RESEND_INBOUND_API_KEY` | Envoi d'e-mails ; lecture du courrier reçu | Idem | — |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` | Envoi WhatsApp, lecture des médias | Idem | — |
| `WHATSAPP_VERIFY_TOKEN` | Poignée de main GET du webhook Meta | Idem | **Seule défense** du webhook (S-03) ; comparaison simple (`route.ts:18`) |
| `VAPID_PRIVATE_KEY` (+ `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`) | Notifications push | Idem | — |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_AUTH_TOKEN` | Extraction de communiqués, robot WhatsApp | Idem | Le robot envoie des données du client (nom, positions) à un sous-traitant d'IA (S-35) |
| `OPENSANCTIONS_API_KEY` | Pré-criblage sanctions/PPE (facultatif) | Idem | Sans clef : `provider: none` (services C-08) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clef **publique** Supabase | Navigateur | Publique par conception ; sa puissance est celle des politiques RLS |

**Interrupteurs qui changent le niveau de sécurité**

| Nom | Effet | Danger si mal posé |
|---|---|---|
| `DESK_MFA` | `off` désactive le second facteur du desk | Pas de garde de production (S-27) |
| `DESK_EMAILS` | Amorçage des responsables | Re-promotion à chaque connexion (X-09) |
| `GUICHET_ESSAI`, `VERCEL_GIT_COMMIT_REF` (branche `essai`) | Force le mode démonstration et le dépôt mémoire | Hérite des variables de production en prévisualisation (`essai.ts`) ; `devLogin` ouvert (X-08) |
| `GUICHET_SEMIS` | Graine de référence d'essai | — |
| `NOTIFY_DEMO`, `WA_FREEFORM`, `WHATSAPP_DEMO` | Coupe l'envoi réel / ouvre le texte libre / **montre le code de preuve** | X-15 |
| `MOBILE_MONEY_PROVIDER` | `simulee` règle sans argent réel | X-15 |
| `PLACE_DE_MARCHE`, `PLACE_DESK_COMPTE_PROPRE` | Ouvre la place ; laisse le desk négocier pour son compte propre (« TEST ») | `D-23` |
| `BOT_ENABLED` | `0` arrête le robot | — |
| `INTAKE_TRUSTED_SENDERS` | Expéditeurs dont les pièces entrent directement dans la file | Avec S-03, un message forgé peut s'en réclamer |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_DESK_HOST`, `NEXT_PUBLIC_GESTION_HOST` | Hôtes, base des liens envoyés par e-mail | Mauvaise valeur = liens de connexion vers un autre hôte |
| `SETTLEMENT_BANK`, `_IBAN`, `_BIC` | Valeur **par défaut** des coordonnées de règlement (vides par défaut) ; le desk les écrit ensuite dans l'application | Voir S-08 |
| `PHONE_OTP_ENABLED`, `PHONE_OTP_CHANNEL` | Connexion par téléphone via Supabase | — |

### 6.2 Valeurs par défaut devinables écrites dans le code

Les valeurs ne sont pas recopiées ici (elles sont lisibles à l'emplacement cité) :

| Emplacement | Usage | Effet si `AUTH_SECRET` manque |
|---|---|---|
| `src/lib/auth/dev.ts:11` | signature du cookie de session de démonstration | un tiers fabrique une session `responsable` (en mode dev seulement) |
| `src/lib/auth/devices.ts:33` | poivre des codes d'appareil et du **code du compte** | la base seule suffit à retrouver les codes du compte (espace de 10^6) |
| `src/lib/channels.ts:21` | poivre de la preuve de téléphone | idem pour les codes de preuve en attente |
| `src/lib/signature/code.ts:23` | sel de l'empreinte du code de signature (valeur courte, **différente des trois autres**) | idem pour le code de signature en attente |

`D-08` n'en comptait que deux ; il y en a quatre (X-07). Deux précisions : l'exemple d'environnement porte `AUTH_SECRET=` **vide** (`.env.example:11`) et l'opérateur `??` ne retombe pas sur le défaut pour une chaîne vide : la clef HMAC serait alors **vide** `[HYPOTHÈSE]`.

### 6.3 Rotation et propriété

- **Aucune rotation décrite ni outillée** ; aucun gestionnaire de secrets d'équipe ; les secrets vivent dans `.env.local` (copié par un canal « sûr » non défini) et dans les variables du projet Vercel ; le dépôt GitHub appartient à un compte individuel ; les migrations passent par la session de navigateur du propriétaire (`D-35`, `D-12`). Faire tourner `AUTH_SECRET` **invalide** toutes les empreintes en attente et tous les codes d'appareil et de compte : la procédure n'est pas écrite.
- **Rotation d'une clef compromise de webhook** : prévue seulement pour Resend (la vérification accepte deux signatures, `webhook-resend.ts:57`).
- Scan du dépôt : `D-08` n'a trouvé **aucune clef réelle** dans le texte suivi par Git (relevé par motifs). `.env*` est ignoré, sauf `.env.example`. `dev.log` et `.sorties/` sont suivis (S-38) ; leur contenu n'a pas été lu. L'identifiant de projet Supabase et des noms de personnes figurent dans une page de documentation (`src/data/docs/plateformes.ts`) : ce ne sont pas des secrets, mais ils sont à retirer d'un dossier diffusé.

---

## 7. Intégrations entrantes et sortantes

### 7.1 Entrantes

| Route | Authentification | Verdict | Preuve |
|---|---|---|---|
| `GET /api/whatsapp/webhook` | `hub.verify_token` = `WHATSAPP_VERIFY_TOKEN` | Poignée de main correcte | `route.ts:16-22` |
| **`POST /api/whatsapp/webhook`** | **Aucune** : pas de `X-Hub-Signature-256`, pas de secret d'application Meta, pas de variable pour ce secret | **Non vérifiée** (S-03) : un tiers qui connaît l'URL fabrique un message : journal du desk, message entrant, réponse du robot, STOP/START d'un contact, et, si l'expéditeur annoncé est un numéro du personnel ou un expéditeur de confiance, **dépôt d'une pièce dans la file « À valider »** et lecture d'un lien par le serveur (SSRF, S-23) | `route.ts:27-84` ; services R-05 |
| `POST /api/inbound/email` | `Authorization: Bearer INBOUND_SECRET` | Vérifiée ; comparaison non constante ; 503 sans secret ; chaque refus s'écrit au flux (une ligne par heure au plus) | `route.ts:29-37` |
| `POST /api/inbound/resend` | Signature **Svix** : HMAC-SHA256 sur `id.timestamp.corps`, fenêtre de temps, comparaison constante, `RESEND_WEBHOOK_SECRET` ; le corps est ensuite re-lu par l'API Resend | Vérifiée | `src/lib/intake/webhook-resend.ts:47-62` |
| `POST /api/mobile-money/avis` | Signature de l'agrégateur, **vérifiée avant toute lecture** par `lireAvis` ; `404` si la passerelle est simulée ; `501` sans agrégateur | Prête, **jamais exercée** : aucun agrégateur branché | `route.ts:17-30` ; `passerelle.ts:55-64` |
| `GET /api/cron/*`, `/api/chaud` | `Bearer CRON_SECRET` | **Fail-open sans la variable** (X-04) | `lib/cron/tour.ts:56-57` |
| `/auth/callback`, `/auth/session` | Jeton Supabase | Pas de garde propre ; l'adresse de retour est contrainte à un chemin local | `reference/routes.md` |
| `/api/push` | Session | — | — |

Le courrier entrant est lu par `postal-mime` 3.x, **vulnérable** (consommation CPU quadratique ; correctif en 4.x) (S-07).

### 7.2 Sortantes

| Appel | Destination | Qui choisit l'adresse ? | SSRF ? | Preuve |
|---|---|---|---|---|
| Lecture de lien (actualités) | **Adresse arbitraire** `http(s)://…`, redirections suivies, 9 s, 600 Ko | Un membre du desk (`readLinkAction`) **ou**, via S-03, un message WhatsApp forgé | **Oui, possible** : aucun filtre d'adresses internes lu (C8) | `src/lib/news/fetch.ts:26-45` ; `desk/actualites/actions.ts:26` ; `news/intake.ts:20` |
| Archivage d'une source publique | `https://…`, redirections suivies, 55 s, 60 Mo ; **le contenu est copié et relisible** par le desk | Un membre du desk | **Oui, possible**, avec relecture du contenu (lecture non signalée par les fiches) | `src/lib/market/pieces-archive.ts:17-30` |
| Flux de veille | `NEWS_FEEDS` + référentiel | Variable et référentiel | Faible (configuration) | `lib/news/watch.ts:25` |
| Collecte BEAC, BVMAC, émetteurs, pays | Sites officiels, adresses en code | Le code | Non | `lib/market/*`, `api/cron/*` |
| Reprise d'arriéré | `https://<hôte de la requête>/api/cron/boc` avec le secret de cron en en-tête | L'en-tête `x-forwarded-host` / `host` de la requête | **Fuite du secret possible** si l'en-tête peut être forgé (hors plateforme) `[HYPOTHÈSE]` (X-14) | `desk/bulletins/actions.ts:114-125` |
| WhatsApp (Graph), Resend, OpenSanctions, Anthropic | Hôtes fixes en code | Le code | Non | `lib/notify/providers.ts`, `kyc/screening.ts:86` |
| Lecture d'un média WhatsApp | URL rendue par l'API Meta, avec le jeton | Meta | Faible | `providers.ts:86-89` |

### 7.3 E-mail et WhatsApp

- **E-mail** : codes de connexion, avis, documents, alertes de sécurité sur ajout ou retrait d'appareil (sur deux canaux). Sans `RESEND_API_KEY` et `EMAIL_FROM`, la connexion retombe sur l'envoi d'un **lien** par Supabase (`email-code.ts:29,56`). Le lien de connexion contient le jeton en clair dans l'URL (usage unique, durée Supabase `[INCONNU]`). Le gabarit insère le code et le lien tels quels (valeurs fournies par la plateforme).
- **WhatsApp** : gabarits approuvés par Meta, texte libre dans la fenêtre de 24 h (`WA_FREEFORM`). Sans `WHATSAPP_TOKEN`, les messages sont « préparés » et journalisés, jamais envoyés (`D-44`). État réel en production : `[INCONNU]`. Le consentement et le désabonnement (STOP/START) passent par le même webhook non authentifié : un tiers peut **désabonner ou réabonner** un contact (S-03).
- **Robot (Anthropic)** : reçoit offres, intentions, positions et nom du client (services R-05) ; le cadre contractuel du transfert est une question ouverte (services points ouverts 14).
- **Anomalie sans conséquence de sécurité directe mais liée à S-03** : une expression régulière `/[^d]/g` (barre oblique inverse manquante) dans `handleInbound` empêche d'apparier les numéros du personnel au moment de recevoir un lien (`webhook/route.ts:104`) ; la même opération est correcte pour les pièces (`:64`).

---

## 8. Registre des constats de sécurité connus

**Statut de tous les constats : « connu, non traité »** (le propriétaire a décidé de ne pas corriger l'existant ; la refonte doit les résoudre). Les constats marqués « connu du propriétaire » sont ceux que `dette.md` désigne ainsi (`D-01` à `D-04`). La colonne **Source** nomme la fiche ; le suffixe **\*** signale une **gravité proposée par le rédacteur** quand la fiche source n'en donne pas. Tri : haute, moyenne, basse.

### 8.1 Constats issus des fiches (S-01 à S-37)

| Id | Gravité | Constat | Preuve | Source | Statut |
|---|---|---|---|---|---|
| **S-01** | haute | Un client connecté peut en théorie modifier son statut KYC, sa revue, son profil, sa mesure de compte, son palier et d'autres colonnes de sa propre ligne : politique `client_files` « pour tout » sans restriction de colonne ; politique `profiles` qui ne verrouille que `role` ; aucun `revoke update` ni déclencheur | `supabase/migrations/0006_kyc.sql:26-27` ; `0002_auth.sql:46-47` ; `0082_mesures_sur_un_compte.sql:13-17` ; `0080:11` ; `0026:4` ; `0027:2-3` | `D-01` (connu du propriétaire) ; services points ouverts 2 | connu, non traité |
| **S-02** | haute | Le registre des personnes écartées (nom, naissance, pièce, motif, note) est écrit dans la table `reference`, lisible par la clef publique une fois publié ; il n'a pas suivi le déplacement vers `desk_prive` | `src/lib/reference.ts:22` ; `src/app/desk/referentiel/registre/actions.ts:64,86,111` ; `src/lib/desk/registre-data.ts:19,28` ; `0016_reference.sql:12` | `D-02` (connu du propriétaire) ; `DM-17` ; services D-07 | connu, non traité |
| **S-03** | haute | Le POST du webhook WhatsApp n'authentifie pas l'expéditeur (pas de `X-Hub-Signature-256`, pas de secret d'application) : faux messages, pilotage du robot, STOP/START, dépôt de pièces dans la file « À valider », déclenchement de lectures de liens | `src/app/api/whatsapp/webhook/route.ts:27-84` ; contraste `api/inbound/resend/route.ts:35` | `D-04` (connu du propriétaire) ; services R-05 | connu, non traité |
| **S-04** | haute | Le code de signature à usage unique (convention, mandat, ordre) est tiré par `Math.random` ; les bornes autour (SHA-256 salée, 10 min, 5 essais, 45 s) sont saines | `src/lib/signature/code.ts:25` ; appels : `ouvrir-un-compte/actions.ts:226`, `moi/prelevements/actions.ts:155` | `D-03` (connu du propriétaire) ; services C-09 et question 11 (valeur probante) | connu, non traité |
| **S-05** | haute | Cinq tables créées sans RLS : `direct_debit_mandates`, `incoming_transfers`, `debit_batches`, `debit_draws`, `relectures_mesurees` ; données de paiement des clients ; l'état de production est inconnu (RLS peut avoir été posée à la main) | `0074_mandats_de_prelevement.sql`, `0075_virements_entrants.sql`, `0076_remises_de_prelevement.sql`, `0109_relectures_mesurees.sql` | `D-05` ; services point ouvert 12 | connu, non traité |
| **S-06** | haute | Aucune politique RLS n'est testée sur une base : les essais lisent le texte du SQL ; pas de base locale ni de `supabase/config.toml` | `src/test/desk-only.test.ts:93-96` ; `registre-et-prive.test.ts` ; `versement-mobile-money.test.ts:177` | `D-06` | connu, non traité |
| **S-07** | haute | Paquets vulnérables : 25 alertes `npm audit` (2 critiques, 8 hautes, 15 modérées), dont `next` (critique, correctif mineur disponible) et `postal-mime` 3.x qui lit le courrier entrant ; `zod`, `exceljs`, `vitest` ; retards sur `@supabase/supabase-js`, `@simplewebauthn/*` (gravité **haute** pour `next`, moyenne pour le reste, selon la fiche) | `package.json`, `package-lock.json` | `D-07`, `D-34` | connu, non traité |
| **S-08** | haute | Les actions du Référentiel (`publishReferenceAction`, `removeReferenceAction`, `resetReferenceAction`, `discardReferenceAction`) n'exigent que `requireDesk` et acceptent n'importe quel genre de `REF` : un opérateur publie ou jette des brouillons de `policy` (dont le **compte de règlement** et la **fenêtre d'approbation**), de `bareme` et de `ecarte`, en contournant `requireResponsable` et le second regard des écrans de la direction | `src/app/desk/referentiel/actions.ts:19,322,344,357,372-376` ; `src/lib/policy.ts:33-41` | `DM-14` (constat saillant 1) | connu, non traité |
| **S-09** | haute\* | Les routes GET du desk testent `getSession()` + `isDesk()` et **non** `requireDesk()` : le second facteur n'y est pas exigé. Parmi elles : les **pièces d'identité des dossiers**, les pièces des messages, les exports de clients avec criblage, du registre des parts, du reporting, des sondages, du journal des gestes | `src/app/desk/clients/piece/[fileId]/[kind]/route.ts:9-14` ; `desk/messages/piece/[messageId]/[index]/route.ts` ; `reference/routes.md` (23 routes `/desk/*`) ; `src/lib/auth/types.ts:94` | `DK` constat transverse C5 ; `DM-05`, `DM-16`, `DM-24`, `DM-33`, `DM-35` | connu, non traité |
| **S-10** | haute\* | Pas de second regard sur des gestes d'argent et de conformité : approbation KYC (le même opérateur atteste et approuve), versement à un client, encaissement de prélèvement, rattachement de virement, règlement d'ordre, règlement-livraison, droits de garde (prélèvement de masse par un seul responsable), changement de rôle et ajout d'un responsable, retrait d'une ligne, conditions de commissionnement, confirmation d'une adjudication | `desk-A-L` C7, DK-17, DK-30, DK-31, DK-36, DK-43, DK-20, DK-06 ; `desk-M-Z` constat saillant 4, DM-11, DM-27, DM-38 | `DK` C7 ; `DM` constat saillant 4 ; services C-08 | connu, non traité |
| **S-11** | haute | Les migrations s'appliquent à la main, sans registre ; l'état réel de la production n'est lisible que dans la production ; le rejeu des 137 fichiers sur une base vide n'a pas été essayé ; la migration 0069 manque ; des réparations de données hors série | `DEPLOY.md` ; `docs/notes/guichet-supabase-migrations.md` ; `supabase/reparations/` ; `supabase/migrations/` (0068 puis 0070) | `D-12`, `D-17`, `D-16` | connu, non traité |
| **S-12** | haute | Aucune sauvegarde restaurable de la base (palier gratuit), aucun export planifié, aucun essai de restauration, aucune cible de reprise ; le journal d'audit vit dans la même base | `docs/plan-dette.md` ; `OPERATIONS.md` ; `src/data/docs/technique.ts:114-123` | `D-30` | connu, non traité |
| **S-13** | haute | Aucune intégration continue : un `git push` sur `master` redéploie en production sans qu'aucun test, lint, typage ni `npm audit` ne tourne ; deux branches par défaut possibles | `DEPLOY.md` ; absence de `.github/` | `D-31` | connu, non traité |
| **S-14** | haute | Accès et secrets aux mains d'une seule personne : `.env.local` hors dépôt, dépôt GitHub sur un compte individuel, pas de gestionnaire de secrets, pas de rotation, pas de liste des personnes ayant accès | `README.md` (« Ce qui ne voyage pas avec git ») ; `DEPLOY.md` ; `OPERATIONS.md` | `D-35` | connu, non traité |
| **S-15** | moyenne | Valeurs par défaut en dur pour des secrets de signature (quatre emplacements, pas deux) ; la clef de service retombe silencieusement sur la clef publique si elle manque ; aucun refus de démarrer en production | `src/lib/auth/dev.ts:11` ; `src/lib/signature/code.ts:23` ; **ajouts** `src/lib/auth/devices.ts:33`, `src/lib/channels.ts:21` ; `src/lib/data/supabase.ts:1011` | `D-08` ; X-07 | connu, non traité |
| **S-16** | moyenne | Aucun en-tête de sécurité HTTP posé par l'application (CSP, HSTS, frame-ancestors, Referrer-Policy) et aucune limitation de débit sur les routes publiques (connexion, envoi de code, webhooks) | `next.config.ts` (pas de `headers()`), `src/proxy.ts` | `D-09` | connu, non traité |
| **S-17** | moyenne | Toute lecture et écriture applicative passe par la clef de service : la RLS ne protège que l'accès direct ; chaque oubli de garde dans un nouveau fichier est une fuite totale ; défense en profondeur absente | `src/lib/data/supabase.ts:1008-1015` ; `src/components/DeskLive.tsx` | `D-19` | connu, non traité |
| **S-18** | moyenne | Fonctions asynchrones exportées sans garde dans des fichiers `"use server"` : `clientCash` (position d'espèces de **n'importe quel client**), `demandesOuvertes`, `preferredChannel`, `duDuJour` (totaux dus aux clients). Elles ne sont importées que par des composants serveur ; si Next les retire du manifeste des actions, l'exposition est nulle : **à confirmer par un essai d'intégration** | `src/app/desk/intentions/[id]/cash-actions.ts:94` ; `desk/encaissements/payout-actions.ts:118` ; `desk/clients/acts-actions.ts:20` ; `desk/rapprochement/actions.ts:20` | `DK` C4, DK-41 ; `DM-13` (constat saillant 2) | connu, non traité |
| **S-19** | moyenne | Pages du desk sans garde propre (layout seul) : 14 pages en A à L, plusieurs en M à Z ; la doc Next du dépôt recommande une vérification dans chaque page car un layout ne se re-rend pas | `DK-01, 03, 05, 15, 16, 17, 22, 24, 26, 27, 28, 29, 38, 41` ; `DM-03, 14, 16, 23, 24, 27, 28, 29` | `DK` C6 ; `DM-01` | connu, non traité |
| **S-20** | moyenne | Écritures métier sans `audit()` (passent par `logEvent`) : publication des notes, génération et marquage « signé » de documents (sans contrôle de pièce), relectures et jugements de bulletins, avis de coupon, réclamations, brouillons de séance, résultats, robot en mode live, préparation d'envoi à une cohorte ; **décision d'approbation KYC** écrite dans `events` hors chaîne | `desk-A-L` C3, DK-29 ; `desk-M-Z` DM-03, DM-23, DM-28 ; `src/app/desk/clients/actions.ts` | `DK` C3 ; `DM` constat saillant 3 ; services C-08 | connu, non traité |
| **S-21** | moyenne | Le journal d'audit est lisible par tout le desk et porte ce que la maison reçoit de tiers : règle de frais entière (champs « tiers »), montant reçu d'un tiers ; il porte aussi des adresses e-mail (`after.email`, identifiant d'entité des invités) ; la consigne du projet veut que l'audit ne porte jamais ce type de donnée | `src/app/desk/frais/actions.ts:90` ; `desk/frais/rapprochement/actions.ts:30` ; `src/lib/audit.ts` | `DK` C1, DK-33, DK-34, DK-31, DK-37, DK-42 | connu, non traité |
| **S-22** | moyenne | Action plus ouverte que sa page : `saisirLeRecu` (`requireDesk`) alors que `/desk/frais/rapprochement` est `requireResponsable` | `src/app/desk/frais/rapprochement/actions.ts:30` | `DK` C2, DK-34 | connu, non traité |
| **S-23** | moyenne | SSRF possible : `readLinkAction` (et, par S-03, un message WhatsApp forgé) fait appeler une adresse arbitraire par le serveur, redirections suivies, sans contrôle d'adresse interne ; l'archivage d'une source (`lireAdresse`) fait de même avec recopie du contenu | `src/lib/news/fetch.ts:26-45` ; `src/app/desk/actualites/actions.ts:26` ; `src/lib/market/pieces-archive.ts:17-30` | `DK` C8, DK-05 | connu, non traité |
| **S-24** | moyenne | Exports et téléchargements sans trace ni second facteur re-vérifié : registre des clients avec criblage, registre des parts (données de porteurs), pièces reçues, reporting, sondages, **pièces d'identité des dossiers** ; aucun journal de lecture | `desk/registre/export`, `desk/reporting/export`, `desk/sondage/export`, `desk/messages/piece/...`, `desk/clients/piece/...` | `DM` constat saillant 5, DM-05, DM-22, DM-25, DM-33 ; services C-07 | connu, non traité |
| **S-25** | moyenne | L'en-tête de la migration 0137 dit « NON APPLIQUÉE » alors qu'elle l'est en production selon le propriétaire : elle porte la protection de la direction sur les données de la place de marché et des accès gestionnaires ; décision de sécurité prise sur un état faux | `supabase/migrations/0137_place_de_marche.sql:1` | `D-13` | connu, non traité |
| **S-26** | moyenne | La migration 0138 (versements par mobile money) n'est pas appliquée, le code vit avec (liste vide si la table manque) ; fonction livrée à moitié, argent en jeu (crédit de provision) ; passerelle simulée seule | `0138_versements_mobile_money.sql:1` ; `src/lib/data/supabase.ts:1973-1980,3723` ; `src/lib/mobile-money/passerelle.ts` | `D-14`, `D-44` | connu, non traité |
| **S-27** | moyenne | `DESK_MFA=off` désactive le second facteur de tout le desk sans qu'aucun contrôle ne l'interdise en production | `src/lib/auth/index.ts:133` ; `.env.example` | services C-04 (question) ; `DK` § 0, `DM-01` | connu, non traité |
| **S-28** | moyenne | Modes de démonstration et d'essai restés dans le code de production : bloc « TEST-DESK » (le desk négocie pour son compte propre), branche `essai`, `devLogin` (session `responsable` sans code), drapeaux `*_DEMO` ; une configuration erronée peut les activer | `src/lib/place-donnees.ts:85-91,178,423,777,799,826` ; `src/lib/essai.ts` ; `src/app/connexion/actions.ts:90-117` | `D-23` ; services C-02 et point ouvert 15 ; X-08 | connu, non traité |
| **S-29** | moyenne | Couverture douteuse sur des zones de sécurité : `src/lib/auth/supabase.ts` (porte d'authentification de la production) sans test ; routes `api/inbound/email`, `api/push`, `api/prelevements/[dueOn]` sans test | `src/lib/auth/supabase.ts` ; `src/app/api/...` | `D-27` | connu, non traité |
| **S-30** | moyenne | Observabilité réduite : pas de suivi d'erreurs, pas de traces, pas d'alerte externe ; une panne de l'application, de Resend ou d'un cron ne prévient personne avant le point du matin | `src/lib/health.ts` ; `src/lib/cron/tour.ts` ; `vercel.json` | `D-32` | connu, non traité |
| **S-31** | moyenne | Le guide de déploiement est faux ou incomplet (11 migrations sur 137, variables manquantes, **aucune mention du second facteur du desk** ni du deuxième hôte) : une mise en service qui le suit est « mal sécurisée » | `DEPLOY.md:11` et sections 2.4, « État au 16 septembre » | `D-40` | connu, non traité |
| **S-32** | moyenne | Fonctions « prêtes » qui dépendent d'un fournisseur ou d'une décision non prise ; l'état réel de chaque canal (WhatsApp, e-mail, SMS) en production est inconnu ; risque de croire livré ce qui est simulé | `src/lib/mobile-money/passerelle.ts` ; `.env.example` | `D-44` | connu, non traité |
| **S-33** | moyenne | Aucune politique de conservation ni d'effacement : pas de durée pour les dossiers KYC, ordres, journaux d'audit, courriels, pièces ; la règle « rien n'est jamais supprimé » s'oppose à un effacement demandé ; seule la purge de 13 mois des gestes est codée ; les textes disent 10 ans | `src/app/api/cron/purge-gestes/route.ts` ; `OPERATIONS.md:38` ; `0006_kyc.sql` (`on delete cascade`) ; `src/data/conditions-generales.ts:231` | `D-45` ; services C-18 | connu, non traité |
| **S-34** | moyenne | Le texte juridique annonce des pièces d'identité « conservées de façon chiffrée » ; le code envoie les octets bruts au stockage (pas de chiffrement applicatif) ; le chiffrement au repos de la plateforme est inconnu ; la lecture d'une pièce par le desk n'est pas journalisée | `src/data/conditions-generales.ts:233` ; `src/app/ouvrir-un-compte/actions.ts:137-138` ; `src/lib/intake/storage.ts:38-53` | services C-07 et point ouvert 8, 9 | connu, non traité |
| **S-35** | moyenne | Données de clients transmises à un sous-traitant d'IA (le robot WhatsApp envoie nom, offres, intentions, positions) sans cadre contractuel connu ; autres sous-traitants non inventoriés | `src/lib/bot/reply.ts` | services R-05 et point ouvert 14 | connu, non traité |
| **S-36** | moyenne | Le répertoire de notes de travail de l'assistant (dont un fichier mémoire) est exposé à tout membre du desk ; contenu non audité, à relire avant remise | `src/app/desk/docs/notes` ; `next.config.ts` (`outputFileTracingIncludes`) | `DK-28` | connu, non traité |
| **S-37** | basse | Comparaison de jeton non constante (`INBOUND_SECRET`) ; `Math.random` pour des identifiants (clef de pièce, identifiant d'inscription, identifiant d'actualité) et pour la **référence de paiement** (4 caractères sur 31 symboles, environ 923 000 combinaisons, reprise dans les virements) | `src/app/api/inbound/email/route.ts:32` ; `src/lib/intake/ingest.ts:71` ; `src/app/desk/referentiel/registre/actions.ts:51` ; `src/lib/news/model.ts:168` ; `src/lib/data/supabase.ts:405,454` ; `memory.ts:887,908` | `D-10` | connu, non traité |
| **S-38** | basse | Un journal de serveur de développement (`dev.log`) et des classeurs de sortie (`.sorties/`) sont suivis par Git, sans exclusion ; aucun jeton relevé mais valeurs non lues | `dev.log` ; `.sorties/` ; `.gitignore` | `D-11` | connu, non traité |
| **S-39** | basse | Navigation : quatre onglets masqués aux non-responsables seulement par la navigation ; cinq pages du Référentiel réservées à la direction restent listées pour tout le desk (le clic redirige) | `src/lib/desk-groupes.ts` ; `src/components/DeskNav.tsx` | `DM-01`, constat saillant 7 ; `DK` § 0 | connu, non traité |

**Décompte : 39 constats : 14 hautes, 22 moyennes, 3 basses.** Parmi les hautes, les quatre « connus du propriétaire » sont S-01, S-02, S-03, S-04 ; deux hautes (S-09, S-10) portent une gravité proposée (marque \*). `D-34`, `D-16` et `D-17` sont repliés dans S-07 et S-11.

Dans les fiches de dette, `D-07` est « haute pour `next`, moyenne pour le reste » ; elle est comptée ici une fois, en haute.

### 8.2 Observations complémentaires du rédacteur (X-01 à X-19), à confirmer

Elles ne figurent pas, ou pas sous cette forme, dans les fiches ; elles sont relevées **par lecture du code et des migrations lors de la rédaction** et portent chacune son étiquette. Elles sont distinctes du registre pour ne pas mélanger constats sourcés et observations. Statut : « à confirmer par essai ».

| Id | Gravité proposée | Observation | Preuve | Certitude |
|---|---|---|---|---|
| **X-01** | haute | Les colonnes `draft`, `draft_by`, `draft_at` de `reference` sont dans la ligne **publique** : un **brouillon non publié** (registre des personnes écartées, barème de frais avant le préavis de 30 jours, règle de la maison) est lisible avec la clef publique, avec le nom de son rédacteur. Prolonge S-02 | `0016_reference.sql:11-12` ; `0031_reference_drafts.sql` | `[HYPOTHÈSE]` (lecture des migrations) |
| **X-02** | haute | `offer_versions` est lisible par tous (`using (true)`) et porte `commission_pct` et le **`snapshot` complet** de chaque version publiée, brouillons compris ; la migration 0136 a retiré une donnée confidentielle de `offers.fund` mais ne touche pas aux instantanés. La table `offers` publique porte aussi `commission_pct` (ce qu'elle contient est `[INCONNU]`) | `0002_auth.sql:65` ; `0019_audit.sql:33` ; `0136_commissionnement.sql:7-14` ; `src/lib/data/supabase.ts:1366` | `[HYPOTHÈSE]` : **à vérifier en priorité** sur une base réelle, avec le fichier confidentiel |
| **X-03** | haute | La politique d'insertion de `intents` n'impose que `client_id = auth.uid()` : un client muni de son jeton peut créer une ligne avec les colonnes qu'il choisit (état, signature, couverture, montant) | `0002_auth.sql:50-51` ; `0001_init.sql:84-101` ; migrations `0071`, `0072`, `0087` | `[HYPOTHÈSE]` (même famille que S-01) |
| **X-04** | haute si `CRON_SECRET` manque | Les 18 robots et `/api/chaud` sont **ouverts à tout appelant** quand `CRON_SECRET` n'est pas posée (`if (secret && …)`) ; ils lancent ingestion, avis de coupon, épargne programmée, relances et purge ; comparaison non constante | `src/lib/cron/tour.ts:56-57` ; `src/app/api/chaud/route.ts:23-24` | `[IMPLÉMENTÉ]` (code) ; valeur de la variable en production `[INCONNU]` |
| **X-05** | haute | Le second facteur du desk est **purement applicatif** : `is_desk()` et `is_responsable()` ne regardent pas `aal2` ; un jeton de desk obtenu par le seul code e-mail lit et écrit directement les tables, `reference`, `offers`, `client_files`, `documents`, le journal, et le bucket `sources` (pièces d'identité) par l'API Supabase | `0018_roles.sql:7-15` ; `0003_intake.sql:35-36` ; aucune occurrence de `aal` dans `supabase/migrations` | `[IMPLÉMENTÉ]` (migrations) ; exploitabilité `[HYPOTHÈSE]` |
| **X-06** | moyenne | Le **verrou** d'inactivité est une fonction du navigateur : aucune lecture serveur ; il n'arrête pas un cookie de session volé ; le « code du compte » ne scelle rien côté serveur | `src/lib/verrou.ts` ; `src/components/VerrouDeLApp.tsx` ; `src/app/verrou/actions.ts` | `[IMPLÉMENTÉ]` (recherche des usages) |
| **X-07** | moyenne | Quatre emplacements de secret par défaut (S-15 en cite deux) ; `AUTH_SECRET` est décrit comme « session de démonstration » alors qu'il poivre des mécanismes de production ; une valeur vide n'active pas le repli (`??`) | voir 6.2 ; `.env.example:10-11` | `[IMPLÉMENTÉ]` |
| **X-08** | haute si mal configuré | Aucune garde `NODE_ENV` autour de `authMode()` : sans `NEXT_PUBLIC_SUPABASE_URL` ou avec `GUICHET_ESSAI=1`, la production sert `devLogin` (rôle `responsable` sans code) sur données fictives ; les déploiements de prévisualisation héritent des variables de production ; leur protection d'accès est inconnue | `src/lib/auth/index.ts:10` ; `src/lib/essai.ts:24-32` ; `src/lib/data/index.ts:35` | `[IMPLÉMENTÉ]` (code) ; `[INCONNU]` (configuration Vercel) |
| **X-09** | moyenne | `DESK_EMAILS` **re-promeut** à `responsable` à chaque connexion d'une adresse listée dont le rôle en base est `client` : retirer le rôle d'une personne sans la retirer de la variable est sans effet durable | `src/lib/auth/supabase.ts:64-71` | `[IMPLÉMENTÉ]` |
| **X-10** | moyenne | Le quatre-yeux compare des **noms d'affichage**, champ de `profiles` modifiable par son titulaire (S-01) : deux comptes homonymes se valident l'un l'autre | `src/lib/desk/quatre-yeux.ts:50-55` ; `0002_auth.sql:46-48` | `[HYPOTHÈSE]` |
| **X-11** | moyenne | `approvalReason` rend `null` si la politique est désactivée ; la politique est un réglage de `reference` publiable par tout opérateur (S-08) : le contrôle peut être éteint par ceux qu'il contrôle | `src/lib/policy.ts:188` ; `desk/referentiel/actions.ts:372-383` | `[IMPLÉMENTÉ]` (lecture), non exécuté |
| **X-12** | moyenne | Dépôt de pièces : type MIME fourni par le client, extension tirée du nom, pas de contrôle de contenu ni d'antivirus ; lecture desk servie `inline` avec le type déclaré, sans `nosniff` ni CSP, sur l'origine qui héberge aussi le desk ; `Cache-Control: private, max-age=300` sur des pièces d'identité | `src/app/ouvrir-un-compte/actions.ts:124-138` ; `src/app/desk/clients/piece/[fileId]/[kind]/route.ts:18` | `[IMPLÉMENTÉ]` |
| **X-13** | moyenne | Aucun limiteur applicatif d'envoi de code (e-mail, téléphone, WhatsApp) ; message distinguant « adresse inconnue » (énumération) ; création d'utilisateur confirmée par la plateforme pour toute adresse saisie au parcours de création ; bornes éventuelles chez Supabase `[INCONNU]` | `src/app/connexion/actions.ts:29,60` ; `src/lib/auth/email-code.ts:40-43` | `[IMPLÉMENTÉ]` |
| **X-14** | basse | La reprise d'arriéré reconstruit l'URL à partir de `x-forwarded-host` / `host` et y envoie le secret de cron en en-tête | `src/app/desk/bulletins/actions.ts:114-125` | `[HYPOTHÈSE]` (sûr si la plateforme impose l'en-tête) |
| **X-15** | moyenne | Interrupteurs de démonstration à effet financier ou de preuve : `MOBILE_MONEY_PROVIDER=simulee` règle et crédite la provision sans argent réel ; `WHATSAPP_DEMO=1` affiche le code de preuve à l'écran | `src/lib/mobile-money/passerelle.ts:67-72` ; `versement.ts:120-130` ; `src/lib/channels.ts:27` | `[IMPLÉMENTÉ]` ; valeurs en production `[INCONNU]` |
| **X-16** | moyenne | Chaîne d'audit : empreinte non clef, pas d'ancrage hors base, déclencheur sans protection contre `truncate` ni contre le propriétaire de la table ; vérification continue absente ; IP lue dans `x-forwarded-for` | `src/lib/data/supabase.ts:1395-1413` ; `0019_audit.sql:22-30` ; `src/lib/audit.ts:31` | `[PARTIEL]` |
| **X-17** | moyenne | Grand livre d'espèces append-only mais sans clé d'unicité par mouvement : l'idempotence d'un geste du desk n'est pas portée par la base | `0041_client_cash.sql:25-52` ; `src/lib/data/supabase.ts` (`addCash`) | `[HYPOTHÈSE]` |
| **X-18** | basse | `trusted_devices` : toutes les empreintes lisibles par le desk ; compteur d'échecs du code d'appareil mis à jour par lecture puis écriture (course possible entre requêtes parallèles) ; code à 6 chiffres sous HMAC dépendant d'`AUTH_SECRET` | `0026_channels_devices.sql:42` ; `src/lib/auth/devices.ts:192-210` | `[HYPOTHÈSE]` |
| **X-19** | moyenne | La porte laisse passer une requête qui porte un cookie `sb-*` quand la vérification dépasse 4 s ; 34 écrans n'ont **que** la porte (aucune garde de page) ; le `matcher` exclut les chemins finissant par `.js .html .css .svg .png .jpg .ico` | `src/proxy.ts:62-66,90` ; `reference/ecrans.md` | `[HYPOTHÈSE]` (exploitation suppose une lenteur de Supabase) |

---

## 9. Exigences de sécurité pour la refonte `[PROPOSÉ]`

Chaque exigence est **vérifiable** (la dernière colonne dit comment) et renvoie aux constats qu'elle ferme. Elles sont des propositions du rédacteur : l'agence les discute avec la direction et la conformité. Elles ne présupposent aucune technologie.

| Id | Exigence | Ferme | Vérification |
|---|---|---|---|
| **E-01** | **Aucune donnée personnelle ni de conformité dans une table lisible sans authentification** : registre des personnes écartées, brouillons, relevés, instantanés d'historique. La liste des tables et colonnes lisibles par un visiteur est écrite et courte | S-02, X-01, X-02 | Essai en CI, **sans jeton**, qui lit toutes les tables exposées et échoue sur une colonne hors liste blanche |
| **E-02** | **Refus par défaut dans la base** : RLS activée sur 100 % des tables du schéma exposé ; aucune écriture directe d'un client sur une table métier ; les colonnes sensibles (statut KYC, revue, mesure, rôle, palier, plafond, état et signature d'un ordre) ne sont modifiables que par un chemin serveur | S-01, S-05, X-03 | Suite d'essais **contre une vraie base jetable**, avec le jeton d'un client et celui d'un opérateur, pour chaque table sensible (lecture, écriture, colonne) ; un test qui compare la liste des tables à la liste des RLS |
| **E-03** | **Une seule frontière d'autorité** : l'accès aux données se fait avec les droits de l'utilisateur lorsque c'est possible ; si une clef de service subsiste, tout chemin qui l'emploie passe par une couche d'autorisation unique | S-17, S-18, S-19 | Revue d'architecture ; essai qui échoue si un fichier d'actions, une route ou une page n'appelle pas une garde déclarée (liste de refus par défaut) |
| **E-04** | **Second facteur exigé partout où un rôle du desk agit** : pages, actions, routes, exports, base (niveau d'assurance `aal2` lu par les politiques) et stockage ; `DESK_MFA=off` n'existe pas en production | S-09, S-27, X-05 | Essai : un jeton de desk de niveau 1 est refusé par chaque route, action, table et objet ; le démarrage de production échoue si l'interrupteur est présent |
| **E-05** | **Rôles et permissions explicites** (matrice rôle × action) appliqués côté serveur ; les gestes de la direction (politiques, barème, règlement, registre, rôles, commissionnement) refusés à un opérateur même par formulaire construit à la main | S-08, S-22, S-39, X-11 | Essai paramétré sur la matrice, avec un jeton d'opérateur pour chaque action réservée |
| **E-06** | **Second regard réel** : identité technique (identifiant du compte, pas nom d'affichage), non désactivable par ceux qu'il contrôle ; défini pour les gestes d'argent et de KYC (approbation, versement, encaissement, rattachement de virement, règlement, droits de garde, rôles, retrait d'une ligne, commissionnement, adjudication) ; le passage « seul » est interdit, ou dérogation écrite et alertée | S-10, X-10, X-11 | Essai : le même compte, ou un compte du même nom, ne peut ni proposer ni approuver ; alerte si le cas « seul » survient |
| **E-07** | **Secrets** : aucune valeur par défaut en code ; refus de démarrer sans les secrets requis ; un secret par usage ; coffre d'équipe ; inventaire des détenteurs ; **rotation documentée et répétée** (clef de service, secret de signature, secrets de cron et de webhooks) ; la clef de service ne se substitue jamais silencieusement à la clef publique | S-14, S-15, X-07 | Démarrage de production en échec si un secret manque ; analyse de secrets sur le dépôt et l'historique ; exercice de rotation écrit et daté |
| **E-08** | **Aléa et comparaisons cryptographiques** : générateur cryptographique pour tout code, jeton, référence de paiement et identifiant devinable ; comparaisons à temps constant | S-04, S-37 | Règle de lint ou test qui interdit `Math.random` dans les modules d'authentification, de signature, de paiement et d'identifiants |
| **E-09** | **Signature d'acte** : code à usage unique à entropie suffisante, limites par compte et par adresse (essais, durée, renvoi), horodatage fiable, empreinte du document signé, canal, adresse réseau, conservation de la preuve ; valeur probante **validée par la conformité et un juriste** | S-04 | Essais de limites ; pièce de preuve exportable pour un ordre signé ; avis juridique écrit |
| **E-10** | **Webhooks et crons** : signature HMAC vérifiée sur le corps brut avec fenêtre anti-rejeu, comparaison constante, idempotence par identifiant d'événement ; **refus si le secret manque** ; secret distinct par fournisseur | S-03, X-04, X-14 | Essais : sans signature, signature fausse, rejeu et secret absent aboutissent à un refus ; aucun accès au corps avant vérification |
| **E-11** | **Appels sortants** : liste d'adresses autorisées ; blocage des plages privées, locales, de métadonnées et des protocoles non web, **après résolution DNS et à chaque redirection** ; durée et taille bornées ; mêmes règles pour la lecture de lien, l'archivage et les flux | S-23 | Essai d'intégration avec adresses internes et redirections vers elles |
| **E-12** | **Pièces et stockage** : un bucket privé dédié aux pièces d'identité ; validation du contenu (signature de fichier, taille, antivirus) ; nom de fichier généré par le serveur ; accès par lien signé de courte durée ; `nosniff` et CSP `sandbox` ; chiffrement au repos **démontré** (fournisseur ou applicatif) ; **chaque lecture journalisée** ; texte juridique aligné sur la réalité | S-24, S-34, X-12 | Essais de dépôt malveillant ; attestation du fournisseur ; contrôle du journal de lecture ; relecture du texte avec la conformité |
| **E-13** | **En-têtes, cookies et débit** : CSP stricte, HSTS, `frame-ancestors`, `Referrer-Policy`, `nosniff` ; cookies `Secure`, `HttpOnly`, `SameSite` ; durées de session et de réauthentification écrites ; **limiteur de débit à stockage partagé** sur connexion, envoi de code, exports, webhooks ; réponses d'authentification qui ne révèlent pas l'existence d'un compte | S-16, X-13, X-19 | Scan d'en-têtes en CI ; essais de charge sur l'envoi de codes ; essai de message uniforme |
| **E-14** | **Session côté serveur** : expiration d'inactivité et durée maximale imposées par le serveur ; réauthentification forte (second facteur) avant tout geste engageant (signature, mandat, changement de coordonnées bancaires) ; révocation d'appareils effective ; le verrou d'écran n'est pas la seule protection | X-06, X-18 | Essai : une session inactive est refusée par le serveur après le délai ; un cookie rejoué après révocation échoue |
| **E-15** | **Journal d'audit complet et inviolable** : toute écriture métier (décision KYC, publication, génération de document, robots, préparation d'envoi) y passe ; aucune donnée de tiers ni adresse e-mail dans les charges ; ancrage périodique hors base ou stockage non réinscriptible ; vérification **continue** avec alerte ; lecture par rôle | S-20, S-21, X-16 | Essai qui liste les écritures métier sans audit ; contrôle de chaîne planifié ; test de contenu interdit dans les charges |
| **E-16** | **Frontière de ce que la maison reçoit de tiers** : périmètre réservé à la direction, **y compris historiques, instantanés, journaux, exports et sauvegardes** ; jamais de colonne portant cette donnée dans une table lisible par un client ou un visiteur | S-21, X-02 | Essai qui parcourt toutes les tables lisibles par un visiteur et un client ; revue du fichier confidentiel avec la direction |
| **E-17** | **Intégrité de l'argent** : grand livre en ajout seul **avec clé d'idempotence par écriture** ; transactions pour les opérations multi-lignes ; **rapprochement bancaire sur relevé importé**, non déclaré à la main ; réconciliation quotidienne ; séparation des fonds clients (voir 9.2) | S-10, S-26, X-17 | Essais de rejeu et de concurrence ; rapprochement automatisé et alerte d'écart |
| **E-18** | **Chaîne de livraison** : intégration continue obligatoire (typage, lint, tests, audit de dépendances, analyse de secrets, essais RLS) ; préproduction séparée, **données fictives**, accès protégé ; migrations appliquées par un outil, enregistrées, rejouables à vide ; dérive détectée | S-11, S-13, S-28, S-31, X-08 | Pipeline bloquant ; rejeu des migrations sur base vide en CI ; comparaison de schéma entre environnements |
| **E-19** | **Dépendances** : politique de mise à jour, seuil bloquant d'`audit`, inventaire des composants ; plus aucune alerte critique ouverte à la livraison | S-07 | Rapport d'audit propre à chaque version |
| **E-20** | **Sauvegarde et reprise** : sauvegardes automatiques, chiffrées, copie hors du fournisseur de base, **restauration à date essayée** à intervalle fixe ; RPO et RTO écrits | S-12 | Procès-verbal d'essai de restauration |
| **E-21** | **Conservation, effacement, accès** : calendrier par catégorie (identité, pièces, ordres, journaux, courriels) approuvé par la conformité ; purge ou archivage **automatiques** ; procédure d'accès, de rectification et d'effacement d'une personne ; inventaire des sous-traitants et des transferts (hébergeur, e-mail, WhatsApp, IA, criblage) | S-33, S-35 | Registre des traitements ; essai de bout en bout d'une demande d'effacement ; contrats de sous-traitance |
| **E-22** | **Supervision et incident** : suivi d'erreurs, sondes externes, alertes sur crons manqués, échecs de connexion en rafale, refus de webhook, anomalies de rôle ; plan de réponse à incident et de notification | S-30, S-32 | Exercice d'incident ; tableau des alertes |
| **E-23** | **Aucun mode démonstration atteignable en production** : les connexions de démonstration, la passerelle simulée, l'affichage de codes de preuve et les chemins « test » n'existent que dans un artefact distinct, jamais activables par une variable de production | S-28, S-32, X-08, X-15 | Le binaire de production ne contient pas ces modules ; essai de démarrage avec variables erronées |
| **E-24** | **Hygiène du dépôt** : aucun journal ni sortie de travail suivi ; documentation interne diffusable relue (identifiants de projets, noms) ; notes de travail de l'assistant hors de l'application | S-36, S-38 | Analyse du dépôt et de son historique avant remise |

### 9.1 Mappage des constats vers les exigences

| Exigence | S |
|---|---|
| E-01 | S-02 |
| E-02 | S-01, S-05, S-06 |
| E-03 | S-17, S-18, S-19 |
| E-04 | S-09, S-27 |
| E-05 | S-08, S-22, S-39 |
| E-06 | S-10 |
| E-07 | S-14, S-15 |
| E-08 | S-04, S-37 |
| E-09 | S-04 |
| E-10 | S-03 |
| E-11 | S-23 |
| E-12 | S-24, S-34 |
| E-13 | S-16 |
| E-14 | (X-06, X-18) |
| E-15 | S-20, S-21 |
| E-16 | S-21 |
| E-17 | S-26 |
| E-18 | S-06, S-11, S-13, S-25, S-28, S-29, S-31 |
| E-19 | S-07 |
| E-20 | S-12 |
| E-21 | S-33, S-35 |
| E-22 | S-30, S-32 |
| E-23 | S-28, S-32 |
| E-24 | S-36, S-38 |

Tous les constats S-01 à S-39 sont fermés par au moins une exigence : S-06 par E-02 et E-18 (essais de RLS contre une vraie base) ; S-29 par E-18 (couverture et essais de la porte d'authentification) ; S-25 par E-18 (migrations enregistrées, état connu).

### 9.2 Ce qu'exige un régulateur de marchés financiers (à instruire avec la conformité)

> Aucun texte de loi ni de règlement n'est cité ici : **le dépôt n'en contient pas qui soit établi par une lecture** et le rédacteur n'affirme aucune disposition précise. Le dépôt dit seulement que la maison est une société de bourse agréée par la **COSUMAF** (`src/data/docs/aide.ts:140`) et que la nature et l'état de l'agrément sont `[INCONNU]` (`docs/transmission/cible/cahier.md:19`). **Renvoi à la conformité pour le détail de chaque obligation, sa durée et sa forme.**

| Thème que tout régulateur de marché attend | État actuel (preuve) | Exigence de la refonte | Renvoi |
|---|---|---|---|
| **Traçabilité des ordres et des décisions** : qui a pris l'ordre, quand, par quel canal, sous quelle signature, avec quelles modifications et annulations | Partielle : ordre signé audité (`intent.sign`), transitions auditées ; décisions KYC hors chaîne ; ordres sans version (S-20) | E-09, E-15 ; horodatage fiable ; copie opposable | Conformité |
| **Conservation des enregistrements** (durée, forme, lisibilité, inaltérabilité) | Les textes disent 10 ans pour l'identification et les ordres, 13 mois pour les gestes ; aucune durée codée hors purge des gestes ; aucune sauvegarde restaurable (S-12, S-33) | E-15, E-20, E-21 ; durées fixées par la conformité | Conformité, juriste |
| **Séparation des fonds et des titres des clients** | Les espèces des clients vivent dans un grand livre applicatif (`client_cash`) ; la dépositaire et le teneur de compte tiennent les titres ; aucun rapprochement bancaire automatique (DM-13, DM-38) ; les coordonnées de règlement sont éditables dans l'application (S-08) | E-05, E-06, E-17 ; comptes distincts, rapprochement journalier | Conformité, direction |
| **Lutte contre le blanchiment et le financement du terrorisme** : identification, criblage sanctions et PPE, revue périodique, déclaration de soupçon, confidentialité de l'alerte | Criblage : attestation manuelle, pré-criblage optionnel ; **listes officielles non câblées** ; vérification d'identité automatique absente ; `nextReviewOn` stocké sans revue automatique ; aucune production de déclaration de soupçon ; **registre des personnes écartées lisible publiquement** (services C-08, D-07 ; S-02) | E-01, E-06, E-12 ; câblage du criblage ; revue périodique ; registre en périmètre fermé | Conformité (responsable LCB-FT) |
| **Gouvernance et séparation des tâches** | Quatre yeux partiel (S-10) ; rôles à deux niveaux | E-05, E-06 | Direction |
| **Protection des données personnelles** (accès, rectification, effacement, sous-traitants, transferts) | Aucune procédure écrite ; sous-traitants non inventoriés (S-33, S-35) | E-21 | Conformité, juriste |
| **Continuité et reprise** | Aucune cible, région unique (`D-33`) | E-20, E-22 | Exploitation |
| **Intégrité de l'information publiée** (cours, indices, notes) | Publications sans audit structuré ni second regard (DK-39) ; données de marché relues par une personne | E-15 ; second regard sur les publications | Direction |
| **Accès de l'autorité de contrôle** | Aucun export dédié trouvé | Journal et conservation exportables | Conformité |

---

## 10. Ce qui n'a pas été vérifié

1. **La production n'a pas été lue** : ni la base, ni les politiques réellement posées (RLS posée à la main possible, `D-05`), ni les réglages de Supabase Auth (durée du jeton, bornes de débit sur l'envoi de code, fournisseur d'e-mail et de SMS, facteurs MFA autorisés), ni les variables d'environnement réelles de Vercel (présence de `CRON_SECRET`, `AUTH_SECRET`, `DESK_MFA`, `GUICHET_ESSAI`, `MOBILE_MONEY_PROVIDER`, `WHATSAPP_DEMO`), ni la protection d'accès des déploiements de prévisualisation, ni l'abonnement Supabase et ses sauvegardes `[INCONNU]`.
2. **Aucun essai d'exploitation n'a été fait** : S-01, S-02, S-05, S-08, S-09, S-18, X-01, X-02, X-03, X-04, X-05 sont des **lectures** ; aucune requête réelle ne les a exercés. Leur exploitabilité est `[HYPOTHÈSE]` jusqu'à essai sur une **base jetable rejouant les migrations** (ce que le dépôt ne permet pas encore, S-06, S-11).
3. **Aucun test de la suite n'a été lancé** (lecture seule) ; la suite lit des textes de sources et non des comportements (`D-26`).
4. **Le comportement de Next.js sur les actions serveur exportées sans garde** (S-18) n'est pas établi : à confirmer par un essai d'intégration qui énumère les actions réellement exposées.
5. **La valeur réelle de `commission_pct` dans `offers` et `offer_versions`** et le contenu des anciens instantanés (X-02) n'ont pas été lus, par consigne ; **à rapprocher du fichier séparé confidentiel** par la direction.
6. **Le chiffrement au repos** de la base et du stockage, annoncé par la documentation, est une propriété du fournisseur : non vérifiée.
7. **Les attributs réels des cookies de session Supabase** (`HttpOnly`, `Secure`, `SameSite`), les durées de session et la révocation sont ceux de la bibliothèque et du projet : non lus.
8. **La force du TOTP** (limites d'essais, fenêtre, enrôlement d'un second facteur depuis une session de niveau 1 quand un facteur existe déjà) dépend de Supabase : non établie.
9. **L'exposition à des messages WhatsApp forgés** suppose que l'URL du webhook soit connue et que les numéros du personnel ou les expéditeurs de confiance soient devinables : non évalué.
10. **Les sous-traitants et les contrats** (hébergement, e-mail, WhatsApp, IA, criblage), **la désignation d'un responsable de la protection des données**, **la procédure de réponse à incident** : aucun document dans le dépôt ; `[INCONNU]`.
11. **L'exposition des fichiers non lus** : l'ensemble des 263 actions n'a pas été relu une à une ; les gardes viennent des fiches du lot 2 et du générateur de référence, qui lit « au niveau du fichier ». Les composants clients ne sont pas lus. `scripts/` (368 fichiers) n'a pas été examiné pour des usages de clefs.
12. **Les questions de conformité** (valeur probante du code de signature, durée de conservation, nature de l'agrément, déclaration de soupçon, accès de tout client connecté à la place de marché, DM-09) sont des questions, non des constats : elles attendent la conformité.
13. **Le contenu de `dev.log`, de `.sorties/` et de l'historique Git** (75 Mo) n'a pas été relu pour des secrets : seul un balayage par motifs a été fait par la fiche `D-08` / `D-11`.
