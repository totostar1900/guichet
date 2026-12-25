# Les partenaires de la plateforme : identité, rôle, droits

> **Annexe du dossier de transmission, écrite le 26 décembre 2026** après la demande du propriétaire (DEC-144 à DEC-153) : « chaque partenaire est défini par son identité et son rôle », avec une extension aux standards internationaux. Elle dit **qui sont les partenaires**, **ce que chacun fournit et peut faire**, **ce que la plateforme exige de lui**, **ce qu'il voit et ne voit jamais**.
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
| **D. Partenaires fonds** | **un partenaire agréé** (Purpose Capital ou un gestionnaire) qui souscrit pour le client auprès des **sociétés de gestion** | reçoit les ordres du client, souscrit auprès de **plusieurs** gestionnaires, tient le registre par client | **partiel** : lots manuels ; espace gestionnaire en lecture seule, sur invitation (DEC-014) ; **apport d'ordres tripartite** : non construit |
| **E. Partenaire privilégié du sondage** | à définir (PO-52) | sonde une ligne avant l'annonce | **non construit** (`sondage-avant-seance.md`) |

**Précisé le 26 décembre 2026** : **la plateforme est apporteur d'affaires**, pas gestionnaire ; sur chaque service elle s'appuie sur un partenaire agréé, remplaçable, et **le client choisit le fonds** [DÉCIDÉ, DEC-146]. **DEC-145** (« la plateforme collecte et investit ») est **revenue sur** par DEC-146. Le montage de contrat est à trancher (PO-60) : voir § 5 D.

## 1 bis. Un partenaire de choix par service [DÉCIDÉ, DEC-147]

**Principe général.** La plateforme **centralise chaque service à travers un partenaire agréé de son choix**. Elle est l'**interface** : elle recueille les ordres, contrôle, transmet, informe. Le partenaire **tient le KYC complet**, **détient les comptes**, **consolide** et **exécute**.

| Service | Partenaire | Montage | Contact direct entre les parties ? |
|---|---|---|---|
| **Marché boursier** | Purpose Capital (ou un autre partenaire) | l'intermédiaire agréé **exécute directement à la BVMAC, au nom du client** ; la plateforme est **purement apporteur d'affaires** (DEC-149) | **non** |
| **Accès aux fonds** | partenaire agréé | tripartite, option 1 (§ 5 D) ; **ordres consolidés** auprès des sociétés de gestion | **non** |
| **Adjudications** | intermédiaire agréé, **en compte omnibus** | **les ordres sont consolidés** ; les **sociétés de bourse choisies par les clients** présentent l'offre **sous la bannière du partenaire** ; **titres livrés en deux temps** (`procedure-adjudication-sgi.md`, section 13) | **non** : le client ne contacte pas la société de bourse |
| **Gré à gré professionnel** | aucun : **la plateforme met en relation** les sociétés de bourse **inscrites comme professionnelles** (DEC-153) | communication facilitée ; **règlement-livraison par un partenaire agréé** [INTERPRÉTÉ] | **oui, seul service** où les parties se parlent |
| **Gré à gré particuliers** (DEC-153) | **un partenaire unique** : il **reçoit le titre** sur un compte dédié, **confirme sa disponibilité**, **règle l'échange** | vente **validée par la plateforme et le partenaire** ; **messagerie anonyme** ; `procedure-marche-secondaire-particuliers.md` | **non** : discussion **anonyme** dans la plateforme |

**Ce que cela veut dire** : le même intermédiaire peut servir plusieurs services, ou **un par service** ; c'est le propriétaire qui choisit (PO-63). **Dans tous les cas** : **la notion d'omnibus est présente** (le partenaire est le client des sociétés de bourse et des sociétés de gestion), **le partenaire connaît les clients**, **les contrats nomment le partenaire dans un champ modifiable**, et **le client garde un accès de dernier recours** (PO-60).

## 1 ter. Les comptes d'opérations : un compte cantonné, auquel le partenaire est associé [DÉCIDÉ, DEC-148]

