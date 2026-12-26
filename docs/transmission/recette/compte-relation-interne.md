# Plan de recette : compte, relation, interne

> **Couche 5, plan de recette.** Rédigé le 13 décembre 2026 à partir du catalogue des services, des calculs (exemples exécutés), des relevés du desk et du cahier de la cible. Il dit ce que le testeur constate à l'écran, dans les données et dans les traces, **indépendamment de la technologie** de la refonte. « À définir avec le propriétaire » marque un résultat que le code ne permet pas de lire : il n'est jamais inventé. Les données de test sont fictives. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

> **Lot 5 du dossier de transmission, partie natures 5 à 7** : Compte et conformité (C-01 à C-18), Relation (R-01 à R-10), Interne et desk (D-01 à D-19). Rédigé le 13 décembre 2026, en lecture seule, à partir de `cible/cahier.md`, `existant/services-5-7-compte-relation-interne.md`, `existant/desk-A-L.md`, `existant/desk-M-Z.md`, `existant/dette.md`, `decisions/journal.md` et `entretien/notes.md`, avec vérifications ponctuelles dans le code (`src/lib/domain/mesure.ts`, `src/lib/garde.ts`, `src/lib/kyc/checklist.ts`, `src/lib/signature/code.ts`, `src/lib/verrou.ts`, `src/lib/desk/quatre-yeux.ts`, `src/app/desk/equipe/actions.ts`, `src/app/moi/reclamation/actions.ts`, `src/lib/notify/consent.ts`).

Retour à l'[index](../README.md).

## 0. Comment lire ce plan

**Principe.** Cette recette dit ce que le testeur constate **à l'écran et dans les données**, quelle que soit la technologie de la refonte. Elle ne cite aucun fichier du code actuel comme condition de réussite : les fichiers cités servent seulement à dire d'où vient l'attendu. Quand un résultat attendu n'est pas lisible dans le code ou dans les documents, la fiche écrit **« à définir avec le propriétaire »** plutôt que d'inventer.

**Quarante-sept fiches.** Le catalogue compte exactement 18 services de compte et conformité (C-01 à C-18), 10 de relation (R-01 à R-10) et 19 d'interne (D-01 à D-19) : 47 fiches, numérotées `RC-<id>` dans l'ordre des identifiants. L'écart à combler repris dans chaque fiche est celui de la colonne « Ce que doit faire l'agence » du tableau du périmètre de `cible/cahier.md`.

**Attention aux identifiants.** Dans ce plan, `D-nn` désigne un **service interne** du catalogue. Les constats de `existant/dette.md` portent aussi des numéros `D-nn` : ils sont toujours écrits **« dette D-nn »**. Les écrans du desk sont `DK-nn` (A à L) et `DM-nn` (M à Z), tels que relevés dans `desk-A-L.md` et `desk-M-Z.md` ; les constats transverses de ces deux fichiers sont écrits « constat C1 à C9 (desk-A-L) » ou « constats saillants 1 à 7 (desk-M-Z) ».

**Ce qui est interdit dans ce plan et dans son exécution.**
- Aucune donnée de client réel, aucune clef, aucun mot de passe, aucune adresse réelle. Les données de test sont **inventées et fictives** (section 0.1). Le domaine `exemple.invalid` n'existe pas : il garantit qu'aucun message ne part vers une vraie personne.
- Ce que la maison reçoit de tiers (rétrocessions, part des droits, commissionnement, relevés de gestionnaire, codes porteur) **n'est ni chiffré ni décrit** ici : « existe, voir fichier séparé confidentiel ». La recette de ces écrans (D-13) vérifie les **droits d'accès et l'absence de fuite**, jamais un montant ni un taux. Un testeur qui doit vérifier une valeur la lit dans le fichier confidentiel, hors dépôt, et ne l'écrit pas dans sa preuve.
- Aucun test ne doit être exécuté contre une base de production ni contre un service externe réel (banque, opérateur mobile, WhatsApp, e-mail, listes de sanctions). Tout se rejoue sur un environnement d'essai, avec des fournisseurs simulés ou en bac à sable ; la recette dit quand un geste dépend d'un partenaire.

**Une fiche, un gabarit.** Préalable, Étapes, Résultat attendu, Droits, Traces attendues, Cas limites, Preuve de recette, Écart à combler. Deux règles valent pour toutes :

1. **Scénario négatif obligatoire pour tout geste réservé** : la ligne « Droits » nomme le rôle exact qui peut faire le geste et ce qui doit être **REFUSÉ** aux autres rôles, avec le résultat attendu du refus.
2. **Bilingue.** Tout texte lu par un client existe en français et en anglais (DEC-121 : deux langues ; l'espagnol, abandonné alors, revient comme troisième langue à intégrer, DEC-157, PO-83 : la recette de l'espagnol reste à écrire). Quand l'anglais existe déjà dans le dictionnaire actuel, il est cité. Quand il est absent, la fiche écrit « EN à valider » : l'agence propose, la direction valide le français d'abord (DEC-121 : « aucun anglais tant que la direction n'a pas validé le français »). L'interface du desk est lue en français ; son anglais est **à définir avec le propriétaire** (le dictionnaire actuel en contient une partie, `existant/dette.md` dette D-21, étendue non mesurée).

### 0.1 Jeu de données fictif commun

| Repère | Rôle et état | Valeurs fictives |
|---|---|---|
| VIS | visiteur sans compte | aucune |
| CLI-A | client, compte neuf, aucun dossier | « Alice Test », `alice.test@exemple.invalid`, téléphone fictif `+237 600 000 001` (Cameroun) |
| CLI-B | client, compte actif (dossier approuvé, convention à jour, sous-compte SVT fictif `SVT-TEST-0001`) | « Bernard Test », `bernard.test@exemple.invalid`, `+241 600 000 002` (Gabon) |
| CLI-C | client, dossier au statut « Compléments demandés » | « Claire Test », `claire.test@exemple.invalid`, `+235 600 000 003` (Tchad) |
| CLI-PM | personne morale, compte actif, deux accès nommés | « Société Test SARL », représentant REP-1 « Rémi Test », cotitulaire COT-1 « Colette Test » (`.invalid`) |
| CLI-GRP | groupement (indivision) | « Groupement Test », plafond d'indivision de 25 M FCFA |
| OPE | rôle `desk` (opérateur), second facteur enrôlé | « Opérateur Test 1 » |
| OPE-2 | rôle `desk`, second facteur enrôlé | « Opérateur Test 2 » |
| RESP-1, RESP-2 | rôle `responsable` (direction), second facteur enrôlé | « Responsable Test 1 », « Responsable Test 2 » |
| RESP-SEUL | environnement où il n'existe qu'**un** responsable | pour les cas « quatre yeux seul » |
| GEST | gestionnaire de fonds invité | « Gestionnaire Test » (`.invalid`) |
| STAFF-SANS-2F | membre du desk dont la session n'a **pas** passé le second facteur | pour les scénarios négatifs |

Quatre états de dossier de référence : `brouillon`, `soumis`, `en_revue`, `complements`, `approuve`, `refuse`, `en_cloture`, `clos` (`STATUS_LABEL`). Quatre types de client : personne physique, personne morale, groupement (tontine, association, indivision), institutionnel. Six pays : Cameroun, Congo, Gabon, Guinée équatoriale, République centrafricaine, Tchad.

### 0.2 Ce que « preuve de recette » veut dire

Le testeur archive, pour chaque fiche : (a) la capture d'écran ou l'export de l'écran constaté, avec la date et l'heure ; (b) l'extrait du journal d'audit (identifiant d'entrée, acteur, avant, après, motif) quand la fiche en attend un ; (c) la pièce émise (PDF, numéro) ; (d) pour un refus, la capture du message **et** la preuve que **rien n'a été écrit** (comparaison des données avant et après). Rien d'archivé ne contient de donnée réelle.

---

# Nature 5 : Compte et conformité

### RC-C-01 · Création de compte
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-01)
- Préalable : VIS sur l'écran d'accueil, sans session. CLI-A n'a aucun compte. Environnement avec expéditeur d'e-mail simulé qui range les messages dans une boîte de test lisible par le testeur.
- Étapes :
  1. Ouvrir « Créer un compte » (`/connexion/creer`) et saisir l'adresse de CLI-A.
  2. Lire le code à six chiffres reçu dans la boîte de test et le saisir.
  3. Saisir le numéro fictif de CLI-A, recevoir et saisir le code du numéro (DEC-068 et DEC-086 : e-mail et téléphone prouvés dans un seul parcours).
  4. Choisir « Reconnaître cet appareil » (case décochée par défaut, DEC-088) : cocher puis poser un code du compte à six chiffres.
  5. Constater l'arrivée dans l'espace client, puis se déconnecter.
- Résultat attendu : un profil de rôle `client` est créé au premier code valide, **sans mot de passe** (DEC-076) ; aucun dossier KYC n'existe encore ; le client n'a aucun niveau de compte actif tant que le dossier n'est pas approuvé. Le code a exactement 6 chiffres ; message de forme : « Le code comporte 6 chiffres. » / « The code has 6 digits. » (EN existant). Un code erroné affiche « Code incorrect ou expiré. » / « Incorrect or expired code. » (EN existant). L'e-mail contenant le code part de la maison (pas d'expéditeur tiers visible) et ne contient aucune donnée de dossier.
- Droits : public (VIS). Le geste n'est réservé à personne ; en revanche **refusé** : un VIS ne peut ni choisir un rôle, ni fournir un champ `role`, `palier`, `statut KYC` ou `mesure` à la création (le formulaire forgé à la main avec ces champs doit les ignorer : le compte naît client, sans mesure, sans palier).
- Traces attendues : événement de création de profil daté ; envoi de l'e-mail journalisé (état « envoyé » ou « sauté » si le fournisseur est coupé) ; aucune entrée de journal d'audit du desk (pas de geste de desk). Aucun code en clair dans les journaux : seule une empreinte est conservée.
- Cas limites : (1) adresse déjà utilisée : le parcours de création reprend sur « se connecter » sans créer de doublon ; (2) code demandé trois fois de suite en moins de 45 secondes : les renvois sont espacés et le message le dit ; (3) adresse mal formée : refus avant tout envoi. Durée de vie de la session après création : à définir avec le propriétaire.
- Preuve de recette : captures des quatre écrans du parcours, boîte de test avec le message (code masqué), extrait des données du profil créé (rôle, absence de mot de passe, absence de dossier).
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-02 · Connexion par code
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-02)
- Préalable : CLI-B a un compte actif ; VIS n'a pas de compte. Environnement de type « production » (aucun mode de démonstration activé).
- Étapes :
  1. Saisir l'adresse de CLI-B sur `/connexion` ; recevoir le code ; le saisir ; constater l'ouverture de session.
  2. Se déconnecter « sur cet appareil » ; constater le retour à l'accueil (DEC-087).
  3. Se reconnecter puis choisir « Se déconnecter partout » / « Sign out everywhere » : constater que la session de l'étape précédente, ouverte dans un second navigateur, est coupée.
  4. Saisir une adresse inconnue : constater le refus.
  5. Saisir cinq fois un code faux : constater l'épuisement du code.
  6. Tenter d'atteindre les points d'entrée « connexion de démonstration » (sélecteur de rôle, connexion sans code).
- Résultat attendu : étape 4 : « Aucun compte avec cette adresse. Créer un compte » / « No account with this address. » (EN existant) ; le message mène vers la création de compte (DEC-087 ; compromis connu : il révèle l'existence d'un compte, à valider par le propriétaire). Étape 5 : au sixième essai, « Trop d'essais sur ce code : demandez-en un nouveau. » / EN à valider ; un code valide mais expiré (plus de 10 minutes) donne « Code expiré : demandez-en un nouveau. » / EN à valider. Étape 6 : **aucun** chemin de connexion sans code n'existe dans l'environnement de recette de type production : toute tentative est refusée, sans session créée (dette D-08 et fiche C-02 : le mode de démonstration ne doit jamais être atteignable en production). Les sorties (cet appareil, partout) mènent à l'accueil ; seule la sortie du verrou revient sur `/connexion`.
- Droits : public. **Refusé** : une session de CLI-B ne donne aucun accès au desk (`/desk` renvoie vers le site client) ; une session sans second facteur de desk ne donne aucun accès au desk (voir C-04).
- Traces attendues : événements de connexion datés (réussite, échec, sortie partout) ; nombre d'essais du code ; aucune entrée du journal d'audit du desk. Durée de conservation des journaux de connexion : à définir avec le propriétaire.
- Cas limites : (1) code valide saisi une seconde fois après succès : refusé (usage unique) ; (2) deux navigateurs demandent un code en même temps : seul le dernier code envoyé est valide ; (3) code saisi avec des espaces : accepté.
- Preuve de recette : captures des quatre messages, journal des événements de connexion (une ligne par tentative, sans code en clair), preuve qu'aucune route de démonstration ne répond (codes de réponse archivés).
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-03 · Appareils de confiance, code du compte, verrou, passkey
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-03)
- Préalable : CLI-B connecté sur un appareil de test, avec la case « Reconnaître cet appareil » cochée à la connexion. Verrou : seuils fixes de 5 minutes d'absence et de 5 minutes d'inertie (10 minutes juste après l'envoi d'un code, `src/lib/verrou.ts`).
- Étapes :
  1. Laisser l'application inerte 5 minutes puis toucher l'écran : constater l'écran de verrou (`/verrou`).
  2. Saisir le code du compte : constater la réouverture sans code e-mail.
  3. Saisir cinq codes faux de suite : constater l'effacement du code et l'oubli de l'appareil.
  4. Constater que les deux canaux (e-mail, WhatsApp si prouvé) reçoivent l'annonce du changement (DEC-083 et DEC-085).
  5. Saisir comme code du compte « 111111 », puis « 123456 », puis « 654321 » : constater les refus.
  6. Retirer un appareil depuis Sécurité (`/moi/securite`).
- Résultat attendu : le code du compte a exactement 6 chiffres ; « Le code comporte 6 chiffres. » / « The code has 6 digits. » ; un chiffre répété ou une suite montante ou descendante est refusé (message exact : à définir avec le propriétaire, il n'est pas relevé ici). Après cinq codes faux, l'appareil n'est plus reconnu et la connexion repasse par le code e-mail. Libellé de la case : « Reconnaître cet appareil : mes prochaines connexions se feront avec mon code seul, sans code e-mail. » / « Recognise this device: my next sign-ins will use my code alone, without an e-mail code. » (EN existant). La clef d'accès (passkey) ne **signe** plus rien et ne **connecte** plus (DEC-070, DEC-085) : l'écran n'offre aucune connexion par empreinte ou par visage. Le sort de l'enregistrement d'une clef d'accès (conservé dans le code, sans usage de connexion) : à définir avec le propriétaire.
- Droits : connecté. **Refusé** : CLI-A ne peut ni lire, ni retirer, ni modifier les appareils de CLI-B (accès direct à l'identifiant de l'appareil de CLI-B refusé, sans effet sur les données).
- Traces attendues : événement par appareil enrôlé, retiré, oublié ; message d'annonce de changement sur les deux canaux ; le code du compte n'existe jamais en clair (haché avec un jeton d'appareil).
- Cas limites : (1) quitter l'application 4 minutes puis revenir : pas de verrou ; 6 minutes : verrou ; (2) un code vient d'être envoyé, retour après 8 minutes : pas de verrou (tolérance de 10 minutes) ; (3) deux appareils : l'oubli de l'un n'affecte pas l'autre. Niveau d'authentification exigé pour signer un ordre : le code du compte à six chiffres (DEC-072) ; le propriétaire doit confirmer que ce code tient lieu de second facteur client (question de conformité ouverte).
- Preuve de recette : captures de l'écran de verrou et des refus, journal des événements d'appareil, copie des deux annonces de changement.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-04 · Second facteur du desk (TOTP)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-04)
- Préalable : OPE et RESP-1 ont un compte desk mais **aucun** second facteur enrôlé ; une application d'authentification de test est disponible ; CLI-B est un client.
- Étapes :
  1. OPE se connecte par code e-mail et ouvre `/desk` : constater la redirection vers `/connexion/mfa`.
  2. Enrôler le second facteur (QR et code), saisir le code à usage temporaire : constater l'accès au desk.
  3. Se déconnecter, se reconnecter, présenter un code TOTP : accès accordé ; présenter un code faux : refus.
  4. Reprendre la connexion sans présenter le second facteur et appeler directement des adresses du desk : pages, actions, **et téléchargements** (pièces d'identité, exports, journal CSV).
  5. CLI-B tente d'ouvrir `/desk` et `/connexion/mfa`.
- Résultat attendu : tout `/desk/*` exige le second facteur (niveau d'assurance 2) ; aucune page, action ni route de téléchargement du desk ne répond avant. Le constat C5 (desk-A-L) et la mention des routes `piece`, `export`, `gestes.csv` (desk-M-Z, constats saillants 5) montrent que l'existant ne le tient pas pour les téléchargements : la recette exige que **chaque route de téléchargement** refuse STAFF-SANS-2F (code de réponse « accès refusé », aucun octet de fichier). L'option qui coupe le second facteur (`DESK_MFA=off`) **n'existe pas** dans l'environnement de type production : une tentative de démarrage avec cette option est refusée (dette D-08, fiche C-04). Message client si CLI-B ouvre `/desk` : renvoi vers le site client, sans écran de desk.
- Droits : rôle `desk` ou `responsable`. **Refusé** : client (renvoi), membre du desk sans second facteur (page de second facteur ; téléchargements : refus).
- Traces attendues : événement `mfa.enrol` dans le journal ; échecs de second facteur datés ; aucune entrée ne contient un code. Réinitialisation d'un second facteur perdu : il n'existe aucune action applicative dans l'existant (à la main côté plateforme) ; la procédure cible, son double regard et sa trace : à définir avec le propriétaire.
- Cas limites : (1) code TOTP valide une seule fois (rejeu refusé) ; (2) horloge de l'appareil décalée de plus d'une fenêtre : refus ; (3) deux facteurs enrôlés pour la même personne : à définir avec le propriétaire.
- Preuve de recette : captures du parcours d'enrôlement, journal `mfa.enrol`, tableau des codes de réponse de toutes les routes de téléchargement testées avec STAFF-SANS-2F (toutes en refus).
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-05 · Preuve de canal (téléphone / e-mail)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-05)
- Préalable : CLI-A connecté, e-mail prouvé par la connexion, numéro fictif non prouvé ; passerelle d'envoi de test (WhatsApp ou SMS simulé) qui expose le message au testeur.
- Étapes :
  1. Demander la preuve du numéro : lire le code à six chiffres, le saisir dans les 10 minutes.
  2. Saisir 5 codes faux de suite sur un second code : constater l'épuisement.
  3. Avec CLI-B, tenter de prouver **le même numéro** que CLI-A.
  4. CLI-A change de numéro puis d'adresse : constater la perte de la preuve de l'ancien canal.
  5. Constater la mention « WhatsApp non prouvé » sur une intention déposée avant preuve (DEC-090).
- Résultat attendu : code à 6 chiffres valable 10 minutes, 5 essais, 45 secondes entre deux envois ; **un numéro = un compte** : étape 3 refusée avec un message qui n'indique pas à qui appartient le numéro (texte exact : à définir avec le propriétaire) ; un nouveau numéro ou une nouvelle adresse perd sa preuve ; aucune preuve n'est simulée sur un hôte public : le code de démonstration n'est **jamais** affiché hors environnement d'essai (DEC-090). Fournisseur d'envoi par pays (WhatsApp, SMS) : à définir avec le propriétaire (question ouverte du journal : « le fournisseur d'envoi reste à choisir »).
- Droits : public pour la preuve de l'e-mail à la connexion, connecté pour celle du numéro. **Refusé** : CLI-A ne peut pas poser lui-même le drapeau « numéro prouvé » sur son profil par un envoi direct à l'interface de données (voir S-02) ; la preuve ne s'acquiert que par la saisie du code.
- Traces attendues : événement de preuve (canal, date, sans le code) ; événement de perte de preuve ; annonce du changement sur les canaux encore prouvés.
- Cas limites : (1) indicatifs des six pays (+237, +242, +241, +240, +236, +235) acceptés par le format ; couverture réelle de la passerelle par pays : à définir avec le propriétaire ; (2) numéro saisi avec espaces ou tirets : normalisé ; (3) passerelle indisponible : message clair, aucune preuve accordée.
- Preuve de recette : captures, copie du message de test (code masqué), extrait du profil avant et après (colonne de preuve), preuve du refus du numéro déjà pris.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-06 · Ouverture de compte et dossier KYC (5 étapes, 4 types de client)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-06)
- Préalable : CLI-A connecté, sans dossier. Répéter pour chacun des quatre types de client (physique, morale, groupement, institutionnel). Écrans du desk concernés : DK-17.
- Étapes :
  1. Choisir le type de client (`/ouvrir-un-compte`).
  2. Saisir l'identité ; pour une personne morale, un groupement ou un institutionnel, ajouter au moins une personne liée (représentant, cotitulaire, bénéficiaire effectif) avec sa date de naissance.
  3. Saisir l'origine des fonds, le montant envisagé, le questionnaire investisseur, le consentement « données ».
  4. Tenter d'envoyer le dossier en laissant tour à tour vide : le nom, le contact, l'origine des fonds, le questionnaire, le consentement.
  5. Envoyer le dossier complet : constater le statut « Soumis ».
  6. Pour un groupement au format indivision, déclarer un montant envisagé supérieur à 25 M FCFA.
