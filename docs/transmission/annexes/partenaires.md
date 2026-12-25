# Les partenaires de la plateforme : identité, rôle, droits

> **Annexe du dossier de transmission, écrite le 26 décembre 2026** après la demande du propriétaire (DEC-144, DEC-145) : « chaque partenaire est défini par son identité et son rôle », avec une extension aux standards internationaux. Elle dit **qui sont les partenaires**, **ce que chacun fournit et peut faire**, **ce que la plateforme exige de lui**, **ce qu'il voit et ne voit jamais**.
>
> **Marques :** [DÉCIDÉ] dit par le propriétaire · [OBSERVÉ] vu dans le dépôt · [PROPOSÉ] proposition de l'auteur · [INCONNU] réponse manquante. **Les références internationales du § 7 sont celles de l'auteur, citées de mémoire et non vérifiées par un juriste [PROPOSÉ]** : elles servent de grille de questions pour la conformité, pas d'avis de droit. Dans la zone CEMAC, les textes applicables sont ceux de l'autorité de marché (COSUMAF), de la commission bancaire (COBAC) et du groupe d'action contre le blanchiment (GABAC) [À FAIRE VÉRIFIER].
>
> **Ce que cette annexe n'écrit pas** : ce que la maison reçoit d'un partenaire (abonnement, rétrocession, part des droits) reste dans le **fichier confidentiel séparé** (PO-06, DEC-052). Aucun montant, aucun taux n'est écrit ici.

Retour à l'[index](../README.md). Procédure de l'adjudication : `procedure-adjudication-sgi.md`. Sondage : `sondage-avant-seance.md`.

## 1. En une page

La plateforme **ne détient ni fonds ni titres en propre** dans la variante recommandée de l'adjudication (variante C, EM-10) ; elle **orchestre** des tiers. Chaque tiers est donc **défini par deux choses** [DÉCIDÉ, DEC-144] :

- **son identité** : qui il est, ce qui l'autorise, comment on le paie ou on le règle, qui le représente ;
- **son rôle** : ce qu'il a le droit de faire sur la plateforme, et rien d'autre.

| Famille | Qui | Rôle en une phrase | État dans le prototype |
|---|---|---|---|
| **A. Partenaire d'adjudication** | sociétés de bourse accréditées (plusieurs) | publie les communiqués et les annonces, reçoit les ordres, alloue, livre | **non construit** : aucun espace professionnel, aucune accréditation, aucun login de société [OBSERVÉ, cahier des charges 4.2] |
| **B. Partenaire du marché boursier** | la société de bourse par qui **transitent les ordres** sur le marché | reçoit, exécute et confirme les ordres des clients ; règlement-livraison | **partiel** : la maison est elle-même société de bourse agréée ; le desk saisit les ordres [OBSERVÉ] |
| **C. Partenaires bancaires** | banque(s) et opérateurs de monnaie mobile | détiennent les fonds des clients, versent, retirent, rapprochent | **partiel** : mobile money construit pour le Cameroun, pas de banque réelle [OBSERVÉ, EP-01, EP-02] |
| **D. Partenaires fonds** | sociétés de gestion et leur dépositaire | reçoivent les souscriptions, rachats, calculent la valeur liquidative | **partiel** : lots manuels ; espace gestionnaire en lecture seule, sur invitation (DEC-014) |
| **E. Partenaire privilégié du sondage** | à définir (PO-52) | sonde une ligne avant l'annonce | **non construit** (`sondage-avant-seance.md`) |

**Nouveau le 26 décembre 2026** : côté fonds, la plateforme **opte pour la gestion déléguée** : elle **collecte les fonds des clients** et les **investit de manière groupée** dans des fonds sélectionnés [DÉCIDÉ, DEC-145]. **Cela renverse DEC-002** (« Purpose Capital distribue, ne gère pas ») et touche à l'**agrément** : voir § 5 D et PO-57.

## 2. La fiche d'identité commune à tout partenaire [PROPOSÉ]

Une même fiche, avec des pièces différentes selon la famille. Elle est **versionnée** : chaque changement est daté, a un auteur et garde l'avant et l'après (audit, EM-13).