**Principe** (propos du propriétaire, 26 décembre 2026). Les comptes d'opérations **n'appartiennent ni aux partenaires ni à la plateforme**. Ce sont des **comptes cantonnés d'opérations**, tenus par une **banque** (et, pour la monnaie mobile, par un opérateur), **auxquels la plateforme associe le partenaire choisi** pour faciliter les opérations. **En cas de changement, la plateforme signale le nouveau partenaire à la banque.** Le client **garde le même RIB et le même numéro de monnaie mobile**.

![Changer de partenaire : la banque en est avisée, le RIB et le mobile money ne changent pas](schemas/changement-partenaire.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Plateforme | décide le changement ; le nouvel intermédiaire est **déjà accrédité** (KYB) |
| 2 | Client | reçoit le **préavis** [30 jours, repris de la règle des frais, à confirmer] ; **accepte, refuse ou sort** (PO-62) |
| 3 | Plateforme | **signale le nouveau partenaire à la banque**, avec la date d'effet |
| 4 | Banque | **associe** le nouveau partenaire au compte et **retire l'ancien** |
| 5 | Intermédiaire sortant | **remet le registre par client** et les positions |
| 6 | Intermédiaire entrant | reprend le registre ; **rapproche** avec la banque |
| 7 | Client | **même RIB, même numéro de monnaie mobile** : rien à changer |
| 8 | Plateforme | journal ; avis au client ; suivi du transfert |

**Ce que cela corrige.** Le risque que des clients **virent ou déposent sur un ancien RIB** après un changement de partenaire.

**Ce que cela change dans ce qui précède** [INTERPRÉTÉ]

| Sujet | Avant (option 1, DEC-147) | Maintenant (DEC-148) |
|---|---|---|
| Titulaire de l'argent à l'arrivée | le compte du partenaire, au nom du client | un **compte cantonné d'opérations**, **sans titulaire partenaire ni plateforme** [titulaire exact : INCONNU, PO-66] |
| Le RIB que lit le client | celui du partenaire | **le même, quel que soit le partenaire** |
| Qui voit et affecte les fonds | le partenaire, sur son compte | **le partenaire associé** au compte, qui **affecte** les fonds à chaque client dans son registre |
| Changement de partenaire | nouveau RIB | **un avis à la banque** ; RIB inchangé |
| Monnaie mobile | numéro du partenaire | **même principe** : un compte marchand ou un portefeuille **détenu par le même tiers** (PO-66) |

**Ce qui reste à trancher, et ce que je conteste** (PO-66 à PO-68)
- **Qui est le titulaire** : une banque, un fiduciaire, un séquestre ? Il faut une personne juridique qui tienne un compte « cantonné d'opérations » : **sans elle, le compte appartient de fait à la plateforme**. La banque a refusé un compte par client le 9 octobre 2026 ; accepterait-elle un **compte unique à association de partenaires** ? [INCONNU]
- **Que veut dire « associer »** : une **procuration** donnée au partenaire pour **donner des ordres** au compte, ou une **simple désignation** pour **lire** les mouvements ? Si la plateforme peut **désigner qui peut débiter le compte**, elle en a **le contrôle de fait**, et un régulateur peut la traiter comme **détentrice** de fonds clients (PO-60).
- **La monnaie mobile** : un opérateur ouvre un compte marchand à une **personne morale** ; laquelle ? [INCONNU]
- **La ségrégation par client** reste faite par le **registre du partenaire**, rapproché chaque jour de la banque.
- **L'accord de la banque** : elle doit accepter l'avis de la plateforme **sans une validation du partenaire sortant** ; qui répond si la banque se trompe de partenaire ?
- **Garde-fou de transition** : l'avis à la banque **n'est jamais transmis seul** : **double validation** à la plateforme, **second canal** vers la banque, **délai** avant premier mouvement du nouveau partenaire.

## 1 quater. L'ouverture des comptes : avant toute transaction, par la plateforme auprès du partenaire [DÉCIDÉ, DEC-150]

**Règle** (propos du propriétaire, 26 décembre 2026). **Tout client, avant toute transaction sur la plateforme, ouvre les comptes nécessaires pour le marché des titres et le marché financier.** **La plateforme se charge de la procédure d'ouverture auprès du partenaire choisi.**

**Ce que dit déjà le prototype** [IMPLÉMENTÉ, PARTIEL] : un ordre n'est **pas transmis** tant que le **sous-compte titres n'est pas ouvert** ; le **desk examine le dossier**, atteste le criblage, fixe le risque, puis **saisit à la main** le numéro de sous-compte SVT. La cible fait de cette porte **la règle de toute transaction** et **confie l'ouverture au partenaire**.

| Étape | Qui | Ce qui se passe |
|---|---|---|
| 1 | Client | s'inscrit ; **choisit le partenaire** de chaque service qu'il veut utiliser (bourse, fonds, adjudication) |
| 2 | Plateforme | **monte le dossier** une seule fois (EM-08) et le **transmet avec son consentement** |
| 3 | Partenaire | **revoit le dossier sous sa responsabilité** ; **ouvre le compte** (titres, espèces, parts selon le service) ; accepte ou refuse avec motif |
| 4 | Plateforme | **suit l'état par compte** (à l'étude, ouvert, refusé, à compléter) ; **avise le client** |
| 5 | Client | **ne peut passer aucun ordre** tant que le compte du service n'est pas ouvert ; il **peut lire** le reste |
| 6 | Plateforme | **rouvre le dossier** quand une pièce expire ; **gèle** le compte si le partenaire le demande |