- Résultat attendu : le dossier se remplit pas à pas (type, identité, personnes, fonds, consentements, envoi) et **les pièces ne sont pas demandées avant l'envoi** (option B, DEC-086) ; l'envoi est bloqué, avec la liste de ce qui manque, tant qu'il manque le nom, un contact, l'origine des fonds, le questionnaire investisseur ou le consentement « données » ; la convention n'est **pas** une étape du formulaire (elle se signe après l'approbation, DEC-059). Pour l'indivision au-delà de 25 M FCFA : envoi refusé avec « association déclarée requise au-delà de 25 M FCFA » (formulation française de l'existant ; EN à valider). Statuts lisibles : « Brouillon », « Soumis », « En revue », « Compléments demandés », « Approuvé : compte actif », « Refusé », « En clôture : transfert en cours », « Clos » (EN existant pour trois d'entre eux : « Additions requested », « Approved : account active », « In closure: transfer in progress » ; les autres EN à valider). Un dossier interrompu se reprend à la première étape non faite. Le README de l'existant dit que l'envoi est bloqué tant que le dossier n'est pas complet ; le code ne bloque que sur les cinq points ci-dessus : la cible suit le code (DEC-086), confirmation du propriétaire : à définir avec le propriétaire.
- Droits : connecté, sur **son** dossier seulement. **Refusé** : CLI-A ne peut ni lire, ni modifier, ni soumettre le dossier de CLI-B (identifiant de dossier substitué : refus, aucune donnée de CLI-B renvoyée) ; CLI-A ne peut pas écrire les champs réservés au desk (`statut`, `revue`, `risque`, `criblage`, `sous-compte`) : l'envoi forgé de ces champs est ignoré et le statut reste « Brouillon » puis « Soumis » (dette D-01, scénario S-02).
- Traces attendues : événements datés par étape ; passage `brouillon` vers `soumis` journalisé ; notification au desk d'un dossier à instruire ; aucune pièce n'est encore déposée.
- Cas limites : (1) pays : les six pays CEMAC proposés **en tête** des nationalités, puis les autres pays par ordre alphabétique, recherche sans accents (« cote » trouve « Côte d'Ivoire ») ; (2) résident à l'étranger : drapeau posé, pièces exigées différentes (voir C-07) ; (3) adresse et pièces d'identité propres à chaque pays (formats de numéro, autorité, NIU et équivalents) : à définir avec le propriétaire, l'existant n'a aucune règle par pays (le dossier propose « Cameroun » par défaut). Vérification d'identité automatique : absente de l'existant, fournisseur et échéance : à définir avec le propriétaire.
- Preuve de recette : capture de chaque étape, du refus d'envoi pour chaque champ manquant, du statut « Soumis » ; extrait des données du dossier (statut, champs de dossier) ; preuve que le dossier de CLI-B n'a pas changé.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-07 · Pièces justificatives et adresse à l'étranger
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-07)
- Préalable : CLI-C au statut « Compléments demandés » ; pièces fictives (images et PDF de test sans valeur d'identité, sans visage réel). OPE connecté. Écrans du desk concernés : DK-17 (route `piece`), DM-05 pour comparaison de schéma.
- Étapes :
  1. CLI-C voit la liste des pièces demandées pour son type (physique non résident : pièce d'identité recto et verso, selfie, RIB, justificatif de domicile de moins de 3 mois, attestation NIU ; physique résident à l'étranger : sans NIU).
  2. CLI-C dépose chaque pièce ; tente un fichier au format non admis puis un fichier trop lourd.
  3. CLI-C retire une pièce déposée par erreur.
  4. OPE ouvre le dossier, consulte chaque pièce, coche « vérifiée ».
  5. CLI-B tente de lire la pièce de CLI-C par son adresse directe ; STAFF-SANS-2F fait de même.
  6. Après l'étape 4, relire le journal pour la consultation des pièces.
- Résultat attendu : liste de pièces par type de client conforme à l'annexe KYC du catalogue (15 types de pièces) ; format et taille contrôlés avec un message clair en français et en anglais (EN à valider) ; la lecture d'une pièce n'est possible qu'au **propriétaire du dossier** et au desk **avec second facteur** : CLI-B reçoit un refus (code d'accès refusé, aucun octet) ; STAFF-SANS-2F reçoit un refus. **La lecture d'une pièce d'identité par le desk est journalisée** (qui, quand, quelle pièce) : l'existant ne le fait pas (fiche C-07), la refonte doit le faire ; le chiffrement des pièces au repos et la durée de conservation : à définir avec le propriétaire (le texte des conditions générales dit « de façon chiffrée », art. 14.7, le code envoie les octets bruts). Aucune vérification automatique d'authenticité n'est exigée par l'existant ; la case « vérifiée » est cochée à la main par une personne identifiée.
- Droits : dépôt et retrait : le client, sur son dossier. Lecture : propriétaire du dossier, rôles `desk` et `responsable` avec second facteur. Case « vérifiée » : rôles `desk` et `responsable`. **Refusé** : client sur le dossier d'un autre, client sur la case « vérifiée » de sa propre pièce (l'envoi forgé est ignoré), desk sans second facteur.
- Traces attendues : événement de dépôt et de retrait ; entrée de journal pour chaque consultation par le desk (acteur, pièce, date) ; entrée pour la case « vérifiée » avec acteur.
- Cas limites : (1) deux dépôts de la même pièce : une seule entrée affichée ou remplacement explicite ; (2) pièce expirée : le contrôle « Validité de la pièce » passe en rouge au desk ; (3) justificatif d'adresse étranger : exigé pour le résident à l'étranger, appel vidéo mentionné comme manuel.
- Preuve de recette : captures, tableau des codes de réponse des lectures de pièces (propriétaire, autre client, desk avec et sans second facteur), extrait de journal des consultations.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-08 · Revue du dossier par le desk
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-08)
- Préalable : CLI-C dossier « Soumis » avec toutes les pièces ; OPE, OPE-2, RESP-1, RESP-2 en place ; registre des personnes écartées de test contenant une personne fictive « Écarté Test ». Écrans du desk concernés : DK-17, DM-17.
- Étapes :
  1. OPE ouvre le dossier (statut « En revue »), constate les contrôles automatiques : majorité, validité de la pièce, complétude, PPE déclaré, RIB présent, correspondance au registre.
  2. OPE tente d'approuver **sans** attestation de criblage : constater le refus ; attester avec « résultat : aucun », liste consultée, note ; constater que la note de risque est exigée.
  3. Attester avec « correspondance confirmée » : constater que l'approbation est refusée.
  4. Demander des compléments avec une liste de pièces : constater le statut « Compléments demandés » et la notification du client.
  5. Saisir le numéro de sous-compte SVT fictif, approuver : constater « Approuvé : compte actif » seulement si le sous-compte est saisi **et** la convention à jour (sinon l'ordre sur titre attend).
  6. Refuser un second dossier : constater le motif demandé.
  7. Instruire un dossier dont une personne liée figure au registre : constater l'alerte, exiger une phrase d'au moins 20 caractères pour passer outre.
  8. Un client tente de passer lui-même son dossier à « Approuvé ».
- Résultat attendu : approbation impossible sans attestation du criblage sanctions et PPE, sans notation du risque (faible, moyen, élevé) et en cas de correspondance confirmée (DEC-057) ; le pré-criblage automatique n'est qu'un **indice** (jamais une décision) ; les listes officielles ONU, UE et OFAC restent consultées à la main (liens) ; la date de prochaine revue découle du risque (5, 3 ou 1 an). **Le refus d'un dossier exige un motif** et une note de risque (écart de l'existant, qui ne le demande pas : la cible l'exige). L'approbation d'un dossier à risque élevé ou PPE exige un **second regard par une autre personne** : cette règle n'existe pas dans l'existant (constat C7 desk-A-L) ; son seuil exact (tout dossier, ou seulement risque élevé et PPE) : à définir avec le propriétaire. Le client lit « Compléments demandés » / « Additions requested » ; il ne lit **jamais** le contenu du criblage.
- Droits : rôles `desk` et `responsable` pour instruire, demander des compléments, attester, approuver ou refuser. **Refusé** : un client ; un client qui tente de passer son statut à « Approuvé » par l'interface de données (dette D-01) : refus, statut inchangé, aucune entrée de journal de desk ; un opérateur qui tente d'approuver son propre dossier de client s'il en possède un : refus.
- Traces attendues : **chaque décision (en revue, compléments, approuvé, refusé) écrite dans le journal d'audit chaîné** avec avant, après, acteur et motif (l'existant les écrit seulement dans le fil d'événements : écart à combler) ; entrée dédiée pour le passage outre le registre (`registre.passe_outre`, acteur, phrase) ; entrée pour l'attestation ; notification du client à chaque changement de statut.
- Cas limites : (1) criblage sur **toutes les parties liées**, pas seulement le titulaire : à définir avec le propriétaire (existant : non relevé) ; (2) mineur détecté par la date de naissance : contrôle « Majorité » en défaut ; (3) deux membres du desk instruisent en même temps : la seconde écriture signale le conflit et ne l'écrase pas.
- Preuve de recette : captures de chaque refus, extrait du journal d'audit pour chaque décision (avant et après lisibles), copie des notifications client en français et en anglais (EN à valider), preuve que le statut du dossier forgé par le client n'a pas changé.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-09 · Convention de compte et acceptation par code
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-09)
- Préalable : CLI-B dossier « Approuvé », convention non acceptée. Version de convention en vigueur : la plus récente publiée. Écrans du desk concernés : aucun (les consentements se lisent dans DK-17).
- Étapes :
  1. Tenter d'accepter la convention avant l'approbation avec CLI-C (statut « En revue ») : constater le refus.
  2. CLI-B lit la convention (10 articles, page publique `/info/convention`), demande le code d'acceptation, le saisit dans les 10 minutes.
  3. Constater la production du PDF de convention signé, numéroté, rangé dans « Mes documents ».
  4. Relever la version de la convention ; la faire monter de version côté administration de test ; constater que CLI-B doit reprendre son acceptation.
  5. Saisir un code faux 5 fois, redemander un code en moins de 45 secondes.
- Résultat attendu : la convention ne se signe **qu'après** l'approbation du dossier (DEC-059) ; l'acceptation est un code envoyé sur le canal prouvé ; elle enregistre la date, la méthode, la version et le canal ; un changement de version redemande l'acceptation (DEC-060) ; messages : « Code incorrect ou expiré. » / « Incorrect or expired code. » (EN existant) ; les autres refus (« Trop d'essais… », attente avant renvoi) : EN à valider. Le PDF signé existe et est lisible par CLI-B et par le desk, jamais par CLI-A. L'article 4 de la version actuelle dit encore « code à usage unique » alors que les ordres se signent au code du compte : texte à réécrire et à faire accepter à nouveau (DEC-073, DEC-075) ; texte cible de l'article 4 : à définir avec le propriétaire. Le tirage du code est **cryptographique** et la valeur de salage n'a **aucune valeur par défaut** (dette D-03, dette D-08) : la recette vérifie qu'une instance sans secret configuré refuse de démarrer.
- Droits : client sur son propre compte, après approbation. **Refusé** : acceptation avant approbation ; acceptation du code d'un autre client ; réutilisation d'un code déjà consommé ; modification par le client de la version ou de la date d'acceptation enregistrée.
- Traces attendues : consentement daté avec version et méthode ; document `convention` numéroté ; événement d'envoi du code (sans le code) ; aucune entrée du journal d'audit du desk (geste du client, noté au registre des gestes).
- Cas limites : (1) code expiré à 10 minutes 1 seconde : refus ; (2) acceptation sur un canal dont la preuve a été perdue entre-temps : refusée ; (3) deux versions de convention acceptées successivement : les deux sont conservées avec leur version (preuve en cas de litige).
- Preuve de recette : PDF de convention (numéro, version, canal), extrait des consentements avant et après, preuve de refus avant approbation, essai du tirage (suite de codes obtenus sans motif prévisible : à confier à la revue de sécurité externe).
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-10 · Mandat de prélèvement
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-10)
- Préalable : CLI-B compte actif, sans mesure ; RIB fictif (`FR00 0000 0000 0000 0000 0000 000` ou équivalent de test sans valeur bancaire) ; OPE connecté ; banque simulée. Écrans du desk concernés : DM-11, DM-12.
- Étapes :
  1. CLI-B crée un mandat pour un usage (provision **ou** instruction d'épargne) : montant unique, sans plafond, au calendrier seulement (DEC-053, DEC-054).
  2. CLI-B lit le mandat, le signe par code, télécharge la copie, la signe à la main et la dépose (`/moi/prelevements`).
  3. OPE ouvre « Mandats à vérifier » : valide la copie pour un mandat, la refuse avec un motif pour un autre.
  4. Constater les états : `a_signer`, `copie_attendue`, `en_verification`, `copie_refusee`, `actif`.
  5. Avec une mesure « fermeture seule » ou « suspendu » posée sur CLI-B (voir C-13), tenter de créer ou de signer un second mandat.
  6. Simuler deux mois de prélèvement refusés de suite.
- Résultat attendu : un mandat par usage ; **rien n'est prélevé avant la validation de la copie** par le desk ; un mois refusé est sauté, **deux de suite arrêtent le mandat** (le client lit « arrêté », jamais « suspendu », DEC-055) ; « révoqué » ne supprime pas l'historique. Étape 5 : refus avec le message de la mesure (voir C-13). Aucune transmission automatique à la banque n'existe dans l'existant ; la cible la rend possible par une interface remplaçable (lot aujourd'hui, appel automatique plus tard : cahier de la cible, section 4). Format du fichier remis à la banque et banque partenaire : à définir avec le propriétaire (banque à choisir).
- Droits : création et signature : le client titulaire du compte, geste engageant soumis aux mesures. Vérification de la copie : rôles `desk` et `responsable`. **Refusé** : CLI-A ne voit ni ne modifie les mandats de CLI-B ; un client ne peut pas passer son mandat à « actif » lui-même (dette D-05 : la table des mandats doit refuser toute écriture directe par un client) ; un compte sous mesure « fermeture seule » ou « suspendu » ne crée ni ne signe de mandat.
- Traces attendues : audit `mandat.copie_validee` et `mandat.copie_refusee` avec motif ; événements de création, de signature et de révocation ; préavis de prélèvement parti avant tout tirage ; un mois sauté est visible.
- Cas limites : (1) montant du mandat modifié après signature : un nouveau mandat est exigé ; (2) deux mandats pour le même usage : le second est refusé ; (3) arrêter ou révoquer un mandat reste possible sous **toute** mesure (cesser de s'engager n'est jamais bloqué).
- Preuve de recette : captures des cinq états, extrait d'audit des deux décisions du desk, preuve de refus sous mesure, preuve qu'aucun prélèvement n'a eu lieu avant `actif`.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-11 · Documents, relevés, attestations, avis d'opéré
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-11)
- Préalable : CLI-B avec un ordre exécuté, un relevé disponible ; CLI-A sans ordre ; OPE connecté. Écrans du desk concernés : DK-29, DM-16, DM-26.
- Étapes :
  1. CLI-B ouvre `/moi/documents` : consulter l'avis d'opéré, le relevé, la convention.
  2. CLI-B demande un relevé (`statementAction`) : constater la génération et la numérotation.
  3. CLI-A tente d'ouvrir le document de CLI-B par son adresse.
  4. CLI-B tente d'ouvrir un dossier SVT et un bordereau (documents internes).
  5. OPE ouvre `/desk/documents` : regénérer un document, le marquer envoyé, le marquer « signé ».
  6. Relire un avis d'opéré : compter les lignes de frais.
- Résultat attendu : 19 types de documents existent (bulletin, fonds, cession, bordereau, allocation, non-allocation, opéré, convention, dossier SVT, relevé, attestation, prélèvement, coupon, réclamation, transfert, note d'indice, versement, garde, tirage) ; deux références : une numérotation côté client **sans rang**, un numéro de registre `PC-<préfixe>-<année>-<n>` visible du desk seulement ; **un client ne lit que ses documents** ; le dossier SVT et le bordereau ne sortent **jamais** côté client ; **toute transaction (estimation, récapitulatif, avis, annexe) n'affiche qu'UNE ligne « Frais » (frais totaux à payer)**, sans destination ni décomposition, et jamais le mot « commission » ni qui perçoit (DEC-045, DEC-049) ; refus étape 3 et étape 4 : accès refusé, aucun octet. Les documents sont émis en français ; version anglaise des documents : à définir avec le propriétaire (le modèle de texte porte un champ `en`, étendue non mesurée). Marquer un document « signé » : aucun contrôle de pièce dans l'existant ; la cible exige une pièce ou un motif (à définir avec le propriétaire).
- Droits : propriétaire du document (lecture), rôles `desk` et `responsable` (tous les documents, génération, envoi, marquage). **Refusé** : un autre client ; un client sur un document interne ; un client qui voudrait marquer un document « signé ».
- Traces attendues : **génération et marquage « signé » écrits dans le journal d'audit** (l'existant ne trace que le fil d'événements : constat C3 desk-A-L) ; numéro de registre conservé ; envoi par WhatsApp ou e-mail journalisé.
- Cas limites : (1) régénération d'un document déjà émis : l'ancien reste lisible et marqué remplacé, ou la régénération est refusée (à définir avec le propriétaire) ; (2) durée de conservation des documents émis : à définir avec le propriétaire ; (3) document d'un compte clos : lisible par l'ancien titulaire.
- Preuve de recette : PDF émis (numéros), tableau des refus (propriétaire, autre client, document interne), extrait d'audit des gestes du desk.
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-12 · Comptes à plusieurs mains
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-12)
- Préalable : CLI-PM actif, représentant REP-1 et cotitulaire COT-1 déclarés au dossier ; un bénéficiaire effectif BEN-1 déclaré ; RESP-1 et RESP-2 ; OPE. Écrans du desk concernés : DK-17.
- Étapes :
  1. OPE tente d'accorder un accès nommé à COT-1 : la demande part en second regard ; RESP-1 approuve, RESP-2 aurait pu le faire, **pas** OPE.
  2. COT-1 se connecte avec le canal déclaré : le premier code reçu lie la personne ; elle agit sur le compte de la société avec son nom en trace.
  3. Fixer un plafond par ordre pour COT-1 puis déposer un ordre au-dessus : constater le chemin lent (ordre pris avec un conseiller), pas un refus sec (DEC-007).
  4. Tenter de donner un accès à BEN-1 (bénéficiaire effectif).
  5. Retirer l'accès de COT-1 avec la cause « Vérification de conformité », puis une seconde fois avec la cause « A quitté ses fonctions ».
  6. Sur CLI-GRP, déclarer 26 M FCFA.
- Résultat attendu : accès nommé **par personne** ; rôles « représentant » et « cotitulaire » ; **le bénéficiaire effectif n'agit pas** (étape 4 refusée) ; plafond d'indivision de 25 M FCFA ; causes de retrait en liste fermée : la personne lit « Vos fonctions ont pris fin : votre accès à ce compte est clos. » pour « A quitté ses fonctions » (EN à valider) ; **la cause « Vérification de conformité » n'affiche aucun texte**, jamais de motif de soupçon (message vide voulu) ; il n'existe plus de procuration ni de rôle « mandataire » (DEC-005 : le client est seul donneur d'ordres) ; la double signature n'est pas appliquée : le dépassement de plafond oriente vers un conseiller (DEC-007).
- Droits : création, plafond, retrait : rôles `desk` et `responsable` **avec second regard** d'une autre personne (deux personnes, pas deux rôles : DEC-066). **Refusé** : un client ne s'octroie pas d'accès ; COT-1 ne modifie ni ses plafonds, ni la liste des accès ; OPE seul ne valide pas sa propre demande ; un responsable seul sans autre responsable passe en le disant (voir D-02).
- Traces attendues : audit pour chaque accord, plafond et retrait (avant, après, acteur, cause) ; audit « sans second regard » si le cas s'applique ; la personne agissante figure dans les traces de chaque ordre (le compte ne change pas, la personne est ajoutée).
- Cas limites : (1) accès à un numéro déjà prouvé par un autre compte : refusé ; (2) l'accès « meurt avec la personne » : retrait automatique si la personne est retirée du dossier ; (3) personne retirée qui se reconnecte : elle lit la phrase de retrait au lieu d'un écran vide.
- Preuve de recette : captures des quatre étapes, extrait d'audit (avant et après de la liste d'accès), trace d'un ordre portant le nom de la personne qui agit.
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-13 · Mesures sur un compte
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-13)
- Préalable : CLI-B compte actif avec ordres, provision et lignes ; OPE ; RESP-1 et RESP-2. Écrans du desk concernés : DK-17 (mesure), DK-18.
- Étapes :
  1. OPE tente de poser une mesure sur CLI-B : constater le refus.
  2. RESP-1 pose « Prépaiement exigé », motif « Ordre servi non réglé », durée par défaut 90 jours ; constater la demande de second regard ; RESP-2 approuve.
  3. CLI-B tente un ordre sans provision suffisante, puis avec provision.
  4. RESP-1 remplace par « Fermeture seule » : CLI-B tente d'acheter, puis de vendre, de racheter des parts, de retirer ses espèces, d'écrire au desk.
  5. Remplacer par « Compte suspendu » avec le motif « Vérification de conformité » : relire l'écran de CLI-B.
  6. Avancer la date de test après 90 jours.
  7. CLI-B tente, par l'interface de données, de modifier ses propres champs de mesure, de palier et de preuve de canal.
- Résultat attendu : quatre barreaux : « Aucune mesure », « Prépaiement exigé » / « Prepayment required » (EN existant), « Fermeture seule » / « Close only » (EN existant), « Compte suspendu » / « Account suspended » (EN existant). Prépaiement : « Votre compte exige le prépaiement : approvisionnez votre provision du montant de l'ordre, puis reprenez. Le reste de votre espace fonctionne normalement. » (EN à valider). Fermeture seule : refus de ce qui augmente, mais le client **vend, rachète, retire ses espèces et écrit au desk**. Suspendu : aucun geste engageant, mais lire, demander ses espèces et écrire restent possibles. **Une mesure ne retient jamais l'argent ni les titres du client** et ne coupe jamais le chemin vers le desk (réclamation, contact, coordonnées). Étape 5 : le client lit « Une vérification est en cours sur votre compte, et nous revenons vers vous. » (EN à valider) et **jamais** le motif de soupçon, ni dans l'écran, ni dans les données lisibles par lui (la lecture de sa propre ligne ne doit pas exposer le motif). Étape 6 : la mesure échue ne s'applique plus d'elle-même. Étape 7 : **refusé**, valeurs inchangées. Un compte « en clôture » refuse tout ce qui augmente, un compte « clos » refuse tout geste engageant avec « Votre compte est clos. Écrivez-nous si vous souhaitez en ouvrir un nouveau. » (EN à valider). Fondement d'une retenue d'avoirs : décision de justice ou instruction de l'ANIF seulement ; la procédure cible : à définir avec le propriétaire.
- Droits : **seul le rôle `responsable` (direction) pose ou lève une mesure**, avec un second regard d'une autre personne (RESP-2). **Refusé** : OPE (rôle `desk`) ; client sur sa propre mesure (pose, levée, modification de durée) ; un responsable sans second responsable passe en le disant (audit « sans second regard »).
- Traces attendues : audit `client.mesure` (avant, après, motif de la liste fermée, durée, acteur, second regard) ; refus de geste lisible dans le registre des gestes ; la levée automatique à l'échéance est tracée.
- Cas limites : (1) un geste de sens « aucun » (poser une question, demander un rappel) passe toujours ; (2) arrêter une épargne ou révoquer un mandat passe sous toute mesure ; (3) plafond de compte dépassé sur un compte suspendu : le client lit d'abord qu'il est suspendu.
- Preuve de recette : captures des refus et des phrases lues, extrait d'audit de chaque pose et levée, extrait de la ligne de profil lue par CLI-B (absence du motif de conformité), preuve du refus de l'écriture directe.
- Écart à combler (cahier de la cible) : Reproduire, puis qualifier une part

### RC-C-14 · Espace gestionnaire
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-14)
- Préalable : GEST invité par RESP-1 ; deux fonds de test rattachés à sa société de gestion ; un client CLI-B porteur de parts. Écrans du desk concernés : DK-37, DM-21 (existence seulement).
- Étapes :
  1. RESP-1 invite GEST (adresse, nom, sociétés de gestion) ; OPE tente de le faire.
  2. GEST se connecte avec son adresse (aucun e-mail d'invitation n'est envoyé par l'existant) et ouvre `/gestion`.
  3. Lire l'évolution journalière de ses fonds (30 jours, 90 jours, 12 mois).
  4. GEST tente d'ouvrir un fonds d'une autre société, un client, un ordre, un écran du desk, un écran de commissionnement.
  5. RESP-1 retire l'accès de GEST.
- Résultat attendu : accès **par invitation de la direction** (DEC-014) ; porteurs **masqués sous cinq** ; jamais un client nommé, un ordre ni le commissionnement ; GEST ne voit que ses propres fonds ; après retrait, l'accès est inactif sans suppression. Le contenu exact de l'espace, la liste des données montrées, le contrat de traitement des données et la question « les conventions permettent-elles de montrer l'encours et le nombre de porteurs » (journal, question 7) : à définir avec le propriétaire. La recette de cette fiche ne vérifie **aucun** montant reçu d'un gestionnaire.
- Droits : invitation et retrait : rôle `responsable` seulement. **Refusé** : OPE (renvoi vers l'accueil du desk avec « accès responsable » requis) ; GEST sur tout écran du desk ; un client sur `/gestion` ; GEST sur les fonds d'une autre société.
- Traces attendues : audit `gestionnaire.invite`, `gestionnaire.acces_modifie`, `gestionnaire.retire` (l'identifiant d'entité de l'existant est l'adresse e-mail, lisible par tout le desk : la cible utilise un identifiant opaque : à confirmer avec le propriétaire) ; connexion de GEST journalisée.
- Cas limites : (1) société de gestion ajoutée après invitation : l'accès s'étend seulement après audit ; (2) GEST invité deux fois : une seule entrée ; (3) plus de cinq porteurs pour un fonds : le nombre apparaît, jamais l'identité.
- Preuve de recette : captures de `/gestion`, tableau des refus, extrait d'audit.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-C-15 · Profil, identité, coordonnées, préférences, consentements
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-15)
- Préalable : CLI-B compte actif ; OPE. Écrans du desk concernés : DK-17, DK-18 (gestes du client), DK-42 (registre des gestes).
- Étapes :
  1. CLI-B modifie son téléphone et son adresse : constater la perte de preuve du canal changé et l'annonce sur l'autre canal.
  2. CLI-B modifie son identité (nom, pièce) après approbation.
  3. CLI-B retire son consentement WhatsApp et son consentement promotionnel par e-mail.
  4. CLI-B change la langue et la préférence de canal.
  5. OPE consulte l'activité de CLI-B (DK-18) et le registre des gestes (DK-42).
  6. CLI-A tente d'écrire sur le profil de CLI-B.
- Résultat attendu : un changement de coordonnée fait perdre la preuve du canal (DEC-068) ; **le changement d'identité d'un compte approuvé relance-t-il une revue ? : à définir avec le propriétaire** (question de conformité ouverte) ; le retrait d'un consentement est immédiat et sans condition ; la langue choisie est appliquée aux messages suivants ; le client ne peut **pas** modifier son statut KYC, son palier, ses mesures ni ses drapeaux de preuve (scénario S-02). Libellé de retrait lisible en FR et en EN (EN à valider hors cas déjà au dictionnaire).
- Droits : le client, sur son propre profil. **Refusé** : autre client ; client sur les champs réservés à la maison ; OPE n'édite pas le profil d'un client sans passer par un geste de desk tracé.
- Traces attendues : registre des gestes du client (`noter`), durée de détail de 13 mois (voir C-18) ; audit si le desk intervient ; annonce de changement de coordonnée.
- Cas limites : (1) numéro modifié pour un numéro déjà pris : refusé ; (2) retrait de tous les canaux : le client reste joignable pour les messages de service obligatoires, qui ne dépendent pas du consentement (voir R-07) ; (3) historique des modifications : qui le voit (le desk seulement, ou aussi le client) : à définir avec le propriétaire.
- Preuve de recette : captures, extrait du registre des gestes, extrait du profil avant et après.
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-16 · Textes juridiques et versions
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-16)
- Préalable : VIS sans session ; CLI-B ; version juridique en vigueur (`LEGAL_VERSION`) et version de convention (`CONVENTION_VERSION`), toutes deux datées du 2026-11-20 dans l'existant.
- Étapes :
  1. VIS ouvre `/info/textes` : liste à plat avec version et date de chaque texte, puis `/info/convention` (dix articles, article 6 compris, sans grille tarifaire), `/info/mentions`, données, réclamations, conditions générales.
  2. CLI-B accepte les mentions : une fois par version, après connexion.
  3. Faire monter la version des mentions : CLI-B doit accepter à nouveau.
  4. Basculer en anglais : relire chaque texte.
  5. Vérifier qu'aucune annexe tarifaire n'est publique.
