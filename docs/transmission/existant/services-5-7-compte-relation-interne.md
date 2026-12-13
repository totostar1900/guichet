# Catalogue des services : natures 5, 6 et 7 (compte et conformité, relation, interne)

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code (lecteur en lecture seule, aucune donnée de client lue), puis recoupé en partie par l'auteur du dossier : voir [`services.md`](services.md), section « Recoupements ». Une fiche non recoupée est une **lecture**, pas une preuve : le fichier cité fait foi.
>
> Les colonnes « Conformité » ne contiennent que des **questions** : rien n'est qualifié en droit. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à la [synthèse](services.md).

Lecture seule du dépôt `/home/user/guichet`, état du 13 déc. 2026. Aucune donnée de production consultée, aucune valeur de clef citée.
Étiquettes : [IMPLÉMENTÉ] [PARTIEL] [SIMULÉ] [HYPOTHÈSE] [INCONNU]. Les colonnes « Point pour la conformité » ne contiennent que des QUESTIONS. Rien n'est qualifié en droit.
Distinction faite entre ce que le code fait (cité par fichier) et ce que disent ses commentaires ou les textes juridiques (signalé « le texte dit »).
Le commissionnement existe, voir fichier séparé confidentiel (aucun taux ni règle ici).

Conventions : chemins relatifs à `/home/user/guichet/`. Modes : mode Supabase, ou mode « dev » (cookie signé `guichet_dev_session`, repository mémoire) quand `NEXT_PUBLIC_SUPABASE_URL` est absent ou `estEssai()` (`src/lib/auth/index.ts`, `src/lib/auth/dev.ts`).

---

## NATURE 5 : COMPTE ET CONFORMITÉ