**Quels comptes** [INTERPRÉTÉ] : le propriétaire dit « les comptes nécessaires pour le marché des titres et le marché financier » sans les nommer. Lecture de l'auteur du dossier :

| Service | Compte à ouvrir | Chez qui |
|---|---|---|
| Marché boursier | **compte titres et compte espèces** au nom du client | l'intermédiaire agréé (Purpose Capital ou un autre) |
| Fonds | **compte de parts** (registre par client) | le partenaire des fonds |
| Adjudication | **compte** chez l'intermédiaire, **titres livrés en deux temps** (DEC-147) | l'intermédiaire agréé |
| Gré à gré (professionnel et particuliers) | **le compte du règlement** (blocage, livraison contre paiement) | l'intermédiaire agréé |
| Argent | **aucun compte au nom du client** : le **compte d'opérations cantonné** est commun (DEC-148) | la banque |

**Réponses du propriétaire, 26 décembre 2026** [DÉCIDÉ, DEC-151]

| Question | Réponse |
|---|---|
| Tous les comptes à l'inscription, ou par service ? | **Par service**, et non tout d'un coup |
| Un partenaire peut-il refuser un client ? | **Oui**, et **le client n'a aucun recours**, puisque le partenaire est **unique par typologie de service** |
| Délai d'ouverture | **Jusqu'à 5 jours ouvrés**, selon la validation du KYC ; **des pièces complémentaires peuvent être demandées à tout moment** |
| Plusieurs partenaires, plusieurs conventions | **Un partenaire unique par typologie de service**. **Une convention globale** qui **ne nomme pas** le partenaire, de sorte qu'un changement de partenaire **ne déclenche pas de mise à jour des conventions**, mais **une information aux clients existants** |