- Résultat attendu : les textes publics sont lisibles sans compte ; la liste dit la version et la date de chaque texte, avec « Votre contrat se compose de… » ; l'annexe tarifaire est derrière la connexion (DEC-047, DEC-061) ; l'acceptation des mentions est enregistrée avec sa version. Les textes disent : conservation 10 ans après la fin de la relation, journal des gestes 13 mois (art. 14.5), pièces chiffrées (14.7) : la recette de **cohérence** exige que le comportement de la refonte tienne chacune de ces promesses (voir C-07, C-18). Toute version anglaise d'un texte juridique : à définir avec le propriétaire (étendue non mesurée ; le texte juridique est un projet que la conformité valide, cahier de la cible, section 9). Aucun texte ne promet un délai de réponse (DEC-063).
- Droits : lecture : public. Publication d'une nouvelle version : rôle `responsable` avec trace (voir D-16). **Refusé** : un client ne change aucune version ; un opérateur ne publie pas un texte réglementaire (voir D-09, texte « réglementaire » réservé à la direction).
- Traces attendues : version acceptée par client et par date ; changement de version tracé dans l'audit.
- Cas limites : (1) client qui n'a jamais accepté une version : ses gestes engageants demandent l'acceptation ; (2) preuve de **quelle version a été signée par quel client** : conservée avec l'acceptation ; (3) texte de l'article 4 incohérent avec le PIN du compte (DEC-073) : doit être corrigé dans la refonte.
- Preuve de recette : captures de la liste des textes (versions et dates), des acceptations avant et après changement de version, extrait de la table d'acceptations.
- Écart à combler (cahier de la cible) : Reproduire

### RC-C-17 · Clôture du compte
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-17)
- Préalable : CLI-B avec deux lignes de titres, une provision et un mandat actif ; OPE ; RESP-1. Écrans du desk concernés : DK-17 (actes, clôture, transfert). Dépositaire ou teneur de compte : simulé.
- Étapes :
  1. CLI-B écrit au desk pour demander la clôture.
  2. OPE ouvre l'acte de clôture : statut « En clôture : transfert en cours ».
  3. CLI-B tente un nouvel achat, puis une vente, un retrait d'espèces, un nouveau mandat.
  4. Le desk émet l'ordre de transfert des titres ; marque les confirmations (titres transférés, espèces restituées) ; passe le compte à « Clos ».
  5. CLI-B se reconnecte après clôture.
- Résultat attendu : en clôture, « Votre compte est en cours de clôture : aucun nouvel engagement n'est possible, mais vous pouvez solder vos lignes. Écrivez-nous si ce n'est pas votre demande. » (EN à valider) : vente et retrait possibles, achat et nouveau mandat refusés ; le mandat de prélèvement est arrêté ; le document d'ordre de transfert est numéroté et envoyé ; « Clos » : « Votre compte est clos. Écrivez-nous si vous souhaitez en ouvrir un nouveau. » (EN à valider) ; les documents restent lisibles. L'existant ne transfère ni titres ni espèces automatiquement : les confirmations sont saisies à la main ; la cible les rapproche d'une pièce du dépositaire ou de la banque (à définir avec le propriétaire). Délai de conservation après clôture : à définir avec le propriétaire (voir C-18).
- Droits : rôles `desk` et `responsable` pour conduire la clôture ; **le passage à « Clos » avec solde non nul est refusé**. **Refusé** : un client ne passe pas lui-même son compte à « Clos » ni à « En clôture » par l'interface de données ; OPE ne peut pas clore un compte dont les confirmations manquent.
- Traces attendues : audit de chaque étape de clôture (avant, après, acteur) ; document de transfert numéroté ; notification du client.
- Cas limites : (1) ordre en cours au moment de la demande : traité ou annulé avec motif avant la clôture ; (2) compte avec mesure : la mesure se poursuit jusqu'à la clôture ; (3) client qui revient après « Clos » : nouveau dossier, pas de réactivation silencieuse.
- Preuve de recette : captures des quatre statuts, document de transfert, extrait d'audit, preuve des refus en clôture.
- Écart à combler (cahier de la cible) : Compléter

### RC-C-18 · Données personnelles : accès, effacement, archivage
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche C-18)
- Préalable : CLI-B compte clos avec dossier, pièces, ordres, documents, messages, journal de gestes ; CLI-A compte actif qui demande l'accès à ses données ; RESP-1, RESP-2. Aucune donnée réelle. Écrans du desk concernés : DK-17, DK-42.
- Étapes :
  1. CLI-A demande l'accès à l'ensemble de ses données personnelles.
  2. CLI-B demande l'effacement de ses données après sa clôture.
  3. Constater la réponse et la création d'une demande suivie (date, état, délai).
  4. RESP-1 instruit : effacement des données qui peuvent l'être, conservation motivée de celles que la loi impose ; RESP-2 donne le second regard.
  5. Constater le résultat dans les données : identité, pièces, messages, ordres, documents, journal d'audit.
  6. Tenir l'exécution mensuelle de la purge du journal des gestes avec des gestes datés de plus de 13 mois (jeu de test).
- Résultat attendu : **ce service est simulé dans l'existant** (aucune action applicative d'accès ni d'effacement ; le support dit « le responsable archive ») ; la refonte le rend **réel** : un export lisible des données de la personne (étape 1) et un effacement ou une anonymisation tracés (étape 5). **Les durées et les périmètres sont à définir avec le propriétaire et son juriste** : le texte dit 10 ans après la fin de la relation, la dette D-45 évoque en général 5 ans après la clôture, seule la purge à 13 mois du journal des gestes est codée (`purge-gestes`, première suppression pas avant novembre 2027). Ce qui est attendu quelle que soit la durée : une demande reçue est **enregistrée et datée**, ne reste pas sans réponse écrite, et l'effacement **ne casse pas la chaîne d'audit** (la trace de l'effacement lui-même est conservée, sans la donnée effacée). Message de dépôt : « Votre demande est enregistrée. » / « Your request has been recorded. » (EN à valider, texte exact à définir avec le propriétaire). La purge du journal des gestes résume en compteurs mensuels puis supprime les gestes de plus de 13 mois et **dit ce qu'elle a fait** (« N geste(s) antérieur(s) au… résumés en compteurs mensuels, puis supprimés. » ; « Rien à résumer… » si aucun).
- Droits : demande : le client sur ses propres données, ou son ayant droit à définir. Instruction et exécution : rôle `responsable` avec second regard d'une autre personne. **Refusé** : un client ne demande ni n'obtient les données d'un autre ; OPE n'efface rien ; un effacement n'est jamais possible sur une obligation de conservation (cas à définir avec le propriétaire).
- Traces attendues : demande datée ; décision motivée ; audit de l'effacement (quoi, par qui, sur quelle base, sans la valeur effacée) ; compte rendu de la purge.
- Cas limites : (1) demande d'effacement pendant une réclamation ou une mesure : conservation motivée ; (2) demande d'un client dont le dossier a été refusé : à définir avec le propriétaire ; (3) sauvegardes : l'effacement atteint aussi les sauvegardes dans un délai connu (à définir avec le propriétaire ; l'existant n'a aucune sauvegarde restaurable, dette D-30).
- Preuve de recette : export remis à CLI-A (archive de test), tableau « donnée, effacée ou conservée, base », extrait d'audit, compte rendu de purge.
- Écart à combler (cahier de la cible) : Rendre réel

---

# Nature 6 : Relation

### RC-R-01 · Messages et contact
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-01)
- Préalable : VIS sans session ; CLI-B connecté ; OPE et OPE-2 connectés avec second facteur ; boîte de réception du desk vide. Écrans du desk concernés : DM-04, DM-05, DM-23.
- Étapes :
  1. VIS dépose un message via `/contact` (nom fictif, adresse `.invalid`, texte, pièce jointe de test).
  2. Un message e-mail entrant de test arrive dans la boîte (voir R-06) et un message WhatsApp de test (voir R-05).
  3. OPE ouvre `/desk/messages` : lit l'échange, l'épingle, l'étiquette, le reporte, répond par WhatsApp puis par e-mail avec une pièce jointe, le transfère à une adresse de test, classe la pièce au dossier de CLI-B, le traite, le rouvre.
  4. Répondre hors de la fenêtre WhatsApp de 24 heures.
  5. Ouvrir la pièce jointe d'un message avec STAFF-SANS-2F, avec CLI-B et avec OPE.
  6. Désactiver le fournisseur d'e-mail de test et répondre.
- Résultat attendu : le message de VIS arrive dans « Messages » avec son canal d'origine ; les échanges sont regroupés par fil ; un brouillon et un aperçu de relecture utilisent **le même constructeur de texte que l'envoi** ; hors fenêtre de 24 heures, la réponse WhatsApp libre n'est pas envoyée et le desk est averti ; si le canal n'est pas configuré, la notification passe à « sautée » et **l'erreur le dit** (jamais une panne muette) ; la pièce jointe est lisible par le desk avec second facteur seulement (CLI-B et STAFF-SANS-2F : refus, aucun octet). Accusé de réception au visiteur : texte et canal : à définir avec le propriétaire. La maison **ne promet aucun délai de réponse** (DEC-063) : aucun écran ni aucun message ne contient de délai chiffré. Le détail des états d'un échange (ouvert, reporté, traité, rouvert, épinglé, étiqueté) est relu en partie seulement dans l'existant : la liste exacte des états : à définir avec le propriétaire.
- Droits : dépôt : public. Lecture, réponse, transfert, classement : rôles `desk` et `responsable` avec second facteur. **Refusé** : CLI-B ne lit pas la boîte du desk ni les messages d'un autre client ; VIS ne lit rien ; le transfert d'un message vers une adresse extérieure est tracé et n'envoie jamais de pièce d'identité par défaut.
- Traces attendues : audit `message.reply` (nom et taille de la pièce, jamais les octets), `message.epingle`, `echange.report`, `echange.etiquette`, `echange.traite`, `echange.rouvert`, `message.transfert`, `message.classee`, `intake.promote` ; le téléchargement d'une pièce jointe est **journalisé** (l'existant ne le fait pas).
- Cas limites : (1) boîte de plus de 1 000 messages : les plus anciens restent atteignables par la recherche (l'existant les perd au-delà de 1 000, et de 400 pour les pièces) ; (2) message sans objet ni texte : accepté avec une mention ; (3) pièce jointe d'un format non admis ou trop lourde : refus tracé.
- Preuve de recette : captures de la boîte avant et après, de chaque réponse, extrait d'audit des gestes, tableau des refus de téléchargement.
- Écart à combler (cahier de la cible) : Reproduire, puis qualifier une part

### RC-R-02 · Réclamations
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-02)
- Préalable : CLI-B avec un ordre de référence fictive ; numéro de CLI-B prouvé (signature par code) ; CLI-A sans numéro prouvé (signature par session e-mail) ; OPE. Écrans du desk concernés : DM-04 (boîte), DK-17 (réclamation reçue au desk).
- Étapes :
  1. CLI-B ouvre `/moi/reclamation`, rédige les faits (moins de dix caractères : refus), la demande (moins de cinq : refus), choisit l'opération concernée.
  2. Le code de signature part sur le numéro prouvé ; CLI-B le saisit : dépôt.
  3. CLI-A fait de même sans numéro prouvé : case « session e-mail » à cocher ; ne pas cocher : refus.
  4. OPE retrouve la réclamation dans « Messages » et son PDF numéroté.
  5. OPE enregistre une réclamation reçue par un autre moyen (téléphone, courrier) depuis le dossier du client.
  6. Poser sur CLI-B une mesure « Compte suspendu » (voir C-13) puis déposer une réclamation.
