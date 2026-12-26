# Journal des décisions de Guichet

> **Couche 4, journal des décisions.** Relevé du 13 décembre 2026 à partir de l'historique git, de la doctrine (`ETALON.md`, `CLAUDE.md`), des skills du projet et des commentaires du code. Une date est celle de la décision quand une source la donne, sinon celle du commit (la fiche le dit). « Le client » désigne le propriétaire du produit. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ». Les décisions du propriétaire qui n'ont été écrites nulle part ne sont pas ici (voir la fin du fichier).

Retour à l'[index](../README.md).

Matière du dossier de transmission, lue en lecture seule dans le dépôt (1 625 commits, du 2026-09-14 au 2026-12-13), `CLAUDE.md`, `ETALON.md`, les quatre skills du projet (dont le journal Bamboo de `guichet-ad`), `docs/notes/`, `docs/*.md`, `OPERATIONS.md`, `CHANTIERS.md`, les pages `src/data/docs/`, les en-têtes de migrations et les commentaires « décidé le ».

## Conventions de lecture

- **Qui a tranché.** « le propriétaire » = la personne qui détient le produit et commande le travail (les commits la nomment « le dirigeant » ou par son prénom, ici remplacé). « la direction » = le rôle `responsable` de l'application ou la direction de la maison. « conseil technique » = proposition de l'assistant de développement, appliquée sans réserve du propriétaire. « par défaut prudent » = valeur posée faute de réponse, signalée comme telle dans le commit.
- **Date.** « décision » quand une source donne le jour où la chose a été tranchée ; « commit » quand seule la date du commit est connue.
- **Mots du propriétaire.** Entre guillemets, uniquement lorsqu'un commit, un commentaire ou un skill les rapporte.
- **Confidentialité.** Ce que la maison reçoit de tiers (rétrocession, part des droits, commissionnement) n'est ni chiffré ni décrit ici : voir DEC-052, « existe, voir fichier séparé confidentiel ». Aucun nom de personne, aucune clé, aucun e-mail.
- **États.** `[DÉCIDÉ]` tranchée et appliquée ; `[PARTIEL]` ; `[ENVISAGÉ]` ; `[REVENU SUR]` ; `[INCONNU]`.

Sommaire des thèmes : A produit et périmètre (001-015) · B Place de marché (016-024) · C mobile money (025-026) · D marché et instruments (027-044) · E frais et transparence (045-056) · F conformité, KYC, signature (057-075) · G sécurité et accès (076-090) · H données et sources (091-095) · I ton et mise en garde (096-101) · J design et langage (102-116) · K architecture technique (117-122) · L exploitation (123-128) · M aide et documentation (129-133).

---

## A. Produit et périmètre