**Ce que j'en conclus et ce que je conteste** (PO-75)
- **Par service** : le dossier commun est fait une fois (EM-08), **le compte s'ouvre au premier ordre du service**, dans un délai pouvant aller à **5 jours ouvrés** ; l'écran dit **« en cours d'ouverture »**, avec la liste des pièces. **Pendant ce temps le client peut lire, pas ordonner.**
- **Pièces complémentaires à tout moment** : l'état du compte passe à **« à compléter »** ; **le client est prévenu**, un **délai** lui est donné ; **faut-il geler les ordres** tant que la pièce manque ? [PROPOSÉ : gel des **nouveaux** ordres seulement, jamais celui d'une **vente** déjà signée].
- **Refus sans recours.** Le refus d'un partenaire unique enferme le client hors du service. **Standard occidental** : un refus est **motivé**, le client peut **demander un réexamen** et saisir **un médiateur** ; refuser sans recours est **juridiquement fragile** et **difficile à défendre devant la COSUMAF** [à vérifier]. **Recommandation** [PROPOSÉ] : **refus motivé au client, réexamen par la plateforme** (elle peut **réorienter vers un autre partenaire accrédité du même service** si la direction le décide), **voie de réclamation** et **médiateur**.
- **Convention globale sans partenaire.** Elle tient pour **les conditions de la plateforme**. **Deux choses ne tiennent pas sans nom** : **la convention de compte du partenaire** (le compte s'ouvre **chez** quelqu'un), et **le transfert d'un encours d'un partenaire à l'autre** (il faut en général **l'ordre du client** ou **une clause qui l'autorise**). **Recommandation** [PROPOSÉ] : **convention globale + annexe « partenaires » publique et versionnée** ; changement = **information avec préavis (30 jours)**, **sortie sans frais** et **consentement exprès seulement si les conditions changent sensiblement** (frais, garde, pays, protection) (PO-62).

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

**Il voit.** **Depuis DEC-147 : le partenaire agréé, non les clients** [INTERPRÉTÉ, à confirmer] : il présente l'offre au SVT **sous la bannière du partenaire** et reçoit des fonds et des titres consolidés. **Avant DEC-147** (variante C), il voyait les clients qui l'avaient choisie et consentis (DEC-134).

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

### D. Les partenaires fonds : l'apport d'ordres, montage tripartite (option 1)

**Les principes** [DÉCIDÉ, DEC-146, 26 décembre 2026] :

- La plateforme est **un apporteur d'affaires**, une **solution digitale**, pas un gestionnaire de fonds.
- **Sur tous les services la plateforme s'appuie sur un partenaire agréé** : marché boursier avec Purpose Capital ; adjudication avec les sociétés de bourse que **les clients choisissent** ; fonds avec **un partenaire agréé** ; marché secondaire : la plateforme **met en relation** l'acheteur et le vendeur et facilite leur communication.
- **Le client choisit le fonds** ; la plateforme et son partenaire **exécutent l'ordre du client**. Il n'y a **aucune décision d'investissement** de leur part : ce n'est donc **pas de la gestion**, mais de la **réception-transmission d'ordres**. (Purpose Capital fait aussi de la gestion individuelle sous mandat [DÉCLARÉ par le propriétaire, à documenter, PO-57] ; cette licence n'est pas celle qui sert ici.)
- **Le partenaire doit pouvoir changer vite**, avec **transfert de l'encours** vers un autre partenaire ; les contrats qui nomment le partenaire sont donc **dynamiques**.
- **Les données personnelles du client sont transmises au partenaire.**

**Le montage illustré** [PROPOSÉ, à la demande du propriétaire] : l'**option 1**, dite **tripartite**. Le client signe **deux textes** par un seul parcours : les **conditions de la plateforme** (modèle de la plateforme) et la **convention de compte du partenaire** (modèle du partenaire, avec son nom rempli par la plateforme). Le compte est **ouvert au nom du client** chez le partenaire et **opéré par la plateforme** ; **toute instruction passe par la plateforme** ; **le client dispose d'un accès direct de dernier recours** si la plateforme disparaît.

> **Écart avec ce que le propriétaire a écrit, à trancher (PO-60).** Le propriétaire a décrit **un mandat entre la plateforme et le client**, des **partenaires qui ne doivent rien au client** et **un compte omnibus** que le client ne peut pas contourner. Cette combinaison fait de la plateforme **le seul client du partenaire** (variante E) et un **mandataire** : elle n'est alors plus un simple apporteur et peut relever d'un agrément propre. L'option 1 garde le contrôle du parcours et le changement de partenaire **sans** ce risque. Le propriétaire a demandé l'illustration de l'option 1 ; **il ne l'a pas encore retenue**.