| Bloc | Contenu | Pourquoi |
|---|---|---|
| **Entité** | raison sociale, forme juridique, immatriculation, pays, siège, date de création, site, **identifiant d'entité juridique** (LEI) si elle en a un | savoir à qui l'on parle |
| **Représentants** | représentants légaux, **bénéficiaires effectifs** (tout détenteur de 25 % ou plus, ou de la direction de fait), pièces d'identité | c'est le cœur du KYB (connaissance de l'entreprise) |
| **Agrément** | autorité, **numéro**, **périmètre** (réception-transmission d'ordres, exécution, conservation, gestion de portefeuille, spécialiste en valeurs du Trésor…), date, **validité**, éventuelles réserves | une société ne fait que ce que son agrément l'autorise à faire |
| **Contrôles** | contrôle des **listes de sanctions** et des **personnes politiquement exposées** à l'entrée puis à chaque revue, résultat conservé | obligation de lutte contre le blanchiment |
| **Comptes** | **un RIB par usage** : encaissement des abonnements, réception des fonds des clients, restitution ; titulaire, banque, devise, date de validation | un virement ne part jamais vers un RIB non validé |
| **Conventions** | convention de partenariat, **annexe tarifaire** (hors dossier : confidentielle), accord de confidentialité, clause de **réversibilité** (reprise des clients à la sortie) | le droit de la relation |
| **Diligence** | questionnaire de diligence rempli (gouvernance, conformité, continuité d'activité, sécurité, incidents passés), attestations | le risque lié au tiers |
| **Personnes habilitées** | liste nominative des **logins** (§ 3) | qui parle au nom de la société |
| **Cycle de vie** | état courant (§ 4), dates de revue, motifs de suspension | le suivi dans le temps |

## 3. Les personnes qui agissent pour le partenaire : logins et habilitations [PROPOSÉ]

Le propriétaire demande « les logins (personnes initiant les transactions et communications sur la plateforme) qui le représentent » [DÉCIDÉ, DEC-144]. **Une personne = un login nominatif**, jamais un compte partagé.

| Rôle dans la société | Peut | Ne peut pas |
|---|---|---|
| **Administrateur du partenaire** | gérer ses propres logins, demander un changement de RIB ou d'agrément | publier une annonce seul |
| **Initiateur** | **préparer** : déposer un communiqué, composer une annonce, saisir une allocation, préparer une communication aux clients | valider ce qu'il a lui-même préparé |
| **Validateur** | **valider** ce qu'un autre a préparé ; c'est lui qui engage la société | initier la même opération |
| **Lecture et suivi** | lire ordres, résultats, relevés | modifier |

**Règles** (standard de la profession, à confirmer par la conformité) :

1. **Double validation (« quatre yeux ») pour tout acte qui engage** : publication d'une annonce ou d'un communiqué (DEC-139), **changement de RIB**, **allocation**, **envoi d'une communication aux clients**. Initiateur et validateur sont **deux personnes différentes**.
2. **Authentification forte** pour chaque login (deux facteurs), **session courte**, blocage après échecs. Le desk de la maison a déjà un second facteur (DEC-045) ; le **même niveau** est exigé des partenaires.
3. **Revue des habilitations tous les trimestres** par le partenaire, attestée ; **retrait immédiat** d'un login quand la personne quitte la société.
4. **Toute action porte son auteur, son horodatage, l'avant et l'après** (journal d'audit, EM-13).
5. **Un partenaire ne voit jamais un autre partenaire** : ni ses clients, ni ses annonces avant publication, ni ses prix.
6. **Un changement de RIB** est un acte à risque de fraude : double validation, **confirmation par un second canal** (appel au numéro enregistré), et **délai avant premier paiement**.

## 4. Le cycle de vie d'un partenaire [PROPOSÉ]

| Étape | Ce qui se passe | Qui décide |
|---|---|---|
| 1. Candidature | la société demande l'accès et dépose sa fiche | la société |
| 2. Revue (KYB) | pièces, bénéficiaires effectifs, sanctions, agrément vérifié **auprès de l'autorité**, diligence | desk et conformité |
| 3. Convention | signature ; annexe tarifaire séparée | direction |
| 4. Accréditation | la plateforme l'**autorise** (« seules les sociétés autorisées par la plateforme », DEC-134) ; périmètre fixé | direction |
| 5. Activation | création des logins ; essai à blanc | desk |
| 6. Revue périodique | agrément toujours valide ? nouveaux bénéficiaires ? incidents ? | conformité, au moins **annuelle** |
| 7. Suspension | motif écrit ; ses annonces à venir se retirent, ses séances en cours sont **mises en sécurité** (EM-12) | desk, avec motif ; direction pour la durée |
| 8. Sortie | reprise ou transfert des clients, restitution des fonds, archivage | direction |

## 5. Les familles, une par une

### A. Le partenaire d'adjudication (sociétés de bourse accréditées)

**Rôle.** Publier les communiqués et les annonces, valider les communiqués déposés, accepter ou refuser des clients, recevoir les ordres fermes, **allouer**, livrer (`procedure-adjudication-sgi.md`).

**Identité exigée.** Toute la fiche du § 2, avec l'**agrément de société de bourse** (ou équivalent) **vérifié à la source**, un **RIB d'opérations** distinct pour : la réception des fonds des clients (variante C) et la restitution aux clients non servis, **les logins** du § 3.

**Il voit.** Les clients qui l'ont **choisie et consentis** (DEC-134) : identité, dossier partagé, ordres. **Rien** avant le consentement du client.

**Il ne voit jamais.** Les clients des autres sociétés, le sondage d'avant séance, les chiffres de la maison.

**Il doit.** Respecter ses engagements d'allocation publiés avant la séance (PO-51), restituer ce qui n'est pas servi, répondre de la retranscription de ses communiqués (PO-49).

### B. Le partenaire du marché boursier : celui par qui les ordres transitent

**Rôle.** **Recevoir, exécuter et confirmer** les ordres des clients sur le marché (la cote, le marché secondaire, le primaire quand la plateforme n'est pas dans la variante C), assurer le **règlement-livraison** avec le teneur de compte et le dépositaire. Aujourd'hui la maison est **elle-même société de bourse agréée** [OBSERVÉ, mentions légales de l'application] ; dans la cible, plusieurs sociétés se partagent l'adjudication, mais **les ordres du marché boursier passent par un partenaire désigné** [DÉCIDÉ, DEC-144].

**Identité exigée.** Celle de la famille A, plus : **adhésion à la bourse** concernée, **dépositaire et teneur de compte** (chaînes de règlement), **limites et garanties** de l'exécution.

**Ce qu'on lui demande** (standard) : **meilleure exécution** (politique écrite, preuve de l'exécution au meilleur résultat possible), **traitement équitable** des ordres, **confirmation sans délai**, **conservation séparée** des titres des clients, **rapprochement quotidien** avec le dépositaire.

**Inconnu** [INCONNU] : qui sont le teneur de compte et le dépositaire, dans quel délai le règlement-livraison s'opère, qui porte le risque en cas d'échec.

### C. Les partenaires bancaires

**Rôle.** **Détenir l'argent des clients** sur des comptes **séparés** de ceux de la maison, **encaisser** les virements, **verser** les restitutions, **fournir des relevés** pour le rapprochement (EP-01) ; l'opérateur de monnaie mobile (Orange, MTN) fait les versements et retraits par API (EP-02).

**Identité exigée.** La banque est **agréée** par l'autorité bancaire ; un **compte de clients (cantonné)**, **titulaire** et **intitulé** qui disent que l'argent est celui des clients ; **un RIB par usage** (§ 2).

**Ce qu'on lui demande.** Séparation des fonds, **relevé quotidien**, **limites de virement**, **double signature** au-delà d'un seuil, **notification d'incident**, **plan de continuité**.

**Ce que la plateforme fait de son côté.** **Rapprochement quotidien** entre le grand livre des clients et le relevé (écart zéro ou écart expliqué le jour même), **aucun virement vers un RIB non validé**, **aucun ordre de virement exécuté par une seule personne**.

### D. Les partenaires fonds

**Rôle des partenaires.** La **société de gestion** gère le fonds et publie la valeur liquidative ; le **dépositaire** garde les actifs et contrôle la société de gestion ; l'**agent de transfert** tient le registre des porteurs. Ils reçoivent les **souscriptions et rachats** (EP-04) et confirment les parts.

**Identité exigée.** Celle du § 2, avec : **agrément du fonds** et de la société de gestion, **règlement** et **document d'information clé** du fonds, **calendrier de centralisation** (heure limite, jour de valeur), **frais du fonds** (la ligne « frais du fonds » que la maison ne détaille pas au client, DEC-046).

**La gestion déléguée** [DÉCIDÉ, DEC-145] : la plateforme **collecte les fonds des clients** et les **investit de manière groupée** dans les fonds sélectionnés. Cela change le rôle de la plateforme : **elle ne se contente plus de transmettre l'ordre du client**, elle **détient un mandat** et **décide de l'allocation** entre fonds. Deux montages sont envisageables, **à faire qualifier par la conformité** (PO-57) :

| Montage | Principe | Ce qu'il exige |
|---|---|---|
| **M1. Mandat de gestion** | chaque client **donne mandat** ; la plateforme (ou une société de gestion de portefeuille partenaire) **souscrit en bloc** au nom des clients, et **répartit les parts** entre eux | **agrément de gestion de portefeuille** (la plateforme ou un partenaire agréé) ; **registre** par client ; **politique d'allocation** écrite |
| **M2. Gestion par un partenaire agréé** | la plateforme **collecte et oriente**, une **société de gestion agréée** gère le portefeuille groupé selon une politique d'investissement | la plateforme reste **apporteur et administrateur** ; la **responsabilité de la gestion** est celle de la société agréée |

**Recommandation de l'auteur** [PROPOSÉ] : **M2** tant que la maison n'a pas d'agrément de gestion (DEC-002 : « société de bourse sans agrément de gestion »), car M1 la placerait **hors de son agrément**. Mais c'est **le propriétaire qui décide**, et la **conformité qui qualifie**.

**Ce qu'il faut dans tous les cas** (standard) : **ségrégation** des fonds des clients des fonds de la maison ; **registre** qui dit **à quel client appartient quelle part** (transparence, « look-through ») ; **règle d'agrégation et d'allocation des ordres** écrite **avant** l'investissement (pro rata, arrondis, reliquat, comme PO-51) ; **profil du client** (adéquation, tolérance au risque, horizon) **avant** d'ouvrir ce service ; **relevé périodique** au client ; **frais lisibles** (une seule ligne de frais totaux, règle de la maison) ; **gestion des conflits d'intérêts** (la plateforme choisit des fonds : lien avec ce que les fonds lui versent, **qui reste confidentiel mais doit être déclaré à la conformité**) ; **heures limites** de centralisation et **prix inconnu à l'avance** (valeur liquidative calculée après) ; **rachats** : délai de règlement du fonds contre promesse faite au client.

**Contradiction à lever.** L'application **retire** aujourd'hui tout mandat à un tiers (« le client est SEUL à passer ses transactions », `acts-actions.ts`, DEC-002) et **le client signe lui-même ses ordres de fonds**. La gestion déléguée **inverse ce principe** pour les fonds : il faut **décider** si elle est **en plus** (le client peut garder l'ordre direct) ou **à la place**.

### E. Le partenaire privilégié du sondage

**Rôle.** Pousser une ligne avant l'annonce et lire la demande agrégée (`sondage-avant-seance.md`). **Identité exigée.** La fiche du § 2, plus **l'accréditation de sondeur** (PO-52). **Il ne voit jamais** les noms des clients, sans accord. Les logins et la double validation s'appliquent à **la composition et à la poussée** d'une ligne.

## 6. Qui voit quoi

| Information | A. Adjudication | B. Marché | C. Bancaire | D. Fonds | E. Sondage |
|---|---|---|---|---|---|
| Identité du client | **après consentement** | pour ses seuls ordres | comptes concernés | souscripteur final selon le montage (M1 : registre ; M2 : le groupe) | **jamais** (sans accord) |
| Ordre du client | le sien | le sien | non | agrégé | non |
| RIB du client | pour sa restitution | non | oui | non | non |
| Annonces d'un autre partenaire | **non** | non | non | non | non |
| Demande agrégée du sondage | non | non | non | non | **oui, sans noms** |
| Barème, frais de la maison | non | non | non | **non** | non |
| Ce que la maison reçoit d'un partenaire | **jamais écrit ici** | | | | |

## 7. Ce que font les plateformes internationales : une grille de questions [PROPOSÉ]

> **Références citées de mémoire, non vérifiées par un juriste.** Elles donnent des **questions** à poser, pas des obligations de la zone.

| Sujet | Référence | Ce qu'elle suggère ici |
|---|---|---|
| **Connaissance de l'entreprise (KYB), bénéficiaires effectifs** | recommandations du **GAFI** (10, 24, 25), directives européennes anti-blanchiment | bénéficiaires effectifs jusqu'à la personne physique, registre, revue périodique, **contrôle des listes de sanctions** (ONU, UE, OFAC) |
| **Dépendance à des tiers** | orientations de l'**EBA** sur l'externalisation, règlement **DORA** (registre des prestataires TIC) | **registre des partenaires**, clause d'**audit**, **plan de sortie**, notification d'incident |
| **Fonds des clients** | **MiFID II** (directive déléguée 2017/593, sauvegarde des avoirs), règles **CASS** (Royaume-Uni), règle 15c3-3 (États-Unis) | **comptes séparés**, **rapprochement quotidien**, **registre** par client, **aucune utilisation** des fonds clients pour la maison |
| **Gestion de portefeuille et délégation** | **MiFID II** (gestion de portefeuille, adéquation, rapports périodiques, politique d'allocation), cadre **UCITS / AIFMD** pour les fonds | **agrément** de celui qui gère, **adéquation**, **relevés**, **politique d'allocation** écrite |
| **Meilleure exécution, agrégation des ordres** | **MiFID II** (meilleure exécution, agrégation et allocation) | règle publiée avant la séance, preuve de l'exécution |
| **Gouvernance produit** | **MiFID II** (marché cible, distribution) | marché cible de chaque fonds, **qui peut y souscrire** |
| **Authentification** | **PSD2** (authentification forte du client) ; pratiques **SOC 2 / ISO 27001** pour la sécurité du partenaire | deux facteurs pour tout login, **attestation de sécurité** du partenaire |
| **Séparation des tâches** | principe de **quatre yeux** (banques, bourses) | initiateur ≠ validateur, § 3 |
| **Diligence sur les fonds** | questionnaires de diligence du secteur (**AIMA**, **ILPA**) | modèle de questionnaire du § 2 |
| **Conflits d'intérêts** | **MiFID II** (politique de conflits, incitations) | **déclarer à la conformité** ce que la maison reçoit, sans l'écrire dans les fichiers partagés |

## 8. Ce qu'il faut pour le construire [PROPOSÉ]

1. **Un registre des partenaires** (fiche du § 2, état du § 4, pièces), **visible du desk et de la direction seulement**.
2. **Des logins de partenaires** avec les rôles du § 3, **deux facteurs**, **double validation**, **revue trimestrielle**.
3. **Un contrôle de l'agrément** à l'entrée et à échéance, **alerte** avant expiration.
4. **Un registre des RIB** avec **double validation**, **second canal**, **délai** avant premier paiement.
5. **Un rapprochement quotidien** bancaire (EP-01).
6. **Pour la gestion déléguée** : registre des parts par client, politique d'allocation, profil et adéquation, relevés périodiques ; **tout cela après décision du propriétaire et qualification de la conformité**.

**Exigences correspondantes dans le cahier des charges** : EP-08 à EP-12 (section 6, après EP-06).

## 9. Questions bloquantes

| N° | Question | Point ouvert |
|---|---|---|
| 1 | **La gestion déléguée** : M1 ou M2 ? **qui détient l'agrément** de gestion ? en plus de l'ordre direct ou à la place ? | **PO-57** |
| 2 | **L'accréditation** d'un partenaire : qui décide (direction seule ?), sur quels critères, quelles pièces, avec quelle revue annuelle ? | **PO-58** |
| 3 | **Les logins des partenaires** : double validation obligatoire pour toutes les sociétés, ou seulement au-delà d'un seuil ? un second canal pour les RIB ? | PO-58 |
| 4 | **Le partenaire du marché boursier** : qui, avec quel dépositaire et quel teneur de compte ? Une seule société, ou plusieurs ? | PO-58 |
| 5 | **La banque** : laquelle, quel compte cantonné, quel calendrier (EP-01) ? | cahier des charges 17 |