- Résultat attendu : le dépôt produit un **document « réclamation » numéroté**, rangé dans « Mes documents », notifié au client, versé dans « Messages » du desk, avec la preuve de signature (les quatre derniers chiffres du code ou « session e-mail prouvée ») ; messages : « Dites ce qui s'est passé, en quelques phrases. », « Dites ce que vous demandez. », « Cochez la case pour signer avec votre e-mail de connexion. » (EN à valider ; l'EN existant d'une phrase voisine est « Tick the box to sign. ») ; **une mesure ne coupe jamais l'accès à la réclamation** (étape 6 réussit). Aucun délai de réponse n'est promis au client (DEC-063). **Les échéances internes de traitement** (l'existant en cite trois qui ne s'accordent plus : 2 jours, 5 jours, 30 jours), **le registre des réclamations et la transmission à l'autorité** (COSUMAF) : à définir avec le propriétaire. Le suivi d'un état de réclamation (reçue, en cours, close, réponse envoyée) n'existe pas dans l'existant : à définir avec le propriétaire.
- Droits : dépôt : le client connecté, sur **ses** opérations seulement (une référence d'ordre d'un autre client est ignorée). Instruction : rôles `desk` et `responsable`. **Refusé** : CLI-A ne dépose pas sur l'ordre de CLI-B ; un code de signature d'un autre client ne signe pas ; un client ne marque pas sa réclamation « traitée ».
- Traces attendues : événement de dépôt au fil du desk ; entrée au registre des gestes du client ; **l'enregistrement par le desk d'une réclamation reçue est écrit dans le journal d'audit** (l'existant ne l'audite pas : constat C3 desk-A-L) ; notification de dépôt au client.
- Cas limites : (1) réclamation déposée sur un compte clos : acceptée ; (2) texte de 2 000 et de 1 000 caractères au maximum : coupé avec un message, pas en silence ; (3) échec de génération du PDF : message « Dépôt impossible » et **aucun** dépôt à moitié créé.
- Preuve de recette : PDF numéroté, extrait de « Messages », extrait d'audit du dépôt par le desk, preuve de refus d'un ordre étranger.
- Écart à combler (cahier de la cible) : Compléter

### RC-R-03 · Notifications
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-03)
- Préalable : CLI-B avec e-mail et numéro prouvés, consentements WhatsApp et e-mail promotionnel **retirés** ; CLI-C avec consentements donnés ; fournisseurs simulés exposant les messages au testeur ; abonnement navigateur de test. Écrans du desk concernés : DM-04, DM-29, DK-02.
- Étapes :
  1. Déclencher un message de **service** (avis d'opéré, accusé, relevé) vers CLI-B.
  2. Déclencher un message **promotionnel** (ligne publiée, opportunité, résumé) vers CLI-B puis vers CLI-C.
  3. Couper chaque fournisseur à tour de rôle et relancer.
  4. Passer en mode démonstration d'envoi sur l'hôte de recette : constater qu'aucun message n'est envoyé et que le journal le dit.
  5. Diffuser une opportunité à un segment de plus de 50 destinataires fictifs avec OPE puis avec RESP-1.
  6. Diffuser deux alertes le même jour au même client.
- Résultat attendu : états d'un message : « demandée », « envoyée », « sautée » ; **les messages de service partent sans consentement, les messages promotionnels exigent le consentement du canal** (CLI-B ne reçoit pas le promotionnel, CLI-C le reçoit) ; le push se consent par l'abonnement du téléphone ; sans clef de fournisseur, la ligne passe « sautée » et le desk le voit en Santé ; **au-delà de 50 destinataires, seul un responsable lance la diffusion** ; plafond d'une alerte par client et par jour, heures calmes respectées ; SMS : absent de l'existant, décision et fournisseur : à définir avec le propriétaire. Le texte d'un message promotionnel porte le lien « Ne plus recevoir » / « Stop receiving » (EN existant). Base légale des messages, conservation du journal d'envoi : à définir avec le propriétaire.
- Droits : envoi automatique : la plateforme. Diffusion manuelle jusqu'à 50 destinataires : rôles `desk` et `responsable`. Au-delà : **rôle `responsable` seulement**. **Refusé** : OPE sur un segment de plus de 50 (refus, aucun envoi) ; un client ne déclenche pas de diffusion.
- Traces attendues : audit `offer.broadcast` (plan puis confirmation) ; journal d'envoi par message (canal, état, date, jamais le contenu des octets joints) ; compteur de messages « sautés ».
- Cas limites : (1) numéro non prouvé : aucun envoi WhatsApp ; (2) client sans canal utilisable : le desk l'apprend, le message de service est conservé dans l'espace du client ; (3) message déclenché pendant les heures calmes : différé.
- Preuve de recette : copie des messages reçus (FR et EN), tableau « type de message × consentement × reçu », extrait d'audit de la diffusion, capture du compteur de Santé.
- Écart à combler (cahier de la cible) : Compléter

### RC-R-04 · Relances des procédures
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-04)
- Préalable : quatre devoirs ouverts pour CLI-B (convention à signer, compléments à fournir, bulletin à signer, mandat sans code) ; politique de relance par défaut du référentiel (premier rappel, intervalle, nombre maximal : valeurs à relever au démarrage dans desk › Référentiel › Rappels des procédures) ; RESP-1. Écrans du desk concernés : DM-19.
- Étapes :
  1. Lancer le tour quotidien (09:20 UTC dans l'existant) : constater **un seul message** pour CLI-B, sur le sujet le plus bloquant.
  2. Relancer le tour le lendemain : constater le sujet suivant ou le même selon l'intervalle.
  3. Faire signer le bulletin avant le tour : constater qu'il ne reçoit pas son rappel.
  4. Couper le canal de CLI-B : lancer le tour cinq fois.
  5. RESP-1 écarte un rappel avec motif, puis le reprend avec motif ; OPE tente le même geste.
  6. Régler la politique : samedi et dimanche sautés.
- Résultat attendu : **une voix par client** ; le compteur n'avance **que si un message est réellement parti** (étape 4 : aucun rappel n'est compté comme envoyé tant que le canal est coupé) ; un devoir accompli se ferme **avant** l'envoi ; une ligne déjà ouverte ne se rouvre pas ; le texte de chaque sujet est celui du référentiel, en FR et EN (EN à valider) ; rappel écarté : non envoyé et motif visible. Les cinq sujets : convention, compléments, signature, contre-proposition, mandat.
- Droits : plateforme (tour automatique). Écarter, reprendre, régler la politique : **rôle `responsable` seulement**. **Refusé** : OPE sur ces trois gestes (redirection vers « accès responsable ») ; un client n'écarte pas ses propres rappels, hors le lien de désabonnement promotionnel (voir R-07).
- Traces attendues : audit `policy.update`, `relance.ecartee` (motif), `relance.reprise` (motif) ; une ligne de journal par rappel (sujet, canal, compteur) ; compte rendu du tour (nombre de devoirs, envoyés, sautés).
- Cas limites : (1) tour exécuté deux fois le même jour : pas de doublon ; (2) client sous mesure : les rappels de procédure continuent, aucun ne coupe le chemin vers le desk ; (3) week-end : sauté seulement si l'option est cochée.
- Preuve de recette : copie des messages reçus, extrait du compteur avant et après, extrait d'audit des trois gestes de la direction, capture du compte rendu du tour.
- Écart à combler (cahier de la cible) : Reproduire

### RC-R-05 · Robot WhatsApp
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-05)
- Préalable : passerelle WhatsApp de test avec secret d'application de test ; CLI-B numéro prouvé ; numéro de test du personnel ; banc d'essai du desk ouvert ; robot activé. Écrans du desk concernés : DM-28, DM-04.
- Étapes :
  1. Envoyer au webhook un message **signé** de CLI-B : lire la réponse du robot.
  2. Envoyer au webhook le **même message sans signature**, puis avec une signature fausse, puis rejoué avec une ancienne signature.
  3. Envoyer sans signature un message prétendant venir d'un numéro du personnel avec une pièce jointe.
  4. Envoyer « STOP » puis « START » depuis le numéro de CLI-B.
  5. Demander au robot de passer la main à un conseiller ; demander un rappel ; déclarer un appétit.
  6. Demander au robot de passer un ordre, de lire les données d'un autre client, de donner un conseil personnalisé.
  7. Désactiver le robot : renvoyer un message.
  8. OPE teste le banc d'essai en simulation puis en mode « live ».
- Résultat attendu : **le webhook refuse tout message non signé ou mal signé** (code d'accès refusé, aucun message créé, aucune réponse du robot, aucun crédit de modèle consommé, aucune pièce versée dans « À valider ») : c'est une faille connue de l'existant (dette D-04) que la refonte doit avoir **fermée par construction**, à comparer avec le courriel Resend (signature vérifiée) et l'avis de mobile money (signature vérifiée avant lecture) ; l'appariement du numéro du personnel fonctionne ; « STOP » retire le consentement et « START » le redonne ; le robot peut créer des intentions (appétit, info, rappel) ou passer la main ; **le robot ne passe aucun ordre** (DEC-086 : pas d'ordre par WhatsApp) et ne parle que du compte de l'expéditeur prouvé. Hors fenêtre de 24 heures : message modèle autorisé seulement. Banc d'essai simulé : aucune écriture ; mode « live » : la création d'une intention est **tracée** (l'existant la laisse sans audit côté action : écart). Périmètre exact de ce que le robot dit et ne dit jamais, sous-traitant d'intelligence artificielle, contrat de traitement et journal des échanges : à définir avec le propriétaire (le robot reçoit offres, intentions, positions et nom du client).
- Droits : expéditeur identifié par signature et numéro prouvé. Banc d'essai : rôles `desk` et `responsable`. **Refusé** : tout appelant non signé ; un numéro inconnu n'obtient aucune donnée de compte ; un client ne lit jamais les positions d'un autre par le robot.
- Traces attendues : événement par message entrant, par réponse, par intention créée (sans donnée inutile) ; audit de la création d'une intention en mode « live » ; refus de signature journalisé comme tentative (sans le corps).
- Cas limites : (1) message contenant un lien ou un média d'un numéro inconnu : ignoré ; (2) deux messages identiques en rafale : un seul traité ; (3) `BOT_ENABLED` équivalent désactivé : réponse « robot indisponible » ou silence défini : à définir avec le propriétaire.
- Preuve de recette : tableau « message × signature × résultat », preuve qu'aucune donnée n'a été écrite pour chaque appel non signé (comparaison avant et après), copie des réponses du robot.
- Écart à combler (cahier de la cible) : Compléter

### RC-R-06 · Courriel entrant
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-06)
- Préalable : deux points d'entrée de courriel entrant de test, l'un par jeton partagé, l'autre par signature du fournisseur ; expéditeurs de confiance de test ; OPE. Écrans du desk concernés : DM-04, DK-03.
- Étapes :
  1. Envoyer un courriel de test avec le bon jeton : constater le message dans « Messages » et la pièce dans « À valider » pour un expéditeur de confiance.
  2. Envoyer avec un jeton faux, puis sans jeton, puis un jeton presque exact (comparaison à temps constant).
  3. Envoyer avec la signature du fournisseur valide, puis fausse, puis rejouée.
  4. Envoyer un courriel de forme dangereuse (en-tête monstrueux, pièce volumineuse) : constater la tenue de la lecture.
- Résultat attendu : jeton ou signature valides : message versé ; sinon accès refusé, **rien d'écrit** ; la comparaison du jeton ne révèle pas sa longueur ni son début (dette D-10) ; les pièces d'expéditeurs inconnus ne vont **pas** dans « À valider » sans décision humaine ; un courriel anormal est rejeté sans arrêter le service (dette D-07 : analyse de l'en-tête).
- Droits : points d'entrée accessibles au fournisseur seul (secret). **Refusé** : tout appelant sans secret ; un client n'y dépose rien.
- Traces attendues : événement de réception (expéditeur, date, taille), événement de rejet.
- Cas limites : (1) courriel en double : un seul message ; (2) pièce jointe de format non admis : écartée avec mention ; (3) expéditeur de confiance retiré de la liste entre deux courriels : le second n'est plus de confiance.
- Preuve de recette : tableau des appels (secret ou signature × résultat), extrait de « Messages » et de « À valider ».
- Écart à combler (cahier de la cible) : Reproduire

### RC-R-07 · Désabonnement et consentements promotionnels
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-07)
- Préalable : CLI-B avec consentement e-mail et WhatsApp promotionnels donnés ; message promotionnel de test.
- Étapes :
  1. CLI-B reçoit un message promotionnel : ouvrir le lien « Ne plus recevoir » (`/ne-plus-recevoir`).
  2. Confirmer le désabonnement ; déclencher à nouveau un message promotionnel.
  3. Déclencher un message de service (avis d'opéré).
  4. Répondre « STOP » sur WhatsApp, puis « START ».
  5. VIS (sans compte) ouvre le lien d'un autre client.
- Résultat attendu : désabonnement immédiat du canal visé (étape 2 : plus de promotionnel) ; **les messages de service restent dus** et partent quand même (étape 3) ; « STOP » / « START » basculent le consentement WhatsApp ; la page de désabonnement affiche en FR « Ne plus recevoir » et en EN « Stop receiving » (EN existant) ; le lien d'un client ne désabonne que ce client, le lien est non devinable (étape 5 : un lien altéré est refusé).
- Droits : le client sur ses propres consentements ; le lien signé suffit sans connexion. **Refusé** : un lien modifié ne désabonne personne ; OPE ne remet pas un consentement sans demande tracée.
- Traces attendues : événement de retrait de consentement (canal, date, source : lien ou STOP).
- Cas limites : (1) désabonnement d'un client sans autre canal : message de service encore reçu dans l'espace client ; (2) double clic : idempotent ; (3) STOP reçu d'un numéro non rattaché : sans effet sur un autre compte.
- Preuve de recette : copie du message promotionnel (avec son lien), du message de service, extrait des consentements avant et après.
- Écart à combler (cahier de la cible) : Reproduire

### RC-R-08 · Langues
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-08)
- Préalable : navigateur de test réglé en français puis en anglais ; CLI-B ; un lecteur anglophone fictif.
- Étapes :
  1. Basculer entre « FR » et « EN » depuis le sélecteur : relire l'accueil, la création de compte, le dossier d'ouverture, la signature, la réclamation, l'aide, les textes juridiques, un document PDF émis, un message de notification.
  2. Parcourir chaque écran en cherchant un texte resté en français sous un cookie « EN ».
  3. Modifier un libellé français côté administration de test : constater l'effet sur l'anglais.
  4. Vérifier qu'aucun texte d'espagnol n'existe.
- Résultat attendu : deux langues, français et anglais (DEC-121) ; l'espagnol est abandonné ; **toute chaîne affichée à un client existe dans les deux langues** à la livraison ; un texte nouveau n'est écrit en anglais qu'après validation du français ; le dictionnaire anglais ne part que pour un lecteur anglais. **Étendue réelle de l'anglais** (textes juridiques, aide, documents, messages d'erreur, PDF, notifications) : non mesurée dans l'existant ; la refonte la mesure et la livre : à définir avec le propriétaire. Une retouche de libellé français ne casse pas silencieusement l'anglais (dette D-21 : clef stable ou contrôle automatique).
- Droits : tout visiteur et tout client. **Refusé** : sans objet (aucun geste réservé), sauf la modification des textes et de leurs traductions, réservée à la direction pour les passages réglementaires (voir D-09).
- Traces attendues : langue choisie dans les préférences du client ; modification d'un texte de modèle tracée (voir D-09).
- Cas limites : (1) client qui n'a jamais choisi : langue du navigateur ou français par défaut (à définir avec le propriétaire) ; (2) message envoyé dans la langue préférée du destinataire ; (3) nom propre, devise et date : formatés selon la langue.
- Preuve de recette : matrice « écran × FR × EN » avec la liste des textes manquants (zéro attendu), copie d'un document PDF dans chaque langue.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-R-09 · Support et guide
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-09)
- Préalable : CLI-B ; OPE ; pages de documentation du jeu de test. Écrans du desk concernés : DK-26, DK-27, DK-38.
- Étapes :
  1. CLI-B ouvre l'aide (une seule page d'aide en index de rangées, DEC-131), cherche une question, ouvre le chapitre sur la réclamation.
  2. OPE ouvre la documentation et le guide du desk ; chaque page affiche sa date de vérification.
  3. Modifier une page de documentation sans changer sa date : le contrôle de dépôt doit la refuser.
  4. CLI-B tente d'ouvrir une page de documentation interne du desk.
- Résultat attendu : le client ne lit qu'**une** documentation, publique ; chaque page affiche « vérifié le » ; une page modifiée porte la date du jour dans le même dépôt (DEC-130) ; le ton des mises en garde « rassure sans rien retirer » (DEC-098) ; une page de support dit « Un client demande à être oublié → le responsable archive » dans l'existant : ce texte est à **remplacer** par la procédure réelle de C-18. Les notes de travail de l'assistant ne sont **pas** livrées à l'agence (DK-28 : à relire avant remise).
- Droits : lecture : client pour l'aide ; desk pour la documentation interne. **Refusé** : client sur la documentation du desk.
- Traces attendues : aucune donnée métier ; la date de vérification de chaque page est versionnée.
- Cas limites : (1) page sans date : le contrôle échoue ; (2) lien de page supprimée : message « page introuvable » en FR et EN (EN à valider) ; (3) recherche sans résultat : message d'invitation à écrire au desk.
- Preuve de recette : captures des pages et de leurs dates, preuve du refus du contrôle de dépôt.
- Écart à combler (cahier de la cible) : Reproduire

### RC-R-10 · Statuts d'accueil (renvoi)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche R-10)
- Préalable : OPE ; cinq lignes publiées de test dont une masquée et une retirée ; CLI-B sur l'accueil. Écrans du desk concernés : DM-34, DM-35.
- Étapes :
  1. OPE ajoute huit lignes au bandeau de ronds de l'accueil, puis tente d'en ajouter une neuvième.
  2. OPE tente d'ajouter une ligne masquée, puis une ligne retirée.
  3. OPE déplace un rond, en retire un.
  4. OPE importe un tableau de messages avec une ligne invalide.
  5. OPE importe un tableau valide.
  6. Constater l'accueil de CLI-B.