### C-01 Création de compte
- Fait : ouvre un profil client à partir d'une adresse e-mail (ou d'un téléphone) vérifiée par code, sans mot de passe.
- Écrans : `/connexion`, `/connexion/creer`. Actions : `src/app/connexion/creer/actions.ts`; `src/app/connexion/actions.ts` (`sendCode`, `verifyCode`, `sendPhoneCode`, `verifyPhoneCode`).
- Accès : public. Exécute : plateforme seule (Supabase Auth + lettre Resend).
- Cycle de vie : profil créé au premier code valide, rôle `client`, palier selon le dossier ; pas d'état propre (`src/lib/auth/index.ts`, `getSession`).
- Tables : `profiles` (0002_auth.sql), `auth.users` (Supabase).
- Intégrations : e-mail via Resend [IMPLÉMENTÉ] (repli : lien Supabase si pas d'expéditeur propre, `src/lib/auth/email-code.ts`) ; téléphone par Supabase phone OTP seulement si `PHONE_OTP_ENABLED=1` [PARTIEL] (état de production [INCONNU]).
- Certitude : [IMPLÉMENTÉ]. Preuve : `src/app/connexion/actions.ts`, `src/lib/auth/email-code.ts`.
- Conformité : la création de compte avant tout dossier KYC est-elle acceptable pour le régulateur ? Quelles données sont déjà collectées à ce stade ?

### C-02 Connexion par code
- Fait : code à 6 chiffres envoyé par e-mail (ou téléphone), session minée ensuite par `mintSession` (generateLink admin + verifyOtp).
- Écrans : `/connexion`. Actions : `sendCode`, `verifyCode`, `logout`, `logoutEverywhere`, `logoutVersLaPorte` (`src/app/connexion/actions.ts`) ; route `src/app/auth/session/route.ts`.
- Accès : public. Exécute : plateforme + Resend.
- Cycle : code envoyé → vérifié → session ; aucune garde sur ces actions (elles sont publiques par nature).
- Tables : `auth.users`, `profiles`.
- Mode dev : `devLogin` / `devLoginGestionnaire` créent une session (y compris `responsable`) sans code ; ne doivent jamais être atteignables en production (`authMode` dépend des variables d'environnement) [HYPOTHÈSE sur la sûreté en production].
- Certitude : [IMPLÉMENTÉ]. Preuve : `src/lib/auth/{index,email-code,dev}.ts`.
- Conformité : durée de conservation des journaux de connexion ? Garde-fous contre l'activation accidentelle du mode dev en production ?

### C-03 Appareils de confiance, code du compte, verrou, passkey
- Fait : un appareil reconnu se rouvre par code personnel (6 chiffres, `FORME_DU_CODE`) ; verrou après 5 min d'inactivité ; 5 codes faux effacent le code / oublient l'appareil.
- Écrans : `/verrou`, `/moi/securite` (à confirmer en lecture détaillée [HYPOTHÈSE]). Actions : `pinLogin` (`src/app/connexion/actions.ts`), `src/app/verrou/actions.ts`, `src/lib/verrou.ts`, `src/lib/auth/devices.ts`.
- Accès : connecté. Exécute : plateforme seule.
- Cycle : appareil kind `pin` (HMAC jeton+code ; 5 échecs, oubli), `passkey` (WebAuthn : entrées de connexion retirées le 20 nov. 2026, code d'enregistrement conservé), `code` (code du compte).
- Tables : `trusted_devices`, `profiles`.
- Certitude : [IMPLÉMENTÉ] pour pin/code ; [PARTIEL] pour passkey (connexion retirée, enregistrement restant : `src/lib/auth/devices.ts`). Divergence : un commentaire de `devices.ts` parle d'un code à quatre chiffres, `src/lib/verrou.ts` fixe 6 (`CHIFFRES_DU_CODE = 6`) ; le code fait foi.
- Conformité : le code du compte tient-il lieu de second facteur pour les clients ? Qui décide du niveau d'authentification exigé pour signer un ordre ?

### C-04 Second facteur du desk (TOTP)
- Fait : le personnel desk/direction enrôle puis présente un TOTP (Supabase) ; exigé par `requireDesk` sauf `DESK_MFA=off`.
- Écrans : `/connexion/mfa`. Actions : `src/app/connexion/mfa/actions.ts` (`startEnrol`, `verifyEnrol`, `verifyMfa`, `markMfaEnrolled`, audit `mfa.enrol`).
- Accès : desk, direction. Exécute : plateforme. Réinitialisation d'un second facteur : à la main via le tableau de bord Supabase [HYPOTHÈSE, aucune action de réinitialisation trouvée].
- Tables : `auth.mfa_factors` (Supabase), `profiles`.
- Certitude : [IMPLÉMENTÉ]. Preuve : `src/lib/auth/index.ts` (`requireDesk`).
- Conformité : la variable `DESK_MFA=off` est-elle bloquée en production ?

### C-05 Preuve de canal (téléphone / e-mail)
- Fait : code à 6 chiffres, 10 min, 5 essais, HMAC avec `AUTH_SECRET`, envoyé par WhatsApp ou par OTP téléphonique Supabase ; un numéro = un compte.
- Actions : `src/lib/channels.ts` ; `sendPhoneProof` / `checkPhoneProof` (`src/app/offres/[id]/actions.ts`) ; `guestSendEmailCode` / `guestVerifyEmailCode` (même fichier).
- Accès : public / connecté. Exécute : plateforme + Meta WhatsApp Cloud API ou Twilio via Supabase.
- Certitude : [PARTIEL]. Manque : WhatsApp non posé en production à la date du 9 oct. 2026 selon un commentaire (`src/lib/kyc/canal.ts`), état actuel [INCONNU] ; le code de démonstration est affiché hors production seulement (`src/lib/channels.ts`).
- Tables : `profiles` (colonnes de preuve de canal).
- Conformité : quelle preuve de possession d'un numéro est suffisante pour l'identification ?

### C-06 Ouverture de compte et dossier KYC (5 étapes, 4 types de client)
- Fait : le client remplit identité, personnes liées, pièces, profil de fonds et consentements, puis soumet ; types : particulier, entreprise, groupement, institution.
- Écrans : `/ouvrir-un-compte`. Actions (`src/app/ouvrir-un-compte/actions.ts`) : `setKindAction`, `saveIdentityAction`, `addPersonAction`, `removePersonAction`, `uploadDocAction`, `removeDocAction`, `saveFundsProfileAction`, `saveConsentsAction`, `sendConventionCodeAction`, `verifyConventionCodeAction`, `submitFileAction`.
- Accès : connecté. Exécute : le client ; l'équipe prend la suite en C-08.
- Cycle (`src/lib/domain/kyc.ts`, libellés `STATUS_LABEL` dans `src/lib/kyc/checklist.ts`) : `brouillon → soumis → en_revue → complements → approuve | refuse`, puis `en_cloture → clos`.
- Tables : `client_files` (0006_kyc.sql), `profiles`, bucket Storage « sources » (clé `kyc/<userId>/…`, via `saveSource`, `src/lib/intake/storage.ts`) ; le bucket `kyc` créé par la migration 0006 n'est pas celui qu'utilise le code.
- Intégrations : vérification d'identité automatique ABSENTE (Smile ID figure seulement dans les « Prochaines étapes » du README) ; le selfie n'est qu'une pièce déposée.
- Certitude : [IMPLÉMENTÉ] pour la collecte ; [PARTIEL] pour la vérification (aucun fournisseur). Divergence : le README dit que la soumission est bloquée tant que le dossier n'est pas complet ; le code ne bloque que sur nom, téléphone ou e-mail, source des fonds, questionnaire investisseur, consentement données (`missingForSubmission`, `src/lib/kyc/checklist.ts`), les pièces étant demandées après soumission en compléments.
- Voir l'ANNEXE KYC pour les champs.
- Conformité : le niveau de collecte avant soumission suffit-il ? Qui valide, avec quels contrôles réellement codés ? Hébergement des pièces ?

### C-07 Pièces justificatives et adresse à l'étranger
- Fait : dépôt de pièces par type de client (liste `requiredDocs`) ; indicateur `residentAbroad` et justificatif de domicile.
- Actions : `uploadDocAction`, `removeDocAction` ; lecture desk : route `src/app/desk/clients/piece/[fileId]/[kind]/route.ts`.
- Accès : connecté (dépôt) ; desk (lecture). Exécute : client + équipe (case `verified` cochée à la main).
- Tables : `client_files` (JSON des pièces), bucket « sources ».
- Certitude : [PARTIEL]. Manque : contrôle de format uniquement, aucune extraction OCR ni vérification automatique d'authenticité des pièces ; la lecture d'une pièce par le desk n'est pas journalisée (route `piece/...`) ; le texte (conditions-générales art. 14.7) dit que les pièces sont conservées « de façon chiffrée », le code envoie les octets bruts au Storage (chiffrement applicatif absent ; chiffrement au repos de la plateforme [INCONNU]).
- Conformité : chiffrement, accès et journal de lecture des pièces d'identité ? Durée de conservation ?

### C-08 Revue du dossier par le desk
- Fait : le desk examine le dossier, atteste le criblage (listes sanctions/PPE), fixe le risque, demande des compléments, approuve ou refuse, saisit le numéro de sous-compte SVT.
- Écrans : `/desk/clients` (Dossiers, fiche). Actions : `src/app/desk/clients/actions.ts` (`reviewAction` et voisines), `src/lib/kyc/{screening,queue,notify}.ts`.
- Accès : desk (opérateur ou responsable). Exécute : Purpose Capital, opérateur desk à l'étape revue ; saisie du sous-compte SVT à la main.
- Cycle : voir C-06 ; `soumis → en_revue → complements ↔ en_revue → approuve | refuse`. Compte actif (palier 2) seulement si statut `approuve` ET `review.custodianAccount` saisi ET convention à jour (`getSession`, `src/lib/auth/index.ts`).
- Contrôles réellement codés : attestation manuelle du criblage obligatoire avant approbation (`screening.attestedAt` requis, refus si `outcome === "confirme"`, note de risque exigée) ; pré-criblage automatique OpenSanctions optionnel (`src/lib/kyc/screening.ts`, seuil 0,7, indices seulement, `provider: "none"` si clef absente) ; liens manuels vers listes ONU/UE/OFAC (`MANUAL_LISTS`) ; contrôles automatiques : majorité, validité de la pièce, complétude, PPE déclaré, RIB présent ; correspondance avec le registre des personnes écartées : note ≥ 20 caractères pour passer outre (`registre.passe_outre`, audit).
- Périodicité de revue : `REVIEW_YEARS` faible 5 / moyen 3 / élevé 1, `nextReviewOn` stocké ; aucun job de revue automatique trouvé.
- Tables : `client_files`, `events`, `audit` (seulement pour le passage outre registre), `reference` kind `ecarte` (lecture).
- Intégrations : OpenSanctions [PARTIEL] (clef en production [INCONNU]) ; listes de sanctions officielles ABSENTES (liens manuels) ; vérification d'identité ABSENTE.
- Certitude : [PARTIEL]. Manque : décision d'approbation/refus/compléments écrite dans `events` mais pas dans la chaîne `audit` (CLAUDE.md dit que toute écriture métier passe par `audit()`) ; pas de « quatre yeux » sur l'approbation (le même opérateur peut attester et approuver) ; le refus ne demande ni motif ni risque. Preuve : `src/app/desk/clients/actions.ts`.
- Conformité : qui valide un dossier à risque élevé ou PPE ? Le criblage est-il fait sur toutes les parties liées ? Les listes sont-elles câblées ou consultées à la main ? Où se déclare un soupçon ? Combien de temps conserver la trace de la décision ?

### C-09 Convention de compte et acceptation par code
- Fait : le client accepte la convention en entrant un code reçu sur le canal prouvé ; un PDF signé est généré et archivé.
- Actions : `sendConventionCodeAction`, `verifyConventionCodeAction` (`src/app/ouvrir-un-compte/actions.ts`), `acceptTerms` (`src/app/moi/actions.ts`), `src/lib/signature/code.ts`, `generateKycDocument("convention")` (`src/lib/documents/generate.ts`).
- Accès : connecté. Exécute : plateforme.
- Cycle : code créé → envoyé → vérifié (10 min, 5 essais, 45 s entre deux envois) ; version `CONVENTION_VERSION = "2026-11-20"` (`src/data/legal.ts`) ; un changement de version redemande l'acceptation.
- Tables : `client_files` (consents : `conventionAt`, `conventionMethod`, `conventionVersion`, `conventionTo`), `documents`.
- Certitude : [IMPLÉMENTÉ] au sens technique. Faits : empreinte du code salée avec `AUTH_SECRET ?? "guichet"` (`src/lib/signature/code.ts`), code tiré avec `Math.random` (non cryptographique), aucun fournisseur de signature électronique.
- Conformité : quelle valeur probante pour une acceptation par code ? Le tirage `Math.random` et le sel de repli sont-ils acceptables ? Durée de conservation des preuves ?

### C-10 Mandat de prélèvement
- Fait : signature par code puis dépôt d'une copie signée à la main, vérifiée par le desk.
- Écrans : `/moi/prelevements`. Actions : `src/app/moi/prelevements/actions.ts` ; domaine `src/lib/domain/mandat.ts`.
- Accès : connecté ; desk pour vérifier. Exécute : client + équipe (vérification manuelle) ; banque (non câblée).
- Cycle (`etapeDuMandat`) : `a_signer → copie_attendue → en_verification → copie_refusee → actif`.
- Tables : `direct_debit_mandates`, `debit_batches`, `debit_draws` (ces trois tables sans RLS dans les migrations, selon `docs/transmission/README.md`).
- Certitude : [PARTIEL]. Manque : aucune transmission automatique à une banque ; états de débit tenus à la main ; absence de RLS sur les tables.
- Conformité : le mandat de prélèvement a-t-il un fondement bancaire convenu ? Qui conserve l'original ?

### C-11 Documents, relevés, attestations, avis d'opéré
- Fait : génère des PDF (19 types `DocumentType`), les numérote et les met à disposition du client.
- Écrans : `/moi/documents`, `/desk/documents`. Actions : `statementAction` (`src/app/moi/actions.ts`), `src/lib/documents/{generate,registry,numbering,acces}.ts` (`@react-pdf/renderer`).
- Accès : connecté (ses documents), desk (tous). Règle `peutLireLeDocument` : propriétaire ou desk ; `dossier_svt` et `bordereau` jamais côté client.
- Cycle : `DocumentStatus` genere → envoye → signe. Deux références : côté client sans rang ; numéro de registre `PC-<PREFIXE>-<année>-<n>` côté desk.
- Tables : `documents`.
- Frais : une seule ligne « frais totaux » côté client, sans décomposition (CLAUDE.md, `src/lib/domain/frais.ts`).
- Certitude : [IMPLÉMENTÉ]. Preuve : `src/lib/documents/generate.ts`.
- Conformité : durée de conservation des documents émis ? Les relevés ont-ils une valeur réglementaire reconnue ?

### C-12 Comptes à plusieurs mains
- Fait : accès nommés pour comptes de personnes morales et indivisions, liés à un canal (téléphone ou e-mail) ; le premier login lie l'identifiant.
- Écrans : fiche client desk ; Actions : `src/app/desk/clients/acces-actions.ts` ; domaine `src/lib/domain/acces-nomme.ts` ; `getSession` fait basculer `s.userId` vers le compte.
- Accès : desk (création), connecté (usage). Rôles : représentant, cotitulaire (le bénéficiaire effectif n'agit pas) ; plafond par ordre `plafondParOrdre` ; plafond d'indivision 25 M FCFA (`INDIVISION_CEILING`) ; causes de retrait en liste fermée (une cause « vérification » n'est jamais dite à la personne). Procuration retirée le 10 oct. 2026.
- Tables : `acces_compte`, `client_files`.
- Certitude : [IMPLÉMENTÉ]. Preuve : `src/lib/domain/acces-nomme.ts`.
- Conformité : les personnes ayant un accès nommé sont-elles identifiées et criblées au même niveau que le titulaire ? Qui conserve la preuve du pouvoir ?

### C-13 Mesures sur un compte
- Fait : le desk pose une mesure (aucune, prépaiement, fermeture seule, suspendu), durée par défaut 90 jours, motifs en liste fermée ; un motif « vérification » n'a aucun texte côté client.
- Actions : `poserMesureAction` (`src/app/desk/clients/mesure-actions.ts`, responsable + quatre yeux) ; `garde()` (`src/lib/garde.ts`) contrôle avant les gestes engageants ; domaine `src/lib/domain/mesure.ts`.
- Accès : direction (pose), système (application). Tables : `profiles.mesure*`.
- Certitude : [IMPLÉMENTÉ]. [HYPOTHÈSE] à vérifier en base : la politique RLS de mise à jour de `profiles` (0002_auth.sql:46) ne fige que `role`, donc un client pourrait modifier ses propres colonnes `tier`, `mesure*`, preuves de canal par l'API publique ; la lecture de sa propre ligne expose `mesure_motif` alors que l'écran le cache.
- Conformité : le silence sur le motif « vérification » est-il maîtrisé de bout en bout (lecture directe de la ligne) ? Une mesure peut-elle être levée par le client lui-même ?

### C-14 Espace gestionnaire
- Fait : un gestionnaire invité par la direction consulte son espace.
- Écrans : `/gestion` ; invitation et retrait côté direction : `/desk/gestionnaires` (`inviterUnGestionnaire`, `retirerUnAcces`) ; domaine `src/lib/domain/gestionnaire-acces.ts`.
- Accès : gestionnaire (via `requireGestionnaire`), direction (gestion des accès).
- Certitude : [HYPOTHÈSE] sur le détail du contenu : fichiers `src/app/gestion/*` non relus en détail ; existence et gardes établies. Ce que la maison reçoit d'un gestionnaire n'est pas décrit ici (fichier séparé confidentiel).
- Conformité : quelles données de clients un gestionnaire peut-il voir ? Contrat de traitement ?

### C-15 Profil, identité, coordonnées, préférences, consentements
- Fait : le client modifie ses coordonnées et préférences, donne ou retire des consentements.
- Écrans : `/moi`, `/parametres`. Actions : `contactAction`, `identityAction`, `consentAction`, `prefsAction` (`src/app/moi/actions.ts`) ; journal des gestes : `noter()` (`src/lib/journal.ts`).
- Accès : connecté. Tables : `profiles`, `client_files`, `client_actions`.
- Certitude : [IMPLÉMENTÉ].
- Conformité : le changement d'identité après approbation relance-t-il une revue ? Qui voit l'historique ?

### C-16 Textes juridiques et versions
- Fait : conditions générales, convention, mentions, données, réclamations, avec numéro de version ; `LEGAL_VERSION = "2026-11-20"`.
- Écrans : `/info/*`. Fichiers : `src/data/legal.ts`, `src/data/conditions-generales.ts`.
- Accès : public. Certitude : [IMPLÉMENTÉ]. Les textes disent : conservation 10 ans après la fin de la relation, journal des gestes 13 mois (art. 14.5), pièces chiffrées (14.7). Seule la purge des gestes est codée (voir C-18).
- Conformité : qui rédige et valide les textes ? Quelle version était signée par quel client (conservée dans `conventionVersion`) ?

### C-17 Clôture du compte
- Fait : un compte passe `en_cloture` puis `clos` ; les confirmations sont marquées à la main côté desk.
- Écrans : fiche client desk. Actions : `src/app/desk/clients/acts-actions.ts` (champs `acts.closure`). Tables : `client_files`.
- Certitude : [PARTIEL]. Manque : aucun transfert automatique des titres ni des espèces ; confirmations saisies à la main.
- Conformité : quel est le délai de conservation après clôture ?

### C-18 Données personnelles : accès, effacement, archivage
- Fait : aucune action applicative d'effacement ou d'archivage ; la documentation de support dit « Un client demande à être oublié → le responsable archive » (`src/data/docs/support.ts`, page datée du 19 nov. 2026).
- Seul code de purge : cron `/api/cron/purge-gestes` (mensuel, journal `client_actions`, 13 mois ; premières suppressions pas avant nov. 2027).
- Certitude : [SIMULÉ] au sens « saisie à la main » pour l'archivage ; [INCONNU] pour toute purge des données d'identité. Aucun code de purge KYC trouvé.
- Conformité : durée et mécanisme de conservation/effacement ? Réponse aux demandes d'accès ?

---

## NATURE 6 : RELATION

### R-01 Messages et contact
- Fait : formulaire de contact et messages entrants versés dans la boîte desk « Messages », avec réponse depuis l'écran.
- Écrans : `/contact`, `/desk/messages`. Actions : `src/app/desk/messages/actions.ts` (épingler, signaler, étiqueter, traiter, rouvrir, transférer, classer) ; `ingestSource` / `ingererCourriel`.
- Accès : public (dépôt), desk (traitement). Exécute : équipe Purpose Capital.
- Tables : `messages`, `events`, `sources`. Certitude : [IMPLÉMENTÉ] sur les grandes lignes ; [HYPOTHÈSE] sur le détail des états (fichier relu partiellement).

### R-02 Réclamations
- Fait : le client prépare puis dépose une réclamation, signée par code WhatsApp ou par une case « session e-mail » (`signedBy` conserve les 4 derniers chiffres du code).
- Écrans : `/moi/reclamation`. Actions : `complaintPrepareAction`, `complaintDepositAction` (`src/app/moi/reclamation/actions.ts`).
- Accès : connecté. Exécute : client puis équipe. Tables : `complaints` [HYPOTHÈSE sur le nom exact].
- Certitude : [PARTIEL]. Manque : aucun suivi de délai de réponse codé que j'aie relevé [INCONNU].
- Conformité : délais de traitement, registre des réclamations, transmission à l'autorité ?

### R-03 Notifications
- Fait : envoi par e-mail (Resend), WhatsApp (Cloud API) et notifications navigateur (VAPID) ; sans clefs, la ligne passe `skipped` ; `NOTIFY_DEMO=1` simule.
- Fichiers : `src/lib/notify/{providers,dispatch,consent,destinataire,compose,broadcast,push}.ts`. Pages d'état : `src/lib/statuts.ts`.
- Accès : plateforme. Cycle : demandée → envoyée | skipped.
- Tables : `notifications` [HYPOTHÈSE nom], `push_subscriptions` [HYPOTHÈSE].
- Certitude : [IMPLÉMENTÉ] pour l'e-mail ; [PARTIEL] pour WhatsApp (clefs de production [INCONNU]) ; SMS absent.
- Conformité : base légale des messages ? Conservation du journal d'envoi ?

### R-04 Relances des procédures
- Fait : une voix par client, sujets convention, compléments, signature, contre-proposition, mandat ; le compteur n'avance que si un message est réellement parti.
- Fichiers : `src/lib/relances/tour.ts` ; cron `/api/cron/relances` à 09:20 UTC ; politique dans `reference` (desk › Référentiel › Rappels des procédures). Certitude : [IMPLÉMENTÉ].

### R-05 Robot WhatsApp
- Fait : répond aux messages entrants, peut créer des intentions (appétit, info, rappel) ou passer la main à un conseiller.
- Fichiers : `src/lib/bot/reply.ts` (`answerInbound`), `src/app/api/whatsapp/webhook/route.ts`, banc d'essai `/desk/robot` (`testBotAction`) ; `BOT_ENABLED=0` l'arrête.
- Exécute : Anthropic (modèle « claude-opus-5 » dans le code), reçoit offres, intentions, positions, nom du client.
- Certitude : [PARTIEL]. Défauts relevés : la requête POST du webhook ne vérifie pas `X-Hub-Signature-256` (seule la poignée de main GET utilise `WHATSAPP_VERIFY_TOKEN`) ; un expéditeur forgé pourrait piloter le robot, le STOP/START et l'ingestion de médias vers « À valider » ; une regex `/[^d]/g` (barre oblique inverse manquante) dans `handleInbound` empêche l'appariement des numéros du personnel à cet endroit.
- Conformité : le transfert de données du client vers un sous-traitant d'IA est-il couvert ? Journal des échanges ?

### R-06 Courriel entrant
- Fait : routes `/api/inbound/email` (Bearer `INBOUND_SECRET`, comparaison non à temps constant) et `/api/inbound/resend` (signature Svix vérifiée, `src/lib/intake/webhook-resend.ts`) ; versent dans Messages et « À valider ».
- Certitude : [IMPLÉMENTÉ].

### R-07 Désabonnement et consentements promotionnels
- Fait : kinds promotionnels (`offer_published`, `opportunity`, `digest`) exigent un opt-in par canal ; les messages de service non ; lien `optOutUrl` (`/ne-plus-recevoir`) ; mots-clés WhatsApp STOP/START.
- Fichiers : `src/lib/notify/consent.ts`. Certitude : [IMPLÉMENTÉ].

### R-08 Langues
- Fait : interface en français, dictionnaire anglais présent (`src/i18n`) [HYPOTHÈSE sur l'étendue, non relu].
- Certitude : [HYPOTHÈSE] : le dictionnaire anglais existe (`src/i18n/core.ts`, fichiers `src/i18n/en-*.ts`) ; son étendue n'a pas été mesurée dans ce relevé. Voir aussi la fiche E-01 pour les textes sans anglais.

### R-09 Support et guide
- Fait : pages de documentation (`src/data/docs/support.ts` et voisines), datées par `checkedOn`. Certitude : [IMPLÉMENTÉ].

### R-10 Statuts d'accueil (renvoi)
- Fait : desk › Statuts (« ronds » de la page d'accueil, 8 lignes max) ; `reference` kinds `statut` / `statut-message`, audit `statut.ajoute/retire` (`src/app/desk/statuts/actions.ts`). Certitude : [IMPLÉMENTÉ].

---

## NATURE 7 : INTERNE (regroupé par fonction)

Chaque fonction : écrans sous `/desk` (liste complète en couverture ci-dessous), rôles opérateur / responsable, journal. Colonne « à la main / en base » dit ce qui reste hors application.

### D-01 Accès, rôles, équipe, second facteur
- Rôles `client | desk | responsable` ; `requireDesk` (TOTP), `requireResponsable`, `requireGestionnaire` (`src/lib/auth/index.ts`). Écran `/desk/equipe` (`src/app/desk/equipe/actions.ts`).
- À la main / en base : le premier responsable vient de `DESK_EMAILS` ; une promotion ou un retrait de rôle peut se faire par SQL (`update profiles set role`) ou depuis le tableau de bord Supabase [HYPOTHÈSE]. [IMPLÉMENTÉ] pour la garde ; [PARTIEL] pour la gestion complète du cycle de vie des comptes de l'équipe.
- Conformité : politique de départ des collaborateurs, revue périodique des droits ?

### D-02 Approbations « quatre yeux » et fenêtre déléguée
- `src/lib/desk/quatre-yeux.ts` compare des PERSONNES (par nom), pas des rôles ; si aucun autre responsable n'existe, le geste passe et est déclaré (`audit("quatre_yeux.seul")` + événement). File `approvals`, `decideApprovalAction` (refuse si `a.requestedBy === me.name`), `savePolicyAction` stocke la fenêtre dans `reference` kind `policy` clef `approbation` (prix 90 à 100,5 ; taux de précompte 2 à 9 ; variation de cote 10 % ; frais d'entrée fonds ≤ 3) (`src/app/desk/approbations/actions.ts`, `src/lib/policy.ts`).
- Certitude : [IMPLÉMENTÉ]. Conformité : le passage « seul » quand il n'existe qu'un responsable est-il acceptable ?

### D-03 Journal d'audit
- `audit()` (`src/lib/audit.ts`) : acteur, avant/après, motif, IP, agent ; chaîne SHA-256 `prev_hash` → `hash` ; un trigger interdit update/delete (0019_audit.sql) ; reprise en cas de collision (`logAudit`, `src/lib/data/supabase.ts`). Écran `/desk/journal`. Flux séparé `events`. Journal des gestes client : `noter()` (`src/lib/journal.ts`, 13 mois).
- Certitude : [IMPLÉMENTÉ]. Limite : plusieurs décisions importantes n'y sont pas (voir C-08).
- Conformité : durée de conservation du journal d'audit ? Qui peut lire ?

### D-04 « À valider » et publication des lignes
- Boîte `/desk/a-valider`, fiche `/desk/lignes/[id]`. Le desk fixe prix et ticket minimum seul (`publishOffer`) ; écritures d'offres avec `expectedVersion` ; termes financiers par `approvalReason()` (`src/lib/policy.ts`). Les offres sont en lecture seule côté client. Versions et retrait de ligne.
- À la main : saisie des termes depuis un document reçu (dépôt de brochure, extraction Anthropic) puis relecture humaine.
- Certitude : [IMPLÉMENTÉ] sur la logique relue ; détail des écrans [HYPOTHÈSE].

### D-05 Carnet et traitement des intentions
- Écrans desk du carnet d'intentions (appétit, ordres) ; traitement par l'opérateur. Certitude : [HYPOTHÈSE] (écrans listés dans `docs/transmission/reference/ecrans.md`, code d'action non relu).

### D-06 Revue des dossiers et gestion des clients
- Dossiers, répertoire, mesures, accès nommés, clôture : voir C-06 à C-13 (`src/app/desk/clients/*`).
- Certitude : [HYPOTHÈSE] : renvoi aux fiches C-06 à C-13 ; les écrans du desk n'ont pas été relus un à un (`src/app/desk/clients/`).

### D-07 Registre des personnes écartées
- Motifs en liste fermée dont `declaration_anif`, `sanctions`, `fraude_averee`, `faux_documents` ; durée par défaut 5 ans ; publication par quatre yeux (`src/lib/domain/registre-ecartes.ts`, `src/lib/desk/registre-data.ts`, `src/app/desk/referentiel/registre/actions.ts`).
- Stockage : table `reference` kind `ecarte` (`saveReferenceDraft` / `publishReference`, `src/lib/data/supabase.ts`). Or `supabase/migrations/0016_reference.sql` crée la politique « lecture publique » `using (true)` et aucune migration ultérieure ne la change ; `0130_desk_prive.sql` existe pour ce qui doit rester desk seul mais ce registre ne l'utilise pas ; `src/test/desk-only.test.ts` ne le couvre pas. Non vérifié sur la base réelle.
- Certitude : [IMPLÉMENTÉ] fonctionnellement ; point d'exposition [HYPOTHÈSE à vérifier].
- Conformité : un registre contenant noms, dates de naissance, numéros de pièce et motifs (dont déclaration de soupçon) peut-il se trouver dans une table lisible publiquement ? Risque de « tipping-off » ?

### D-08 Messages et banc d'essai du robot
- `/desk/messages`, `/desk/robot` : voir R-01 et R-05.
- Certitude : [HYPOTHÈSE] : renvoi aux fiches R-01 et R-05 ; écrans non relus un à un (`src/app/desk/messages/`, `src/app/desk/robot/`).

### D-09 Documents émis (desk)
- `/desk/documents` : numéro de registre, régénération ; voir C-11.
- Certitude : [HYPOTHÈSE] : renvoi à la fiche C-11 ; écran non relu (`src/app/desk/documents/`).

### D-10 Résultats, adjudications, règlement
- Saisie des résultats (`/desk/resultats`) : à la main d'après les avis de la SVT / de la banque centrale. [SIMULÉ] au sens saisie manuelle (aucune interface automatique).
- Preuve : `src/app/desk/resultats/actions.ts`, `src/lib/results/service.ts` (`applyResults`, `applySettlement`).

### D-11 Encaissements, virements reçus, rapprochement, prélèvements
- Écrans `/desk/encaissements`, `/desk/virements`, `/desk/rapprochement`, `/desk/prelevements`. Tables `incoming_transfers`, `debit_batches`, `debit_draws`, `direct_debit_mandates` (sans RLS dans les migrations), `relectures_mesurees` (idem) ; `mobile_money_payments` absente de la production, fournisseur mobile money simulé (`MOBILE_MONEY_PROVIDER`).
- À la main : le rapprochement d'un virement avec un ordre est fait par un opérateur ; aucune interface bancaire. Certitude : [SIMULÉ] / [PARTIEL].
- Conformité : qui contrôle l'origine des fonds sur ces écrans ? Pas de lien code avec des seuils de déclaration.
- Preuve : `src/app/desk/virements/actions.ts`, `src/app/desk/prelevements/actions.ts`, `src/app/desk/encaissements/payout-actions.ts`.

### D-12 Droits de garde et frais (barème)
- `src/lib/domain/frais.ts` (une date de départ par règle, préavis de 30 jours) ; `src/lib/domain/frais-fonds.ts` ; instantané `src/lib/frais-registre.ts`. Le client lit une seule ligne « Frais ». [IMPLÉMENTÉ].

### D-13 Commissionnement, gestionnaires, registre des parts
- Existe, voir fichier séparé confidentiel. Accès : direction seule (`requireResponsable`) ; la table `desk_prive` (migration 0130, desk seul). Aucun taux ni règle décrits ici.
- Certitude : [IMPLÉMENTÉ] (existence et contrôle d'accès) : `src/lib/domain/commissionnement.ts`, `supabase/migrations/0130*`. Le détail est volontairement absent de ce dossier.

### D-14 Marché (cotes, bulletins, BEAC, dette)
- Écrans de saisie et de publication de données de marché sous `/desk` ; saisie à la main ou dépôt de PDF (BOC) [HYPOTHÈSE sur le détail].
- Certitude : [HYPOTHÈSE] : écrans non relus un à un (`src/app/desk/marche/`, `src/app/desk/bulletins/`, `src/app/desk/beac/`, `src/app/desk/dette/`).

### D-15 Publications
- Notes d'indice, actualités, annonce, à la une, statuts, sondages, côté desk. [HYPOTHÈSE sur le détail].
- Certitude : [HYPOTHÈSE] : écrans non relus un à un (`src/app/desk/actualites/`, `src/app/desk/annonce/`, `src/app/desk/a-la-une/`, `src/app/desk/statuts/`, `src/app/desk/sondage/`).

### D-16 Référentiel
- `/desk/referentiel` : types de produits, échéanciers, glossaire, sociétés, émetteurs, barème, règlement, rappels ; valeurs par défaut en code surchargées par la table `reference` (publique en lecture) ; `loadRegistry()` d'abord côté serveur. [IMPLÉMENTÉ]. Ce que la maison reçoit de tiers n'y entre pas (désormais `desk_prive`), à garder vérifié (voir D-07).
- Preuve : `src/lib/reference.ts` (`REF`), `src/app/desk/referentiel/`.

### D-17 Santé et reporting
- `/desk/sante`, `/desk/reporting` : état des intégrations et tableaux de bord. [HYPOTHÈSE sur le détail].
- Certitude : [HYPOTHÈSE] : écrans non relus un à un (`src/app/desk/sante/`, `src/app/desk/reporting/`).

### D-18 Documentation et guide du desk
- `/desk/docs`, `src/data/docs/*.ts` ; règle : toucher une page = porter `checkedOn` au jour, gardé par `docs-exactes`.
- Certitude : [IMPLÉMENTÉ] : `src/app/desk/docs/`, `src/data/docs/`, test `src/test/docs-exactes.test.ts`.

### D-19 Vue client et place de marché
- Écrans de prévisualisation côté desk (titres, fonds, sociétés, comparer) ; place de marché. [HYPOTHÈSE sur le détail].
- Certitude : [HYPOTHÈSE] : écrans non relus un à un (`src/app/desk/titres/`, `src/app/desk/fonds/`, `src/app/desk/societes/`, `src/app/desk/comparer/`, `src/app/desk/place/`).

### Ce qui reste à la main ou en base (synthèse)
- Numéro de sous-compte SVT saisi par le desk (C-08).
- Attestation du criblage (sanctions/PPE) : manuelle ; liens vers les listes consultées à la main.
- Promotion de rôle (`DESK_EMAILS`, SQL) ; réinitialisation d'un second facteur et gestion d'utilisateurs (Supabase) [HYPOTHÈSE].
- Migrations jouées à la main dans l'éditeur SQL [HYPOTHÈSE d'après OPERATIONS.md, lu partiellement].
- Archivage / effacement sur demande (C-18) ; confirmations de clôture (C-17).
- Saisie des résultats et rapprochement des virements (D-10, D-11).

### Couverture des 71 écrans /desk (61 desk + 10 direction)
Liste source : `docs/transmission/reference/ecrans.md`. Correspondance par fonction : accueil/journée (D-04, D-05, D-17), clients (D-06, D-07, C-08 à C-13), marché (D-10, D-14), publier (D-04, D-15), vue client (D-19), maison (D-01, D-02, D-03, D-13, D-16, D-18). Le détail écran par écran n'a pas été rapproché ligne à ligne dans cette passe [INCONNU].

---

## ANNEXE KYC : champs collectés (noms seulement, aucune valeur)

Source : `src/lib/domain/types.ts`, `src/lib/domain/kyc.ts`, `src/lib/kyc/checklist.ts`, `src/app/ouvrir-un-compte/actions.ts`.

- Identité : name, phone, email, address, city, country, residentAbroad, birthDate, nationality, profession, taxId, idType, idNumber, idExpiresOn ; personne morale : registration, legalForm, decisionRule, plafondParOrdre.
- Personnes liées : role, name, birthDate, idNumber, share, pep.
- Pièces (par pièce) : kind, label, fileKey, fileName, mimeType, uploadedAt, verified. Types (15) : piece_identite_recto, piece_identite_verso, selfie, justificatif_domicile, rib, niu, rccm, statuts, pouvoirs, beneficiaires_effectifs, recepisse, pv_mandataires, liste_membres, matrice_signataires, autre. Pièces exigées selon le type de client : fonction `requiredDocs` (`src/lib/kyc/checklist.ts`).
- Fonds : source, expectedAmount, bankName, bankAccount, bankHolder, pep, pepDetails.
- Profil investisseur : objectives, horizon, experience, riskTolerance, lossCapacity, category.
- Consentements : dataAt, whatsappAt, conventionAt, conventionMethod, conventionVersion, conventionTo, champs de code en attente.
- Revue (desk) : risk, notes, reviewedBy, reviewedAt, nextReviewOn, custodianAccount, requestedItems.
- Criblage : attestedBy, attestedAt, lists, outcome, notes, auto.
- Clôture : champs `acts.closure`.

---

## POINTS OUVERTS (questions seulement)

1. Le registre des personnes écartées vit dans la table `reference` à lecture publique (`src/lib/reference.ts`, `0016_reference.sql`). Est-il réellement lisible sans authentification en production ? Faut-il le déplacer vers `desk_prive` ?
2. Les politiques RLS de `profiles` (0002_auth.sql:46) et `client_files` (0006_kyc.sql:26-27) permettent-elles à un client de modifier son palier, ses mesures, son statut KYC ou ses revues via l'API publique ? À vérifier en base réelle.
3. Quelle autorité reçoit une déclaration de soupçon, et qui la rédige ? Aucun code ne la produit ; seul le motif `declaration_anif` existe dans le registre.
4. Le pré-criblage OpenSanctions est-il activé en production ? Les listes ONU/UE/OFAC restent consultées à la main : est-ce la procédure voulue ?
5. Aucune vérification d'identité automatique n'existe : quel fournisseur, quelle échéance ?
6. Pourquoi les décisions d'approbation/refus KYC sont-elles dans `events` et non dans la chaîne `audit` ? Faut-il un double regard sur l'approbation d'un dossier ?
7. Quelle est la durée de conservation réelle des données d'identité, des pièces, des journaux ? Seule la purge de 13 mois des gestes est codée ; les textes disent 10 ans.
8. Les pièces sont-elles chiffrées ? (texte 14.7 vs code qui stocke les octets bruts dans le bucket « sources »).
9. La lecture d'une pièce d'identité par le desk doit-elle être journalisée ?
10. Le POST du webhook WhatsApp n'est pas authentifié par signature : à corriger ? La clef WhatsApp est-elle posée en production ?
11. La valeur probante de la signature par code (e-mail/WhatsApp, `Math.random`, sel de repli `"guichet"`) et de la signature d'ordre par code du compte est-elle jugée suffisante ?
12. Les cinq tables sans RLS (`debit_batches`, `debit_draws`, `direct_debit_mandates`, `incoming_transfers`, `relectures_mesurees`) sont-elles exposées en production ?
13. Où est hébergée la base Supabase exactement (région « Europe de l'Ouest » citée dans DEPLOY.md, Vercel dub1) ? Quelles garanties de sauvegarde (formule gratuite sans sauvegarde garantie, `src/data/docs/plateformes.ts`) ?
14. Quels sous-traitants reçoivent des données personnelles (Supabase, Vercel, Resend, Meta, Anthropic, OpenSanctions) et sous quel contrat ?
15. Le mode dev (`devLogin`, session `responsable`) peut-il être activé par erreur en production ?
16. Le passage « seul » du quatre-yeux quand il n'existe qu'un responsable : cas toléré ou à interdire ?
17. Comment sont traitées les demandes d'accès et d'effacement des clients (procédure manuelle seulement) ?
18. Aucune revue périodique automatique des dossiers (`nextReviewOn` stocké) : qui la déclenche ?