### DEC-001 — Un répertoire d'offres que le desk tarife et que le client ne fait que lire
- Date : 2026-09-14 (commit initial ; la règle est reprise telle quelle dans `CLAUDE.md`)
- Qui a tranché : propriétaire (cadrage d'origine, non daté dans les sources) ; formulation par le conseil technique
- Source : `3b43de13`, `README.md:1-5`, `CLAUDE.md` (« Les offres sont en lecture seule côté client »)
- Contexte : une application de courtage sur la zone CEMAC où les offres viennent de communiqués et de bulletins, pas d'un carnet public.
- Décision : les offres sont publiées et tarifées par le desk ; le client y répond (appétit, prise ferme, question, cession) ; seul le desk fixe prix et ticket minimum (`publishOffer`).
- Options écartées : aucune lisible.
- Conséquences : cycle de vie « jamais de suppression » (`f904f42`, 2026-09-16), versions et restauration, intake « À valider » (`7576ec87`).
- Garde : `src/test/governance.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/types.ts`

### DEC-002 — Purpose Capital distribue, ne gère pas : l'épargne programmée est une instruction du client
- Date : 2026-09-26 (commit)
- Qui a tranché : conseil technique, à partir du statut de la maison (société de bourse sans agrément de gestion)
- Source : `a9f78d1e` ; `src/lib/domain/standing.ts`
- Contexte : un versement mensuel pouvait se lire comme un pot commun ou un arbitrage décidé par la maison.
- Décision : l'épargne programmée est un ordre donné une fois par le client, exécuté sans que la maison choisisse rien. Test de conception : un tiers doit pouvoir lire l'instruction et calculer ce qui part le mois suivant sans demander l'avis du desk (« 50 000 le 5, dans ce fonds » passe ; « dans le fonds le mieux placé » ne passe pas).
- Options écartées : gestion sous mandat, arbitrage décidé par le desk (hors agrément).
- Conséquences : `/moi/epargne`, instructions vivantes, mandat de prélèvement (DEC-053).
- Garde : `src/test/standing.test.ts`, `src/test/instructions-vivantes.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/standing.ts`

### DEC-003 — La maison transmet à la BVMAC et n'exécute rien : l'appariement quitte la vitrine
- Date : 2026-10-09 (décision, « sur l'objection du dirigeant »)
- Qui a tranché : propriétaire
- Source : `50939dbd` ; `src/lib/domain/crossing.ts`
- Contexte : la vitrine des services nommait un « appariement » des ordres inverses de clients.
- Décision : la plateforme recueille les ordres et les transmet à la BVMAC, qui seule décide de l'exécution ; nommer l'appariement promettait une exécution (et laissait entendre une internalisation, activité à part). Le mot sort de la vitrine ; le module reste un outil interne qui « n'exécute rien ».
- Options écartées : garder le mot en vitrine.
- Conséquences : vitrine des services « trois rayons, noms côté client » (`50939dbd`, `75cb533`) ; voir DEC-004.
- Garde : `src/test/crossing.test.ts`, `src/test/services-catalogue.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/crossing.ts`

### DEC-004 — Le signal d'appariement est fermé par défaut et ne montre jamais un nom ni une limite
- Date : 2026-09-25 (commit)
- Qui a tranché : conseil technique ; « décision de maison, pas un réglage d'opérateur » (le commit)
- Source : `697e732c`, `35b48da2`
- Contexte : un porteur d'une obligation peu échangée ne sait pas si sa sortie est réaliste.
- Décision : la fiche d'une ligne cotée peut dire, à un lecteur connecté, combien d'ordres attendent en face (et pour combien de titres si la maison le veut), sans nom, sans référence, sans limite : la limite d'un client est sa position de négociation. Les propres ordres du lecteur n'y comptent pas. Fermé par défaut.
- Options écartées : montrer le dernier cours comme promesse d'acheteur ; une contre-proposition n'entre pas dans le carnet sans le oui du client.
- Conséquences : voir DEC-003 pour le retrait du mot en vitrine.
- État : [PARTIEL] (le carnet existe côté desk ; l'ouverture du signal au client dépend d'un réglage de la maison)
Certitude : [PARTIEL]
Preuve : `src/lib/domain/crossing.ts`

### DEC-005 — Le client est seul donneur d'ordres : la procuration est retirée
- Date : 2026-10-10 (commit)
- Qui a tranché : conseil technique, validé par le propriétaire (retrait appliqué sur sa revue)
- Source : `624a032a`
- Contexte : le produit offrait une procuration réglementaire (modèle, préparation par le desk) alors qu'aucun mandataire n'a jamais pu se connecter.
- Décision : « un acte réglementaire que le produit n'honore pas est une promesse qu'il ne tiendra pas ». Le type de document « mandat » (procuration), son modèle PDF et le rôle « Mandataire » partent ; pour un groupement le rôle devient `cotitulaire`. Le mandat de prélèvement est autre chose et reste (DEC-053).
- Options écartées : maintenir la procuration sans accès nominatif.
- Conséquences : l'article 9 de la convention est corrigé dans la même passe ; voir DEC-008 pour l'accès nominatif.
- Garde : `src/test/un-seul-donneur-d-ordres.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/un-seul-donneur-d-ordres.test.ts`

### DEC-006 — Un plafond de 25 M FCFA pour l'indivision de mandataires
- Date : 2026-09-14 (commit)
- Qui a tranché : conseil technique, d'après la règle d'ouverture de compte de la maison (origine de la règle : INCONNU)
- Source : `a2bcf394` ; `src/lib/domain/kyc.ts`
- Contexte : un groupement (association déclarée ou indivision) ouvre un compte.
- Décision : `INDIVISION_CEILING` contrôle la soumission, les contrôles du desk et chaque prise ferme cumulée aux positions détenues ; le dossier SVT mentionne le plafond.
- Options écartées : aucune lisible.
- Conséquences : voir DEC-007 pour le plafond posé par le procès-verbal d'un groupe.
- Garde : `src/test/kyc-review.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/kyc.ts`

### DEC-007 — Au-delà du plafond du procès-verbal, l'ordre prend un chemin plus lent, il n'est pas refusé
- Date : 2026-10-11 (commit)
- Qui a tranché : conseil technique ; défaut prudent (réponse du propriétaire non rapportée)
- Source : `6c3b2c8e` ; `src/lib/domain/plafond-du-compte.ts`
- Contexte : « Double signature au-delà de 5 millions par ordre » était un champ libre que personne ne vérifiait : « une règle affichée et non tenue est pire qu'une règle absente ».
- Décision : on n'applique pas la double signature, on applique son intention : au-delà du plafond, l'ordre quitte le libre-service et se passe avec un conseiller qui parle au groupe. Deux étages, le plus bas gagne (plafond du compte, plafond par ordre).
- Options écartées : deux signatures simultanées (deux personnes devant leur téléphone à la clôture d'une adjudication).
- Conséquences : refus tracé (`refus-plafond`), mode d'emploi du desk.
- Garde : `src/test/plafond.test.ts`, `src/test/plafond-par-ordre.test.ts`, `src/test/refus-plafond.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/plafond-du-compte.ts`

### DEC-008 — Un accès nommé par personne sur un compte à plusieurs mains
- Date : 2026-10-11 (commit)
- Qui a tranché : conseil technique
- Source : `6350f2a3`, `15a91b0`
- Contexte : deux ou trois personnes partageaient un identifiant ; le journal ne disait jamais laquelle avait agi.
- Décision : le compte ne bouge pas (positions, ordres, documents restent sous l'identifiant du compte) ; la session porte en plus la personne qui agit. L'accès se donne à un canal, pas à un identifiant : le desk désigne une personne déclarée au dossier et un numéro, le premier code reçu lie la personne ; le second regard du desk s'applique à la liste ; l'accès meurt avec la personne.
- Options écartées : refondre le produit autour d'un compte par personne.
- Conséquences : `src/lib/domain/acces-nomme.ts`, pages desk « comptes à plusieurs mains ».
- Garde : `src/test/acces-nomme.test.ts`, `src/test/signataires.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/acces-nomme.ts`

### DEC-009 — Les titres sont inscrits au nom du client : pas de consentement « prête-nom »
- Date : 2026-11-19 (décision, journal Bamboo)
- Qui a tranché : conseil technique, constat accepté par le propriétaire (non repris)
- Source : `.claude/skills/guichet-ad/SKILL.md` (ligne du 19 nov. « convention publique »)
- Contexte : le modèle observé chez un courtier tiers inscrit les titres au nom d'un prête-nom.
- Décision : le modèle de Guichet inscrit les titres au nom du client sur un sous-compte nominatif ; un consentement « nominee » serait faux et n'est pas repris.
- Options écartées : copier le PDF prête-nom du courtier.
- Conséquences : textes de la convention (`src/data/legal.ts`).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `.claude/skills/guichet-ad/SKILL.md`

### DEC-010 — Aucun souverain n'a de fiche d'émetteur
- Date : 2026-10-24 (décision)
- Qui a tranché : propriétaire (« tranche : pas de fiche d'émetteur pour les Trésors ni pour les pays »)
- Source : `5d52e81f`, `c33533bf`, `665c641c`
- Contexte : décision DÉJÀ prise dans le produit sans être gardée (la page Sociétés dit que les États ont leurs échéanciers sur chaque ligne) ; huit entrées de registre portent un slug qui ressemble à une adresse.
- Décision : une fiche d'émetteur dit ce qu'une société fait, gagne et qui la détient ; ces trois questions n'ont pas d'objet pour un Trésor. Pas de fiche.
- Options écartées : une fiche cadre vide portant un nom d'État.
- Conséquences : le registre des émetteurs ne génère aucun lien pour un souverain.
- Garde : `src/test/budgets.test.ts` (autour de la ligne 579)
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/budgets.test.ts`

### DEC-011 — Pas de seconde porte vers la fiche d'un État
- Date : 2026-10-24 (décision)
- Qui a tranché : propriétaire (« pas de seconde porte »)
- Source : `665c641c`, `c33533bf`, `CHANTIERS.md` (« La porte qui n'existait pas »)
- Contexte : question ouverte depuis le tableau des routes : la fiche d'un budget doit-elle aussi paraître sous Émetteurs ?
- Décision : non ; en posant le renvoi, la première porte s'est révélée inexistante : la fiche d'un budget est la seule page par pays.
- Conséquences : voir DEC-010 (généralisation).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `CHANTIERS.md`

### DEC-012 — Le pourcentage d'exécution d'un budget d'État est mis de côté
- Date : 2026-10-24 (décision)
- Qui a tranché : propriétaire
- Source : `8b1c222e`, `868fd10`
- Contexte : le dénominateur est public mais sa pièce est un scan sans couche de texte.
- Décision : on ne publie pas de pourcentage d'exécution ; l'écart « déclaré / levé » se montre sans pourcentage (« le pourcentage qu'on refuse »).
- Options écartées : estimer le pourcentage depuis un OCR incertain.
- Conséquences : section budgets du desk, notes écrites depuis l'écran.
- Garde : `src/test/budgets-officiels.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `CHANTIERS.md`

### DEC-013 — Un client reprend son ordre tant qu'il est encore chez la maison
- Date : 2026-10-01 (commit)
- Qui a tranché : conseil technique
- Source : `8ee8204d`
- Contexte : une intention envoyée n'offrait rien d'autre que répondre à une contre-proposition ; se raviser demandait d'appeler.
- Décision : un « ··· » par carte (voir, écrire, retirer). La limite est celle du desk, la même pour tous : reçu ou en attente, l'ordre se retire ; confirmé (bordereau édité), il faut une personne ; transmis, il ne se retire plus nulle part.
- Conséquences : motif obligatoire pour clore un ordre sans suite (`ceab217`, 2026-09-23).
- Garde : `src/test/cancel-reasons.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/cancel-reasons.ts`

### DEC-014 — Un espace pour les gestionnaires de fonds, ouvert par invitation de la direction
- Date : 2026-11-28 (décision, journal Bamboo)
- Qui a tranché : propriétaire (« Ok pour l'espace gestionnaire, maquetter » puis « Allons-y avec les recommandations… chaque jour, par fonds ou au global, des évolutions dans le temps »)
- Source : `dee8c70`, `.claude/skills/guichet-ad/SKILL.md` (ligne du 28 nov.)
- Contexte : un gestionnaire veut voir l'évolution de ses fonds chez Guichet.
- Décision : accès par invitation de la direction ; `/gestion` avec une mise en page sobre ; tableau de bord journalier (30 jours, 90 jours, 12 mois ; courbe, aires, barres) ; porteurs masqués sous cinq ; jamais le commissionnement, un client ni un ordre.
- Options écartées : dépôt et relecture de rapports (étape suivante, stockage à autoriser).
- État : [PARTIEL] (à confirmer avant d'ouvrir à un vrai gestionnaire : que les conventions permettent de montrer l'encours et le nombre de porteurs)
Certitude : [PARTIEL]
Preuve : `src/lib/domain/gestionnaire.ts`

### DEC-015 — Annonces du marché secondaire entre clients : discutées, non codées
- Date : 2026-11-28 (décision de principe, journal Bamboo) ; réalisée ensuite sous la forme de la Place (DEC-016)
- Qui a tranché : propriétaire (« annonce non engageante, le client dépose son besoin, le desk code avant publication… pas de messagerie, juste une contre-proposition sur le prix »)
- Source : `.claude/skills/guichet-ad/SKILL.md`
- Contexte : un client veut céder ou chercher un titre non coté.
- Décision : orientation retenue (annonce non engageante, contre-proposition) ; l'avis de la conformité était attendu.
- Conséquences : voir DEC-016 à DEC-024, qui prolongent l'idée (la forme finale diffère : dépôt immédiat, négociation par tours).
- État : [ENVISAGÉ]
Certitude : [ENVISAGÉ]
Preuve : `.claude/skills/guichet-ad/SKILL.md`

---

## B. Place de marché / négociation

### DEC-016 — La Place de marché de gré à gré existe, derrière un interrupteur, fermée en production
- Date : 2026-11-28 (commit)
- Qui a tranché : propriétaire (commande) ; réserve : « il ne tranche aucun point de conformité »
- Source : `8534999`, `5b80e7b`, `docs/place-de-marche.md:1-3`
- Contexte : permettre à des clients d'échanger des titres de dette non cotés entre eux.
- Décision : domaine, service, écrans client et desk de modération derrière `PLACE_DE_MARCHE` ; fermée en production tant que la conformité n'a pas répondu. Sixième icône « Place » dans la barre du bas (`e4921d0`).
- Conséquences : aide à six sièges (`fda3bc0`), dossier pour le juriste.
- Garde : `src/test/place-de-marche.test.ts`
- État : [PARTIEL]
Certitude : [PARTIEL]
Preuve : `docs/place-de-marche.md`

### DEC-017 — Le contrat d'échange tient en cinq blocs ; le bloc juridique est laissé au juriste
- Date : 2026-11-28 (commit)
- Qui a tranché : conseil technique ; propriétaire pour la forme
- Source : `5b80e7b`, `docs/place-de-marche.md` § 1
- Contexte : deux clients signent un échange arrangé par la maison.
- Décision : parties et rôle d'arrangeur, objet, frais (une ligne propre à chaque participant, jamais celle de l'autre ni leur décomposition), règlement (fonds bloqués, échange le même jour), dispositions juridiques (espace réservé : « [Texte du juriste : à insérer avant l'ouverture.] »). Signature avec le code du compte dans les 72 heures de l'accord de principe.
- Options écartées : écrire des clauses dans l'application.
- État : [PARTIEL]
Certitude : [PARTIEL]
Preuve : `docs/place-de-marche.md`

### DEC-018 — Teneur de compte : option B, livraison contre paiement chez les teneurs
- Date : 2026-11-28 (commit ; l'option « B » est nommée dans le message de `b51bdfe2`)
- Qui a tranché : propriétaire (choix de la lettre B ; mot-à-mot non rapporté)
- Source : `b51bdfe2`, `docs/place-de-marche.md` § 2
- Contexte : aujourd'hui le règlement est un constat saisi par le desk, l'application ne déplace aucun titre ; trois façons de le rendre réel étaient proposées.
- Décision : option B ; le séquestre des fonds est un réglage de la direction.
- Options écartées : les deux autres propositions de § 2 (non détaillées dans le commit).
- État : [PARTIEL] (à valider par la conformité)
Certitude : [PARTIEL]
Preuve : `docs/place-de-marche.md`

### DEC-019 — Une annonce décrite par son titre se publie sans validation préalable
- Date : 2026-12-07 (décision, planche « Annonces du secondaire »)
- Qui a tranché : propriétaire
- Source : `dd63c4a`, `docs/place-de-marche.md` § 1 bis bis
- Contexte : la modération avant publication ralentissait chaque dépôt.
- Décision : dépôt immédiat ; le desk lit après coup (page « En ligne ») et peut retirer avec un motif que l'annonceur lit. Vérification de la détention et de l'écart au repère faites après publication.
- Options écartées : validation avant publication (décision antérieure du 28 nov.).
- Conséquences : « À faire valider par la conformité ».
- État : [DÉCIDÉ] (appliqué ; validation conformité en attente)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/place-de-marche.ts`

### DEC-020 — La Place est ouverte à tout client connecté
- Date : 2026-12-07 (décision)
- Qui a tranché : propriétaire
- Source : `75eca80`, `docs/place-de-marche.md` § 1 quater
- Contexte : l'accès exigeait un dossier approuvé, une convention à jour et un sous-compte rendu.
- Décision : règle `peutAllerSurLaPlace` : tout client connecté, dossier approuvé ou non ; le desk n'y entre pas ; l'échange passe toujours par l'accord de principe et le contrat signé au code du compte.
- Options écartées : accès réservé aux dossiers approuvés.
- État : [DÉCIDÉ] (« À faire valider par la conformité »)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/place-de-marche.ts`

### DEC-021 — Négociation par tours : un prix proposé engage son auteur 48 heures
- Date : 2026-12-11 (commit)
- Qui a tranché : propriétaire (fil A/B/C, planche) ; engagement de 48 h : conseil technique à confirmer par le juriste
- Source : `bc4e7cf`, `docs/place-de-marche.md` § 1 bis ter
- Contexte : répondre à une annonce de dette ouvre une discussion de prix.
- Décision : chaque tour porte un prix (pas de 0,05) et une quantité ; l'autre partie accepte, décline ou contre-propose ; dix tours au plus ; une négociation ouverte par répondant et par an.
- Options écartées : messagerie libre (écartée dès le 28 nov.).
- État : [PARTIEL] (engagement unilatéral de 48 h à confirmer par le juriste)
Certitude : [PARTIEL]
Preuve : `src/test/place-negociation-ecran.test.ts`

### DEC-022 — Une annonce reste en ligne tant qu'une négociation y est ouverte
- Date : 2026-12-11 (commit)
- Qui a tranché : conseil technique
- Source : `dcb2884`
- Décision : passé trente jours l'annonce n'expire pas tant qu'un tour est vivant ; elle ne se lit alors que de l'annonceur et des répondants en négociation. Le renouvellement n'a pas de plafond (7 déc.).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/place-de-marche.ts`

### DEC-023 — Mode test : le desk négocie pour son compte propre
- Date : 2026-12-12 (commit)
- Qui a tranché : propriétaire (demande de test) ; garde-fous : conseil technique
- Source : `b75b65a`, `src/test/place-desk-compte-propre.test.ts`
- Contexte : essayer la Place sans clients réels.
- Décision : un membre du desk ou de la direction dépose, répond, négocie, accepte et signe comme un client, pour lui-même ; ouvert en démonstration, en production seulement avec `PLACE_DESK_COMPTE_PROPRE=on` ; il ne traite jamais, comme desk, ce dont il est partie. Bloc « TEST-DESK » retirable.
- État : [DÉCIDÉ] (fonction provisoire)
Certitude : [DÉCIDÉ]
Preuve : `src/test/place-desk-compte-propre.test.ts`

### DEC-024 — Annonce d'achat en montant et maturité ; plus de case « arrangeur »
- Date : 2026-12-07 (décision, planche « Mes annonces » 1B · 2A · 3A · 4A)
- Qui a tranché : propriétaire (lettres de planche)
- Source : `c73b1b3`, `docs/place-de-marche.md` § 1 bis ter
- Décision : une annonce d'achat se dit en facial et en maturité, sans valeur du titre ni nombre ; découpage permis d'office ; le rôle d'arrangeur reste écrit dans l'article 1 du contrat, signé à l'accord. Deux onglets (« Le marché », « Mes annonces »).
- État : [DÉCIDÉ] (« à faire relire par la conformité »)
Certitude : [DÉCIDÉ]
Preuve : `src/test/mes-annonces.test.ts`

---

## C. Mobile money

### DEC-025 — Verser par mobile money : Cameroun seul, Orange Money et MTN MoMo, frais portés par la maison
- Date : 2026-12-10 (décision)
- Qui a tranché : propriétaire (planche « Verser par mobile money », « 1A 2A 3A 4A, textes validés »)
- Source : `11e6e335`, `src/lib/domain/mobile-money.ts:1-20`
- Contexte : alimenter la provision depuis un téléphone.
- Décision : périmètre Cameroun ; les cinq autres pays attendent qu'un agrégateur confirme ses opérateurs ; la maison porte les frais, le client lit « Frais : 0 FCFA » (une seule ligne) ; aucun plafond de Guichet ; aucune obligation que le numéro soit au nom du client ; fonds sur le compte de cantonnement ; aucune intervention du desk.
- Options écartées : ouverture des six pays d'emblée.
- Conséquences : `PAYS_OUVERTS` est l'unique endroit pour ouvrir un pays ; migration 0138.
- Garde : `src/test/versement-mobile-money.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/mobile-money.ts`

### DEC-026 — Un versement ne crédite qu'une fois, et un délai d'attente n'est pas un refus
- Date : 2026-12-10 (commit)
- Qui a tranché : conseil technique
- Source : `src/lib/domain/mobile-money.ts:21-33`
- Décision : l'avis d'un opérateur arrive deux fois, parfois dans le désordre : le passage « en attente » vers « réglé » est une écriture conditionnelle ; un versement réglé dont le crédit a échoué se répare au passage suivant ; seul l'opérateur dit « refusé » ou « expiré » ; un avis tardif crédite quand même.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/mobile-money.ts`

## D. Marché et instruments

### DEC-027 — Le rendement est le chiffre principal ; règle du pair
- Date : 2026-09-15 (commit)
- Qui a tranché : conseil technique ; propriétaire pour la hiérarchie (« le rendement devient le chiffre principal partout, le prix sa condition »)
- Source : `b3521f9`, `9f9493a8`, `71189ee`
- Contexte : plusieurs conventions de rendement coexistaient entre tableau, liste, cartes et fiche.
- Décision : taux nominal quand la cote est au pair (±0,05 %), actuariel avec décote ou prime ; même règle partout, la convention en note ; le calcul vit dans `src/lib/finance.ts` (« référence pour tout calcul »).
- Options écartées : colonne Coupon séparée (retirée du tableau, le taux est dans le nom).
- Garde : `src/test/yield.test.ts`, `src/lib/finance.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/finance.ts`

### DEC-028 — Une obligation cotée, un seul rendement, calculé sur sa vie restante
- Date : 2026-09-24 et 2026-09-28 (commits)
- Qui a tranché : conseil technique
- Source : `e18ce848`, `b280a1d1`, `9882705`
- Contexte : sur une ligne la carte annonçait 10,91 % et le panneau d'explication 9,18 % (deux moteurs, l'un sur l'échéancier exact, l'autre « in fine »). Une OTA nommée « 3 ans » avait onze mois restants.
- Décision : l'échéancier exact prime ; le rendement se calcule sur la vie qui reste (`maturity_on`), non sur l'étiquette ; sur la cote « le rendement est le rendement, plus le coupon ».
- Options écartées : le modèle in fine pour les amortissables, dominants dans la zone.
- Garde : `src/test/amortissement.test.ts`, `src/test/market-yield.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/finance.ts`

### DEC-029 — Le taux d'un bon s'adjuge, il ne se promet pas : le conditionnel voyage avec le chiffre
- Date : 2026-09-26 (commit)
- Qui a tranché : conseil technique ; propriétaire pour l'extension (DEC-030)
- Source : `963ebe56`, `f884a373` (2026-10-29)
- Contexte : « à 5,50 % précompté » s'affichait sur la carte comme un acquis, « indicatif » n'apparaissait qu'en sous-titre.
- Décision : le taux d'un BTA sort de l'adjudication, ni de l'émetteur ni de la maison ; le bon s'écrit « si adjugé à 6,97 % précompté », partout où le chiffre paraît, et tombe le jour où le desk inscrit le taux servi. L'indication se fonde sur la dernière séance dépouillée comparable (`nearestComparable`). Un bon ne porte pas un prix.
- Garde : `src/test/bta-indicatif.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/bta-indicatif.test.ts`

### DEC-030 — Un bon reste indicatif tant que la séance n'a pas rendu son verdict
- Date : 2026-10-29 (commit) ; règle posée le 2026-10-04 « dans l'épreuve du tampon »
- Qui a tranché : propriétaire (la règle du 4 octobre, citée par le commit : « c'est lui qui dit qu'une séance a rendu son verdict »)
- Source : `e8809a6e`, `85aa631`, `f0b116a`
- Décision : `resultLine` est écrit dans les deux cas et c'est lui qui dit le verdict ; la fiche, le partage et le tableau ne lisent plus le champ de texte libre `rateNote`. Un abondement de la BEAC ne paraît plus « en souscription » sur la cote.
- Garde : `src/test/tampon-servi.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/tampon-servi.test.ts`

### DEC-031 — Le dividende s'affiche brut, lu en un seul endroit
- Date : 2026-11-14 (décision, « Tranché le 14 novembre : brut »)
- Qui a tranché : propriétaire
- Source : `.claude/skills/guichet-ad/SKILL.md` § 4, commit `c4e82dd`
- Contexte : pour quatre sociétés le montant du bulletin vaut 89 ou 90 % du brut publié, probablement net de retenue, alors que la fiche écrit « dividende brut ».
- Décision : `dividendeBrut` écrit le brut publié par la société quand le bulletin porte le montant net du même exercice (rapport entre 0,85 et 1,02), le montant du bulletin sinon ; la fiche, la page société, la liste et l'offre ingérée le lisent.
- Garde : `src/test/dividende-de-reference.test.ts`
- État : [DÉCIDÉ] (les offres déjà stockées gardent l'ancien montant jusqu'à la prochaine ingestion)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/market/dividende-brut.ts`

### DEC-032 — Une ligne qui quitte la cote est « clôturée », pas « retirée »
- Date : 2026-09-23 (commit)
- Qui a tranché : conseil technique
- Source : `7c2a52b6`
- Contexte : « retirée » serait une décision de la maison ; la Bourse a simplement cessé de coter.
- Décision : statut `matured`, libellé client « Clôturée » ; la page reste consultable avec documents et historique, aucun ordre ne passe, rien n'est dit de la raison ni d'un remboursement non observé.
- Options écartées : `withdrawn` (aurait affiché « retirée du Guichet », faux).
- Garde : `src/test/sans-cloture.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/status.ts`

### DEC-033 — Les obligations remboursées ou à échéance incertaine quittent les listes
- Date : 2026-11-12 (commit)
- Qui a tranché : conseil technique
- Source : `91b3eff1`
- Décision : une obligation remboursée, ou dont seule l'année d'échéance est connue et qui arrive à terme dans l'année, ne paraît plus dans Titres ni à l'Accueil ; sa fiche reste ouverte ; le rapport BOC de la séance les nomme avec leur motif.
- Garde : `src/lib/domain/retrait-des-obligations.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/retrait-des-obligations.test.ts`

### DEC-034 — « 12 mois » est une variation, pas un taux annuel
- Date : 2026-09-24 (décision, après la question « est-ce annualisé ? »)
- Qui a tranché : propriétaire (question) ; conseil technique (réponse)
- Source : `fa0c4ac`, `docs/notes/guichet-fund-numbers.md`
- Décision : la performance 12 mois prend la VL publiée la plus proche avant l'anniversaire (jusqu'à 45 jours : 365 à 410 jours) et dit les deux dates ; « origine » est nommé « Tout l'historique » ; le rendement annualisé n'existe qu'une fois (`fund-perf.ts`) et seulement après six mois de vie.
- Garde : `src/test/douze-mois.test.ts`, `src/test/performance.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/fund-perf.ts`

### DEC-035 — L'indice BVMAC All Share : montré et expliqué, sans jugement ; méthodologie à faire confirmer
- Date : 2026-09-22 (commit de l'indice) ; 2026-10-05 pour le ton (« informer sans juger »)
- Qui a tranché : propriétaire (commande de l'indice) ; conseil technique (ton)
- Source : `1fa4838`, `fae46ba5`, `docs/courrier-bvmac-indice.md`, `docs/notes/guichet-index-bvmac.md`
- Contexte : la méthodologie officielle n'est pas publiée ; l'indice est reconstitué.
- Décision : la leçon et les notes disent « méthodologie en cours de confirmation » plutôt que de conclure ; `indexCheck` dit « séance à éclaircir » ; un courrier de demande de confirmation à la BVMAC est préparé (version du 2026-09-23).
- Options écartées : présenter l'indice par ses manques (« ce qu'il ne dit pas »).
- État : [PARTIEL] (courrier non envoyé selon les sources lisibles : INCONNU)
Certitude : [PARTIEL]
Preuve : `docs/courrier-bvmac-indice.md`

### DEC-036 — Prix moyen gabonais : corriger les onze lignes prouvées, laisser les dix-neuf douteuses
- Date : 2026-10-17 (décision)
- Qui a tranché : propriétaire (« corriger les onze prouvées, laisser les dix-neuf où la même convention est probable mais indiscernable ») ; libellé « moyenne pondérée » confirmé
- Source : `6ca7f8ed`, `d9d0fa0d`, `c256e8d6`, `ea3c0b91`
- Contexte : le Trésor gabonais imprime son prix moyen coupon compris ; nous l'actualisions comme un prix nu (`6877690`, 2026-09-28).
- Décision : garder le prix moyen pondéré ; rendre pied de coupon les onze abondements prouvés ; ne rien écrire pour les autres sans témoin ; le script retrouve les séances par signature et refuse d'écrire si la vérification échoue.
- Options écartées : corriger toutes les lignes sur une présomption.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `scripts/`

### DEC-037 — Quand un bulletin se contredit, son encours fait foi
- Date : 2026-10-17 (décision)
- Qui a tranché : propriétaire (« quand le bulletin se contredit, son encours fait foi »)
- Source : `2ce2efad`, `24e20c02`, `2edc78b3`
- Contexte : une rangée du bulletin peut imprimer un nominal incompatible avec l'encours de la même séance.
- Décision : deux signatures distinctes et exigeantes (lecteurs v21 et v22) plutôt qu'une règle large « prendre l'implicite dès qu'il contredit l'imprimé », qui supprimerait le garde du lecteur (l'encours donne toujours un nominal).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/market/`

### DEC-038 — Une correction d'unité garde sa trace : la pièce n'est pas modifiée
- Date : 2026-10-14 (décision, Tchad du 24 janvier 2024)
- Qui a tranché : propriétaire (« retenu sur décision » : 30 milliards annoncés, 16,679 servis, soit les chiffres imprimés divisés par mille)
- Source : `f2a4df31` (migration 0097)
- Décision : on ne change pas le nombre sans le dire ; colonnes `correction` / `corrected_by` / `corrected_at`, symétriques de `set_aside_*` ; un robot ne corrige pas un Trésor, la décision porte un nom ; la pièce reste opposable.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `supabase/migrations/0097_correction_adjudication.sql`

### DEC-039 — Le français fait foi quand deux pièces guinéennes divergent
- Date : 2026-10-16 (décision, ligne du 5 février 2020)
- Qui a tranché : propriétaire (« tranche pour 7,9231 % »)
- Source : `d169e7a3`, `21f20e6`
- Décision : la version française de la pièce prime ; le desk pose la signature sur les deux lignes rouvertes ; un script ne signe pas à sa place.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `scripts/`

### DEC-040 — Le taux de référence d'une nouvelle émission est le moyen pondéré de la séance la plus récente
- Date : 2026-10-17 (décision, « le point, décidé par le propriétaire »)
- Qui a tranché : propriétaire
- Source : `3ddb6079`, `be6cac5`
- Contexte : prime de ligne neuve (abondement contre émission) : écart-type de 367 pb, signe changeant : « la prime est noyée dans son propre bruit ».
- Décision : écarter la prime ; le point est le moyen pondéré de la séance la plus récente (« ce que le marché a payé en moyenne la dernière fois qu'il a acheté cette échéance chez ce Trésor »), pas le milieu de la fourchette ; la médiane de fenêtre s'affiche à côté pour qu'un écart se voie.
- Garde : `src/test/tension-adjudication.test.ts`, `src/test/niveau-marche.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/market.ts`

### DEC-041 — Le desk saisit un rendement, le prix en découle
- Date : 2026-10-18 (commit)
- Qui a tranché : propriétaire (maquette) ; implémentation par le conseil technique
- Source : `adee6699`, `b3a64ec`, `566ddc7`
- Décision : `prixPourRendement` est l'inverse exact de `bondCalc` (bissection sur le prix en réemployant la formule : un second modèle d'actualisation divergerait) ; la fonction refuse plutôt qu'elle n'approche quand la cible est hors d'atteinte ; l'écart avec ce que la place a payé s'affiche comme constat. File des lignes à tarifer en deux colonnes.
- Garde : `src/test/prix-pour-rendement.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/finance.ts`

### DEC-042 — Aucune « marge » n'est nommée dans les maquettes de tarification
- Date : 2026-10-18 (décision)
- Qui a tranché : propriétaire (« ne pas mentionner de marge pour le moment »)
- Source : `17aadc20`, `e69407a`
- Contexte : ce que recouvre la notion n'est pas tranché ; une maquette ne doit pas figer une question ouverte.
- Décision : retirer le mot, la planche du barème, les deux marges du secondaire ; l'écart entre le rendement retenu et ce que la place a payé reste un constat, « jamais à qui la différence profite ».
- Conséquences : pour tout ce qui touche à ce que la maison perçoit : existe, voir fichier séparé confidentiel.
- État : [ENVISAGÉ] (la question de fond reste ouverte)
Certitude : [ENVISAGÉ]
Preuve : `src/lib/domain/market.ts`

### DEC-043 — La courbe publiée par la BEAC n'est qu'un filigrane daté, à côté de la courbe observée
- Date : 2026-09-29 (commit)
- Qui a tranché : conseil technique
- Source : `1ec2782c`, `d945dd7`, `7db6b5c`
- Décision : en pointillé derrière, car ce n'est pas une mesure de la même chose ; sa date, son numéro de bulletin, sa méthode et le lien de sa pièce sont écrits sous la figure (« un filigrane sans date est une affirmation sur aujourd'hui ») ; pas de filigrane en vue de zone (la BEAC ne consolide pas) ; une courbe ajustée à côté de celle qui montre ce qui a été payé.
- Garde : `src/test/beac.test.ts`, `src/test/nelson-siegel.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/market/`

### DEC-044 — Le nom court d'une carte est une donnée du référentiel, pas un mnémonique de bulletin
- Date : 2026-10-04 (commit)
- Qui a tranché : conseil technique
- Source : `1111dd66`, `f4f849c`, `2defd26`
- Décision : « BHC », « REG », « SAF » sont les codes de la cote, lisibles par le desk seul ; chaque société et émetteur porte un champ « Code des cartes » écrit par le desk (BGFI, La Régionale, SAFACAM, SOCAPALM, SCG-Ré, Alios, ACEP, SNPC, BDEAC) ; les États gardent trois lettres ; « Corporate » et non « Companies ».
- Garde : `src/test/nom-court.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/nom-court.ts`

## E. Frais et transparence

### DEC-045 — Aucune information de commission côté client ; le client lit « Frais »
- Date : 2026-09-16 (commit)
- Qui a tranché : propriétaire (demande rapportée sans citation par le commit : INCONNU mot à mot) ; règle reprise telle quelle dans `CLAUDE.md`
- Source : `b5f0e723`, `CLAUDE.md`
- Contexte : des colonnes, tris, pieds de cartes, estimations, messages et le simulateur affichaient une commission.
- Décision : plus aucune information de commission côté client (colonne, tri, pieds de cartes et de liste, tableaux de référence, estimations d'intention, messages, simulateur) ; la commission est à 0 sur les 52 offres et par défaut à l'ingestion. Le client ne lit que les frais qu'il couvre, sous le seul mot « Frais », jamais « commission » ni qui les perçoit.
- Conséquences : voir DEC-049 pour la règle de la ligne unique.
- Garde : `src/test/frais.test.ts`, `src/test/desk-only.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/frais.ts`

### DEC-046 — Les frais d'un fonds se disent « frais du fonds » et se masquent tant qu'ils sont nuls
- Date : 2026-09-16 (commit)
- Qui a tranché : conseil technique
- Source : `9fa0c997`
- Décision : libellé « frais du fonds » sur fiche, cartes, liste, estimation et bordereaux ; clause « Tarifs » de la convention renvoyant à l'annexe remise par le conseiller.
- Options écartées : afficher des frais à zéro.
- État : [REVENU SUR] par DEC-049 (le 2026-11-14, tout passe sous une ligne unique « Frais »)
Certitude : [REVENU SUR]
Preuve : `src/lib/domain/frais-fonds.ts`

### DEC-047 — L'annexe tarifaire est derrière la connexion : elle n'est pas une vitrine
- Date : 2026-10-09 (décision)
- Qui a tranché : propriétaire (« sur décision du dirigeant : un prix mis en avant devient un argument »)
- Source : `9fa2abf9`, `.claude/skills/guichet-ad/SKILL.md` (ligne du 19 nov.)
- Décision : l'annexe vit dans les Documents, auprès de la convention qu'elle complète, et rien ne la pousse ; tout est à zéro parce que c'est l'état réel, pas un réglage d'usine ; le plancher ne se déclenche jamais sur une commission nulle ; ce qui ne se facture pas y figure nommément. Le 2026-11-19, le propriétaire redit : « sans afficher de grille ou de politique tarifaire au public » ; la convention publiée en lecture seule garde un article 6 sans chiffre.
- Garde : `src/test/tarifs.test.ts`, `src/test/textes-publics.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/app/moi/tarifs/page.tsx`

### DEC-048 — La conservation se calcule, s'explique, et ne coûte rien tant que le barème est fermé
- Date : 2026-09-29 (commit)
- Qui a tranché : par défaut prudent (conseil technique) ; « cette décision n'appartient pas au code » (le commit)
- Source : `cba2f853`, `src/lib/domain/tarifs.ts`
- Décision : zéro point de base par défaut : le calcul tourne, la prévisualisation montre ce que chacun devrait, les avis s'émettent, personne n'est prélevé. Le barème vit dans le référentiel (kind « policy ») ; les deux gestes demandent un responsable.
- Options écartées : un barème posé « pour que ça marche » (un prélèvement décidé par le code).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/tarifs.ts`

### DEC-049 — Pour toute transaction, le client lit UNE ligne de frais totaux
- Date : 2026-11-14 (décision, « règle de la maison »)
- Qui a tranché : propriétaire (règle de la maison citée par le commit `9ea3685b`)
- Source : `9ea3685b`, `CLAUDE.md`
- Contexte : un fonds ajoutait les droits du fonds et une règle de la maison que le client voyait en deux lignes.
- Décision : estimation, récapitulatif, avis, annexe : une ligne, les frais totaux à payer ; jamais leur destination ni leur décomposition. Sur un fonds, `frais-fonds.ts` additionne les droits du fonds et la règle de la maison.
- Options écartées : montrer la part fonds et la part maison (DEC-046).
- Conséquences : `positionFor`, estimations, récapitulatif, PDF, fiche, cartes et annexe passent par `frais-fonds.ts` ; passage d'un fonds à l'autre en fourchette cumulée (`681f6be`).
- Garde : `src/test/frais.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/frais-fonds.ts`

### DEC-050 — Le barème client : cinq règles, une date de départ par règle, un préavis de 30 jours
- Date : 2026-11-14 (commit)
- Qui a tranché : propriétaire (commande) ; préavis : conseil technique repris dans `CLAUDE.md`
- Source : `8420788c`, `a21f343`, `0f87fb5`, `CLAUDE.md`
- Décision : plancher et plafond par règle, page desk › Frais, annexe « Frais » ; `positionFor` lit le barème par l'instantané `frais-registre.ts` posé par `loadRegistry()` : tout calcul d'ordre côté serveur fait `await loadRegistry()` d'abord. L'ordre lit le barème pour les titres cotés et l'adjudication ; suivi des frais au desk (trois chiffres, historique des règles).
- Garde : `src/test/frais.test.ts`, `src/test/preavis.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/frais-registre.ts`

### DEC-051 — La table `reference` est publique : rien de ce que la maison reçoit de tiers n'y entre
- Date : 2026-11-15 (commit)
- Qui a tranché : propriétaire (principe) ; mise en œuvre : conseil technique
- Source : `95367728`, `supabase/migrations/0130_desk_prive.sql`, `CLAUDE.md`
- Décision : la table publique ne porte que la part client du barème (`baremePourLeClient`) ; tout le reste vit dans `desk_prive` (desk seul). Registre des parts et code porteur anonyme (`registre-des-parts.ts`). Pour le contenu : existe, voir fichier séparé confidentiel.
- Garde : `src/test/registre-et-prive.test.ts`, `src/test/desk-only.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `supabase/migrations/0130_desk_prive.sql`

### DEC-052 — Le commissionnement par fonds : direction seule (existe, voir fichier séparé confidentiel)
- Date : 2026-11-26 (commit)
- Qui a tranché : propriétaire (planche « Deux tableaux », lettres choisies) ; direction pour l'usage
- Source : `9ba6b48c`, migration 0136, `src/lib/domain/commissionnement.ts`
- Décision : un module, une page et un stockage réservés à la direction existent, séparés de tout ce que le client ou le public lit ; leur contenu, leurs valeurs et leur mécanisme ne sont pas repris dans ce journal : **existe, voir fichier séparé confidentiel**. Règle structurante publique : la tarification client ne lit jamais ce module, et le journal d'audit n'y porte jamais une valeur.
- Garde : `src/test/commissionnement.test.ts`, `src/test/desk-only.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/commissionnement.ts`

### DEC-053 — Le prélèvement : la maison tire sur autorisation, un mandat par usage, au calendrier seulement
- Date : 2026-10-09 (décision, « deux décisions du dirigeant »)
- Qui a tranché : propriétaire
- Source : `486088ad`, `src/lib/domain/mandat.ts`
- Contexte : tout le produit va dans un sens (le client signe, puis vire) ; l'épargne programmée demandait au client de penser à l'alimenter.
- Décision : un mandat par usage (provision ou instruction) : deux mandats prélèveraient deux fois, un mandat général serait juridiquement fragile et « commercialement effrayant » ; calendrier seulement : aucun tirage à la demande (un tirage immédiat porte un délai d'encaissement que le client ne voit pas).
- Garde : `src/test/mandat.test.ts`, `src/test/prelevement.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/mandat.ts`

### DEC-054 — Un seul montant sur un mandat, et aucun plafond
- Date : 2026-10-25 (décision) ; première étape 2026-10-09 (`6ecf82f1`)
- Qui a tranché : propriétaire (« le dirigeant a demandé pourquoi » deux montants)
- Source : `f44264e`, `6ecf82f1`, `src/lib/domain/mandat.ts:36-48`
- Décision : le montant présenté à la banque est le signé, pas « au plus le signé » : ici rien n'est inconnu, un second nombre ouvrait la question « combien, exactement ? ». Le mandat est lu par le client avant l'autorisation de la banque (`b940501`, 2026-10-28) ; la copie signée à la main peut être déposée à la banque et vérifiée par le desk (`314c495`, 2026-11-15).
- Options écartées : montant plus plafond, emprunté au plafond « au plus » d'un ordre de bourse (`0d5e0c5`, 2026-10-09).
- Garde : `src/test/prelevement.test.ts`, `src/test/mandat-signe-bout-a-bout.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/mandat.ts`

### DEC-055 — Un mois refusé est sauté ; deux de suite suspendent le mandat
- Date : 2026-10-25 (décision)
- Qui a tranché : propriétaire
- Source : `src/test/prelevement.test.ts:196` (« UN MOIS REFUSÉ EST SAUTÉ — décidé le 25 octobre 2026 »), `src/lib/domain/mandat.ts`
- Décision : la maison s'arrête d'elle-même après deux mois refusés de suite pour ne pas faire casser le mandat par la banque du client ; le mot vu du client est « arrêté », pas « suspendu » ; « révoqué » ne supprime rien (l'historique survit). Le fichier d'une échéance ne part qu'une fois ; la remise complémentaire du même jour est décidée puis remise à plus tard (`40a75f36`, 2026-10-10).
- Garde : `src/test/prelevement-mois-saute.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/prelevement-mois-saute.test.ts`

### DEC-056 — La provision n'est jamais obligatoire, et elle règle l'ordre sans second geste
- Date : 2026-10-09 (décision)
- Qui a tranché : propriétaire (« à la demande du dirigeant, la convention dit en toutes lettres que la provision n'est jamais obligatoire »)
- Source : `f5fa90a6`, `8b50b41`, `b0429bd`
- Décision : le choix du moyen de règlement appartient au client, virement après signature compris ; quand l'argent est là, la provision règle l'ordre sans second geste ; la provision a un domicile (`/moi/provision`), « un solde partagé, quatre gestes » (`58150a6`) ; le solde reste et ne repart que sur demande (`7019007`, 2026-10-03).
- Garde : `src/test/page-provision.test.ts`, `src/test/convention-especes.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/page-provision.test.ts`

---

## F. Conformité, KYC et signature

### DEC-057 — Une attestation de contrôle sanctions / PPE est obligatoire avant toute approbation
- Date : 2026-09-14 (commit)
- Qui a tranché : conseil technique, selon la pratique réglementaire (origine précise : INCONNU)
- Source : `b3bedeea`, migration 0008, `src/lib/kyc/screening.ts`
- Décision : bloc de contrôle dans la revue (listes consultées, résultat aucun / faux positif / confirmé, notes, attestation horodatée) ; approbation bloquée sans attestation ou avec correspondance confirmée ; le pré-contrôle OpenSanctions est optionnel et ne donne que des indices (« jamais une décision ») ; listes manuelles quand la clé est absente (`e1dd4fd`).
- Garde : `src/test/kyc-review.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/kyc/screening.ts`

### DEC-058 — Le niveau d'accès dérive du dossier approuvé ; l'ouverture de compte se fait par types
- Date : 2026-09-14 (commit)
- Qui a tranché : conseil technique
- Source : `8d669c22`
- Décision : dossier `ClientFile` (physique / morale / groupement / institutionnel) avec checklist de pièces par type, contrôles automatiques, notation suggérée ; niveau 2 dérivé du dossier approuvé ; prise ferme au niveau 1 gardée et signalée « compte-titres à ouvrir » ; soumission bloquée si incomplet ; décision du desk (approuver, compléments, refus) et revue périodique. Plus tard : un seul niveau d'accès, un nom, partout (`15cf93e`, 2026-10-02).
- Garde : `src/test/niveaux-acces.test.ts`, `src/test/ouverture-du-compte.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/kyc.ts`

### DEC-059 — La convention se signe après l'approbation du dossier
- Date : 2026-10-08 (commit)
- Qui a tranché : propriétaire (ordre des corrections « dans l'ordre où elles ont été demandées »)
- Source : `c7e6436f`, `da92ccc`, `444a7ad`
- Décision : la convention porte le mandat d'ouverture, la provision et les 72 heures ; le client n'attend plus l'ouverture : c'est l'ordre qui attend ; un canal prouvé passe devant un champ tapé (trois codes étaient partis vers une adresse que le client ne regardait pas).
- Garde : `src/test/convention-apres-approbation.test.ts`, `src/test/page-convention.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/kyc/canal.ts`

### DEC-060 — La convention porte une version et se reprend quand elle change
- Date : 2026-10-09 (commit)
- Qui a tranché : conseil technique ; propriétaire pour la mention de la provision (DEC-056)
- Source : `f5fa90a6`, `4c1800a3`, `src/data/legal.ts:44`
- Décision : `CONVENTION_VERSION` (aujourd'hui 2026-11-20) est levée à la main ; le client qui avait signé une version précédente reprend sa signature ; `LEGAL_VERSION` est relevée à chaque changement du texte légal.
- Garde : `src/test/textes-publics.test.ts`, `src/test/consent.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/data/legal.ts`

### DEC-061 — La convention est publiée en lecture seule, article 6 compris
- Date : 2026-11-19 (décision)
- Qui a tranché : propriétaire (« Publier la convention, article 6 compris. »)
- Source : `c8fd2e8`, `c13bef9`, `.claude/skills/guichet-ad/SKILL.md`
- Contexte : une page publique de textes existait chez un courtier tiers (liste de PDF sans version ni preuve) ; Guichet a les versions et la preuve.
- Décision : `/info/convention` rend les dix articles du même registre que la page de signature, sans en filtrer ; l'article 6 ne contient aucune grille ; page `/info/textes` : liste à plat, version et date de chaque texte, « Votre contrat se compose de… ». Aucune annexe tarifaire en public.
- État : [DÉCIDÉ] (à faire valider par la conformité : la COSUMAF impose-t-elle que le client voie les coûts avant de signer ?)
Certitude : [DÉCIDÉ]
Preuve : `src/test/textes-publics.test.ts`

### DEC-062 — Les mentions et responsabilités s'acceptent une fois par version, après connexion
- Date : 2026-09-19 (commit)
- Qui a tranché : conseil technique
- Source : `4ea1aad3` (migration 0027)
- Décision : texte public `/info/mentions` ; acceptation unique par version ; lien dans le menu.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/data/legal.ts`

### DEC-063 — La maison ne promet aucun délai de réponse
- Date : 2026-10-31 (décision)
- Qui a tranché : propriétaire (« le dirigeant a tranché » ; « pas de délai de réponse, décidé par le dirigeant »)
- Source : `4a1de1e3`, `94c803d3`
- Contexte : « Un conseiller vous répond dans l'heure » ne se corrige pas une fois envoyé ; accusé sous deux jours et réponse sous trente avaient été écrits comme imposés par la COSUMAF, sans pièce au dépôt.
- Décision : « un délai raisonnable » ; les heures d'ouverture du standard restent (elles disent quand quelqu'un décroche) ; le desk garde l'accusé comme cible interne ; plus de date limite de réponse aux réclamations, côté desk non plus.
- Garde : `src/test/pas-de-delai-promis.test.ts`
- État : [DÉCIDÉ] (les échéances internes 2 jours / 30 jours / 5 jours ne s'alignent plus : « À trancher »)
Certitude : [DÉCIDÉ]
Preuve : `src/test/pas-de-delai-promis.test.ts`

### DEC-064 — La prévention de risque s'affiche en pleine page, sans sortie avant « Valider »
- Date : 2026-12-07 (commit)
- Qui a tranché : propriétaire (planche « Q&A pour rassurer » et prévention)
- Source : `d18cbf2e`, `82d80de`
- Décision : « Ce que Guichet ne fera jamais » : page entière sans croix, sans glissement, sans Échap ; trois cartes ; relisible depuis l'Aide avec la date de validation.
- Garde : `src/test/prevention-pleine-page.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/prevention-pleine-page.test.ts`

### DEC-065 — « Risque de perte en capital » partout ; Purpose Capital est un partenaire parmi d'autres
- Date : 2026-12-09 (commit)
- Qui a tranché : propriétaire (choix de lettres sur l'Aide : « 1A 2C 4A 5A 6A »)
- Source : `396468a4`, `497dc2cc`
- Décision : « capital non garanti » est remplacé (FR et EN, aide, mentions, leçons, ETALON, skill) ; Guichet travaille avec Purpose Capital comme avec d'autres partenaires (aide, mentions légales, à propos) ; « ne débite rien sans l'accord du client » ; « Guichet ne débite jamais » corrigé (un prélèvement autorisé existe).
- Garde : `src/test/aide-rangee.test.ts`, `src/test/skills.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/aide-rangee.test.ts`

### DEC-066 — Quatre yeux : deux personnes, pas deux rôles
- Date : 2026-10-10 (commit)
- Qui a tranché : propriétaire (« deux trous audités le 26 septembre et laissés en place sur décision de la maison » : le feu vert de les refermer est de la maison)
- Source : `59333d0d`
- Contexte : le garde lisait le nom du demandeur dans une phrase avec une expression qui attendait un tiret cadratin (règle de style appliquée à la note mais pas à l'expression) : une personne seule pouvait demander une relecture puis publier.
- Décision : le nom se lit d'un champ (`intake_items.review_by`, migration 0078) ; un responsable ne passe plus toujours seul sur les cinq gestes sensibles.
- Garde : `src/test/desk-quatre-yeux.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/desk-quatre-yeux.test.ts`

### DEC-067 — Hors fenêtre déléguée, un opérateur propose et un autre responsable décide
- Date : 2026-09-16 (commit)
- Qui a tranché : conseil technique
- Source : `1e9a0916`
- Décision : fenêtre déléguée (reference/policy) et table `approvals` ; auto-approbation refusée ; termes financiers par `approvalReason()` avant d'écrire.
- Garde : `src/test/governance.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/policy.ts`

### DEC-068 — Deux canaux prouvés avant une intention
- Date : 2026-09-19 (décision)
- Qui a tranché : propriétaire (`OPERATIONS.md` : « décidé le 19 septembre 2026 »)
- Source : `16c01c53`, `OPERATIONS.md:59`, `docs/notes/guichet-auth-channels.md`
- Décision : l'e-mail est prouvé par la connexion, le numéro WhatsApp par un code à six chiffres (dix minutes, cinq essais, haché) ; un nouveau numéro ou une nouvelle adresse perd sa preuve ; l'intention porte les marques. Puis : la création de compte prouve e-mail et téléphone dans un parcours unique (`0d4fffd`, 2026-11-19).
- Options écartées : n'importe quel numéro tapé.
- Garde : `src/test/channels.test.ts`, `src/test/creation-de-compte.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/channels.ts`

### DEC-069 — Un ordre couvert par la provision se signe au doigt, sur l'appareil déjà reconnu
- Date : 2026-10-09 (commit)
- Qui a tranché : conseil technique
- Source : `ba3f3309`
- Décision : une clef d'accès prouve qu'on tient l'appareil et qu'on en a passé le verrou ; le code reçu reste en dessous.
- État : [REVENU SUR] par DEC-070 (2026-11-16, plus de Face ID ni d'empreinte pour signer)
Certitude : [REVENU SUR]
Preuve : `src/lib/auth/devices.ts`

### DEC-070 — Signature d'un ordre par un code seulement : l'appareil ne signe plus
- Date : 2026-11-16 (commit) ; texte légal 2026-11-20
- Qui a tranché : propriétaire (retrait de la biométrie, demandé dans la série de retouches du 16 au 20 nov.)
- Source : `6bf1df72`, `4c1800a3`
- Décision : « plus de Face ID ni d'empreinte pour signer » : actions et fonctions de confirmation par appareil retirées ; la clef d'accès et le code de l'appareil ne signent plus rien ; l'empreinte quitte le web le 2026-11-20 (DEC-085).
- Conséquences : la méthode devient le PIN du compte le 2026-11-23 (DEC-072) ; le texte de l'article 4 reste « code à usage unique » (DEC-073).
- État : [REVENU SUR] par DEC-072 pour la nature du code
Certitude : [REVENU SUR]
Preuve : `src/lib/signature/code.ts`

### DEC-071 — Seuls les fonds se signent dans l'application ; les titres vont au desk
- Date : 2026-11-17 (décision)
- Qui a tranché : propriétaire (cité par `guichet-ad`, « décision du 17 nov. »)
- Source : `d63fe9dc`, `.claude/skills/guichet-ad/SKILL.md` (ligne du 23 nov.)
- Décision : Mes ordres montre la piste des fonds signés, les titres vont au desk.
- État : [REVENU SUR] par DEC-072 (« lève la décision du 17 novembre »)
Certitude : [REVENU SUR]
Preuve : `.claude/skills/guichet-ad/SKILL.md`

### DEC-072 — Toute transaction se signe dans l'application, au PIN à six chiffres du compte
- Date : 2026-11-23 (décision)
- Qui a tranché : propriétaire (« La signature se fait avec le PIN. Pas besoin d'afficher le PDF à l'écran. Le PDF est partagé par e-mail / WhatsApp. » puis « Go »)
- Source : `8e0e2db4`, `.claude/skills/guichet-ad/SKILL.md` (ligne du 23 nov.)
- Décision : les six types (souscription, rachat, prise ferme, achat, vente, cession) se signent dans l'application, au PIN du compte vérifié côté serveur (plus de code à usage unique) ; « Envoyer » ouvre la signature sans reçu intermédiaire ; le PDF part par e-mail et WhatsApp à la signature ; chronologie « qui, quoi, quand » ; piste à quatre arrêts. Défauts pris faute de réponse : vente et cession au prix du jour sans prix minimum ; un titre signé attend la couverture puis la transmission par le desk ; après signature d'un titre le desk ne peut que transmettre ou annuler.
- Options écartées : signature par code envoyé (DEC-070), signature par appareil (DEC-069), signature des fonds seuls (DEC-071).
- Garde : `src/test/signature-par-code.test.ts`, `src/test/ordre-signe.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/signature-par-code.test.ts`

### DEC-073 — L'article 4 de la convention dit encore « code à usage unique »
- Date : 2026-11-20 (version du texte) ; incohérence relevée au 2026-12-13
- Qui a tranché : INCONNU
- Source : `src/data/legal.ts:61` ; `src/data/docs/operations.ts:220`
- Contexte : la version du 2026-11-20 écrit que « un ordre se signe par un code à usage unique envoyé sur l'un de vos deux canaux » ; trois jours plus tard la signature passe au PIN du compte (DEC-072) et la documentation interne dit « jamais un code envoyé ».
- Décision : non tranchée dans les sources lisibles : le texte légal n'a pas été relevé depuis le 2026-11-20.
- État : [INCONNU]
Certitude : [INCONNU]
Preuve : `src/data/legal.ts`

### DEC-074 — Aucune validation du desk sur un ordre signé
- Date : 2026-11-16 (décision)
- Qui a tranché : propriétaire
- Source : `src/data/docs/operations.ts:63` (« décidé le 16 novembre 2026 »)
- Décision : la signature confirme l'ordre ; la page de l'ordre dit comment le régler, avec la référence de l'ordre pour motif. Le desk transmet ou annule, il ne revalide pas.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/data/docs/operations.ts`

### DEC-075 — Le texte « rien n'est engagé tant qu'un conseiller n'a pas confirmé… » reste à faire ré-accepter
- Date : 2026-11-23 (signalé)
- Qui a tranché : INCONNU (signalé au propriétaire, non tranché)
- Source : `.claude/skills/guichet-ad/SKILL.md` (ligne du 23 nov.)
- Contexte : avec la signature dès la déclaration, la première moitié de la phrase des mentions n'est plus vraie.
- Décision : une nouvelle version du texte est à rédiger et à faire accepter.
- État : [ENVISAGÉ]
Certitude : [ENVISAGÉ]
Preuve : `src/data/legal.ts`

## G. Sécurité et accès

### DEC-076 — Aucun mot de passe : un code à six chiffres par e-mail
- Date : 2026-09-19 (décision) ; ancrage initial 2026-09-14 (`1b4f15a1`)
- Qui a tranché : propriétaire (`OPERATIONS.md:59` : « décidé le 19 septembre 2026 : pas de mot de passe, un code à six chiffres par e-mail »)
- Source : `1b4f15a1`, `0b2982f` (2026-09-20, Resend), `OPERATIONS.md:59`, `.claude/skills/guichet-ad/SKILL.md` § 7
- Décision : connexion par code (et lien qui s'ouvre depuis n'importe quel navigateur) ; le code part de chez nous (`d599c5b`, 2026-09-23) ; « Guichet n'a aucun mot de passe : c'est un pas d'avance à garder » (journal Bamboo) ; la réponse de Guichet ne dit jamais si une adresse existe (voir DEC-087 pour la nuance).
- Garde : `src/test/connexion-sans-creation.test.ts`, `src/test/channels.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/auth/email-code.ts`

### DEC-077 — Le desk entre avec un second facteur TOTP ; deux niveaux, opérateur et responsable
- Date : 2026-09-16 (commit)
- Qui a tranché : conseil technique ; propriétaire (rôles)
- Source : `9790d574`
- Décision : `requireDesk()` exige le second facteur (aal2) ; `DESK_MFA=off` est une échappatoire documentée ; `DESK_EMAILS` est un simple amorçage (promotion persistée en responsable à la première connexion) ; page Équipe : jamais soi-même, jamais le dernier responsable, journalisé.
- Garde : `src/test/governance.test.ts`, `src/test/porte-du-desk.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/auth/index.ts`

### DEC-078 — La piste d'audit est chaînée, immuable, et le verrou d'offre est optimiste
- Date : 2026-09-16 (commit)
- Qui a tranché : conseil technique
- Source : `1e9a0916`, `dc66ca0` (2026-09-24, course corrigée)
- Décision : table `audit` (avant / après, motif, IP, hachage chaîné, immuable par déclencheur) ; `offer_versions.snapshot` ; `upsertOffer(expectedVersion)` ; restauration motivée.
- Garde : `src/test/audit-chain.test.ts`, `src/test/governance.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/audit.ts`

### DEC-079 — Tout geste du desk qui écrit laisse une trace, par toutes les portes
- Date : 2026-10-26 (commit)
- Qui a tranché : conseil technique, en application de la règle de `CLAUDE.md`
- Source : `f7d60f33`, `5228914`
- Contexte : la règle était suivie par vingt-six gestes sur trente-quatre ; « toujours la même forme : le même événement tracé par une porte et pas par l'autre » (le prix servi écrit par la page du marché n'entrait pas au registre).
- Décision : les huit gestes manquants sont tracés ; les robots qui décident sur un dossier client laissent une trace.
- Garde : `src/test/desk-trace.test.ts`, `src/test/robots-trace.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/desk-trace.test.ts`

### DEC-080 — Presque tout se ferme derrière la connexion ; la porte est une liste blanche
- Date : 2026-09-30 (décision)
- Qui a tranché : propriétaire (« Décision de la maison : chaque chiffre, chaque instrument, la courbe, l'indice, le calendrier, le portefeuille, toute transaction et les neuf services demandent désormais une connexion, comme sur toute plateforme de marché moderne »)
- Source : `2cb20b16`, `eaa11c2a`, `592e4fc8`, `src/lib/porte.ts`
- Contexte : les chiffres de marché étaient publics.
- Décision : reste devant la porte l'accueil, le guide, le glossaire, les notes de marché publiées et l'aperçu d'une ligne partagée. LISTE BLANCHE (une liste noire laisse passer toute page neuve par omission) ; la redirection emporte la recherche ; le sitemap ne propose que ce que la porte ouvre (`fc99e85`, 2026-10-22).
- Garde : `src/test/porte.test.ts`, `src/test/sitemap.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/porte.ts`

### DEC-081 — Le desk vit sur son propre hôte, sans jonction avec le site client
- Date : 2026-09-21 (décision) ; 2026-09-24 pour la séparation de lecture
- Qui a tranché : propriétaire (retour : un lien du desk atterrissait sur le site client déconnecté)
- Source : `3ef90463`, `c9d489c`, `docs/notes/guichet-desk-split.md`
- Décision : avec `NEXT_PUBLIC_DESK_HOST`, `/desk` ne vit que sur l'hôte du desk ; le site client ne montre aucun bouton desk, même à un membre du desk ; aucun cookie ne pose de domaine parent ; la lecture desk vit à des URL de desk (`/desk/lignes`, `/desk/titres`…), en lecture seule, un corps partagé et jamais une copie (DEC-120).
- Options écartées : lire sous des chemins client sur l'hôte du desk.
- Garde : `src/test/hotes.test.ts`, `src/test/liens-vers-le-desk.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/hosts.ts`

### DEC-082 — Un environnement d'essai ne peut pas atteindre la production, par construction
- Date : 2026-09-30 (commit)
- Qui a tranché : conseil technique
- Source : `a1b909bb`, `710f189`, `7aa6fab6` (2026-10-01)
- Décision : sans `NEXT_PUBLIC_SUPABASE_URL`, l'application bascule sur son dépôt mémoire avec une connexion par sélecteur de rôle ; `backendName()` est le seul endroit qui décide du dépôt (`repo()` le lit), après un cas où une branche d'essai avec la variable posée ouvrait la production.
- Garde : `src/test/repo-memo.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/data/`

### DEC-083 — Appareils de confiance : clef d'accès, puis code à 4 chiffres lié au navigateur
- Date : 2026-09-19 (commit)
- Qui a tranché : propriétaire (menu « appareils » ; « PIN/passkeys discussed » dans les notes)
- Source : `aa0d3d23`, `docs/notes/guichet-auth-channels.md`
- Décision : WebAuthn (SimpleWebAuthn) ; code de 4 chiffres haché avec jeton d'appareil, cinq essais ; chaque changement annoncé sur les deux canaux.
- État : [REVENU SUR] par DEC-085 (code à six chiffres, biométrie web retirée)
Certitude : [REVENU SUR]
Preuve : `src/lib/auth/devices.ts`

### DEC-084 — Une porte Google derrière un interrupteur
- Date : 2026-09-29 (commit)
- Qui a tranché : conseil technique
- Source : `b9410edd`
- Décision : troisième entrée à côté des codes e-mail et téléphone, flux PKCE ; l'adresse vérifiée par Google vaut canal prouvé.
- État : [REVENU SUR] par DEC-086
Certitude : [REVENU SUR]
Preuve : `src/lib/auth/supabase.ts`

### DEC-085 — L'empreinte quitte le web : seul le code à six chiffres ouvre
- Date : 2026-11-20 (commit)
- Qui a tranché : propriétaire (retouche demandée dans la série du 19-20 nov.)
- Source : `e88f51cc`, `5035dc3`, `0617848`, `7c97193`
- Décision : entrées serveur par clef d'accès supprimées (le navigateur accorde la clef au code d'écran du téléphone) ; code du compte à six chiffres (le code à 4 chiffres de la création du 19 nov. disparaît) ; verrouillage à 5 minutes (10 après l'envoi d'un code) ; cinq codes faux suppriment le code et préviennent sur les deux canaux ; Paramètres ne garde que le code de connexion.
- Options écartées : biométrie directe (adoptée le 18 nov. pour la connexion, `ecd5c531`).
- Garde : `src/test/verrou.test.ts`, `src/test/parametres.test.ts`
- État : [DÉCIDÉ] (renverse DEC-083, DEC-069)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/verrou.ts`

### DEC-086 — Pas de Google : on veut les informations réelles ; création de compte en un parcours
- Date : 2026-11-19 (décision)
- Qui a tranché : propriétaire (« retirer la connexion Google : on veut les informations réelles ») ; choix « 7B, 6A, 5A et 5B (on valide e-mail et téléphone), 4A, 3A, 2A, 1A »
- Source : `0d4fffd`, `.claude/skills/guichet-ad/SKILL.md` (lignes du 19 nov.)
- Décision : `/connexion/creer` : e-mail et code, numéro et code, « Avant d'entrer », « Plus tard » partout, reprise là où l'on s'est arrêté ; dossier pas à pas sans pièces (le desk les demande après l'envoi, option B) ; nationalité en liste à recherche, zone CEMAC en tête ; WhatsApp porte le code et les avis avec un lien, aucun ordre par conversation (« WhatsApp permet de trader en déplacement » → option A : pas d'ordre par WhatsApp) ; le fournisseur d'envoi reste à choisir.
- Garde : `src/test/creation-de-compte.test.ts`
- État : [DÉCIDÉ] (renverse DEC-084)
Certitude : [DÉCIDÉ]
Preuve : `src/test/creation-de-compte.test.ts`

### DEC-087 — « Se connecter » n'ouvre plus de compte, et la sortie mène à l'accueil
- Date : 2026-11-21 (décision)
- Qui a tranché : propriétaire (« Option A avec le numéro plus tard, connexion depuis la page d'accueil du site. 1. Refuser et proposer la création. » ; « Revenir sur la page d'accueil après déconnexion »)
- Source : `dd8e5e8`, `3d9f0a6`, `a86c126`, `.claude/skills/guichet-ad/SKILL.md`
- Décision : une adresse ou un numéro sans compte est refusé (« Aucun compte avec cette adresse. Créer un compte ») ; les deux sorties (« cet appareil » et « partout ») mènent à l'accueil ; seule la sortie du verrou continue sur `/connexion`. Compromis dit au propriétaire : refuser une adresse inconnue révèle si elle a un compte (contraire à la règle de DEC-076 sur ce point).
- Options écartées : B deux portes sur le même écran, C flux unique expliqué.
- Garde : `src/test/connexion-sans-creation.test.ts`, `src/test/verrou-reconnait-le-navigateur.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/connexion-sans-creation.test.ts`

### DEC-088 — La question « reconnaître cet appareil » : une case décochée, pas une question à trois réponses
- Date : 2026-11-21 et 2026-11-22 (décisions)
- Qui a tranché : propriétaire
- Source : `05f610c`, `e3cf160`, `.claude/skills/guichet-ad/SKILL.md`
- Décision : la question « Faire confiance à cet appareil ? » (oui, pas cette fois, ne plus demander) du 21 nov. est supprimée le 22 nov. au profit d'une case « Reconnaître cet appareil » décochée d'emblée ; l'appareil n'est enrôlé que si elle est cochée ; le drapeau d'onglet qui commande le parcours se remet à zéro à l'entrée du parcours.
- État : [DÉCIDÉ] (la version du 21 nov. est [REVENU SUR] par cette fiche)
Certitude : [DÉCIDÉ]
Preuve : `src/components/VerrouDeLApp.tsx`

### DEC-089 — Les comptes de démonstration sont gardés en production, mais marqués et exclus du reporting
- Date : 2026-10-10 (décision)
- Qui a tranché : la maison (direction ; « la maison a décidé le 10 octobre 2026 de les garder pour montrer le service »)
- Source : `supabase/migrations/0080_compte_de_demonstration.sql:1-8`, `46be12e`
- Décision : un drapeau `profiles.demo` ; les dossiers et ordres d'un compte de démonstration n'entrent ni au registre des clients ni au journal des ordres.
- Garde : `src/test/compte-demo.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `supabase/migrations/0080_compte_de_demonstration.sql`

### DEC-090 — Pas de code de démonstration WhatsApp sur un hôte public
- Date : 2026-09-19 (commit)
- Qui a tranché : conseil technique
- Source : `70f442f`
- Décision : WhatsApp absent en production : plus de code de démonstration ; l'intention part marquée « WhatsApp non prouvé » plutôt que de simuler une preuve.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/channels.ts`

---

## H. Données et sources

### DEC-091 — La machine lit, la personne arrête : rien n'entre en base sans l'enregistrement du desk
- Date : 2026-09-26 (commit)
- Qui a tranché : conseil technique ; propriétaire pour le principe de relecture
- Source : `0e339c6a`, `c45230d`, `ed81dbb` (2026-10-02)
- Contexte : 253 séances de communiqués de la BEAC dorment en scan ; les reprendre à la main coûte une dizaine d'heures de desk.
- Décision : « Lire le communiqué » remplit les champs sans rien écrire ; le desk compare à la pièce ouverte, corrige, puis enregistre ou confirme ; le modèle qui lit se choisit de l'extérieur et se nomme ; le contenu d'un courriel étant imprévisible, la lecture n'est pas automatique sur la boîte d'entrée.
- Garde : `src/test/lecture-du-desk.test.ts`, `src/test/robots.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/intake/`

### DEC-092 — Chaque chiffre nouveau cite une pièce ouvrable ; le lien de tous les documents est conservé
- Date : 2026-10-15 et 2026-10-25 (décisions)
- Qui a tranché : propriétaire (« Consigne permanente : conserver et mettre à disposition du desk les liens de TOUS les documents référencés, pour le suivi »)
- Source : `16ad0ea7`, `80c66224`, `9c4398af`
- Décision : contrôle : une ligne écrite aujourd'hui sans clef de dépôt, hors index ou dont le fichier manque est un défaut ; les pièces du dossier sont rassemblées en un seul endroit ; « le document dans la bibliothèque, le lien dans le desk ».
- Garde : `src/test/bibliotheque.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/bibliotheque.test.ts`

### DEC-093 — La bibliothèque partagée fait foi ; le dépôt ne garde plus les bulletins
- Date : 2026-10-14 et 2026-10-16 (décisions)
- Qui a tranché : propriétaire (« a confirmé que le lien SharePoint ouvre bien la pièce »)
- Source : `9c4398af`, `5e01231`, `7462ec0`
- Décision : 816 bulletins sortent du dépôt (1 589 Mo vers 494 Mo, puis 13,8 Mo) ; trois gardes vérifiées un par un avant chaque retrait (pièce indexée, fichier existant avec la même empreinte, lien formé) car « une suppression ne se défait pas et le plan gratuit ne garantit aucune sauvegarde » ; « la bibliothèque d'abord, le dépôt ensuite ».
- Options écartées : garder les pièces dans git.
- Garde : `src/test/bibliotheque.test.ts`, `src/test/racine-portable.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/bibliotheque.test.ts`

### DEC-094 — Un robot ne déclare disparu que ce qu'il surveille ; un contrôle mesure ou se tait
- Date : 2026-10-15 et 2026-10-16 (commits)
- Qui a tranché : conseil technique
- Source : `c1c0f5df` (migration 0106), `f9359fb` (migration 0109), `bb3dd15` (« la source s'est tue »)
- Décision : le journal des annonces ne compare qu'avec les lignes de la même page ; un contrôle qui ne peut pas mesurer dit qu'il se tait (troisième état) plutôt que de passer au vert.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/health.ts`

### DEC-095 — L'état d'un plan se mesure, il ne se déclare plus
- Date : 2026-10-13 (commit)
- Qui a tranché : conseil technique, après deux affirmations fausses sorties d'un état reconstitué dans la conversation
- Source : `0b4fa62`, `docs/plan-dette.md:1-9`
- Décision : le tableau d'état du plan dette se régénère par script (`scripts/plan-etat.mjs --ecrire`) ; il n'est jamais écrit à la main.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/plan-dette.md`

---

## I. Ton et mise en garde

### DEC-096 — Pas de tiret cadratin, nulle part
- Date : 2026-09-19 (décision)
- Qui a tranché : propriétaire (« remove all emdash punctuations from comments and content »)
- Source : `3ae9f3f`, `docs/notes/guichet-no-em-dash.md`
- Décision : deux-points, virgules, point médian ; le seul tiret qui reste est le symbole de valeur manquante dans un tableau. 195 fichiers balayés.
- Conséquences : le garde de DEC-066 a failli sur cette règle (une expression attendait le tiret).
- Garde : `src/test/typographie.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/notes/guichet-no-em-dash.md`

### DEC-097 — Ton positif : dire ce que Guichet fait, jamais ce qu'il n'est pas
- Date : 2026-09-20 (décision)
- Qui a tranché : propriétaire (reformuler « Ni conseil, ni promesse » positivement, partout)
- Source : `d26e57a`, `docs/notes/guichet-positive-tone.md`
- Décision : « chaque chiffre est expliqué, la décision reste la vôtre » ; pas de « n'est pas », « jamais », « ni … ni » en proposition principale ; la mention réglementaire (`DISCLAIMER`) reste telle que la loi la veut ; `LEGAL_VERSION` est relevée quand le texte légal change.
- Garde : `src/test/ton-client.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/notes/guichet-positive-tone.md`

### DEC-098 — Le ton des risques : rassurer sans rien retirer
- Date : 2026-11-06 (décision)
- Qui a tranché : propriétaire (planche) ; formulation : `ETALON.md` § 10
- Source : `ETALON.md:886-908`, `cab48f1`
- Décision : le geste avant la menace ; vocabulaire calme ; rien n'est retiré (« risque de perte en capital » reste en toutes lettres) ; le ton ne change pas le sens ; la liquidité d'abord ; l'avertissement à côté du chiffre qu'on qualifie ; un seul lien vers « Risques et limites » ; le rouge est réservé au faux ou au refusé.
- Conséquences : le 2026-11-21 le propriétaire demande de retirer « rien n'est garanti » et « peut aider » de l'accueil ; la mention de perte en capital du pied reste (voir DEC-110).
- Garde : `src/test/skills.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `ETALON.md`

### DEC-099 — Les libellés de lieux disent « Mes », la voix de la maison dit « Votre »
- Date : 2026-11-01 (décision)
- Qui a tranché : propriétaire (relevé du mélange « Mes documents » à côté de « Vos intentions »)
- Source : `e431c9a`, `ETALON.md:857-885`
- Décision : nom de rubrique, de page ou de menu : Mes / Mon / Ma ; phrase de la maison, consigne de formulaire, texte contractuel : Votre / Vos ; l'interface du desk parle à l'équipe et reste hors périmètre ; un libellé est une clef de traduction.
- Garde : `src/test/mes-et-votre.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/mes-et-votre.test.ts`

### DEC-100 — « Leçon » devient « éclairage » ; le bloc « Apprendre » devient « Bon à savoir »
- Date : 2026-10-05 (commit) et 2026-11-25 (décision)
- Qui a tranché : propriétaire (choix parmi six propositions : Éclairages, Repères, Bon à savoir, Pour s'y retrouver, Comprendre le marché, À lire)
- Source : `8378ec77` (207 mots dans 52 fichiers), `c4adad0`, `.claude/skills/guichet-ad/SKILL.md`
- Décision : « elle éclaire un marché, elle ne donne pas de cours » ; un titre de bloc qui dit ce que le lecteur DOIT faire se remplace par un nom ou une formule qui n'ordonne rien, jamais par un autre verbe ; le bloc passe en dernier chapitre de l'accueil. La page où mène « Tout voir » s'appelle encore « Éclairages » (à décider).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/components/accueil/BlocApprendre.tsx`

### DEC-101 — Une banque de questions qui rassurent, rangée par peur du client
- Date : 2026-12-07 (décision, planche « Q&A pour rassurer »)
- Qui a tranché : propriétaire
- Source : `9450214d`, `ETALON.md:900`
- Décision : six chapitres par peur (« Est-ce sûr ? », « Est-ce risqué ? », « Comment ça marche ? », « Et la monnaie ? », « Combien ça coûte ? », « Et si ça se passe mal ? ») ; réponse : en bref, le geste, ce qui peut arriver en toutes lettres, un lien ; une seule source (`aide.ts`) lue par le parcours, l'écran tiré au hasard de la vitrine et les cinq du jour ; les cinq du jour sont stables dans la journée (graine = la date).
- Garde : `src/test/aide-rassurer.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/data/docs/aide.ts`

## J. Design et langage

### DEC-102 — L'espace d'une page est écrit une fois, en jetons, jamais en dur
- Date : 2026-10-31 (décision, 26 px entre sections et 12 entre tuiles) puis 2026-11-01 (28 px, chapitres à 44)
- Qui a tranché : propriétaire (revue mesurée au navigateur de 57 pages ; chiffres retenus sur maquette) ; mise en œuvre : conseil technique
- Source : `c08ef92`, `63ca3fa`, `66b6ca1`, `ETALON.md:368-540`, `src/app/globals.css:402-412`
- Décision : jetons `--sections-gap` 28, `--tuiles-gap`, `--titre-gap` 12, `--retour-gap` 12, `--chapitres-gap` 44, `--bloc-gap` 20 ; classes `pile` / `chapitres` ; jamais un écart en dur ni une marge entre deux blocs d'une page ; une ligne de réglage est en deux colonnes (texte 300 px, commandes 72 px, DEC du 2026-11-21).
- Options écartées : 32 px (arbitrage B du 24 oct., révisé).
- Garde : `src/test/espace-page.test.ts`, `src/test/spacing.test.ts`, `src/test/ligne-deux-colonnes.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `ETALON.md`

### DEC-103 — L'étalon d'une page : un titre, une gouttière ; la barre cède, puis dit le lieu
- Date : 2026-10-24 (décision, arbitrages A et B) ; révisé 2026-10-31
- Qui a tranché : propriétaire (« tranchés le 24 octobre 2026 »)
- Source : `9568729`, `e5d588f`, `f8748ec`, `ETALON.md:341-367`
- Décision : A : la barre du haut se tait tant que le `h1` est à l'écran puis reprend le nom (révisé : elle dit le LIEU, siège en petites capitales, rubrique dessous) ; B : l'écart entre bandes est un jeton unique (32, puis 28). Un cliquet « à zéro » compte les en-têtes. En-tête commun : quatre créneaux, un seul genre par créneau (`c2436fe`).
- Garde : `src/test/etalon.test.ts`, `src/test/barre-du-haut.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `ETALON.md`

### DEC-104 — Un siège « Trader » regroupe les gestes de marché
- Date : 2026-10-01 (commit)
- Qui a tranché : propriétaire (« Quatre sièges, quatre questions, et Trader entre dans la barre »)
- Source : `18e96ca`, `a88ad72`, `913b320` (« Marché se lit, Instruments s'achète, Trader fait »)
- Décision : navigation en sièges ; Trader dit « ce que vous pouvez faire, et par où chaque geste commence » ; Trade absorbe Instruments et la racine absorbe Portefeuille (`53250cb`, 2026-10-24).
- État : [REVENU SUR] par DEC-105
Certitude : [REVENU SUR]
Preuve : `src/lib/domain/activite.ts`

### DEC-105 — La page « Activité » remplace « Trade » ; le menu « Plus » est retiré
- Date : 2026-11-10 (commit)
- Qui a tranché : propriétaire
- Source : `cd62a5a9`, `6b01d96`, `2ca14ea`
- Décision : l'adresse devient `/activite` (`/trader` et les anciennes adresses y renvoient) ; l'Accueil prend les cartes des listes ; menu du bas : maison, personne, courbe qui monte, bâtiment de Bourse ; sept racines (`e368143`) ; sixième icône « Place » le 2026-11-28 (DEC-016).
- Garde : `src/test/activite.test.ts`, `src/test/nav-sieges.test.ts`
- État : [DÉCIDÉ] (renverse DEC-104)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/activite.ts`

### DEC-106 — La barre du haut dit le lieu ; une seule étoile de favoris
- Date : 2026-10-31 (décision, « sur maquette »)
- Qui a tranché : propriétaire
- Source : `cbe141e`, `ca1cc2d`, `src/lib/domain/lieu.ts:8`, `src/lib/domain/favoris.ts:8`, `src/components/mobile/BarreDuHaut.tsx:28`
- Décision : horloge, étoile et menu à trois barres ; la bande du haut dit le lieu, jamais le titre de la page ; UNE SEULE ÉTOILE : la ligne mise en favori n'a pas deux niveaux ; le sur-titre se tait sous 760 px.
- Garde : `src/test/lieu.test.ts`, `src/test/favoris.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/lieu.ts`

### DEC-107 — L'accueil du visiteur : d'abord une vitrine « en rajout », puis sept écrans qui s'arrêtent un à un
- Date : 2026-11-14 (vitrine « 1A ») ; refaite 2026-11-18 et 2026-11-19
- Qui a tranché : propriétaire (« Il faudra créer une page d'accueil similaire à Bamboo… une seule intro… » ; choix : « 4 écrans, plein écran, un mélange de A et de B » ; « un défilement par page, chaque page s'arrête, comme des statuts » ; bande basse permanente, langue en haut à droite)
- Source : `a61ad5f`, `08a5bf1`, `bbc402a`, `78bd333`, `.claude/skills/guichet-ad/SKILL.md` § 6 et journal des 14 au 19 nov.
- Décision : sept écrans (titre, produits à plat, investir + famille, région, sérénité, à chaque étape, espace dédié) ; message tiré au hasard côté serveur dans chaque catégorie ; arrêt page par page (`scroll-snap-type: y mandatory`) ; bande basse permanente « Créer mon compte · Se connecter » sous 761 px ; l'agrément n'est écrit qu'au dernier écran. Mesuré à 390 px : 7 037 px et 1 033 mots avant, 3 684 px et 355 mots après.
- Options écartées : espagnol (« Oublier ES »), les variantes B (trois chapitres plein écran) et C (tailler dans l'existant) de la planche, l'accueil « plaide sa propre cause » (`eaa11c2a`, 2026-09-30 : aucun service nommé ni décrit, cinq verbes).
- Garde : `src/test/vitrine-et-intro.test.ts`, `src/test/vitrine-messages.test.ts`
- État : [DÉCIDÉ] (la version du 14 nov. est [REVENU SUR] par cette fiche)
Certitude : [DÉCIDÉ]
Preuve : `src/test/vitrine-et-intro.test.ts`

### DEC-108 — Aucun taux, rendement ni montant avant la connexion ; pas d'exemple chiffré public
- Date : 2026-11-14 (décision, « pas d'exemple avant connexion »)
- Qui a tranché : propriétaire (2A écarté)
- Source : `.claude/skills/guichet-ad/SKILL.md` § 3 et § 5, `src/app/placements/page.tsx`
- Contexte : un exemple chiffré à deux curseurs existe chez un courtier de référence.
- Décision : la règle de la vitrine « AUCUN TAUX, AUCUN RENDEMENT, AUCUN MONTANT » tient ; l'exemple chiffré reste sur les fiches, derrière la connexion ; pas de preuve sociale inventée (aucun chiffre d'utilisateurs).
- Garde : `src/test/vitrine-messages.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `.claude/skills/guichet-ad/SKILL.md`

### DEC-109 — Une seule intro animée, tournée vers les bienfaits
- Date : 2026-11-14 (décision)
- Qui a tranché : propriétaire (« il n'en faut qu'une, au visuel plus marketing et commercial, qui vend les bienfaits de la plateforme »)
- Source : `a61ad5f`, `src/components/mobile/Presentation.tsx`
- Décision : quatre scènes de bienfaits (7 s chacune) sans chiffre ni taux ; jouée au premier passage d'un visiteur sur « / », ou pour un client connecté sur la première autre page, une fois par appareil ; « Premiers pas » (six écrans) supprimée (CSS, entrée de menu, capture). La décision du 12 octobre « la racine du visiteur n'est pas couverte par une seconde intro » est levée.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/components/mobile/Presentation.tsx`

### DEC-110 — L'accent de l'accueil est l'or de la marque ; la carte se trace d'un seul geste
- Date : 2026-11-21 (décisions)
- Qui a tranché : propriétaire (« Repasser au jaune or en remplacement de ce rose » ; « La carte en filigrane doit se dessiner en une fois comme la famille le fait »)
- Source : `1229525`, `384fb46`, `9b6b535`, `.claude/skills/guichet-ad/SKILL.md`
- Décision : corail retiré après un essai (choix « 1C » de la planche du 21 nov.) ; carte à 14 % de trait, tracée à l'entrée dans l'écran en 4 s environ ; « rien n'est garanti » retiré, « peut aider » devient « aide » ; la mention de perte en capital du pied reste.
- Options écartées : tracé lié au défilement (deux tentatives défaites) ; Plus Jakarta Sans pour l'accueil seul (« 2A », portée non dite).
- État : [DÉCIDÉ] (renverse l'accent « 1C » du même jour)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/marque.ts`

### DEC-111 — Un accent par famille de pages, les trois or de la marque écrits une fois, un calque « campagne »
- Date : 2026-11-21 (décision)
- Qui a tranché : propriétaire (principe d'une campagne) ; mise en œuvre : conseil technique
- Source : `51f5ee9`, `5abb5aa`, `ETALON.md:1020`, `src/lib/campagne.ts`
- Décision : `ACCENTS` (instruments, trader, marché, aide, accueil ; « or » ou « bleu ») et `MARQUE` écrits une fois ; le calque campagne (vide par défaut) redit accents, or et jetons CSS en un seul fichier : retirer la campagne, c'est le vider ; pas de catalogue de couleurs.
- Garde : `src/test/marque.test.ts`, `src/test/campagne.test.ts`, `src/test/accent-de-famille.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/campagne.ts`

### DEC-112 — Les explications « En clair » ouvrent une fenêtre ; elles ne bousculent jamais le contenu
- Date : 2026-11-28 (décision)
- Qui a tranché : propriétaire (« elle ne doit pas changer, bousculer ou déplacer le contenu actuel »)
- Source : `00e9b2e`, `dee8c70`, `.claude/skills/guichet-ad/SKILL.md`
- Décision : fenêtre dynamique (croix, glissement bas, trois curseurs) ouverte par un bouton dans l'extension d'une carte et par un onglet de la fiche ; la première version, qui plaçait une phrase dans l'extension, est retirée ; page `/info/investir` (dix sections) ; bandeau « Nouveau sur Investir ? » fermable.
- État : [DÉCIDÉ] (textes « En clair » à valider par la conformité)
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/en-clair.ts`

### DEC-113 — Statuts, mouvement et monuments : un seul statut, un mouvement dosé, les monuments en ombre d'encre
- Date : 2026-11-18 (décision, planches « Statuts et mouvement » 2A·2B·3C et « Statuts et dynamisme » 2A·2B)
- Qui a tranché : propriétaire
- Source : `f959448`, `6b6e718`, `d684ae5`, `31fa743`, `83ed0c6`, `src/test/mouvement-et-ruban.test.ts:11`
- Décision : un seul statut, pastille dans la barre du haut ; messages tirés au hasard d'une base alimentée par un tableau Excel du desk ; mouvement sur toutes les pages du client sauf celles qui engagent (intensité 0,65, effet dominant, seulement en descendant) ; filigrane des pays par des monuments détourés en ombre d'encre neutre ; le monument du Coup de la Libération est exclu du teaser.
- Options écartées : personnages dessinés (DEC-114).
- Garde : `src/test/mouvement-et-ruban.test.ts`, `src/test/statuts.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/mouvement-et-ruban.test.ts`

### DEC-114 — Teaser et film d'accueil : jamais un personnage dessiné à plat ; films non réalisés
- Date : 2026-11-18 au 2026-11-21 (décisions successives, journal Bamboo)
- Qui a tranché : propriétaire (retouches « un peu trop inspiré… pas en couleur, moins enfantin » ; « les dessins sont trop enfantins » ; « les personnages sont africains » ; noms validés le 21 nov. : Zola, Mabiala, Nsimba · Achta, Mahamat, Hawa · Mintsa, Obiang, Ondo) ; propositions : conseil technique
- Source : `.claude/skills/guichet-ad/SKILL.md` (lignes du 18 et du 21 nov.)
- Décision : un monument se garde fidèle, la seule couleur est la lueur du téléphone ; la matière (fil, carte, plan, monument) et le texte portent le film ; un illustrateur et un animateur de la région refont personnages et cycles ; ne jamais donner les illustrations de référence du propriétaire à un outil comme modèle de style ; « Prendre soin des siens, c'est aussi épargner, investir et préparer demain » (carton proposé sans le propriétaire, à confirmer). Aucune IA générative dans les images livrées : position du cahier à confirmer.
- État : [ENVISAGÉ] (rien n'est codé ni tourné)
Certitude : [ENVISAGÉ]
Preuve : `.claude/skills/guichet-ad/SKILL.md`

### DEC-115 — Thèmes : le desk en trois, le client en six apparences, la surface décide
- Date : 2026-10-02 (« la surface décide du thème »), 2026-11-08 (desk), 2026-11-21 (client)
- Qui a tranché : propriétaire (six apparences en une liste) ; conseil technique (séparation)
- Source : `29733f2`, `3aa3e52a`, `1deedf8`, `ff03e9e`, `src/test/theme-de-surface.test.ts:7`
- Décision : desk : clair, sombre, sable, séparés de Guichet (clés d'appareil et témoin propres, sombre par défaut) ; client : navy et or, ivoire, ardoise, encre, tamisé, automatique ; le contraste est mesuré sur chaque apparence (un bouton à couleur fixe tombait à 1,0:1 sous trois apparences).
- Garde : `src/test/desk-themes.test.ts`, `src/test/apparences.test.ts`, `src/test/contrast.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/apparences.test.ts`

### DEC-116 — Le « ⋮ » de l'application, le tiroir à trois barres, et les gestes du téléphone
- Date : 2026-09-19 (décision) ; menu à trois barres 2026-10-31 ; page pleine 2026-11-20
- Qui a tranché : propriétaire (« inspiré de WhatsApp, Revolut et Notion » ; gestes décidés un à un le 19 sept.)
- Source : `829746a`, `ed0c44a`, `OPERATIONS.md:54-56`, `docs/notes/guichet-phone-ux.md`, `65aadd8`
- Décision : « ⋮ » en haut à droite pour tous ; glisser une fiche passe à la voisine ; carte tirée à gauche = Déclarer · Me rappeler, à droite = dos adaptatif ; cartes à plat au repos (plantage Safari) ; menu 3 bandes en page pleine, fermé par glissement bas ; une feuille s'ouvre du bord de son déclencheur (`291c6cd`, 2026-09-23).
- Garde : `src/test/glissement.test.ts`, `src/test/fermeture-des-feuilles.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/notes/guichet-phone-ux.md`

---

## K. Architecture technique

### DEC-117 — Un dépôt mémoire sans configuration, Supabase avec ; le modèle vit en deux endroits modifiés ensemble
- Date : 2026-09-14 (commit initial)
- Qui a tranché : conseil technique
- Source : `3b43de13`, `CLAUDE.md`, `README.md:5-12`
- Décision : sans `.env.local` le repository mémoire (`src/data/seed.ts`) ; le modèle de données est dans `src/lib/domain/types.ts` ET `supabase/migrations/*.sql`, modifiés ensemble, `supabase/seed.sql` régénéré par `npm run seed:sql` ; toute écriture métier passe par `audit()` avec avant / après.
- Garde : `src/test/schema-attendu.test.ts`, `src/test/repo-memo.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/types.ts`

### DEC-118 — Les valeurs de référence ont un défaut en code, surchargé par la table `reference` ; le domaine lit un registre synchrone
- Date : 2026-09-16 (commit)
- Qui a tranché : conseil technique
- Source : `50f3b00`, `3948492`, `src/lib/registry.ts`
- Décision : types de produits, échéanciers, glossaire, sociétés, émetteurs : défaut en code, surcharge par desk › Référentiel ; toute entrée serveur hors rendu de page appelle `await loadRegistry()` ; le référentiel se garde entre les requêtes (`0d86ab4`, 2026-10-20) ; enregistrements en brouillon puis « Publier » (`49beb28`) avec quatre étages de confirmation (`47cb049`, 2026-09-23 : rien / bande d'annulation 60 s / confirmation / mot à recopier).
- Garde : `src/test/reference-drafts.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/registry.ts`

### DEC-119 — Toute décision durable se garde par un test ; la documentation exacte est un test aussi
- Date : 2026-10-02 à 2026-10-31 (pratique dominante) ; formalisée 2026-10-11 (`aec46a3`)
- Qui a tranché : conseil technique, avec l'accord constant du propriétaire (« le défaut qu'on vient de réparer onze fois devient un cliquet », `2f5b0a6`)
- Source : `aec46a3`, `953e61a`, `2f5b0a6`, `152118d`, `CLAUDE.md`
- Décision : un « cliquet » (test qui lit l'arbre) tient la règle ; une page de `src/data/docs/*.ts` modifiée porte son `checkedOn` au jour même dans le même commit (`docs-exactes` le refuse avant le commit) ; un cliquet est vérifié par mutation (retourné « à l'envers ») ; « un cliquet qui prévient après le push ne prévient personne ».
- Garde : `src/test/docs-exactes.test.ts`, `src/test/skills.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/docs-exactes.test.ts`

### DEC-120 — Une seule lecture par page : un corps partagé entre le client et le desk, jamais une copie
- Date : 2026-09-24 (décision)
- Qui a tranché : propriétaire (la liste « Decisions the user made » de la note)
- Source : `c9d489c`, `92ece22`, `docs/notes/guichet-desk-split.md`
- Décision : `FicheReading`, `TitresBody`, `FondsBody`, `ComparerBody`, `IndiceBody`, `SocietesBody` rendus par les deux routes ; `DeskView` (contexte client) cache les affordances client ; du côté desk seul « Comparer » suit.
- Garde : `src/test/desk-only.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/components/DeskView.tsx`

### DEC-121 — Deux langues, français et anglais ; l'espagnol est abandonné
- Date : 2026-09-18 (socle bilingue) ; 2026-11-18 (espagnol écarté)
- Qui a tranché : propriétaire (« Oublier ES »)
- Source : `2e59b72`, `.claude/skills/guichet-ad/SKILL.md` (ligne du 18 nov.)
- Décision : cookie, sélecteur FR · EN, dictionnaire ; un texte nouveau ne s'écrit en anglais qu'avec son français validé ; « aucun anglais tant que la direction n'a pas validé le français » ; le dictionnaire anglais ne part que pour un lecteur anglais (`f06a846`).
- Garde : `src/test/i18n.test.ts`, `src/test/francais-sans-anglais.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/i18n.test.ts`

### DEC-122 — Les fonctions tournent à Dublin, à côté de la base
- Date : 2026-10-20 (commit)
- Qui a tranché : conseil technique, sur mesure
- Source : `e9e6cd90`, `1ee9bec`, `vercel.json:2-4`
- Contexte : la production était deux à trois fois plus lente que le poste de développement : les fonctions tournaient à Washington, la base en Irlande (« la lenteur était géographique »).
- Décision : région `dub1` ; les lectures partent en parallèle (`c452d24`, 2026-11-05).
- Options écartées : trois théories démenties par la mesure (double lecture, effet du poste ajouté, temps proportionnel à la donnée).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `vercel.json`

---

## L. Exploitation

### DEC-123 — Mise en production sur deux hôtes, client et desk
- Date : 2026-09-21 (décision)
- Qui a tranché : propriétaire (« the user decided the domain and asked to go live »)
- Source : `c0e2e15`, `docs/notes/guichet-go-live.md`
- Décision : domaine de production sur un sous-domaine du domaine de la maison, un second pour le desk, DNS chez le fournisseur du domaine ; plan de mise en ligne (plans payants, clés d'alerte, WhatsApp Cloud API, données de démonstration à retirer, liste d'équipe, revue juridique, essai de bout en bout, premier cercle).
- État : [PARTIEL] (liste de la mise en ligne : en attente au 21 sept. ; état au 13 déc. non lisible)
Certitude : [PARTIEL]
Preuve : `docs/notes/guichet-go-live.md`

### DEC-124 — Supabase reste au plan gratuit ; Vercel est en Pro ; un plan se lit sur l'équipe qui porte le projet
- Date : 2026-10-11 (décision)
- Qui a tranché : propriétaire
- Source : `src/lib/domain/stockage.ts:4`, `89261706`, `942711a`
- Décision : « la base ne pèse rien, et la vraie échéance est le gigaoctet de stockage » ; le point de santé compte un NOMBRE DE JOURS restants, jamais un pourcentage ; `PLAFOND_STOCKAGE` se change à la main avec le plan. La justification antérieure (pause après une semaine sans trafic) ne tenait pas puisque des tâches quotidiennes tournent. Le plan Vercel Pro était pris sur l'équipe (une lecture du compte personnel avait conclu l'inverse).
- Garde : `src/test/stockage.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/stockage.ts`

### DEC-125 — Réchauffer les fonctions et mettre en cache cinq minutes côté client
- Date : 2026-11-17 et 2026-11-18 (commits)
- Qui a tranché : conseil technique
- Source : `195ee2c`, `4f8403f`, `d578392`
- Décision : `/api/chaud` toutes les 5 minutes aux heures du client (route légère, jeton, aucune écriture) ; cache de 5 minutes côté client, relecture à chaque ouverture côté desk ; pages dynamiques gardées 30 secondes côté navigateur ; page technique : 18 tâches planifiées.
- Garde : `src/test/robots.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `vercel.json`

### DEC-126 — Commit et push sur la branche principale après chaque étape, sans demander
- Date : 2026-09-14 (décision)
- Qui a tranché : propriétaire (« yes, push automatically after each step »)
- Source : `docs/notes/guichet-push-after-each-step.md`
- Décision : le dépôt distant est la sauvegarde du propriétaire ; les notes de travail de l'assistant sont recopiées dans `docs/notes` à chaque mise à jour (demande du 2026-09-18). Piège relevé le 2026-09-19 : un « Instant Rollback » Vercel laisse les déploiements suivants « Staged ».
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/notes/guichet-push-after-each-step.md`

### DEC-127 — Une migration oubliée se voit le jour même ; les migrations sont versionnées avec le code
- Date : 2026-10-27 (commit)
- Qui a tranché : conseil technique
- Source : `a7bd117`, `docs/notes/guichet-supabase-migrations.md`
- Décision : un contrôle de schéma compare le schéma attendu au schéma réel et signale une migration non appliquée le jour même (« et non quatre matins plus tard ») ; une lecture coupée n'est pas prise pour une base trouée (`8b5bc25`).
- Garde : `src/test/schema-attendu.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/lib/domain/schema-attendu.ts`

### DEC-128 — Un dossier de transmission généré, vérifié, par lots
- Date : 2026-12-13 (commit)
- Qui a tranché : propriétaire (commande de la transmission à une agence)
- Source : `9798facd`, `5fa09347`, `docs/transmission/README.md`
- Décision : lot 1 : référence générée (`docs/transmission/reference/`) et installation vérifiée ; lot 2 : catalogue des services en sept natures (`docs/transmission/existant/`).
- Garde : `src/test/transmission-reference.test.ts`, `src/test/transmission-services.test.ts`
- État : [PARTIEL] (autres lots à venir : dont ce journal)
Certitude : [PARTIEL]
Preuve : `docs/transmission/README.md`

---

## M. Aide et documentation

### DEC-129 — La documentation est séparée par public ; le client n'en lit qu'une
- Date : 2026-09-18 (commit)
- Qui a tranché : conseil technique ; propriétaire pour « /info/aide public seulement »
- Source : `50b54fa`, `f857021`, `docs/notes/guichet-docs-and-guides.md`
- Décision : documentation vivante du desk (`/desk/docs`, FR et EN) ; aide client publique ; le client ne voit jamais le vocabulaire du desk (test de sensibilité) ; le Guide du desk est servi à l'identique au desk (`4f32b69`, 2026-09-25 : une seule version) ; les notes de travail de l'assistant sont lisibles dans le desk (`aa65955`).
- Garde : `src/test/glossaire-sans-desk.test.ts`, `src/test/docs.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/data/docs/index.ts`

### DEC-130 — Toucher une page de documentation, c'est la dater le jour même
- Date : 2026-10-11 (décision)
- Qui a tranché : propriétaire (relecture de huit pages ; « la plus lue décrivait une application d'avant ») ; règle : `CLAUDE.md`
- Source : `9ae8f9e`, `aec46a3`, `953e61a`, `src/data/docs/types.ts`
- Décision : `checkedOn` est porté au jour dans le même commit ; un changement d'écran qui rend une page inexacte la fait relire et dater avec le code ; un cliquet lit ce que la documentation affirme (quatre chiffres faux trouvés).
- Garde : `src/test/docs-exactes.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/data/docs/types.ts`

### DEC-131 — Une seule page publique d'aide, en index de rangées ; réponses en blocs à titre
- Date : 2026-12-09 (commit)
- Qui a tranché : propriétaire (choix de lettres, planche B)
- Source : `32fb783`, `fc13391`, `469a402`
- Décision : `/aide` unique, index en rangées, icônes au trait ; cinq questions du jour à l'heure du Cameroun ; réponses en blocs à titre (intitulés inchangés) ; « Voir aussi » et retour direct ; Guide flottant absent de `/aide`.
- Garde : `src/test/aide-en-pages.test.ts`, `src/test/aide-rangee.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `src/test/aide-rangee.test.ts`

### DEC-132 — Les skills du projet se consultent à chaque amélioration, et le compte rendu les nomme
- Date : 2026-11-02 (commit) ; journal Bamboo 2026-11-14
- Qui a tranché : propriétaire (« Un skill Bamboo qui regroupe toutes les mentions »)
- Source : `1bd004f`, `b0522a6`, `bb74682`, `CLAUDE.md`
- Décision : `guichet-maquette` (discuter avant de coder), `guichet-espace-tuiles`, `guichet-benchmark` (se mesurer à la concurrence par images de référence, sans jamais copier marque, texte ou visuel), `guichet-ad` ; une planche ne nomme pas le courtier (« un courtier en ligne ») ; une leçon nouvelle s'écrit dans le skill concerné.
- Garde : `src/test/skills.test.ts`
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `.claude/skills/guichet-ad/SKILL.md`

### DEC-133 — Les images et captures de référence de la concurrence restent des notes de travail
- Date : 2026-11-14 (commit)
- Qui a tranché : propriétaire (« Oui, archive avec captures »)
- Source : `0c03f8d7`, `docs/design-refs/README.md`
- Décision : captures d'un courtier tiers archivées dans `docs/design-refs/concurrents/` avec notes ; jamais publiées ni intégrées à l'application ; les captures de parcours d'inscription du propriétaire ne sont pas versées au dépôt (elles montrent des données personnelles).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/design-refs/README.md`

### DEC-134 — Plusieurs sociétés de bourse publient sur la plateforme, et la page Adjudications devient une place de marché
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : plusieurs sociétés de bourse accréditées publient leurs annonces et leurs conditions (taux, taux actuariel, décote) ; le même produit peut avoir un prix différent selon le vendeur ; tout détenteur d'un accès professionnel publie ; le desk publie aussi, pour compte propre ou pour tiers ; seules les sociétés accréditées par la plateforme publient. Renverse la règle « seul le desk fixe le prix d'une offre » pour ces annonces ; complète DEC-014 (espace gestionnaire).
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-135 — Le taux d'une annonce est ferme, la livraison n'est pas garantie
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : le taux annoncé est ferme, mais la livraison dépend des résultats de l'adjudication ; le client doit rester réaliste sur ses chances d'être servi. Complète DEC-029 (le taux d'un bon s'adjuge, il ne se promet pas) : le taux de l'annonce s'engage, la quantité servie ne s'engage pas.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-136 — Le client ne paie pas de frais sur ces annonces ; les sociétés de bourse paient un abonnement
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : aucun frais côté client ; abonnement des sociétés à la plateforme, dû qu'un ordre s'exécute ou non, parce que la plateforme ne peut pas contrôler l'exécution jusqu'au bout. Restreint la portée de DEC-049 et DEC-050 (une ligne de frais) : sur ces annonces, le prix est le taux annoncé. Les montants vivent dans le fichier confidentiel hors dépôt.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-137 — Le client fait ses propres affichages, tris et classements
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : la plateforme n'impose aucun classement des annonces ; le client trie et filtre.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-138 — Le propriétaire ne prévoit pas de consulter la conformité sur le statut de la plateforme
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026 (« pas besoin »))
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : consigné tel quel ; le dossier ne tranche pas la question (démarchage, réception-transmission d'ordres, apport de clients), qui reste visible dans les points ouverts.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-139 — Les communiqués d'annonce sont déposés par les acteurs du marché, lus, validés par la société qui les dépose, et archivés
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026, avec cinq communiqués joints)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : aucune entité ne centralise les communiqués du Trésor ; la plateforme ouvre ses portes aux acteurs du marché, qui y déposent leurs communiqués, de préférence en PDF, ou à la main ; chaque PDF est lu et retranscrit, validé par la société de bourse qui le dépose avant publication, et archivé ; le desk ne valide pas en temps réel, mais peut retirer un communiqué dont il constate une erreur. Une publication se fait pour un OTA ou un BTA, avec une ou plusieurs lignes, éventuellement par abondement.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-140 — L'adjudication ne comporte que des prises fermes ; le client dit s'il prend la totalité ou une part, avec son minimum
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : dans l'adjudication il n'y a pas de sondage, seulement des prises fermes ; le sondage est un service à part, décrit plus tard. Le client doit préciser s'il est partant partiellement ou uniquement pour la totalité de la somme ; si partiellement, il fixe le minimum possible.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-141 — Le sondage d'avant séance est un service à part, réservé à des partenaires privilégiés, qui simulent la participation du public
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : le sondage d'avant séance est un service différent de l'adjudication, un environnement distinct de la plateforme avec sa page dédiée. Seuls certains partenaires privilégiés ont le droit de sonder, en simulant la participation du public à la ligne qu'ils poussent. Les intentions sont retenues pour une utilisation ultérieure. OTA et BTA sont concernés. Le sondage capture les rendements demandés avec une marge ±, de même la date de l'opération, la ligne, le pays, les montants. Le prototype (sondage ouvert au desk et à tous les clients, sans marge, sans partenaire privilégié) ne correspond pas encore : voir `annexes/sondage-avant-seance.md`.
- État : [DÉCIDÉ] pour la description ; la sémantique des marges, l'usage ultérieur et le choix des partenaires restent ouverts (PO-52 à PO-56)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-142 — Sondage : plus de marge ; rendement minimum, montant fixe, date en plage
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : on retire la marge ± du sondage d'avant séance. Les clients disent le rendement minimum pour lequel ils seraient partants. Le montant est fixe. La date est une plage. Cette décision précise DEC-141 et ferme PO-54.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-143 — Le sondage a une durée limitée, le public est prévenu par notification push, il se ferme seul, le desk l'analyse et le cycle s'arrête
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : un sondage d'avant séance a une durée limitée ; le public est prévenu par notification push ; le sondage se ferme automatiquement à la date prévue ; le desk procède alors à l'analyse du sondage et le cycle s'arrête là.
- État : [DÉCIDÉ] ; la durée, le second canal et le sort de l'analyse restent ouverts (PO-59)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-144 — Chaque partenaire est défini par son identité et son rôle ; quatre familles et un partenaire du sondage
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Décision : chaque partenaire est défini par son identité et son rôle. Le partenaire d'adjudication présente son identité, son agrément, le RIB de ses opérations, son KYC, ainsi que les logins des personnes qui initient les transactions et les communications sur la plateforme. Il y a de même un partenaire du marché boursier, par lequel les ordres transitent, et des partenaires bancaires. Le propriétaire demande d'étendre la discussion, de définir le rôle de chacun et de s'inspirer des opérations et plateformes internationales.
- État : [DÉCIDÉ] pour le principe ; les critères d'accréditation et les droits de chaque rôle sont [PROPOSÉ] dans `annexes/partenaires.md` (PO-58)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-145 — Côté fonds, la plateforme opte pour la gestion déléguée : elle collecte les fonds et investit de manière groupée
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : DEC-002 posait que la maison « distribue, ne gère pas », faute d'agrément de gestion ; le prototype retire tout mandat à un tiers.
- Décision : côté fonds, la plateforme opte pour la gestion déléguée : elle collecte les fonds auprès des clients et les investit de manière groupée dans les fonds sélectionnés.
- Options écartées : aucune consignée ; deux montages décrits dans l'annexe (mandat de gestion, ou gestion par un partenaire agréé).
- État : [REVENU SUR] par DEC-146 (la plateforme apporte, elle ne collecte ni n'investit)
Certitude : [REVENU SUR]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-146 — La plateforme est apporteur d'affaires ; chaque service s'appuie sur un partenaire agréé, remplaçable ; le client choisit le fonds
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (messages du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : DEC-145 faisait collecter et investir les fonds des clients par la plateforme ; DEC-002 posait que la maison ne gère pas.
- Décision : la plateforme est un apporteur d'affaires, une solution digitale et non un gestionnaire de fonds. Sur tous les services elle s'appuie sur un partenaire agréé : le marché boursier avec Purpose Capital, l'adjudication avec les sociétés de bourse que les clients choisissent, l'investissement dans les fonds avec un partenaire agréé, le marché secondaire en intermédiaire entre acheteur et vendeur, pour faciliter leur communication. Le client choisit le fonds ; la plateforme et son partenaire exécutent son ordre. La plateforme doit pouvoir changer de partenaire facilement et transporter l'encours vers un autre partenaire rapidement : les contrats qui nomment le partenaire sont dynamiques. Les données personnelles sont transmises au partenaire. Purpose Capital fait de la gestion individuelle sous mandat (déclaré par le propriétaire, à documenter : DEC-002 disait que la maison n'a pas d'agrément de gestion).
- Options écartées : la gestion par la plateforme (DEC-145).
- État : [DÉCIDÉ] ; le montage de contrat est ouvert (PO-60) : le propriétaire a aussi écrit que le mandat est entre la plateforme et le client, que les partenaires ne doivent rien au client et que le compte est omnibus, ce qui diffère du montage tripartite illustré
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-147 — Un partenaire de choix par service ; l'adjudication passe par un intermédiaire agréé en omnibus, avec des titres livrés en deux temps ; seul le marché secondaire met les parties en contact
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (messages du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : la procédure des sections 3 à 12 de l'annexe adjudication suivait la variante C (le client paie la société de bourse, qui le connaît) ; l'anonymat du client vis-à-vis de la société était resté une question ouverte (bloc 5).
- Décision : pour l'adjudication, le workflow prend en compte l'intermédiaire partenaire agréé qui fait le lien entre les clients et les sociétés de bourse que les clients ont choisies ; la notion d'omnibus est donc présente aussi dans l'adjudication. La plateforme agit comme interface de communication et centralise les transactions auprès de l'intermédiaire, qui a accès à tout le KYC et aux détails des clients et des participations. Le partenaire route les fonds consolidés vers les sociétés de bourse choisies ; celles-ci présentent les fonds aux SVT pour la procédure d'enchères sous la bannière du partenaire agréé et non pour chaque client. Les titres sont livrés en deux temps : d'abord au nom du partenaire, qui les alloue ensuite aux noms des clients. Principe général : la plateforme centralise les services à travers un partenaire de choix par service, pour le boursier, l'accès aux fonds et les adjudications ; seul le service de marché secondaire permet un contact direct entre les parties.
- Options écartées : la variante C (paiement direct du client à la société de bourse), qui était la version 1 recommandée de l'annexe.
- État : [DÉCIDÉ] pour le principe ; ce que voit la société de bourse, l'identité de l'intermédiaire, la livraison en deux temps et l'allocation au niveau du partenaire restent ouverts (PO-63 à PO-65)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-148 — Les comptes d'opérations sont des comptes cantonnés, ni aux partenaires ni à la plateforme ; le partenaire y est associé ; le RIB et le mobile money ne changent pas
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (messages du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : le propriétaire avait d'abord dit que les comptes d'opérations appartiennent à la plateforme, pour qu'un changement de partenaire ne fasse pas virer les clients vers un mauvais RIB. L'auteur du dossier a objecté que détenir des fonds de clients est l'activité la plus encadrée (agrément, ségrégation, insolvabilité) et a proposé trois options ; le propriétaire a retenu la B.
- Décision : le compte n'est pas au nom de la plateforme ; c'est un compte cantonné d'opérations auquel la plateforme peut associer le partenaire choisi pour faciliter les opérations. En cas de changement, la plateforme signale le nouveau partenaire à la banque. Le client garde le même RIB et le même numéro de monnaie mobile, le même principe s'appliquant au mobile money.
- Options écartées : comptes au nom de la plateforme (détention de fonds clients) ; comptes des partenaires avec garde-fous seuls.
- État : [DÉCIDÉ] pour le principe ; le titulaire du compte, la nature de l'association (procuration ou lecture) et le titulaire du compte de monnaie mobile restent ouverts (PO-66 à PO-68)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-149 — Sur le marché boursier, l'intermédiaire agréé exécute directement à la BVMAC, au nom du client ; la plateforme est purement apporteur d'affaires
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : l'annexe de la procédure du marché boursier posait la question de l'exécution (le code ne dit pas qui passe l'ordre à la bourse) et celle d'une société de bourse distincte (PO-69).
- Décision : Purpose exécute à la BVMAC directement, au nom du client ; Purpose a l'agrément. Dans le marché financier, la plateforme est purement apporteur d'affaires ; Purpose, ou un autre partenaire agréé, fait tout le travail.
- Options écartées : une société de bourse distincte entre l'intermédiaire et la bourse ; l'exécution par la plateforme (DEC-003).
- État : [DÉCIDÉ] ; titres au nom du client (lu, pas dit) et convention de compte du client avec l'intermédiaire restent à confirmer (PO-73)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-150 — Tout client ouvre les comptes nécessaires avant toute transaction ; la plateforme conduit l'ouverture auprès du partenaire choisi
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : DEC-149 fait exécuter l'ordre au nom du client par l'intermédiaire ; il faut donc un compte du client chez lui. Le prototype exige déjà un sous-compte titres ouvert avant la transmission d'un ordre.
- Décision : tout client, avant toute transaction sur la plateforme, ouvre les comptes nécessaires pour le marché des titres et le marché financier ; la plateforme se charge de la procédure d'ouverture auprès du partenaire choisi.
- Options écartées : aucune discutée ; l'ouverture par service au premier ordre est proposée, non retenue (PO-74).
- État : [DÉCIDÉ] pour la règle ; quels comptes, à quel moment, et le sort d'un refus du partenaire restent à confirmer (PO-74)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-151 — L'ouverture des comptes se fait par service ; le partenaire peut refuser sans recours ; délai de 5 jours ouvrés ; une convention globale sans nom de partenaire
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (messages du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : PO-74 (DEC-150) posait quatre questions sur l'ouverture des comptes.
- Décision : (1) par service et non tout d'un coup ; (2) le partenaire peut refuser et le client n'a aucun recours, le partenaire étant unique par service ; (3) le délai dépend de la validation du KYC, jusqu'à 5 jours ouvrés, et des pièces complémentaires peuvent être demandées à tout moment ; (4) un partenaire unique par typologie de service, avec une convention globale qui ne nomme pas le partenaire, pour qu'un changement de partenaire ne déclenche pas de mise à jour des conventions mais une information aux clients existants.
- Options écartées : l'ouverture de tous les comptes à l'inscription.
- État : [DÉCIDÉ] ; le recours (réexamen, médiateur) et la forme de l'information de changement restent ouverts (PO-75)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-152 — Recommandations acceptées sur l'ouverture des comptes : refus motivé, gel des seuls nouveaux ordres, convention globale avec annexe publique
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026, « ok pour les reco 1 à 4 »)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : PO-75 (DEC-151) : l'auteur du dossier a recommandé quatre règles sur l'ouverture des comptes.
- Décision : (1) le compte s'ouvre au premier ordre de chaque service, le client lit sans ordonner entre-temps ; (2) quand une pièce manque, les nouveaux ordres sont gelés, jamais une vente déjà signée ; (3) un refus du partenaire est motivé, avec réexamen par la plateforme, une voie de réclamation et un médiateur, la plateforme pouvant réorienter vers un autre partenaire accrédité du même service si la direction le décide ; (4) convention globale sans nom de partenaire, avec une annexe publique et versionnée des partenaires, un préavis de 30 jours, une sortie sans frais, et le consentement exprès seulement si les conditions changent sensiblement.
- Options écartées : refus sans motif ni recours ; transfert d'encours sans ordre du client.
- État : [DÉCIDÉ] ; délai du réexamen et identité du médiateur à fixer (PO-75)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-153 — Le marché secondaire se fait en deux services : professionnel (sociétés de bourse inscrites) et particuliers (vente validée, titre mis de côté, discussion anonyme, échange par le partenaire)
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : la place de marché actuelle est réservée aux professionnels (DEC-147) ; l'ouverture aux particuliers a été discutée.
- Décision : marché secondaire professionnel : les sociétés de bourse s'enregistrent comme professionnelles auprès de la plateforme, avec leur KYC, leur agrément et les informations nécessaires ; la plateforme met en relation. Service dédié aux particuliers : un ordre de vente requiert l'approbation de la plateforme ; toute annonce de vente passe par une validation de la plateforme et de son partenaire ; le client dépose le titre dans un compte titres dédié pour validation et pour garantir sa disponibilité ; l'annonce est ensuite publiée ; acheteur et vendeur discutent anonymement sur la plateforme et s'accordent sur le prix et la quantité ; l'échange d'argent contre titre est opéré par le partenaire. Le service concerne principalement les particuliers, les professionnels pouvant s'y mêler.
- Options écartées : l'ouverture complète sans validation ; un seul marché secondaire pour tous.
- État : [DÉCIDÉ] pour le parcours ; qualification, compte dédié, messagerie et règles des professionnels dans le service des particuliers restent ouverts (PO-76 à PO-79)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-154 — Les marchés secondaires s'appellent « gré à gré professionnel » et « gré à gré particuliers »
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : DEC-153 avait créé deux services appelés « marché secondaire professionnel » et « marché secondaire des particuliers ».
- Décision : renommer les marchés secondaires en « gré à gré professionnel » et « gré à gré particuliers ». Les fiches antérieures du journal gardent leur ancien nom, comme dit à l'époque.
- Options écartées : aucune.
- État : [DÉCIDÉ]
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-155 — Gré à gré : information (A) et croisement automatique (C), sans suggestion, chez les particuliers comme chez les professionnels
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : DEC-154 laissait ouverte la forme de l'appariement assisté (PO-80) ; trois niveaux avaient été proposés : information seule, suggestions non contraignantes, croisement automatique.
- Décision : retenir l'information (A) et le croisement automatique (C), sans suggestion ; faire de même chez les professionnels.
- Options écartées : les suggestions non contraignantes (B).
- État : [DÉCIDÉ] pour le principe ; fréquence de la séance, règle de prix, bande, répartition, coexistence avec la discussion et qualification du moteur restent ouverts (PO-81, PO-76)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-156 — Cinq services principaux, des fonctionnalités transversales autour
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : le dossier décrit cinq procédures ; la structure d'ensemble n'était pas écrite.
- Décision : cinq services principaux (marché boursier, accès aux fonds, adjudications, gré à gré professionnel, gré à gré particuliers) ; autour d'eux se greffent des fonctionnalités : versements et épargne récurrents, gestion de comptes titres, arbitrage entre instruments, et d'autres. Une fonctionnalité n'a pas de partenaire propre : elle lance des ordres dans un service ou lit ce qu'il a produit. Le tableau complet est dans `annexes/architecture-des-services.md`.
- Options écartées : aucune.
- État : [DÉCIDÉ] pour la structure ; les cinq fonctionnalités ajoutées par l'auteur du dossier et les hypothèses de fiscalité et de délais restent à confirmer (PO-82)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

### DEC-157 — L'espagnol revient comme troisième langue à intégrer (renverse DEC-121 sur l'espagnol)
- Date : 2026-12-26 (entretien)
- Qui a tranché : propriétaire (message du 26 décembre 2026 : « rajouter l'espagnol comme langue à intégrer »)
- Source : `docs/transmission/entretien/notes.md`, bloc 5
- Contexte : DEC-121 (18 novembre 2026, « Oublier ES ») avait ramené le produit à deux langues, français et anglais.
- Décision : l'espagnol est une langue à intégrer au produit, avec le français et l'anglais. Le propriétaire n'a pas donné de raison ; l'auteur du dossier lit ce choix comme lié à la Guinée équatoriale, pays hispanophone de la zone (PO-83) [INTERPRÉTÉ]. L'étendue, le calendrier et la règle « français validé d'abord » pour l'espagnol sont ouverts.
- Options écartées : aucune discutée.
- État : [DÉCIDÉ] pour le principe ; rien n'est encore codé (le dictionnaire du prototype ne contient que l'anglais) ; étendue et calendrier ouverts (PO-83)
Certitude : [DÉCIDÉ]
Preuve : `docs/transmission/entretien/notes.md`

## Chronologie courte

- 2026-09-14 : socle (offres, intentions, desk, KYC, documents, WhatsApp, marché secondaire, ingestion du bulletin de la cote) en une journée de 25 commits (DEC-001, DEC-057, DEC-058, DEC-117).
- 2026-09-16 : second facteur du desk, audit chaîné, approbations, plus aucune commission côté client (DEC-045, DEC-077, DEC-078).
- 2026-09-19 : pas de mot de passe, deux canaux prouvés, « ⋮ », pas de tiret cadratin (DEC-068, DEC-076, DEC-096, DEC-116).
- 2026-09-21 : mise en ligne sur deux hôtes (DEC-123, DEC-081).
- 2026-09-30 : la porte devient une liste blanche (DEC-080).
- 2026-10-09 : mandat de prélèvement, annexe tarifaire hors vitrine, l'appariement quitte la vitrine (DEC-003, DEC-047, DEC-053).
- 2026-10-10 / 2026-10-11 : un seul donneur d'ordres, plafond du groupe, quatre yeux, plan Supabase gratuit (DEC-005, DEC-007, DEC-066, DEC-124).
- 2026-10-13 à 2026-10-18 : lecteurs de bulletins, arbitrages de données du propriétaire sur les adjudications (DEC-036 à DEC-042, DEC-093).
- 2026-10-24 : étalon d'une page, aucun souverain n'a de fiche (DEC-010, DEC-103).
- 2026-10-31 / 2026-11-01 : espace d'une page en jetons, « Mes / Votre », aucun délai promis (DEC-063, DEC-099, DEC-102).
- 2026-11-14 : barème de frais, une ligne de frais totaux, dividende brut, vitrine et intro unique (DEC-031, DEC-049, DEC-050, DEC-107 à DEC-109).
- 2026-11-18 / 2026-11-19 : accueil du visiteur en sept écrans, création de compte sans Google (DEC-086, DEC-107).
- 2026-11-20 / 2026-11-21 : l'empreinte quitte le web, « Se connecter » n'ouvre plus de compte, couleurs de campagne (DEC-085, DEC-087, DEC-111).
- 2026-11-23 : toute transaction se signe au PIN du compte (DEC-072).
- 2026-11-26 / 2026-11-28 : commissionnement (DEC-052), espace gestionnaire, Place de marché (DEC-014, DEC-016).
- 2026-12-07 : prévention en pleine page, Q&A qui rassure, Place sans validation préalable (DEC-019, DEC-064, DEC-101).
- 2026-12-09 / 2026-12-10 : « risque de perte en capital » partout, mobile money Cameroun (DEC-025, DEC-065).
- 2026-12-11 / 2026-12-12 : négociation par tours, mode test du desk (DEC-021, DEC-023).
- 2026-12-13 : dossier de transmission, lots 1 et 2 (DEC-128).

## Décisions renversées (et par quoi)

| Fiche renversée | Renversée par | Date du renversement |
|---|---|---|
| DEC-046 frais d'un fonds libellés « frais du fonds » | DEC-049 une ligne de frais totaux | 2026-11-14 |
| DEC-069 signature d'un ordre par clef d'appareil | DEC-070 puis DEC-072 | 2026-11-16 |
| DEC-070 signature par code seulement (nature du code) | DEC-072 PIN du compte | 2026-11-23 |
| DEC-071 seuls les fonds se signent dans l'application | DEC-072 | 2026-11-23 |
| DEC-083 appareils de confiance par clef d'accès et code à 4 chiffres | DEC-085 empreinte hors du web, code à six chiffres | 2026-11-20 |
| DEC-084 porte Google | DEC-086 pas de Google | 2026-11-19 |
| DEC-104 siège « Trader » | DEC-105 page « Activité » | 2026-11-10 |
| Question à trois réponses « Faire confiance à cet appareil ? » (dans DEC-088) | DEC-088 case décochée | 2026-11-22 |
| Vitrine « quatre gestes » du 14 nov. (dans DEC-107) | DEC-107 sept écrans | 2026-11-18 |
| Accent corail de l'accueil (dans DEC-110) | DEC-110 retour à l'or | 2026-11-21 |
| Tracé de la carte lié au défilement (dans DEC-110) | DEC-110 tracé d'un seul geste | 2026-11-21 |
| Arbitrage B « 32 px entre bandes » (dans DEC-102/103) | DEC-102 : 28 px | 2026-10-31 et 2026-11-01 |
| Barre qui cède son titre (dans DEC-103) | DEC-106 la barre dit le lieu | 2026-10-31 |
| Validation avant publication d'une annonce de la Place | DEC-019 dépôt immédiat | 2026-12-07 |
| Version 1 recommandée de l'adjudication : variante C, paiement direct du client à la société (annexe procédure SGI, EM-10) | DEC-147 intermédiaire agréé en omnibus | 2026-12-26 |
| Compte cantonné du partenaire, au nom du client (option 1 illustrée, DEC-147) | DEC-148 compte d'opérations cantonné, partenaire associé | 2026-12-26 |
| DEC-145 la plateforme collecte les fonds des clients et les investit de façon groupée | DEC-146 la plateforme apporte, le client choisit le fonds, un partenaire agréé exécute | 2026-12-26 |
| DEC-121 « deux langues, l'espagnol est abandonné » (partie espagnol seulement) | DEC-157 l'espagnol revient comme troisième langue | 2026-12-26 |

## Questions que le journal laisse ouvertes

1. Quel texte légal fait foi pour la signature d'un ordre : l'article 4 (version du 2026-11-20) dit « code à usage unique envoyé sur l'un de vos deux canaux », la signature est depuis le 2026-11-23 le PIN du compte (DEC-073). La phrase des mentions « rien n'est engagé tant qu'un conseiller n'a pas confirmé… » reste à réécrire et à faire ré-accepter (DEC-075).
2. Les échéances internes du desk sur les réclamations (accusé à 2 jours, réponse à 30 jours dans le code, 5 jours dans la doctrine) ne s'alignent plus avec rien (DEC-063).
3. Place de marché : bloc 5 du contrat, clause d'exclusivité, rôle d'arrangeur, vérification de la détention, engagement de 48 heures, accès sans dossier approuvé, dépôt sans validation préalable, option B du teneur : tous attendent la conformité et le juriste (DEC-016 à DEC-024).
4. La COSUMAF impose-t-elle que le client voie les coûts avant de signer ? L'article 6 publié ne contient aucune grille (DEC-061).
5. La méthodologie de l'indice BVMAC All Share est-elle confirmée par la BVMAC ? Le courrier de demande existe ; son envoi n'est pas lisible (DEC-035).
6. Que recouvre la notion de « marge » sur les prix des Trésors ? Retirée des maquettes le 2026-10-18 sans être tranchée (DEC-042).
7. Les conventions de gestionnaires permettent-elles de montrer l'encours et le nombre de porteurs de nos clients ? (DEC-014).
8. Le fournisseur d'envoi des codes et avis (SMS ou WhatsApp Business) reste à choisir ; WhatsApp est absent en production (DEC-086, DEC-090).
9. Les films d'accueil et le teaser (DEC-114) : récit, voix, recours à une IA générative, droits des monuments, relecture des prénoms par pays.
10. Mobile money : six pays prévus, un seul ouvert ; opérateurs des cinq autres à confirmer par un agrégateur (DEC-025).
11. Le renommage de la page « Éclairages » (l'entrée du bloc « Bon à savoir ») reste à décider (DEC-100).
12. Les dates de la liste de mise en ligne (plans payants, clés d'alerte, liste d'équipe, revue juridique) : état au 2026-12-13 non lisible dans le dépôt (DEC-123).
13. Mode test du desk sur la Place : « retirable » ; la date de retrait n'est pas fixée (DEC-023).

## Ce qui n'est pas relevé

- **Détail du lot « dette CEMAC »** (2026-09-26 à 2026-10-18, environ 450 commits sur les lecteurs de bulletins, l'encours, les séances, les sondes de mesure) : seuls les arbitrages que le propriétaire a tranchés sont repris (DEC-036 à DEC-043, DEC-091 à DEC-095). Les 24 versions du lecteur et leurs corrections ligne par ligne ne sont pas des décisions de produit.
- **Retouches visuelles de gabarit** (une grande part des commits du 2026-09-19 au 2026-11-13 : tuiles, cartes, dos de carte, gel des en-têtes, sondage, Accueil par blocs) : couvertes seulement par leurs règles générales (DEC-102, DEC-103, DEC-106, DEC-116).
- **Sondage d'adjudication, arbitrage, épargne programmée et réinvestissement** (2026-09-25 à 2026-11-15) : seules les décisions de périmètre sont reprises (DEC-002, DEC-053, DEC-054) ; les règles de calcul fines (planchers, bornes obligatoires, gabarit) ne le sont pas.
- **Boîte de réception du desk, WhatsApp, relances, mesures de la clientèle, cohortes, registre des gestes** (2026-10-01 à 2026-10-13) : non relevés en fiches.
- **Commissionnement, rétrocession, part des droits** : volontairement non décrits (DEC-052).
- **Production** : aucune donnée de production, aucun client, aucune clé n'a été lu ; l'état de la mise en ligne au 2026-12-13 est donc inconnu.
- **Décisions orales non écrites** : les décisions du propriétaire absentes des commits, commentaires et skills ne peuvent pas apparaître ici ; les dates et mots rapportés sont ceux des sources.
- **Corps de commit des 1 600 commits** : parcourus par sujets (tous), par corps pour environ 150 d'entre eux choisis sur motifs de décision.
- 2026-12-26 : place de marché des sociétés de bourse : plusieurs vendeurs, taux ferme, abonnement, pas de frais client (DEC-134 à DEC-138) ; communiqués déposés par les acteurs du marché et validés par la société qui les dépose (DEC-139) ; prises fermes seulement, totalité ou minimum (DEC-140). Le sondage d'avant séance devient un service à part, réservé à des partenaires privilégiés, sans marge : rendement minimum, montant fixe, date en plage (DEC-141, DEC-142), a une durée limitée avec push et fermeture automatique (DEC-143) ; les partenaires sont définis par identité et rôle (DEC-144) et la gestion des fonds est déléguée (DEC-145), puis la plateforme redevient apporteur d'affaires, le client choisit le fonds et le partenaire est remplaçable (DEC-146) ; chaque service passe par un partenaire de choix, l'adjudication en omnibus avec titres livrés en deux temps (DEC-147) ; les comptes d'opérations sont des comptes cantonnés auxquels le partenaire est associé, RIB inchangé (DEC-148) ; sur le marché boursier l'intermédiaire exécute au nom du client, la plateforme est apporteur d'affaires (DEC-149) ; tout client ouvre ses comptes avant toute transaction, la plateforme conduit l'ouverture (DEC-150).