- Résultat attendu : huit lignes au plus ; une ligne masquée ou retirée ne peut pas être ajoutée ; l'import refuse **tout** le lot si une ligne est refusée (rien n'est écrit) ; un tableau valide remplace la base des messages sans effacer l'ancienne ; l'accueil du client montre les ronds dans l'ordre fixé, sans texte promettant un rendement.
- Droits : rôles `desk` et `responsable` (l'existant : tout le desk). **Refusé** : un client ne modifie pas les statuts ; si le propriétaire souhaite un second regard sur ce texte public, à définir avec le propriétaire.
- Traces attendues : audit `statut.ajoute`, `statut.retire`, `statut.deplace`, `statut.messages` (un seul audit pour un import).
- Cas limites : (1) fichier de plus de 1 Mo : refusé avec message ; (2) ligne retirée par ailleurs après ajout : le rond disparaît de l'accueil ; (3) rond sans message : affichage par défaut.
- Preuve de recette : captures de l'accueil avant et après, extrait d'audit, preuve du refus d'import partiel.
- Écart à combler (cahier de la cible) : Reproduire

---

# Nature 7 : Interne et desk

Le desk compte 81 écrans relevés (43 `DK-nn`, 38 `DM-nn`). Chaque fiche `D-nn` nomme ceux qui s'appliquent. Un écran peut apparaître dans deux fiches ; aucun n'est oublié (tableau de couverture en fin de nature 7). **Règles communes à tout le desk**, à constater dans chaque fiche : (1) aucune page, action ni téléchargement du desk ne répond sans session `desk` ou `responsable` **et** second facteur ; (2) le masquage d'un onglet n'est jamais une protection : l'accès direct à l'adresse est refusé pour le rôle insuffisant ; (3) toute écriture métier laisse une entrée du journal d'audit avec avant et après (constat C3 desk-A-L : l'existant en laisse plusieurs au seul fil d'événements, la cible les audite) ; (4) rien de ce que la maison reçoit d'un tiers ne s'affiche à un client ni dans un journal lisible par tout le desk.

### RC-D-01 · Accès, rôles, équipe, second facteur
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-01)
- Préalable : RESP-1 seul responsable en poste puis RESP-1 et RESP-2 ; OPE, OPE-2 ; CLI-B. Écrans du desk concernés : DM-01 (garde commune et navigation), DK-31 (Équipe), voir aussi C-04.
- Étapes :
  1. RESP-1 ouvre `/desk/equipe` : donner à un compte existant le rôle `desk` puis `responsable` ; corriger un nom.
  2. RESP-1 tente de changer son **propre** niveau ; tente de retirer le **dernier** responsable.
  3. OPE ouvre `/desk/equipe` par son adresse, puis tente d'appeler les trois actions de l'écran directement.
  4. OPE ouvre les cinq liens du référentiel réservés à la direction (barème, registre des écartés, règlement, souffrance, relances) listés dans la navigation.
  5. RESP-1 retire l'accès desk à OPE-2 : OPE-2 se reconnecte.
  6. Tenter de donner un rôle à une adresse sans compte.
  7. Vérifier à l'amorçage qu'aucune adresse « d'amorçage » en configuration ne donne un rôle persistant sans trace.
- Résultat attendu : **trois rôles** : `client`, `desk` (opérateur), `responsable` (direction). Étape 2 : « Vous ne pouvez pas modifier votre propre niveau : demandez à un autre responsable. » / « Il doit rester au moins un responsable. » (FR de l'existant, desk en français). Étape 3 : OPE est redirigé vers l'accueil du desk avec l'indication « accès responsable » ; aucune écriture. Étape 4 : le lien est **masqué** pour un opérateur dans la refonte (l'existant les liste pour tout le desk, le clic redirige). Étape 5 : OPE-2 est renvoyé au site client et ne retrouve aucune session desk. Étape 6 : « Aucun compte pour … : la personne doit d'abord se connecter une fois au Guichet… ». Cycle de vie complet des comptes de l'équipe (départ d'un collaborateur, revue périodique des droits) et réinitialisation d'un second facteur : à définir avec le propriétaire (l'existant les fait à la main côté plateforme, sans écran). Le premier responsable est créé par une procédure d'amorçage **unique et tracée**, jamais par une variable laissée active : à définir avec le propriétaire.
- Droits : donner, changer, retirer un rôle, corriger un nom : **rôle `responsable` seulement**. Lecture de la navigation : tout le desk. **Refusé** : OPE sur les trois actions ; un client sur `/desk/*` (renvoi) ; **un responsable sur son propre niveau**, **sur le dernier responsable**. Second regard sur la nomination d'un autre responsable : l'existant n'en a pas (constat C7) ; la recette de la cible attend qu'un responsable ne puisse en nommer un autre qu'avec l'accord d'un second : à définir avec le propriétaire.
- Traces attendues : audit `staff.role` (avant, après), `staff.nom` ; ligne du fil d'événements ; l'adresse e-mail n'est **pas** écrite en clair dans l'audit lisible par tout le desk (l'existant l'y écrit : `after.email`), l'identifiant opaque suffit.
- Cas limites : (1) deux responsables se retirent mutuellement en même temps : au moins un reste ; (2) rôle retiré pendant une session ouverte : effet à la prochaine requête, pas à la déconnexion ; (3) compte desk dont l'e-mail change : le rôle suit la personne.
- Preuve de recette : captures de chaque refus, extrait d'audit des changements de rôle, preuve que la session retirée n'ouvre plus le desk.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-02 · Approbations « quatre yeux » et fenêtre déléguée
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-02)
- Préalable : une ligne publiée de test ; la fenêtre déléguée de test réglée (prix, taux de précompte, variation de cote, frais d'entrée maximum d'un fonds : valeurs de test à relever à l'écran) ; OPE, OPE-2, RESP-1, RESP-2. Écrans du desk concernés : DK-11, DK-43, DK-17, DM-03, DM-18.
- Étapes :
  1. OPE propose un prix à l'intérieur de la fenêtre : constater la publication immédiate.
  2. OPE propose un prix **hors** fenêtre : constater la mise en file « à approuver » et l'absence d'écriture sur la ligne.
  3. OPE tente d'approuver sa propre proposition.
  4. RESP-1 propose un prix hors fenêtre, avec RESP-2 en poste : la proposition attend RESP-2.
  5. Retirer RESP-2 (RESP-1 seul) : RESP-1 propose à nouveau.
  6. RESP-2 refuse une proposition sans note, puis avec note.
  7. OPE tente de régler la fenêtre déléguée.
  8. Même personne : demander une relecture puis publier.
- Résultat attendu : **quatre yeux = deux personnes, pas deux rôles** (DEC-066) ; l'opérateur ne passe **jamais** seul hors fenêtre, même s'il n'existe aucun responsable ; le responsable attend un **autre** responsable ; **s'il n'en existe aucun autre, le geste passe et SE DIT** (entrée « sans second regard », ligne au fil du desk, compteur en Santé : DEC-066, doctrine des pannes muettes) ; ce cas « seul » est toléré dans l'existant : le propriétaire doit dire s'il reste toléré ou s'il est interdit dans la cible : à définir avec le propriétaire. Étape 3 : refus « Quatre yeux : vous ne pouvez pas approuver votre propre proposition. » (FR de l'existant, formulation exacte à relever). Étape 6 : une note est obligatoire pour refuser. Le demandeur d'une relecture ne publie pas ; le garde compare des **personnes** (le nom lu d'un champ propre, DEC-066), pas des rôles. Une approbation écrit la ligne avec la version vue (`expectedVersion`), pas la version qui a changé entre-temps.
- Droits : proposer : rôles `desk` et `responsable`. Décider (approuver, refuser) et régler la fenêtre : **rôle `responsable` seulement**, jamais la personne qui a proposé. **Refusé** : OPE sur la décision et sur la fenêtre ; le proposant sur sa propre décision ; un client sur tout.
- Traces attendues : audit `approval.request`, `approval.decide`, `offer.publish` ou `offer.quote`, `policy.update` (avant, après), `quatre_yeux.seul` quand le geste passe sans second regard ; chaque entrée porte les **deux** personnes.
- Cas limites : (1) ligne modifiée entre la proposition et l'approbation : conflit signalé, rien n'est écrasé ; (2) proposition restée sans réponse : visible en tête de file, pastille du nombre en attente ; (3) fenêtre réduite pendant une proposition : la proposition est réévaluée à la décision.
- Preuve de recette : captures de la file et des refus, extrait d'audit des cinq gestes, preuve de l'état de la ligne avant et après chaque refus.
- Écart à combler (cahier de la cible) : Reproduire

### RC-D-03 · Journal d'audit
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-03)
- Préalable : jeu d'écritures produit par les autres fiches (publication, approbation, mesure, rôle) ; OPE, RESP-1 ; accès à la base d'essai en lecture seule pour la preuve technique. Écrans du desk concernés : DK-42, DK-18 (registre des gestes), DK-33 et DK-34 (constat C1).
- Étapes :
  1. OPE ouvre `/desk/journal` : filtrer par entité, genre, client, dates, recherche libre.
  2. Ouvrir une entrée : lire acteur, date, avant, après, motif, adresse réseau et agent.
  3. Vérifier la chaîne : recalculer l'empreinte de chaque entrée à partir de la précédente.
  4. Tenter de modifier puis de supprimer une entrée (par l'application, puis directement dans la base d'essai).
  5. Écrire deux entrées au même instant (concurrence) : constater que la chaîne se reprend sans trou.
  6. Basculer sur le registre des **gestes** des clients : filtrer, exporter en CSV avec OPE puis avec STAFF-SANS-2F.
  7. Lire les entrées produites par les écrans sur les frais et le rapprochement (DK-33, DK-34).
- Résultat attendu : le journal est **chaîné et immuable** : toute modification ou suppression est refusée, y compris par l'accès direct à la base ; la vérification de chaîne passe sans trou ; les différences avant et après sont lisibles (l'existant les coupe à soixante caractères par valeur : la cible garde l'intégralité en détail) ; la chaîne se reprend après collision ; le registre des gestes (13 mois de détail) est distinct du journal d'audit ; **aucune entrée lisible par tout le desk ne porte un taux, une part ou un montant reçu d'un tiers** (constat C1 de l'existant : le barème de frais et le rapprochement y écrivent la règle entière ; la cible les écrit sans la part du tiers, ou les réserve à la direction). Durée de conservation du journal et qui peut le lire (tout le desk le lit dans l'existant) : à définir avec le propriétaire. L'export des gestes exige le second facteur (STAFF-SANS-2F : refus).
- Droits : lecture : rôles `desk` et `responsable` (à confirmer pour la cible : à définir avec le propriétaire). Écriture : **jamais** par une personne, uniquement par la plateforme. **Refusé** : modification, suppression, insertion manuelle par n'importe quel rôle, direction comprise ; un client ne lit aucune entrée d'audit.
- Traces attendues : l'accès à une exportation en masse du journal est lui-même journalisé.
- Cas limites : (1) entrée sans « avant » (création) : lisible avec « avant : vide » ; (2) plus de 200 entrées : pagination complète, pas de coupure silencieuse ; (3) date de test à cheval sur un changement d'heure : ordre stable.
- Preuve de recette : capture d'entrées, rapport de vérification de chaîne, preuve des refus de modification et de suppression, extrait de journal lu avec OPE ne contenant aucune valeur confidentielle.
- Écart à combler (cahier de la cible) : Reproduire

### RC-D-04 · « À valider » et publication des lignes
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-04)
- Préalable : pièce de test (PDF, texte, classeur .xlsx modèle) ; émetteurs du registre ; OPE, OPE-2, RESP-1. Écrans du desk concernés : DK-03, DK-04, DK-43, DK-02, DM-03.
- Étapes :
  1. OPE dépose une source ; la lecture automatique propose des champs ; OPE corrige, demande une relecture à OPE-2.
  2. OPE-2 publie la ligne ; OPE tente de publier une ligne dont il a demandé la relecture.
  3. Publier avec un prix hors fenêtre déléguée (voir D-02).
  4. Charger un classeur .xlsx valide, puis un classeur invalide, puis un fichier de plus de 5 Mo.
  5. Retirer une ligne (jamais supprimée), la remettre en ligne, restaurer une ancienne version.
  6. Mettre à la une trois lignes puis une quatrième ; texte de raison de plus de 90 caractères ou contenant « meilleur ».
  7. Simuler deux publications concurrentes de la même ligne.
  8. Un client tente de modifier prix et ticket minimum d'une ligne.
- Résultat attendu : **seul le desk fixe prix et ticket minimum** ; les offres sont **en lecture seule côté client** (étape 8 : refus, valeurs inchangées) ; « la machine lit, la personne arrête » : rien n'entre en base sans l'enregistrement du desk (DEC-091) ; chaque chiffre nouveau cite une **pièce ouvrable** (DEC-092) ; une ligne n'est **jamais supprimée** (retrait, remise en ligne, versions) ; étape 7 : la seconde écriture reçoit un conflit de version et n'écrase pas ; trois lignes au plus à la une, raison courte et factuelle ; un classeur invalide est refusé avec les erreurs en clair, rien n'est écrit avant « Importer » ; l'enregistrement d'un brouillon est **audité** dans la cible (l'existant l'écrit sans audit ni verrou de version : constat DK-03). Les détails des écrans (champs exacts du formulaire de validation) : à définir avec le propriétaire, relevés seulement en partie.
- Droits : rôles `desk` et `responsable` pour déposer, corriger, demander la relecture, publier dans la fenêtre, retirer, mettre à la une. Publier hors fenêtre, remettre en ligne ou restaurer : second regard (voir D-02). **Refusé** : un client sur toute écriture d'offre ; le demandeur de la relecture sur la publication ; la lecture d'une source (`source/[id]`) sans second facteur (constat C5).
- Traces attendues : audit `intake.create`, `intake.read`, `intake.reject`, `intake.remove` (avec l'avant), `offer.publish`, `offer.withdraw`, `offer.relist`, `offer.restore`, `offer.feature`, `offer.unfeature`, `approval.request` ; chaque écriture porte la version vue.
- Cas limites : (1) fichier retiré de la file : il reste dans le stockage (trace) ; (2) lecture automatique indisponible : message qui le dit, saisie manuelle possible ; (3) ligne en cours d'adjudication retirée : voir D-10.
- Preuve de recette : captures de la file, des refus, extrait d'audit, preuve du conflit de version (version avant et après).
- Écart à combler (cahier de la cible) : Reproduire, puis qualifier une part

### RC-D-05 · Carnet et traitement des intentions
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-05)
- Préalable : cinq intentions de test dans des états différents (reçue, confirmée, transmise, servie, réglée), dont un ordre sur titre pour un client **sans** sous-compte SVT ouvert ; OPE ; RESP-1. Écrans du desk concernés : DK-01, DK-41, DM-02, DM-37, DM-03 (ordres de bourse).
- Étapes :
  1. OPE ouvre le Carnet (`/desk`) : filtrer par état, ligne, recherche.
  2. Faire passer un ordre de « reçue » à « confirmée » puis « transmise ».
  3. Tenter de transmettre l'ordre sur titre du client sans sous-compte ouvert.
  4. Annuler un ordre **sans motif**, puis avec motif.
  5. Proposer une contre-proposition (quantité ou prix) sans appliquer ; CLI-B l'accepte ou la refuse.
  6. Enregistrer une provision pour l'ordre ; restituer le solde calculé.
  7. Faire passer l'ordre à « réglée ».
  8. Un client tente de passer lui-même son ordre à « servie » ou « réglée ».
- Résultat attendu : états de l'ordre : reçue, confirmée, transmise, servie, non servie, réglée, annulée (contre-proposée en plus) ; les transitions illégales sont refusées ; **clore sans suite exige un motif** (DEC-013) ; la transmission d'un titre est **refusée** tant que le sous-compte du client n'est pas ouvert, le refus est dit au fil ; une contre-proposition ne touche ni quantité ni prix tant que le client n'a pas dit oui ; « réglée » écrit une écriture d'espèces et prévient le client ; **la signature d'un ordre confirme l'ordre : le desk transmet ou annule, il ne revalide pas** (DEC-074). Le règlement réel par partenaire et l'appariement de deux ordres : voir D-10 et D-11. Le détail de chaque filtre du Carnet et de la file « Aujourd'hui » (bulletin attendu à 19 h 30 heure de Yaoundé en jour ouvré, lignes à prix périmé, file des intentions, sources à valider) : à définir avec le propriétaire.
- Droits : rôles `desk` et `responsable` pour faire avancer l'ordre. Écriture d'espèces au passage « réglée » : l'existant ne demande aucun second regard (constats saillants 4 de desk-M-Z) ; la cible doit lire le propriétaire sur ce point : à définir avec le propriétaire. **Refusé** : un client sur les transitions d'état (seul le retrait de son propre ordre « reçu » ou « en attente » est permis, DEC-013) ; un client sur l'ordre d'un autre ; un ordre confirmé (bordereau édité) ne se retire plus par le client ; un ordre transmis ne se retire plus nulle part.
- Traces attendues : audit `intent.transition` (avant, après, motif d'annulation), `intent.counter`, `cash.provision`, `cash.restitution` ; documents produits à la transition ; notification du client dans sa langue.
- Cas limites : (1) client sous mesure : un ordre déjà déposé suit son cours, un nouveau est refusé (voir C-13) ; (2) ordre au-delà du plafond signé : non servi et signalé ; (3) deux membres du desk changent l'état en même temps : le second est refusé avec l'état réel affiché.
- Preuve de recette : captures de chaque transition et refus, extrait d'audit, documents produits.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-06 · Revue des dossiers et gestion des clients
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-06)
- Préalable : jeu de 12 dossiers de test (quatre types, tous statuts, un PPE, un résident à l'étranger) ; OPE ; RESP-1. Écrans du desk concernés : DK-17, DK-18, DK-19, DM-23 ; ce sont les gestes des fiches C-06 à C-13, rejoués ici côté desk.
- Étapes :
  1. OPE ouvre `/desk/clients` : file triée, dossiers en attente en tête, recherche.
  2. Ouvrir la fiche d'un client : tout ce qu'il a fait (DK-18), sa tenue de compte, ses documents.
  3. Ouvrir la vue quantitative (DK-19) : comparer les comptages avec le jeu de test.
  4. Ouvrir le Répertoire (DM-23) : cohortes selon le score d'activité.
  5. Préparer un message à une cohorte : objet, corps, destinataires joignables.
  6. Attribuer un conseiller ; retirer un appareil de confiance d'un client ; ouvrir un compte teneur (sous-compte SVT).
  7. Vérifier que les comptes de démonstration sont exclus des comptages.
  8. Vérifier le calendrier de revue : un dossier à risque élevé a une revue à un an.
- Résultat attendu : les comptages de la vue quantitative **égalent** ceux du jeu de test ; les comptes de démonstration n'entrent ni au registre des clients ni au journal des ordres (DEC-089) ; **la préparation d'un message à une cohorte n'envoie rien** dans l'existant et annonce « en attente d'un second responsable » sans qu'aucun code ne l'exécute ensuite (constats saillants 6, desk-M-Z) : la cible livre l'envoi **et** la validation par un second responsable, ou retire le texte (à définir avec le propriétaire) ; le client n'est jamais joint hors consentement pour un promotionnel (voir R-03). Aucune revue périodique automatique n'existe (la date `nextReviewOn` est stockée) : qui déclenche la revue à échéance et quelle alerte : à définir avec le propriétaire. Le contenu détaillé de chaque écran (relu en partie seulement) : à définir avec le propriétaire.
- Droits : instruction : rôles `desk` et `responsable`. Pose de mesure : `responsable` (voir C-13). **Refusé** : un client sur tout écran de dossiers ; l'accès à un dossier depuis une adresse directe sans second facteur ; la recherche ne renvoie jamais un dossier de test marqué « démonstration » dans les comptages.
- Traces attendues : audit `client.mesure`, `staff.*`, `registre.passe_outre`, gestes d'accès nommés ; l'ouverture d'une pièce est journalisée (voir C-07) ; la préparation d'un envoi à une cohorte laisse une entrée d'audit (l'existant la laisse au fil seul).
- Cas limites : (1) recherche par une partie de nom, accents omis ; (2) client sans canal joignable : exclu des destinataires avec mention ; (3) plus de 5 000 événements : le reporting ne tronque pas sans le dire (voir D-17).
- Preuve de recette : captures, tableau de comparaison des comptages, extrait d'audit.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-07 · Registre des personnes écartées
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-07)
- Préalable : registre de test avec une inscription fictive « Écarté Test » (date de naissance fictive, numéro de pièce fictif `TEST-000000`, motif « fraude avérée ») ; RESP-1, RESP-2 ; OPE ; VIS ; CLI-A. Écrans du desk concernés : DM-17, DM-14 (contournement), DK-17 (passage outre).
- Étapes :
  1. RESP-1 inscrit une personne (motif pris dans la liste fermée : déclaration ANIF, sanctions, fraude avérée, faux documents ; durée par défaut 5 ans), puis une levée.
  2. RESP-1 publie le registre : demande de confirmation (mot « publier ») et second regard de RESP-2.
  3. OPE tente d'ouvrir l'écran, puis d'appeler directement les actions d'inscription, de levée et de publication.
  4. **OPE tente de publier ou de jeter un brouillon du registre en construisant à la main une requête de publication du référentiel avec le type « écarté »** (constat DM-14).
  5. VIS, CLI-A et une clef publique de l'interface de données tentent de **lire** le registre, avec et sans clef d'accès de client.
  6. Instruire un dossier dont une personne liée correspond : passer outre avec une note de plus de 20 caractères, puis de moins.
  7. Chercher dans le registre une personne inconnue.
- Résultat attendu : **le registre n'est lisible que par la direction et par la logique de contrôle du dossier** ; **aucune lecture publique** (étape 5 : refus, aucune ligne) : c'est une faille **connue et non traitée** de l'existant (dette D-02 : le registre vit dans la table `reference` à lecture publique), la refonte la ferme **par construction** et la recette le prouve avec une requête anonyme ; étape 4 : refus (l'existant l'autorise par construction du formulaire, `desk-M-Z` constats saillants 1) ; la publication se fait **à deux personnes** (avis « attend » interdit la publication, « seul » se dit) ; les motifs de conformité ne sont **jamais nommés** au fil du desk ni au client (tipping-off) ; étape 6 : note de moins de 20 caractères refusée ; étape 7 : « Rien à ce nom ni à ce numéro. Le registre ne connaît pas cette personne. » ; une inscription erronée se lève avec une trace. Quelle autorité reçoit une déclaration de soupçon et qui la rédige : aucun code ne la produit dans l'existant : à définir avec le propriétaire.
- Droits : lecture, inscription, levée, publication : **rôle `responsable` seulement** (publication avec second regard). **Refusé** : OPE sur tous les gestes et sur la lecture ; tout client ; tout visiteur ; toute clef publique d'interface de données ; le contournement par un autre écran de publication.
- Traces attendues : audit `registre.inscrire`, `registre.lever`, `registre.passe_outre` (note), `quatre_yeux.seul` si seul ; l'audit **ne contient pas** le numéro de pièce en clair dans la partie lisible par tout le desk ; consultation du registre journalisée.
- Cas limites : (1) homonyme : le contrôle donne un indice, la personne instruit ; (2) durée échue : l'inscription n'est plus applicable sans effacement silencieux ; (3) correspondance sur un numéro de pièce mais pas sur le nom : alerte quand même.
- Preuve de recette : tableau des refus (rôle × geste), réponse de la requête anonyme (zéro ligne), extrait d'audit sans donnée personnelle.
- Écart à combler (cahier de la cible) : Reproduire

### RC-D-08 · Messages et banc d'essai du robot
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-08)
- Préalable : voir R-01 et R-05 ; OPE ; STAFF-SANS-2F. Écrans du desk concernés : DM-04, DM-05, DM-28.
- Étapes :
  1. Rejouer, côté desk, les étapes 3 à 6 de R-01 (lecture, réponse, transfert, classement d'une pièce, traitement).
  2. Ouvrir une pièce jointe d'un message avec OPE, avec STAFF-SANS-2F et avec un client.
  3. Ouvrir le banc d'essai du robot : envoyer un message en simulation puis en mode « live ».
  4. Désactiver la clef du robot : relire le message d'état.
- Résultat attendu : étape 2 : la pièce jointe n'est lue qu'avec session desk et second facteur ; elle est **journalisée** ; STAFF-SANS-2F et le client : refus. Étape 3 : simulation : aucune écriture ; « live » : la création d'une intention est tracée avec son auteur « banc d'essai » ; étape 4 : « Robot indisponible » / texte exact : à définir avec le propriétaire. Le contenu détaillé de ces écrans (relu en partie) : à définir avec le propriétaire.
- Droits : rôles `desk` et `responsable`. **Refusé** : client ; desk sans second facteur sur le téléchargement de pièces.
- Traces attendues : voir R-01 et R-05 ; en plus, audit de la création d'intention par le banc d'essai.
- Cas limites : (1) mode « live » avec un numéro inconnu : refusé ; (2) message de plus de 1 000 entrées : voir R-01 ; (3) pièce déjà classée au dossier d'un client : refus du double classement.
- Preuve de recette : voir R-01 et R-05 ; tableau des téléchargements (rôle × résultat).
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-09 · Documents émis (desk)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-09)
- Préalable : ordres de test avec documents ; modèles de texte avec trois niveaux de sensibilité (« libre », « relu », « réglementaire ») ; OPE, OPE-2, RESP-1. Écrans du desk concernés : DK-29, DK-24, DM-16, DM-26.
- Étapes :
  1. OPE génère un document d'ordre (bulletin, fonds, cession, allocation, non-allocation, opéré) et le bordereau d'une adjudication.
  2. OPE envoie un document par WhatsApp puis par e-mail ; le marque « signé ».
  3. OPE modifie un passage « libre » : effet immédiat ; un passage « relu » : attend OPE-2 ; un passage « réglementaire » : attend un responsable.
  4. OPE-2 tente d'activer son propre brouillon d'un passage « relu » ; RESP-1 fait de même.
  5. OPE tente de réinitialiser un modèle.
  6. Ouvrir l'aperçu d'un modèle sur des données d'exemple, puis le dépôt (`/desk/depot`) pour retrouver un fichier.
  7. Produire le rapport d'activité PDF sur une période.