**Ce que l'on contrôle avant le premier ordre, et qui contrôle**

![Option 1 : le partenaire puis le client sont contrôlés avant le premier ordre dans un fonds](schemas/fonds-kyc.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Intermédiaire agréé | dépose sa fiche (agrément, bénéficiaires effectifs, personnes habilitées, accord sur le compte d'opérations) |
| 2 | Plateforme | **revue KYB** : agrément vérifié **à la source**, sanctions, diligence ; convention ; accrédite |
| 3 | Client | s'inscrit : identité, adresse, origine des fonds, résidence fiscale, profil de risque |
| 4 | Plateforme | **contrôle de premier niveau** : pièces lisibles, sanctions et personnes exposées ; **dossier partagé** (une seule fois, EM-08) |
| 5 | Client | choisit le partenaire, **signe les conditions de la plateforme et la convention du partenaire** |
| 6 | Plateforme | transmet le dossier et la convention, **avec le consentement** du client |
| 7 | Intermédiaire agréé | **revoit le dossier sous sa propre responsabilité** ; accepte ou refuse |
| 8 | Intermédiaire agréé | **ouvre le dossier du client** (registre) ; **associé au compte d'opérations cantonné** (§ 1 ter) |
| 9 | Plateforme | **opère le compte par interface** ; ne reçoit ni fonds ni titres |
| 10 | Client | peut passer un ordre ; dossier revu **chaque année** |
| 11 | Intermédiaire agréé | **surveille en continu** : alertes, mise à jour du KYC, gel en cas de sanction |

**Le contrôle du client (KYC)** [PROPOSÉ]. La plateforme fait le **premier niveau**, une seule fois pour tous les partenaires. **Le partenaire reste responsable de son propre contrôle** : le premier niveau de la plateforme ne le décharge que si un **contrat de recours à un tiers** le prévoit et que le régulateur l'admet (PO-58).

| Contrainte | Contenu | Fait par |
|---|---|---|
| **Identité** | pièce d'identité valide ; **preuve de vie** (autoportrait contrôlé) | plateforme, puis partenaire |
| **Adresse** | justificatif de moins de trois mois | plateforme |
| **Origine des fonds, patrimoine** | déclaration ; justificatifs **au-delà d'un seuil** [seuil INCONNU] | plateforme, puis partenaire |
| **Personne politiquement exposée, sanctions** | dépistage **à l'entrée**, puis **en continu** | plateforme **et** partenaire |
| **Résidence fiscale, nationalité** | déclaration pour l'échange d'informations fiscales [applicabilité dans la zone à vérifier] | partenaire |
| **Profil de l'investisseur** | connaissances, expérience, tolérance au risque, horizon ; **test de caractère approprié** même sans conseil | plateforme, rejoué par le partenaire |
| **Personne morale** | statuts, immatriculation, **bénéficiaires effectifs**, représentants et pouvoirs | plateforme, puis partenaire |
| **Compte de retrait** | **au nom du client** seulement | plateforme et partenaire |
| **Consentement** | partage des données avec le partenaire **nommé** ; conditions ; convention | client, journalisé |

**Le contrôle du partenaire (KYB)** [PROPOSÉ]. Il vaut pour **Purpose Capital comme pour un gestionnaire agréé** : la même fiche (§ 2), les mêmes pièces.

| Contrainte | Contenu | Fait par |
|---|---|---|
| **Agrément** | autorité, numéro, **périmètre exact** (réception-transmission d'ordres, gestion, conservation), date, validité | plateforme, **à la source**, alerte avant échéance |
| **Dirigeants et bénéficiaires effectifs** | honorabilité, sanctions, personnes exposées | plateforme et conformité |
| **Compte d'opérations** | **accord du partenaire** sur le compte cantonné auquel il sera associé (titulaire, banque, RIB **validé par un second canal**) | plateforme |
| **Personnes habilitées** | logins nominatifs, **deux facteurs**, **double validation** (§ 3) | plateforme |
| **Chaîne de règlement** | dépositaire, teneur de compte, sociétés de gestion servies [INCONNU] | plateforme, par questionnaire |
| **Diligence** | gouvernance, continuité d'activité, sécurité (attestation), incidents | plateforme, **chaque année** |
| **Convention** | **devoirs envers le client** (meilleure exécution, plaintes, conservation séparée), **accès de dernier recours**, **réversibilité**, confidentialité, délai de réponse au KYC | direction |
| **Règle d'allocation et registre** | politique d'agrégation publiée avant l'ordre ; **registre** qui dit quelle part appartient à quel client | partenaire, contrôlé à l'entrée |

**Purpose Capital ou un gestionnaire agréé : ce qui diffère** [PROPOSÉ]

| Sujet | Purpose Capital | Gestionnaire agréé partenaire |
|---|---|---|
| Fiche et KYB | **à faire aussi** : aucun droit acquis | idem |
| Agrément à vérifier | société de bourse (**réception-transmission d'ordres**) ; licence de gestion déclarée, sans objet ici | **périmètre précis** : doit couvrir la réception d'ordres et la souscription de fonds pour compte de clients |
| Conflit d'intérêts | **à déclarer si la plateforme et Purpose sont liées** ; ouverture à d'autres partenaires aux mêmes conditions (PO-61) | à déclarer si un lien existe |
| Interface | même **interface standard** pour les deux | idem |

**Plusieurs fonds, plusieurs gestionnaires**

Le client passe **des ordres de placement dans plusieurs fonds, auprès de plusieurs gestionnaires**. Le partenaire est **le même** : c'est lui qui souscrit auprès de chaque société de gestion. Deux conséquences : **un ordre du client donne autant de lignes que de fonds**, et **le partenaire agrège** les ordres de tous ses clients par fonds et par date de valeur.

![Un client place des ordres dans plusieurs fonds auprès de plusieurs gestionnaires](schemas/fonds-ordres.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Client | choisit trois fonds de deux gestionnaires, un **montant par fonds**, et signe |
| 2 | Plateforme | contrôle : KYC à jour, profil, plafond ; **le prix n'est pas connu** (valeur liquidative du jour de valeur) |
| 3 | Client | **verse le total** sur le **compte d'opérations cantonné** (même RIB), **jamais** sur un compte de la plateforme |
| 4 | Intermédiaire agréé | **voit** les fonds sur le compte auquel il est associé et les **affecte** au client |
| 5 | Plateforme | **éclate** l'ordre en trois lignes, une par fonds, et les transmet |
| 6 | Intermédiaire agréé | **agrège** par fonds et par date de valeur ; règle d'allocation publiée |
| 7 | Sociétés de gestion | reçoivent la **souscription en bloc** et calculent la valeur liquidative |
| 8 | Intermédiaire agréé | reçoit les parts confirmées, **rapproche**, les **répartit** entre clients (registre) |
| 9 | Plateforme | met à jour la position du client **fonds par fonds** ; avis d'opéré |
| 10 | Client | voit **trois positions et un seul relevé**, sans voir les autres clients |

> **Exemple fictif.** Mme Okemba place **300 000 FCFA** dans le fonds A (gestionnaire X), **200 000** dans le fonds B (gestionnaire Y) et **100 000** dans le fonds C (gestionnaire X) : **600 000 FCFA** en un virement sur son compte cantonné. Le partenaire regroupe ses trois lignes avec celles de ses autres clients : **la société X reçoit une souscription en bloc pour A et une pour C**, **la société Y une pour B**. Le nombre de parts est connu **après** la valeur liquidative du jour de valeur ; **le partenaire répartit ensuite** les parts entre ses clients. Mme Okemba lit **trois positions sur un relevé** ; **aucun gestionnaire ne reçoit une pièce d'identité** : il voit un **souscripteur unique, le partenaire**. Tous les noms et montants sont inventés.

**L'anonymat à l'égard des gestionnaires de fonds ultimes** : il **subsiste, mais seulement à ce niveau**. **Le partenaire connaît ses clients** (KYC, registre) et **la plateforme aussi** ; **le régulateur peut toujours remonter** jusqu'à chaque client.

**Changer de partenaire, et transporter l'encours** [PROPOSÉ]

| Étape | Ce qui se passe |
|---|---|
| 1. Contrat-cadre | un **modèle de contrat à champs** : le nom du partenaire, son agrément, son compte, ses conditions ; **chaque version est numérotée** et **chaque acceptation du client est conservée** avec la version et le partenaire |
| 2. Annonce | le client est **prévenu** du changement, avec le **préavis** [30 jours, repris de la règle des frais, à confirmer] et la raison |
| 3. Choix du client | **il accepte, refuse ou sort** : un changement silencieux de la contrepartie de son argent n'est pas admis dans la plupart des cadres |
| 4. Transfert | **de partenaire à partenaire** (portabilité des positions) quand la société de gestion l'accepte ; sinon rachat puis souscription, avec le coût et le délai **dits au client** |
| 5. Journal | auteur, date, avant et après, pour chaque client |

**Accès de dernier recours.** Si la plateforme disparaît ou est suspendue, **le client peut s'adresser directement au partenaire** pour récupérer ses avoirs ; le partenaire garde le **registre par client**. C'est la **contrepartie** du fait que toute instruction passe par la plateforme.

### E. Le partenaire privilégié du sondage

**Rôle.** Pousser une ligne avant l'annonce et lire la demande agrégée (`sondage-avant-seance.md`). **Identité exigée.** La fiche du § 2, plus **l'accréditation de sondeur** (PO-52). **Il ne voit jamais** les noms des clients, sans accord. Les logins et la double validation s'appliquent à **la composition et à la poussée** d'une ligne.

## 6. Qui voit quoi

| Information | A. Adjudication | B. Marché | C. Bancaire | D. Fonds | E. Sondage |
|---|---|---|---|---|---|
| Identité du client | **après consentement** | pour ses seuls ordres | comptes concernés | **le partenaire seul la connaît** ; la société de gestion voit un souscripteur unique | **jamais** (sans accord) |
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
6. **Pour les fonds** : contrat-cadre à champs versionné, signature en un parcours de deux textes, éclatement d'un ordre en lignes par fonds, rapprochement avec le partenaire, **accès de dernier recours**, transfert d'encours ; **le montage final attend la décision du propriétaire** (PO-60).

**Exigences correspondantes dans le cahier des charges** : EP-08 à EP-17 (section 6, après EP-06).

## 9. Questions bloquantes

| N° | Question | Point ouvert |
|---|---|---|
| 1 | **Le montage de contrat des fonds** : tripartite (option 1) ou mandat de la plateforme avec compte omnibus (point 7 du propriétaire) ? | **PO-60** |
| 2 | **Le statut de la plateforme** dans la zone (apporteur d'affaires, agent, mandataire) et **la licence de gestion de Purpose** : numéro, périmètre, date | **PO-57** |
| 3 | **Le lien entre la plateforme et Purpose Capital** ; conflit d'intérêts ; ouverture à d'autres partenaires aux mêmes conditions | **PO-61** |
| 4 | **Changer de partenaire** : préavis, droit de refus ou de sortie du client, portabilité des positions | **PO-62** |
| 5 | **L'accréditation** d'un partenaire : qui décide, sur quels critères, quelles pièces ; double validation pour toutes les sociétés ; second canal pour les RIB ; qui est le partenaire du marché boursier, avec quel dépositaire | **PO-58** |
| 6 | **La banque** : laquelle, quel compte cantonné, quel calendrier (EP-01) | cahier des charges 17 |