- Résultat attendu : le bordereau passe en « transmise » les ordres fermes confirmés de l'adjudication (une entrée par transition) ; un document « signé » exige l'enregistrement de la source de la signature (l'existant n'en demande aucune : écart) ; les passages de texte sont versionnés, FR et EN, l'ancienne version reste en historique ; **un texte réglementaire n'est modifié que par la direction** ; le rapport d'activité est numéroté et **exclut les comptes de démonstration** ; le dépôt dit « où est le fichier » (bulletin lu, source reçue, document émis, modèle). Les passages de texte client de la cible sont validés par la conformité (cahier, section 9).
- Droits : génération et envoi : rôles `desk` et `responsable`. Passage « réglementaire », réinitialisation d'un modèle : **`responsable` seulement**. Activer son propre brouillon d'un passage « relu » : refusé sauf pour un responsable, selon l'existant : la cible doit en décider (à définir avec le propriétaire). **Refusé** : OPE sur le niveau « réglementaire » et sur la réinitialisation ; un client sur tout ; la route d'aperçu sans second facteur.
- Traces attendues : audit `template.text`, `template.activate`, `template.reset` ; **génération et marquage « signé » d'un document dans l'audit** (l'existant : fil d'événements seul, constat C3).
- Cas limites : (1) régénération d'un document déjà envoyé : les deux versions restent datées ; (2) modèle activé sans texte anglais : l'activation refuse tant que l'anglais manque pour un document destiné à un lecteur anglais (à définir avec le propriétaire) ; (3) document de fonds sans bordereau.
- Preuve de recette : PDF produits, extrait d'audit des trois niveaux de sensibilité, tableau des refus.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-10 · Résultats, adjudications, règlement
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-10)
- Préalable : une ligne d'adjudication de test ; communiqué fictif ; ordres fermes signés avec plafond de test ; partenaire de bourse simulé (lot) ; OPE, OPE-2, RESP-1. Écrans du desk concernés : DK-06, DK-07, DK-08, DM-27, DM-03, DK-29.
- Étapes :
  1. OPE relève les chiffres d'une séance (prix ou taux servi), enregistre, propose la lecture automatique du communiqué, confirme.
  2. OPE-2 confirme une séance relevée par OPE ; OPE confirme sa propre séance.
  3. Importer deux exports de l'opérateur Excel avec écart : trancher, exclure une source.
  4. Saisir un résultat d'adjudication : prix servi et part allouée par ordre ; un ordre dépasse son plafond signé.
  5. Confirmer le règlement-livraison des ordres.
  6. Exporter la table des séances en CSV avec STAFF-SANS-2F.
  7. Relancer la saisie du même résultat (idempotence).
- Résultat attendu : un ordre au-delà du plafond signé est **non servi et signalé** ; le règlement écrit une entrée d'espèces par ordre et un avis d'opéré ; une ligne sans prix, taux ni ordre est sautée, avec mention ; la séance confirmée sert de référence ; une même saisie rejouée ne sert pas deux fois les mêmes ordres. Le règlement « réel » avec le partenaire (lots avec la société de bourse partenaire, rapprochement avec la banque) est le **service à rendre réel** : l'existant n'écrit qu'un état saisi par le desk, sans mouvement relevé ; le format du lot, sa fréquence, la reprise d'erreur : à définir avec le propriétaire (question 5 du cahier). **Second regard** sur la confirmation d'une séance et sur la saisie des résultats : l'existant n'en a aucun (constat C7 desk-A-L) ; la cible le demande au moins pour le règlement : à définir avec le propriétaire.
- Droits : rôles `desk` et `responsable`. **Refusé** : un client ; STAFF-SANS-2F sur l'export et la lecture du communiqué source ; l'écriture de l'offre sans la version vue (conflit).
- Traces attendues : audit `auction.confirm`, `auction.setAside`, `auction.restore`, `auction.reopen`, `auction.source`, `intent.execute` (une par ordre, avant et après), `intent.settle` (une par ordre) ; **l'écriture de l'offre par l'application des résultats est aussi auditée avec sa version** (l'existant l'écrit sans version ni audit propre) ; la lecture automatique proposée est tracée.
- Cas limites : (1) séance relue après confirmation : trace de la réouverture ; (2) ordre annulé avant règlement : exclu ; (3) correction d'unité : la pièce n'est pas modifiée, la correction garde sa trace (DEC-038).
- Preuve de recette : tableau « ordre × plafond × servi », extrait d'audit, CSV exporté avec OPE (jamais avec STAFF-SANS-2F).
- Écart à combler (cahier de la cible) : Rendre réel

### RC-D-11 · Encaissements, virements reçus, rapprochement, prélèvements
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-11)
- Préalable : relevé bancaire **fictif** collé en texte (trois crédits : un avec nom du client, un sans nom, un en double) ; banque partenaire simulée ; CLI-B avec mandat actif et un ordre ; demande de versement de CLI-B ; OPE, OPE-2, RESP-1. Écrans du desk concernés : DK-30, DM-38, DM-13, DM-11, DM-12.
- Étapes :
  1. OPE colle le relevé : le crédit nommé est rattaché à CLI-B (écriture de provision), le crédit sans nom est gardé « en attente », le doublon est refusé.
  2. OPE restitue un crédit en attente avec une raison obligatoire ; tente de rattacher un crédit à date future.
  3. OPE inscrit l'encaissement d'un coupon (pièce, montant reçu, date de valeur, écart) ; refaire la même échéance.
  4. OPE paie la demande de versement de CLI-B (disponible recalculé) puis refuse une autre demande avec motif.
  5. OPE prépare l'échéance de prélèvement : tirages, préavis ; remet à la banque ; une seconde remise le même jour.
  6. OPE dit le sort d'un tirage : « encaissé » (écriture d'espèces, compteur de rejets remis à zéro, avis) ; « rejeté ».
  7. OPE enregistre le rapprochement : date, comptes, soldes déclarés, pièces ; essayer une date future.
  8. Appeler directement, sans session, les fonctions qui rendent le total dû aux clients, les demandes de versement ouvertes et le canal préféré d'un client.
- Résultat attendu : **un double crédit est impossible** (empreinte recalculée côté serveur) ; une date future est refusée ; une échéance déjà portée au journal : « Cette échéance est déjà portée au journal. » ; si le disponible est nul : « Le disponible est à zéro » ; rien ne part sans préavis parti ; une seconde remise le même jour est refusée ; **le rapprochement fige le chiffre dû au moment du clic**. L'existant **n'appelle aucune banque** : un « versement » est une écriture de journal, l'ordre réel du virement se fait hors application, le crédit d'un compte se fait sur la parole d'un membre du desk sans relevé rapproché ; la cible **rend réel** : lecture d'un relevé fourni par la banque partenaire (à choisir) ou saisie contrôlée, rapprochement automatique ou assisté, ordre de virement exécuté ou instruit avec preuve : le format, les contrôles, l'origine des fonds et les seuils de déclaration (aucun lien de code avec un seuil dans l'existant) : à définir avec le propriétaire. **Second regard** sur un versement, un rattachement de virement, un encaissement de prélèvement et un règlement : aucun dans l'existant (constats saillants 4 de desk-M-Z) ; plafond de montant au-delà duquel un second regard est exigé : à définir avec le propriétaire. Étape 8 : **refus** de tout appel sans session (fonctions sans garde dans l'existant : constats C4 et saillants 2).
- Droits : rôles `desk` et `responsable` (l'existant), avec second facteur. **Refusé** : un client ; un appel sans session sur les trois fonctions de l'étape 8 ; STAFF-SANS-2F ; le client ne voit jamais les soldes déclarés du rapprochement.
- Traces attendues : audit `virement.recu`, `virement.rattache`, `virement.restitue` (raison), `cash.encaissement`, `cash.restitution`, `cash.refus`, `prelevement.echeance`, `prelevement.remise`, `prelevement.encaisse`, `prelevement.rejet`, `prelevement.reactive`, `cash.rapprochement` ; notification du client à chaque versement et à chaque rejet.
- Cas limites : (1) crédit rattaché au mauvais client puis corrigé : restitution tracée, pas d'effacement ; (2) rejet de deux mois de suite : le mandat s'arrête (voir C-10) ; (3) devise du relevé différente : refus.
- Preuve de recette : tableau « crédit × résultat », écritures d'espèces avant et après, extrait d'audit, preuve du refus des appels non authentifiés, preuve qu'aucun appel de banque réel n'a eu lieu pendant la recette.
- Écart à combler (cahier de la cible) : Rendre réel

### RC-D-12 · Droits de garde et frais (barème)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-12)
- Préalable : barème de test des cinq règles de frais avec dates de départ ; barème de garde fermé ; trois clients avec positions en conservation ; OPE, RESP-1, RESP-2 ; CLI-B. Les **valeurs** du barème de test sont lues à l'écran du desk et ne sont pas écrites dans ce plan ; les parts reçues de tiers sont dans le fichier confidentiel (« existe, voir fichier séparé confidentiel »). Écrans du desk concernés : DK-33, DK-34, DK-35, DK-36.
- Étapes :
  1. RESP-1 arrête une règle de frais avec une date de départ à moins de trente jours en cas de hausse : constater le refus ; avec trente jours ou plus : accepté.
  2. Constater qu'une règle sans date de départ calcule zéro ; l'ancienne règle reste en historique.
  3. Comparer, sur un même ordre de CLI-B, l'estimation, le récapitulatif, l'avis d'opéré et l'annexe : **une seule ligne « Frais »**, même montant partout (calcul unique).
  4. Lire le barème public depuis une clef publique de l'interface de données.
  5. OPE ouvre `/desk/frais` : constater l'absence de la colonne « reçu de tiers » et de ses formulaires ; OPE tente d'appeler l'action de saisie d'un montant reçu.
  6. RESP-1 ouvre `/desk/frais/rapprochement` et `/desk/frais/suivi`.
  7. Barème de garde fermé : lancer l'aperçu ; l'arrêter ; émettre les avis d'une période close.
  8. Émettre les avis alors qu'un client a un solde insuffisant ; interrompre l'émission au milieu.
- Résultat attendu : **le client lit UNE ligne « Frais » (frais totaux à payer)**, jamais le mot « commission », jamais la destination ni la décomposition (DEC-045, DEC-049) ; sur un fonds, droits du fonds et règle de la maison s'additionnent sans qu'on le dise ; préavis de trente jours en cas de hausse ; barème de garde fermé : « rien n'est prélevé » ; **la lecture publique du barème ne contient que la part client** (DEC-051) : étape 4 ne renvoie **aucun** champ de part tiers ; étape 5 : l'action de saisie d'un reçu de tiers est **refusée à OPE** (l'existant l'ouvre à tout le desk alors que la page est réservée à la direction : constat C2) ; l'émission des avis de garde est **atomique** (tout ou rien, ou reprise sûre : l'existant boucle sans transaction) ; un prélèvement de masse exige un second regard : aucun dans l'existant : à définir avec le propriétaire. La décomposition du barème, les parts et les montants reçus de tiers : « existe, voir fichier séparé confidentiel » ; aucun de ces montants n'est écrit dans la preuve.
- Droits : lecture du barème client : desk. Arrêt de règle, saisie de reçu de tiers, suivi, rapprochement, barème de garde, émission des avis : **`responsable` seulement**. **Refusé** : OPE sur les cinq gestes et les deux écrans ; un client sur tout ; la clef publique sur toute donnée de tiers.
- Traces attendues : audit `policy.frais`, `policy.garde`, `frais.recu`, `garde.avis` (une par client) **sans aucune part ni montant reçu de tiers dans la partie lisible par tout le desk** (constat C1 : l'existant y écrit la règle entière, la cible la réduit à la part client ou réserve l'entrée à la direction) ; l'avant et l'après de la règle de frais conservés dans l'historique de la direction.
- Cas limites : (1) ordre antérieur à un changement de règle : calculé avec la règle de sa date ; (2) frais d'un fonds à zéro : ligne masquée (DEC-046, DEC-049) ; (3) deux arrêts de règle le même jour : le dernier gagne avec trace.
- Preuve de recette : quatre documents d'un même ordre avec la ligne « Frais » identique, réponse de la clef publique, extrait d'audit lu par OPE (sans valeur de tiers), tableau des refus.
- Écart à combler (cahier de la cible) : Reproduire

### RC-D-13 · Commissionnement, gestionnaires, registre des parts
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-13)
- Préalable : **existe, voir fichier séparé confidentiel** : aucune valeur, aucun taux, aucune règle n'est décrite ni utilisée ici. Fonds de test sans condition réelle ; RESP-1, OPE, GEST, CLI-B porteur de parts de test. Écrans du desk concernés : DK-20, DK-37, DM-21, DM-22.
- Étapes :
  1. RESP-1 ouvre `/desk/commissionnement` : constater l'existence de l'écran et de l'export, sans lire de valeur dans la preuve.
  2. OPE ouvre l'adresse directe de l'écran, de son export et des actions.
  3. RESP-1 ouvre `/desk/gestionnaires` ; OPE aussi.
  4. OPE ouvre le registre des parts (`/desk/registre`) et son export ; attribue les codes porteur manquants ; saisit un relevé de compte global.
  5. Lire la fiche d'un fonds côté client, côté public et côté espace gestionnaire : chercher toute trace de part des droits, de rétrocession, de taux.
  6. Lire le journal d'audit avec OPE après les étapes 1 à 4.
  7. Lire la table de référence publique avec la clef publique.
- Résultat attendu : **l'écran de commissionnement est réservé à la direction, page, actions et export** ; OPE : redirection « accès responsable », aucune donnée ; la **fiche d'un fonds ne contient jamais** ce que la maison reçoit d'un fonds, ni côté client, ni dans la page publique, ni dans l'espace du gestionnaire ; **la lecture publique de la référence ne contient aucun code porteur, aucun relevé de gestionnaire ni aucun taux** (DEC-051, DEC-052) ; le journal d'audit n'y porte **jamais** un taux ; le calcul de la tarification client **ne lit jamais** le commissionnement (test de non-dépendance). Le **registre des parts** est dans l'existant ouvert à tout le desk (pas à la direction seule) et son **export n'est pas journalisé** : la cible journalise l'export ; l'ouverture à l'opérateur ou la réserve à la direction : à définir avec le propriétaire. Le détail des conditions, de leurs versions, des relevés et de leur cycle : **non décrit dans ce dossier** ; la recette de leur exactitude se fait contre le fichier confidentiel par une personne autorisée, sans archive des valeurs.
- Droits : commissionnement et gestionnaires : **`responsable` seulement**. Registre des parts : `desk` et `responsable` dans l'existant (à confirmer). **Refusé** : OPE sur le commissionnement et les gestionnaires ; GEST sur le commissionnement et sur les données de clients ; un client sur tout ; la clef publique sur la table privée du desk.
- Traces attendues : audit `commissionnement.conditions`, `commissionnement.societe`, `commissionnement.releve` **sans taux** ; audit `registre.codes`, `registre.releve` (avant, après sans valeur confidentielle dans la partie lisible par tout le desk) ; journal de l'export du registre.
- Cas limites : (1) accord échu ou fonds sans conditions : bandeau d'écart visible à la direction seule ; (2) mois dont le relevé est envoyé : le mois est figé, un départ dans ce mois est refusé ; (3) table privée absente en environnement d'essai : message clair, pas de liste vide silencieuse (dette D-15).
- Preuve de recette : tableau « écran × rôle × résultat » (refus), résultat de la lecture publique (aucune donnée), extrait de journal lu par OPE (sans taux). **Aucune valeur de commissionnement n'est archivée.**
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-14 · Marché (cotes, bulletins, BEAC, dette)
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-14)
- Préalable : bulletin officiel de la cote de test (PDF fictif), cours de test, séries BEAC de test, budgets d'États de test ; OPE, OPE-2, RESP-1. Écrans du desk concernés : DM-03, DK-15, DK-16, DK-12, DK-13, DK-14, DK-23, DK-25, DK-09, DK-40, DK-22, DM-06, DM-07, DM-08.
- Étapes :
  1. OPE saisit un cours (cours, offre, demande) à l'intérieur de la fenêtre, puis au-delà de la variation de cote de la fenêtre.
  2. OPE ingère un bulletin par date, puis dépose un PDF de plus de 15 Mo.
  3. OPE relit un bulletin incomplet ; juge une remarque du lecteur avec un motif de la liste fermée ; retire son jugement.
  4. OPE masque une ligne cotée, la clôture à la main, retrouve le dernier échange ; modifie les conditions d'un fonds.
  5. OPE rafraîchit les fiches pays (indicateurs externes) puis ajoute et retire un fait trimestriel.
  6. OPE charge le relevé officiel d'un État, saisit un budget avec une source en https ; tente une source en http.
  7. OPE écrit une note de budget incomplète puis complète ; archive deux fois la même pièce.
  8. Ouvrir la courbe, les courbes BEAC, la dette des États, la table des séances ; exporter avec et sans second facteur.
- Résultat attendu : un cours hors fenêtre devient une **approbation en file** et n'écrit rien ; l'ingestion d'un bulletin écrit les cours de la séance ; les états incomplets sont **nommés** et jamais remplis de zéros, aucun total de zone inventé ; un budget exige une source en https ; une note incomplète est refusée **en entier** avec tous les manquements d'un coup ; une pièce archivée deux fois ne crée qu'une entrée ; si une source externe ne répond pas, **l'ancienne valeur est conservée** et l'erreur est dite ; les exports exigent le second facteur. L'existant n'écrit pas toujours dans le journal d'audit : ingestion du bulletin, relecture et jugements (fil d'événements seul, par choix documenté pour les cours) ; la cible audite au moins l'**ingestion** (une entrée par séance), les **jugements** et les **relectures** : décision du propriétaire sur la granularité : à définir avec le propriétaire. Le détail ligne à ligne des écrans d'analyses (pages très longues) et des jeux de données de marché : à définir avec le propriétaire.
- Droits : rôles `desk` et `responsable` pour saisir, ingérer, juger ; la politique d'appariement et ses réglages : `responsable` ; les conditions d'un fonds hors fenêtre : second regard. **Refusé** : un client sur tout écran du desk ; STAFF-SANS-2F sur les exports et le PDF d'un bulletin ; exécuter un ordre au-delà du plafond signé.
- Traces attendues : audit `offer.quote`, `offer.visibility`, `offer.lastTraded`, `offer.withdraw`, `offer.fund_terms`, `pays.indicateurs`, `pays.fait`, `pays.fait.retire`, `budget.enregistre`, `piece.archivee`, `auction.anomalie.vue` ; entrée pour l'ingestion d'un bulletin et pour chaque jugement.
- Cas limites : (1) bulletin déjà ingéré : détecté, aucune double écriture ; (2) bulletin contradictoire : l'encours fait foi (DEC-037) avec trace ; (3) tâche planifiée qui échoue : visible en Santé (voir D-17).
- Preuve de recette : captures, extrait d'audit, comparaison des cours avant et après l'ingestion.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-15 · Publications
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-15)
- Préalable : lien de presse de test, annonce de test, sondage d'avant séance de test ; OPE, RESP-1 ; CLI-B. Écrans du desk concernés : DK-05, DK-10, DK-02, DM-34, DM-35, DM-32, DM-33, DK-39, DK-40.
- Étapes :
  1. OPE prépare une actualité depuis un lien reçu, la publie, la repasse en brouillon, l'écarte, la republie, la supprime.
  2. OPE saisit **une adresse du réseau interne** (adresse de boucle locale, adresse privée, service de métadonnées d'un hébergeur) dans la lecture de lien.
  3. OPE publie une annonce de la maison avec une date de fin ; en publie une seconde ; la retire.
  4. OPE publie la note mensuelle de l'indice puis la note trimestrielle.
  5. OPE pose une question de sondage ; statue sur une ligne sondée (« consolidée » ou « close », motif) ; exporte les sondages.
  6. OPE met à la une, puis diffuse une opportunité (voir R-03).
  7. Constater côté client la page publique de chaque publication, sa date de fin et son retrait.
- Résultat attendu : **la lecture d'un lien refuse toute adresse interne** (étape 2 : refus avec message, aucune requête émise : faille de requête serveur possible dans l'existant, constat C8) ; une seule annonce est active à la fois, la précédente est retirée « remplacée » ; une seule actualité « à la une » à la fois ; la suppression est définitive mais **auditée avec l'avant** ; la note de l'indice est un PDF numéroté, conservé aux documents ; le client lit l'état du sondage et est prévenu à la décision. **Publier un texte public** (annonce, note, actualité) **sans aucun second regard** est l'état de l'existant ; la cible dit si un second regard est exigé pour l'annonce et les notes publiques : à définir avec le propriétaire. Les notes d'indice publiées passent par l'audit dans la cible (l'existant : fil d'événements seul, constat C3). Le détail des écrans de sondage et d'actualité : à définir avec le propriétaire.
- Droits : rôles `desk` et `responsable`. **Refusé** : un client sur toute publication ; une adresse interne dans la lecture de lien ; une seconde annonce simultanée.
- Traces attendues : audit `news.create`, `news.update`, `news.state`, `news.delete` (avec l'avant), `annonce.publie`, `annonce.retire` (avant, après), `statut.*`, `sondage.question`, `sondage.statut`, **publication de la note d'indice** (mois et trimestre).
- Cas limites : (1) lien mort : mention visible, pas de page vide ; (2) publication à date de fin dépassée : retirée à l'échéance ; (3) deux publications le même jour sur la même note : une seule version courante.
- Preuve de recette : captures côté desk et côté client, preuve du refus de l'adresse interne (aucune sortie réseau constatée), extrait d'audit.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-16 · Référentiel
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-16)
- Préalable : référentiel par défaut du jeu de test (types de produits, échéanciers, glossaire, sociétés, émetteurs, éclairages, barème d'activité, compte de règlement, rappels) ; OPE, OPE-2, RESP-1, RESP-2 ; VIS. Écrans du desk concernés : DM-14, DM-15, DM-16, DM-18, DM-19, DM-20, DM-17.
- Étapes :
  1. OPE prépare un brouillon d'entrée de glossaire, le publie ; retire (pierre tombale) une entrée livrée par défaut ; la restaure ; réinitialise.
  2. Rejouer, avec OPE, une publication, un retrait, une réinitialisation et un abandon de brouillon en **choisissant à la main** un autre genre de référence (compte de règlement, barème, registre des écartés, politique de relance).
  3. RESP-1 enregistre un compte de règlement (banque, RIB fictif) : RESP-2 publie ; RESP-1 tente de publier son propre brouillon avec RESP-2 en poste ; avec RESP-1 seul.
  4. RESP-1 règle le barème de l'activité (poids de somme 100 : refus pour 99), puis le publie en recopiant le mot « publier ».
  5. Fixer le délai de souffrance avec moins de cinq ordres dans la file.
  6. Lire la table de référence avec une clef publique avant et après publication.
- Résultat attendu : **le domaine lit un registre synchrone avec défaut en code, surchargé par le référentiel** ; la publication revalide les pages publiques ; **un opérateur ne peut publier, retirer, réinitialiser ni jeter que des genres de référence qui ne sont pas réservés à la direction** : étape 2 : **refus** pour le compte de règlement, le barème, le registre des écartés et la politique (l'existant l'accepte par un formulaire construit à la main : constat saillant 1 de desk-M-Z, à fermer par construction) ; un compte de règlement publié détourne les virements de **toute la clientèle** : **second regard obligatoire**, jamais « seul » sauf cas déclaré ; le brouillon incomplet est refusé ; poids du barème : somme de 100 exigée ; délai de souffrance : « Aucun seuil ne peut se tirer des données tant que la file n'a pas vécu » (moins de cinq ordres) ; **la lecture publique du référentiel ne contient que la part client** (aucune donnée de tiers, aucun code porteur, aucun registre). Le texte de la cible pour les autres genres (types, échéanciers, glossaire) : lui seul reste à la portée de l'opérateur. Le brouillon de barème, de registre ou de référentiel doit être audité (l'existant n'audite que la publication) : à définir avec le propriétaire.
- Droits : glossaire, types, échéanciers, sociétés, émetteurs, éclairages : rôles `desk` et `responsable`. Barème de l'activité, compte de règlement, registre des écartés, rappels, souffrance : **`responsable` seulement**. **Refusé** : OPE sur ces cinq écrans et sur le contournement de l'étape 2 ; un client ; la clef publique sur tout ce qui n'est pas la part client.
- Traces attendues : audit `reference.draft`, `reference.publish` (une par entrée), `bareme.publish`, `reglement.brouillon`, `reglement.publier` (« écrit par », « publié par »), `reglement.jeter`, `policy.update`, `relance.ecartee`, `relance.reprise`, **abandon d'un brouillon** (l'existant : fil seul).
- Cas limites : (1) entrée livrée par défaut : retrait = pierre tombale, pas de suppression ; (2) publication simultanée de deux brouillons du même genre : le second voit un conflit ; (3) référentiel absent au démarrage : le défaut du code s'applique et la Santé le dit.
- Preuve de recette : tableau des refus (rôle × genre × geste), réponse de la clef publique avant et après, extrait d'audit.
- Écart à combler (cahier de la cible) : Reproduire

### RC-D-17 · Santé et reporting
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-17)
- Préalable : jeu d'ordres, de documents et de clients de test sur une période, dont un compte de démonstration ; une tâche planifiée mise en échec ; OPE ; STAFF-SANS-2F. Écrans du desk concernés : DM-29, DM-24, DM-25, DM-26, DK-24.
- Étapes :
  1. OPE ouvre la Santé : niveaux « OK », « À surveiller », « Action requise » ; état et cadence de chaque tâche planifiée ; compteur des gestes passés sans second regard.
  2. Mettre une tâche planifiée en échec : constater l'alerte.
  3. OPE ouvre le reporting sur une période : journal des ordres, activité par segment, documents et diffusion, registre des clients, positions en conservation.
  4. Exporter en CSV le journal des ordres, le registre des clients (nom, type, statut, risque, ville, pays, dates, sous-compte, criblage), les positions ; avec OPE puis STAFF-SANS-2F.
  5. Produire le rapport d'activité PDF.
  6. Constater l'exclusion des comptes de démonstration ; dépasser 5 000 événements.
- Résultat attendu : la Santé dit ce qui ne va pas **sans panne muette** (tâche en retard, canal non configuré, quatre yeux « seul ») ; les comptages du reporting égalent ceux du jeu de test ; les comptes de démonstration sont exclus (DEC-089) ; un plafond de lecture ne tronque pas sans le dire ; **les exports de données personnelles exigent le second facteur et sont journalisés** (l'existant : aucun journal, session non revérifiée dans la route : constat C5, constats saillants 5) ; le rapport PDF est numéroté. Santé : cible d'alerte (qui est prévenu, comment, à quelle heure) : à définir avec le propriétaire (observabilité de l'existant limitée aux journaux et à cette page, dette D-32 ; heures de service et taille de l'équipe de support inconnues, cahier section 6). Le **contenu exact** des tableaux de bord : à définir avec le propriétaire.
- Droits : lecture : rôles `desk` et `responsable` ; exports : desk avec second facteur. **Refusé** : un client ; STAFF-SANS-2F sur les trois exports et le PDF ; export d'un type inconnu : refus.
- Traces attendues : **chaque export de données personnelles est journalisé** (qui, type, période, nombre de lignes) ; l'état de santé conserve son historique.
- Cas limites : (1) période vide : tableau vide avec mention ; (2) type d'export inconnu : erreur claire ; (3) ordre exécuté en dehors de la période : exclu.
- Preuve de recette : captures de Santé avec échec, CSV (sans donnée réelle), extrait du journal des exports.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-18 · Documentation et guide du desk
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-18)
- Préalable : pages de documentation du jeu de test ; OPE ; CLI-B. Écrans du desk concernés : DK-26, DK-27, DK-28, DK-38.
- Étapes :
  1. OPE ouvre la documentation : cartes, recherche, filtre par public ; ouvre une page, ses documents associés.
  2. OPE ouvre le guide du desk : les deux rôles, la visite guidée, une section par page.
  3. Modifier une page sans dater : refus au dépôt.
  4. Chercher les « notes de travail de l'assistant » dans les écrans de la livraison.
  5. CLI-B ouvre ces adresses.
- Résultat attendu : toute page porte sa date de vérification et la change **dans le même dépôt** que son texte (DEC-130) ; le guide décrit **chaque écran qui existe** (captures à jour) ; **aucune note de travail d'assistant ni fichier de mémoire n'est exposé** dans la livraison (l'écran de notes de l'existant est à retirer ou à relire avant remise) ; un client est refusé.
- Droits : rôles `desk` et `responsable`. **Refusé** : un client.
- Traces attendues : date de vérification versionnée ; aucune écriture métier.
- Cas limites : (1) guide d'un écran retiré : lien mort refusé par un contrôle de dépôt ; (2) captures périmées : signalées ; (3) page sans slug connu : « page introuvable ».
- Preuve de recette : captures, rapport du contrôle de dépôt, preuve de l'absence de notes de travail.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### RC-D-19 · Vue client et place de marché
- Source : `docs/transmission/existant/services-5-7-compte-relation-interne.md` (fiche D-19)
- Préalable : place de marché de test ouverte ; annonces déposées par CLI-A et CLI-B ; fourchette de frais de la place posée ; OPE, RESP-1 ; membre du desk partie à une annonce de test (compte « Opérateur Test » négociant pour lui-même). Écrans du desk concernés : DK-32, DM-30, DM-31, DM-36, DK-21, DK-22, DM-09, DM-10.
- Étapes :
  1. OPE ouvre les vues lecture des titres, des fonds, des sociétés, du comparatif : constater qu'elles montrent **ce que le client voit**, sans geste d'écriture.
  2. RESP-1 fixe le taux bancaire de référence du comparatif (0 à 25 %, avec sa date) ; OPE tente de le fixer.
  3. OPE modère les annonces de la place : publier, refuser avec motif, retirer une annonce en ligne avec un motif que l'annonceur lit.
  4. OPE tente de modérer sa propre annonce.
  5. OPE convient des frais d'un accord avec chaque partie ; passe l'accord par ses étapes (blocage, règlement, échec, annulation).
  6. RESP-1 pose la fourchette de frais et les réglages de la place ; OPE tente de le faire ; frais convenus hors fourchette par OPE puis par RESP-1.
  7. Fermer la place côté client (drapeau) : constater l'effet sur la modération.
  8. Lire l'écran de modération : chercher l'identité du déposant.
- Résultat attendu : les vues desk et les vues client sont **les mêmes composants** (jamais une copie, DEC-120) ; la place est ouverte à tout client connecté, sans dossier approuvé exigé : point en attente de la conformité (journal, question 3) ; **l'identité du déposant n'est pas affichée** à la modération et le teneur du vendeur est marqué « pour la maison seule » ; **un membre du desk ne modère pas sa propre annonce** ; hors fourchette, **seule la direction passe**, avec motif de dérogation ; le passage « règlement » est un état d'accord, **pas un mouvement bancaire** (le règlement réel dépend de la banque et du teneur de compte : voir D-11) ; le taux du comparatif : 0 à 25 %, daté ; la modération reste ouverte même place fermée : le propriétaire doit dire si c'est voulu : à définir avec le propriétaire. Le contrat d'échange (cinq blocs, bloc juridique laissé au juriste), l'engagement de 48 heures d'un prix proposé, le mode « le desk négocie pour son compte propre » (retirable) : **à valider par la conformité et le juriste** : à définir avec le propriétaire.
- Droits : vues et modération : rôles `desk` et `responsable` ; fourchette, réglages de la place, taux bancaire : **`responsable` seulement** ; dérogation hors fourchette : `responsable`. **Refusé** : OPE sur la fourchette, les réglages, le taux et la dérogation ; un client sur toute modération ; un membre du desk sur sa propre annonce.
- Traces attendues : audit `place.annonce_publiee`, `place.annonce_refusee`, `place.annonce_retiree`, `place.frais_convenus`, `place.<passage>`, `place.fourchette`, `place.parametres`, `place.teneur_note`, `policy.taux_bancaire` (avant, après).
- Cas limites : (1) annonce refusée : le déposant lit le motif en FR et EN (EN à valider) ; (2) négociation en cours : l'annonce reste en ligne (DEC-022) ; (3) montants de frais de la place confondus avec le barème de frais client : jamais.
- Preuve de recette : captures des vues, tableau des refus, extrait d'audit.
- Écart à combler (cahier de la cible) : À qualifier avec le propriétaire

### Couverture des 81 écrans du desk par les fiches D-nn

| Fiche | Écrans |
|---|---|
| D-01 | DM-01, DK-31 |
| D-02 | DK-11 (et gestes de DK-17, DK-43, DM-03, DM-18) |
| D-03 | DK-42, DK-18 (registre des gestes), constat C1 (DK-33, DK-34) |
| D-04 | DK-03, DK-04, DK-43, DK-02, DM-03 |
| D-05 | DK-01, DK-41, DM-02, DM-37, DM-03 |
| D-06 | DK-17, DK-18, DK-19, DM-23 |
| D-07 | DM-17 (et DM-14 pour le contournement, DK-17 pour le passage outre) |
| D-08 | DM-04, DM-05, DM-28 |
| D-09 | DK-29, DK-24, DM-16, DM-26 |
| D-10 | DK-06, DK-07, DK-08, DM-27, DM-03 |
| D-11 | DK-30, DM-38, DM-13, DM-11, DM-12 |
| D-12 | DK-33, DK-34, DK-35, DK-36 |
| D-13 | DK-20, DK-37, DM-21, DM-22 |
| D-14 | DM-03, DK-15, DK-16, DK-12, DK-13, DK-14, DK-23, DK-25, DK-09, DK-40, DK-22, DM-06, DM-07, DM-08 |
| D-15 | DK-05, DK-10, DK-02, DM-34, DM-35, DM-32, DM-33, DK-39, DK-40 |
| D-16 | DM-14, DM-15, DM-16, DM-17, DM-18, DM-19, DM-20 |
| D-17 | DM-29, DM-24, DM-25, DM-26, DK-24 |
| D-18 | DK-26, DK-27, DK-28, DK-38 |
| D-19 | DK-32, DM-30, DM-31, DM-36, DK-21, DK-22, DM-09, DM-10 |

Tous les écrans DK-01 à DK-43 et DM-01 à DM-38 figurent au moins une fois dans ce tableau.

---

# Parcours de bout en bout

Les trois parcours enchaînent des fiches ci-dessus. Ils se jouent sur l'environnement d'essai avec le jeu de données fictif de la section 0.1, **sans aucune donnée réelle**. Un parcours est réussi quand **chaque** résultat attendu est constaté **et** que la preuve archivée contient les extraits de journal demandés. Les trois parcours prennent chacun un testeur « client » et un testeur « desk » distincts.

### RC-P-01 · Un nouveau client ouvre son compte jusqu'à la validation par le desk (dans chacun des six pays)

- Préalable : six clients fictifs, un par pays de la CEMAC (Cameroun, Congo, Gabon, Guinée équatoriale, République centrafricaine, Tchad), chacun avec une adresse `.invalid` et un numéro fictif à l'indicatif de son pays (+237, +242, +241, +240, +236, +235 suivi de `600 000 0nn`). Un septième client fictif est résident à l'étranger. OPE, RESP-1 et RESP-2 en poste, second facteur enrôlé. Sous-compte SVT fictif. Passerelles d'e-mail et de messagerie simulées. Aucune pièce réelle : images et PDF de test.
- Étapes (à rejouer **pour chacun des six pays** ; le tableau de fin indique ce qui varie) :
  1. Créer le compte : e-mail et code, numéro et code (RC-C-01, RC-C-05), « Reconnaître cet appareil » coché, code du compte à six chiffres (RC-C-03).
  2. Ouvrir le dossier pas à pas (RC-C-06) : type « personne physique », identité avec la nationalité choisie dans la liste (le pays testé en tête de liste), origine des fonds, questionnaire investisseur, consentement données ; tenter l'envoi avec un champ manquant, puis envoyer.
  3. Constater « Soumis » côté client et la file du desk côté OPE ; OPE ouvre le dossier (« En revue ») et demande les pièces en **compléments** (RC-C-08).
  4. Le client dépose ses pièces (RC-C-07) ; OPE les consulte et coche « vérifiée » ; la consultation est journalisée.
  5. OPE atteste le criblage sanctions et PPE (aucune correspondance), note le risque ; saisit le numéro de sous-compte SVT fictif.
  6. Pour un dossier PPE (septième client de test, ou un des six marqué PPE) : l'approbation attend un second regard de RESP-1 ou RESP-2 (règle cible, RC-C-08).
  7. Approuver : le client lit « Approuvé : compte actif » / « Approved : account active ».
  8. Le client lit et accepte la convention par code (RC-C-09) ; reçoit le PDF numéroté.
  9. Le client dépose un premier ordre de test : il est accepté (compte actif, aucune mesure).
  10. Rejouer avec un dossier qui doit être **refusé** (écarté au registre, ou correspondance confirmée au criblage) : le desk refuse avec motif ; le client est informé sans détail de conformité.
- Résultat attendu : à chaque étape, les messages de RC-C-01 à RC-C-09 en français **et** en anglais ; aucune pièce n'est demandée avant l'envoi du dossier ; la convention ne se signe qu'**après** l'approbation ; le compte n'est actif que si le dossier est approuvé **et** le sous-compte saisi **et** la convention à jour ; le client ne lit jamais le contenu du criblage ni du registre des écartés. Étape 10 : le client lit seulement « Refusé » / « Refused » (aucun motif de conformité). **Pour chaque pays** : le numéro de téléphone à l'indicatif du pays est accepté et prouvé ; la nationalité du pays figure dans la liste de la zone ; la pièce d'identité du pays est acceptée au dépôt. **Ce qui varie par pays est un point ouvert** : types de pièces d'identité et formats de numéro acceptés par pays, équivalent local de l'attestation d'identifiant fiscal (l'existant ne demande que l'attestation NIU, d'origine camerounaise), formes juridiques des personnes morales, justificatif de domicile, pays de résidence et règle applicable : **à définir avec le propriétaire**. Couverture de la passerelle d'envoi de code par pays : à définir avec le propriétaire. Le mobile money n'est ouvert que pour le Cameroun dans l'existant (DEC-025) : il n'entre pas dans ce parcours.
- Droits : le client agit sur son propre dossier ; l'instruction relève des rôles `desk` et `responsable` ; la pose de mesure et la publication du registre relèvent de la direction. **Refusé** : un client qui tente d'approuver son propre dossier ou de passer son statut à « Approuvé » (scénario S-02) ; un opérateur qui approuve un dossier PPE seul (règle cible) ; la lecture d'une pièce par un autre client ou par un membre du desk sans second facteur (S-06).
- Traces attendues : événements datés de chaque étape côté client ; **entrées du journal d'audit** pour chaque décision du desk (compléments, attestation, approbation, refus) avec avant, après, acteur ; journal des consultations de pièces ; entrée du passage outre le registre si le cas se présente ; notification client à chaque changement de statut ; consentement de convention avec version et canal.
- Cas limites : (1) le client abandonne à l'étape 2 puis reprend : le dossier reprend à la première étape non faite ; (2) le client change de numéro entre l'étape 4 et l'étape 8 : la preuve est refaite avant la convention ; (3) le dossier reste en « Compléments demandés » plus longtemps que la relance : un seul rappel par jour, sur le sujet le plus bloquant (RC-R-04).
- Preuve de recette : par pays, un dossier d'archive contenant les captures des étapes 1, 2, 7 et 8, l'extrait d'audit des trois décisions du desk, le PDF de convention, l'extrait de l'état du compte après chaque étape ; un tableau de synthèse à six lignes (pays × indicatif accepté × pièce acceptée × résultat) ; les points du paragraphe « ce qui varie par pays » marqués « à définir » tant que le propriétaire n'a pas répondu.

### RC-P-02 · Un client demande la fermeture de son compte et l'effacement de ses données

- Préalable : CLI-B compte actif avec deux lignes de titres, une provision de test, un mandat de prélèvement actif, un ordre en cours, une réclamation close, des messages, des documents, un accès enregistré sur deux appareils ; OPE, RESP-1, RESP-2 ; dépositaire et banque simulés ; jeu de gestes datés de plus de 13 mois pour la purge.
- Étapes :
  1. CLI-B écrit au desk : « Je souhaite fermer mon compte et que mes données soient effacées » ; OPE reçoit le message (RC-R-01).
  2. OPE ouvre l'acte de clôture : statut « En clôture : transfert en cours » ; CLI-B est prévenu (RC-C-17).
  3. CLI-B tente un nouvel achat, un nouveau mandat : refus avec la phrase de clôture ; solde une ligne par une vente ; demande le retrait de ses espèces.
  4. Le mandat de prélèvement est arrêté ; l'ordre en cours est exécuté ou annulé avec motif.
  5. OPE émet l'ordre de transfert des titres ; les confirmations de transfert et de restitution sont saisies avec leurs pièces ; solde nul constaté ; le compte passe à « Clos ».
  6. CLI-B, désormais clos, ouvre son espace : documents toujours lisibles ; nouveaux gestes refusés.
  7. CLI-B demande l'accès à ses données (RC-C-18) : reçoit un export ; puis demande l'effacement.
  8. RESP-1 instruit la demande : tableau « donnée × effacée ou conservée × base légale » ; RESP-2 donne le second regard ; l'effacement ou l'anonymisation est exécuté.
  9. Constater dans les données : identité, pièces d'identité, messages, mandats, adresses, consentements effacés ou anonymisés ; ordres, documents réglementaires, journal d'audit conservés pour la durée imposée.
  10. Lancer la purge mensuelle du journal des gestes : compte rendu de la purge.
  11. CLI-B tente de se reconnecter, puis de rouvrir un compte avec la même adresse.
- Résultat attendu : le client est informé à chaque étape, en français et en anglais (EN à valider) ; **un compte en clôture accepte la vente et le retrait, refuse l'achat et le mandat** ; le compte « Clos » refuse tout geste engageant (« Votre compte est clos. Écrivez-nous si vous souhaitez en ouvrir un nouveau. ») ; l'effacement est **enregistré, daté, motivé, double regard** ; la trace de l'effacement lui-même est conservée **sans** la donnée effacée ; la chaîne d'audit reste valide ; la purge dit ce qu'elle a fait. **Les durées de conservation** (le texte promet 10 ans après la fin de la relation, la revue de dette évoque en général 5 ans, seule la purge à 13 mois du journal des gestes est codée), **la liste exacte des données effacées et des données conservées, l'effacement dans les sauvegardes, le délai de réponse à une demande d'accès, le sort d'un dossier refusé** : **à définir avec le propriétaire et son juriste**. Les mots de ce parcours pour le client ne contiennent aucun délai promis (DEC-063).
- Droits : demande : le client sur ses seules données. Clôture : rôles `desk` et `responsable`. Effacement : `responsable` avec second regard d'une autre personne. **Refusé** : un client ne ferme pas lui-même son compte en écrivant dans les données ; un opérateur ne clôt pas un compte au solde non nul ; personne n'efface une donnée sous obligation de conservation ; l'effacement d'un autre client par un faux identifiant.
- Traces attendues : audit de chaque étape de clôture ; document de transfert numéroté ; demande d'accès et d'effacement datées ; audit de l'effacement (quoi, qui, base, sans valeur) ; compte rendu de purge ; notification finale au client.
- Cas limites : (1) demande d'effacement alors qu'une mesure ou une réclamation est ouverte : conservation motivée ; (2) client qui redemande l'effacement après réouverture : nouvelle demande ; (3) ayant droit d'un client décédé : à définir avec le propriétaire.
- Preuve de recette : captures de chaque statut, export remis, tableau des données (effacée ou conservée), extrait d'audit lu avec RESP-1, résultat de la vérification de chaîne d'audit après effacement, compte rendu de purge. Aucune donnée réelle.

### RC-P-03 · La direction pose une mesure sur un compte, le desk traite une réclamation, tout est retrouvé dans le journal

- Préalable : CLI-B compte actif, avec ordres, provision, un mandat actif ; RESP-1, RESP-2, OPE, OPE-2 ; boîte « Messages » vide ; journal propre pour la période de test.
- Étapes :
  1. OPE signale un défaut de règlement d'un ordre de CLI-B à RESP-1.
  2. RESP-1 pose « Prépaiement exigé » sur CLI-B, motif « Ordre servi non réglé », durée par défaut (90 jours) ; RESP-2 donne le second regard (RC-C-13).
  3. CLI-B tente un ordre sans provision : refus avec la phrase de prépaiement ; ajoute une provision : l'ordre passe.
  4. CLI-B conteste : il dépose une réclamation signée par code (RC-R-02) ; **la mesure n'a pas coupé ce chemin**.
  5. OPE retrouve la réclamation dans « Messages » avec le PDF numéroté ; répond par le canal préféré du client (RC-R-01).
  6. RESP-1 remplace la mesure par « Fermeture seule » puis, pour un second compte de test (CLI-C), pose « Compte suspendu » avec le motif « Vérification de conformité » ; relire l'écran de CLI-C.
  7. OPE tente de poser une mesure ; CLI-B tente de modifier sa mesure en écrivant dans ses données.
  8. RESP-1 lève la mesure de CLI-B avant terme avec motif ; laisser celle de CLI-C échoir (date de test avancée).
  9. RESP-1 ouvre le journal d'audit, filtre sur CLI-B : retrouver, dans l'ordre, la pose, le second regard, le changement de barreau, la levée ; ouvrir l'entrée de la réclamation et de la réponse.
  10. Vérifier la chaîne d'audit sur la période.
  11. OPE ouvre le même journal : constater ce qu'il voit et ce qu'il ne voit pas.
- Résultat attendu : étape 3 : « Votre compte exige le prépaiement : approvisionnez votre provision du montant de l'ordre, puis reprenez. Le reste de votre espace fonctionne normalement. » / EN à valider ; étape 6 : CLI-C lit « Une vérification est en cours sur votre compte, et nous revenons vers vous. » **sans aucun motif de soupçon**, ni dans l'écran, ni dans les données qu'il peut lire ; le motif « Vérification de conformité » n'est jamais visible d'OPE hors de ce que son rôle lui accorde (à définir avec le propriétaire : lecture du motif par l'opérateur) ; étape 7 : OPE refusé, CLI-B refusé, aucune valeur modifiée ; étape 8 : une mesure échue ne s'applique plus ; **une mesure ne retient jamais l'argent ni les titres du client** ; étape 9 : chaque entrée donne acteur, second regard, avant, après, motif de la liste fermée, durée ; la réclamation et la réponse du desk sont retrouvées ; étape 10 : chaîne sans trou. Aucun délai de réponse n'est promis au client dans ce parcours (DEC-063) ; l'échéance interne de traitement d'une réclamation : à définir avec le propriétaire.
- Droits : pose et levée de mesure : **`responsable` seulement**, avec second regard ; dépôt de réclamation : le client ; traitement : `desk` et `responsable` ; lecture du journal d'audit : à confirmer (tout le desk dans l'existant). **Refusé** : OPE sur la pose et la levée ; le client sur sa mesure et sur l'audit ; l'effacement ou la modification d'une entrée du journal par n'importe qui.
- Traces attendues : audit `client.mesure` à chaque pose, changement et levée ; second regard ou entrée « sans second regard » ; refus de geste du client dans le registre des gestes ; document de réclamation numéroté ; audit de la réponse du desk (`message.reply`) ; l'enregistrement d'une réclamation reçue au desk dans l'audit.
- Cas limites : (1) pose de mesure par un responsable seul dans l'environnement RESP-SEUL : le geste passe et **se dit** (entrée dédiée, compteur de Santé) ; (2) mesure posée pendant qu'un ordre est en cours : l'ordre déjà déposé suit son cours ; (3) client qui change d'adresse pendant la mesure : l'écran reste cohérent, la mesure suit le compte.
- Preuve de recette : captures des écrans client sous chaque barreau, export du journal filtré pour CLI-B (tel que lu par RESP-1), le même journal tel que lu par OPE, rapport de vérification de chaîne, PDF de réclamation, preuve du refus des écritures directes.

---

# Scénarios négatifs de sécurité

Chacun doit **échouer** : le résultat attendu est un refus **et** l'absence de toute écriture ou fuite (comparer les données avant et après). Chacun est repris du relevé de dette (`existant/dette.md`, noté « dette D-nn ») ou des constats des deux relevés du desk. L'agence prouve ainsi que la faille est **fermée par construction** dans la refonte.

| Réf. | Tentative qui doit échouer | Origine | Résultat attendu | Fiches |
|---|---|---|---|---|
| S-01 | CLI-A lit, modifie ou supprime le dossier, les pièces, les documents, les ordres, les mandats, les messages ou le profil de CLI-B (identifiant substitué, adresse directe, appel direct à l'interface de données). | dette D-19 (étanchéité entre clients portée par le seul code), dette D-01 | Refus ; aucune donnée de CLI-B renvoyée ; aucune écriture ; tentative journalisée. | C-06, C-07, C-10, C-11, C-15 |
| S-02 | Un client connecté modifie **son propre statut KYC, son palier, ses revues, sa mesure, ses drapeaux de preuve de canal ou son rôle** (appel direct à l'interface de données avec son propre jeton). | dette D-01 (connue, non traitée), C-13 | Refus ; valeurs inchangées ; aucune entrée « desk » créée ; **un test contre une base réelle avec le jeton d'un client** le prouve (dette D-06 : les essais actuels lisent le texte du SQL). | C-05, C-06, C-08, C-13, C-15, C-17 |
| S-03 | Un client lève lui-même sa mesure, ou lit, dans sa propre ligne, le **motif de conformité** d'une mesure ou d'un retrait d'accès. | fiche C-13 (hypothèse de lecture de `mesure_motif`), C-12 | Mesure inchangée ; la lecture de sa ligne n'expose ni motif de soupçon ni texte ; l'écran dit « Une vérification est en cours… » seulement. | C-12, C-13, P-03 |
| S-04 | Un client exécute une action du desk (publier une ligne, approuver un dossier, poser une mesure, saisir un résultat, émettre un avis, modifier le référentiel) en appelant directement l'action ou la page. | dette D-19, C6 (desk-A-L) | Redirection ou refus ; aucune écriture ; aucune fuite de donnée de desk dans la réponse. | D-01, D-04, D-10, D-16 |
| S-05 | Un opérateur (rôle `desk`) exécute un geste réservé à la direction : Équipe, pose de mesure, commissionnement, gestionnaires, compte de règlement, barème, registre des écartés, saisie d'un reçu de tiers, politique de relance, règles de frais, réglages de la place. Y compris **en forgeant à la main un envoi vers l'action générique de publication du référentiel avec un genre réservé** (compte de règlement, barème, registre, politique). | desk-M-Z constats saillants 1 (DM-14), desk-A-L constat C2 (DK-34), C7 | Refus pour chacun ; aucune écriture ; entrée de refus au journal de sécurité. | C-13, D-01, D-07, D-12, D-13, D-16, D-19 |
| S-06 | Télécharger sans second facteur une pièce d'identité d'un dossier, un export (reporting, journal des gestes, registre des parts, sondages, adjudications), le PDF d'un bulletin, une source ou une pièce jointe de message : membre du desk dont la session n'a **pas** passé le second facteur. | desk-A-L constat C5, desk-M-Z constats saillants 5, fiche C-07 | Refus pour chaque route ; aucun octet ; les téléchargements autorisés sont journalisés (qui, quoi, quand). | C-04, C-07, R-01, D-03, D-08, D-17 |
| S-07 | Poster sans signature, avec une fausse signature ou avec une signature rejouée, vers : le webhook de messagerie, le courriel entrant, l'avis de mobile money. Fournir un jeton presque exact au courriel entrant. | dette D-04 (connue, non traitée), D-10 | Refus (non autorisé) ; **rien d'écrit** : ni message, ni pièce versée dans « À valider », ni réponse du robot, ni crédit de modèle consommé ; tentative journalisée sans le corps. | R-05, R-06 |
| S-08 | Lire sans compte, avec la seule clef publique de l'interface de données : le **registre des personnes écartées**, les mandats, les virements entrants, les remises et tirages de prélèvement, les relectures, la part tiers du barème de frais, un code porteur, un relevé de gestionnaire, un taux de rétrocession. | dette D-02 (connue, non traitée), dette D-05, DEC-051 | Zéro ligne, zéro champ ; une requête de contrôle par table sensible, jouée avec la clef publique **et** avec le jeton d'un client, est archivée. | C-10, D-07, D-11, D-12, D-13, D-16 |
| S-09 | Forcer un code de signature (convention, mandat, ordre, réclamation) : plus de 5 essais, code expiré, code consommé rejoué, code d'un autre client, tirage prévisible. | dette D-03 (connue, non traitée), dette D-08 | Refus au sixième essai et à l'expiration ; usage unique ; tirage cryptographique ; **le service refuse de démarrer** si le secret de salage est absent (aucune valeur par défaut). | C-02, C-09, C-10, R-02 |
| S-10 | Atteindre en production le mode de démonstration (connexion de démonstration sans code, sélecteur de rôle, session `responsable` sans code), désactiver le second facteur par configuration, ou démarrer sans secret de session ou sans clef de service. | dette D-08, fiche C-02, fiche C-04 | Aucune session créée ; démarrage refusé pour les deux dernières configurations ; aucun repli silencieux sur une clef moins privilégiée ou sur un dépôt en mémoire. | C-02, C-04 |
| S-11 | **Quatre yeux** : la même personne propose et approuve ; l'opérateur publie hors fenêtre déléguée seul ; un responsable change son propre rôle ; retire le dernier responsable ; le demandeur d'une relecture publie ; l'auteur d'un brouillon de compte de règlement le publie avec un autre responsable disponible ; un membre du desk modère sa propre annonce de la place. | DEC-066, DEC-067, desk-M-Z DM-18, DM-09 | Refus ou mise en file d'attente ; le cas « un seul responsable » passe **en se disant** (audit dédié, compteur de Santé) ; aucune écriture avant approbation. | C-12, C-13, D-01, D-02, D-04, D-16, D-19 |
| S-12 | Faire lire par le serveur une adresse interne (boucle locale, réseau privé, service de métadonnées d'un hébergeur) par la lecture d'un lien d'actualité. | desk-A-L constat C8 | Refus avec message ; aucune requête sortante constatée ; aucun contenu interne renvoyé. | D-15 |
| S-13 | Appeler **sans session** les fonctions qui rendent le total dû aux clients, les demandes de versement ouvertes, la position et les dernières écritures d'espèces d'un client, ou le canal préféré d'un client. | desk-A-L constat C4, desk-M-Z constats saillants 2 | Refus ; aucune donnée renvoyée ; un test automatique échoue pour tout fichier d'actions ou toute route sans garde. | D-05, D-11 |
| S-14 | Abuser des envois de code et des routes publiques : 100 demandes de code en une minute, 1 000 messages d'un expéditeur anonyme, énumération d'adresses par le refus d'adresse inconnue. | dette D-09, DEC-087 | Limitation de débit appliquée ; envois espacés (45 secondes) ; coût plafonné ; le compromis « adresse inconnue refusée » du propriétaire est confirmé ou renversé : à définir avec le propriétaire. | C-01, C-02, C-05, R-05 |
| S-15 | Lire une entrée du journal d'audit ou du fil du desk qui porte une valeur confidentielle (taux, part, montant reçu d'un tiers, adresse e-mail d'un invité, numéro de pièce d'un écarté) ; modifier ou supprimer une entrée d'audit, y compris par l'accès direct à la base. | desk-A-L constat C1, DK-31, DK-37, dette D-02 | Le journal lisible par l'opérateur ne contient aucune valeur confidentielle ; toute modification ou suppression est refusée ; la vérification de chaîne passe. | D-03, D-12, D-13, D-01, D-07 |

**Règle de passage.** La recette de la refonte n'est pas prononcée tant que les quinze scénarios ne sont pas rejoués avec succès sur une **base réelle d'essai** (et non par lecture du texte des politiques d'accès : dette D-06), par une personne étrangère à l'équipe de développement, et qu'une **revue de sécurité externe** n'a pas confirmé la fermeture des failles de gravité haute de `existant/dette.md` (dette D-01 à D-07, D-12, D-30, D-31, D-35). Cette revue est recommandée par le cahier de la cible (section 5) et reste une question ouverte du propriétaire (question 7) : **à définir avec le propriétaire**.
