# Le gré à gré particuliers : un service à part

> **Nom (DEC-154).** Ce service s'appelait « marché secondaire » ; il s'appelle désormais **« gré à gré particuliers »**, par le propriétaire (26 décembre 2026). Les fichiers gardent leur nom d'origine.
>
> **Annexe du dossier de transmission, rédigée le 26 décembre 2026.** Le propriétaire a décidé que **le gré à gré se fait en deux services** : un **gré à gré professionnel** (décrit dans `procedure-marche-secondaire.md`, où la plateforme met les parties en relation) et **un service dédié aux particuliers**, décrit ici. **Le parcours ci-dessous est celui que le propriétaire a décrit** [DÉCIDÉ, DEC-153] ; **les contrôles, les délais, les chiffres et les risques sont [PROPOSÉ]** ou [INCONNU].
>
> **Marques.** **[DÉCIDÉ]** dit par le propriétaire. **[PROPOSÉ]** proposition de l'auteur du dossier. **[INTERPRÉTÉ]** lecture de l'auteur. **[INCONNU]** réponse manquante, reprise en section 9. Rien ici ne tient lieu d'avis juridique. Rien de ce que la maison perçoit d'un partenaire n'y est écrit.

Retour à l'[index](../README.md). Le service existant, entre professionnels, est dans [`procedure-marche-secondaire.md`](procedure-marche-secondaire.md).

## 1. Ce que le propriétaire a décidé

1. **Pour les particuliers, passer un ordre de vente requiert l'approbation de la plateforme.** Toute annonce de vente passe par **une procédure de validation de la plateforme et de son partenaire**.
2. **Le client dépose le titre dans un compte titres dédié**, pour validation et pour s'assurer que le titre est bien disponible à la vente.
3. **L'annonce est ensuite publiée sur la plateforme.**
4. **Acheteur et vendeur peuvent alors discuter anonymement sur la plateforme** et **s'accorder sur le prix et la quantité**.
5. **L'échange d'argent contre titre est opéré par le partenaire.**
6. Ce service **concerne principalement les particuliers**, **les professionnels peuvent s'y mêler**. **Les professionnels ont leur propre plateforme** (le gré à gré professionnel), **où la plateforme met en relation**.

![Gré à gré particuliers : vente validée, titre mis de côté, échange par le partenaire](schemas/marche-secondaire-particuliers.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Client vendeur | **demande à vendre** un titre : quantité, prix souhaité |
| 2 | Plateforme | **valide la demande** : dossier, titre, prix au regard du cours de repère [délai proposé : un jour ouvré] |
| 3 | Intermédiaire agréé | **reçoit ou bloque le titre** sur le **compte titres dédié** ; **confirme qu'il est disponible** |
| 4 | Plateforme | **publie l'annonce validée**, **sans le nom du vendeur** |
| 5 | Client acheteur | **consulte** l'annonce ; **ouvre la discussion anonyme** |
| 6 | Client vendeur et acheteur | **discutent** ; **s'accordent sur le prix et la quantité** ; chacun **confirme** |
| 7 | Plateforme | **fige l'accord** ; **les deux le signent par leur code** [48 h] |
| 8 | Intermédiaire agréé | **bloque les fonds de l'acheteur** ; **livre les titres par une écriture interne** |
| 9 | Plateforme | **avis d'opéré aux deux** ; positions à jour |

## 2. Ce qui rend ce service différent du marché professionnel

| Sujet | Marché professionnel | Marché des particuliers |
|---|---|---|
| Qui | sociétés de bourse **inscrites comme professionnelles** (KYC, agrément) | **particuliers**, professionnels admis |
| Mise en vente | l'annonce est publiée tout de suite, **modérée après** | **validée avant**, par la plateforme **et** son partenaire |
| Titre | **détenu chez son teneur de compte**, vérifié à la modération | **mis de côté dans un compte titres dédié** avant la publication |
| Contact | **direct** entre les parties (DEC-147) | **messagerie anonyme** dans la plateforme |
| Règlement | entre **deux teneurs de compte** possibles | **entre deux comptes du même partenaire** : une **écriture interne** [INTERPRÉTÉ : partenaire unique par service, DEC-151] |
| Protection | peu | **adéquation, écart au repère, avis sur la liquidité** [PROPOSÉ] |

**Ce que cela simplifie** : le vendeur et l'acheteur ont leurs comptes **chez le même partenaire** ; la livraison contre paiement est **une écriture interne**, sans délai ni risque de règlement entre deux établissements.

## 3. La validation de l'annonce [PROPOSÉ]

| Contrôle | Contenu | Fait par |
|---|---|---|
| Dossier du vendeur | KYC à jour, **compte titres du service ouvert** (DEC-150, DEC-151), pièces non expirées | plateforme, partenaire |
| Le titre | identité (OTA, BTA, ISIN), **échéance non dépassée**, nominal | plateforme |
| **Disponibilité** | **le titre est dans le compte dédié, libre de toute charge** (nantissement, blocage) | **partenaire** |
| Origine | le vendeur **n'a pas reçu le titre par un transfert suspect** (alerte sur dépôt puis vente immédiate) | partenaire |
| Prix | dans l'**écart au repère** (10 % par défaut) ; **hors écart, motif demandé** | plateforme |
| Quantité | **multiple de la valeur nominale**, **minimum de fractionnement** | plateforme |
| Sanctions, personnes exposées | dépistage | plateforme et partenaire |

**La validation n'est pas un conseil.** Le texte de l'annonce dit **« titre vérifié : disponible »** et **jamais « bon prix »** ; il garde la mise en garde sur la liquidité (ETALON § 10, rassurer sans rien retirer).

## 4. Le compte titres dédié : trois façons de le faire [PROPOSÉ]

| Option | Ce que fait le vendeur | Avantage | Limite |
|---|---|---|---|
| **A. Dépôt** | **transfère** le titre de son teneur de compte actuel vers le compte dédié chez le partenaire | **certitude totale** : le titre est là | **délai** et **frais de transfert** ; **titre immobilisé** même sans acheteur |
| **B. Blocage chez le teneur d'origine** | **bloque** le titre chez son teneur, qui **confirme** au partenaire | pas de transfert ; **rapide** | **dépend de la coopération des teneurs de compte** [INCONNU] |
| **C. Titre déjà au compte** | le titre a été **acheté sur la plateforme** (compte du partenaire) | **aucune démarche** ; **vente immédiate** | **ne couvre pas** les titres achetés ailleurs |

**Recommandation** [PROPOSÉ] : **C** pour les titres déjà chez le partenaire, **A** pour les autres en version 1, **B** quand un teneur l'accepte. **Dans tous les cas** : **un titre mis de côté ne peut plus être vendu ailleurs** ; si l'annonce est retirée ou expire, **le titre est libéré** ou **rendu** à la demande du client.

## 5. La messagerie anonyme [PROPOSÉ]

**Ce qui est vrai** : la discussion entre vendeur et acheteur **est une négociation** ; **elle engage** quand les deux confirment un accord signé.

| Règle | Contenu |
|---|---|
| **Pseudonymes** | **un nom d'affichage par annonce**, jamais le nom du client |
| **Aucune coordonnée** | numéros, adresses, liens **filtrés** ; tentative signalée |
| **Conservation** | **tous les messages sont conservés** (preuve en cas de litige, exigence de traçabilité) |
| **Signalement** | un bouton **signaler** ; la plateforme peut **suspendre** la discussion |
| **Cadence** | limite de messages par jour, contre l'**insistance** |
| **Accord** | **un message ne vaut jamais accord** : l'accord est **figé par la plateforme** (prix, quantité, date) et **signé par code** |
| **Information** | le client est **prévenu** que **les échanges sont conservés** |

**Ce que je conteste** : **« s'accorder sur le prix par discussion libre »** entre deux particuliers **sans repère** est le **risque principal du service** (prix de gré à gré, asymétrie d'information, manipulation). **Atténuations proposées** : **cours de repère affiché** à côté de l'annonce, **écart au repère** contrôlé à l'accord, **avertissement** si le prix s'en éloigne, **limite de montant par client** [seuil INCONNU].

## 6. L'échange [PROPOSÉ]

- **Fonds de l'acheteur** : arrivés sur le **compte d'opérations cantonné** (même RIB, DEC-148) et **bloqués** à la signature.
- **Livraison contre paiement** : le partenaire **débite l'acheteur, crédite le vendeur, transfère les titres** du compte dédié du vendeur au compte de l'acheteur, **en une opération**.
- **Vente partielle** : le **reliquat reste publié** (ou est libéré si sous le minimum).
- **Échec** : **fonds insuffisants** à l'échéance : **accord annulé**, **titres restitués**, **le client le sait**.
- **Frais** : **une ligne par client** ; ce que la maison perçoit n'est écrit nulle part ici.

## 7. Les opérations de ce service

| Opération | Détail |
|---|---|
| **Ouverture** | compte titres du service ouvert chez le partenaire (jusqu'à 5 jours ouvrés, DEC-151) ; **catégorie « particulier »** attestée |
| **Demande de vente** | formulaire ; **état « en validation »** ; refus **motivé** |
| **Validation** | liste de contrôle, **délai** affiché ; **plateforme et partenaire** |
| **Mise de côté** | dépôt ou blocage ; **état « titre disponible »** |
| **Publication** | annonce anonyme ; **retrait possible** tant qu'il n'y a pas d'accord |
| **Consultation** | liste avec **cours de repère**, **âge du cours**, **quantité disponible** |
| **Discussion** | messagerie anonyme (section 5) |
| **Accord** | figé, signé par code, **48 h** pour le second signataire |
| **Règlement** | écriture interne (section 6) |
| **Avis** | avis d'opéré aux deux |
| **Litige** | réclamation ; messages et accord conservés |
| **Veille** | **repérage des abus** : annonce répétée à prix aberrant, achat-revente rapide entre mêmes comptes |
| **Reporting** | volumes, délais de validation, refus, litiges |

## 8. Exemple fictif

> **Exemple fictif.** Mme Mbemba détient **3 OTA** de **1 000 000 FCFA** de nominal, déposés chez son banquier. Elle demande à vendre **2** à **99,0 %** du nominal. La plateforme vérifie son dossier et le prix (le repère est **99,3 %**, l'écart est faible). Elle **bloque** les titres chez son teneur de compte, qui le **confirme** ; l'annonce paraît « **2 OTA, 99,0 %** ». M. Ondongo la consulte, discute et obtient **99,0 %** pour **1 OTA** (**990 000 FCFA**). Ils **signent** ; le partenaire bloque ses fonds, **livre 1 OTA par écriture interne**, et l'annonce affiche **1 OTA** restant. Tous les noms et montants sont inventés.

## 8 bis. L'information et la séance de croisement [DÉCIDÉ, DEC-155]

> **Décision du propriétaire, 26 décembre 2026** : **retenir A (information seule) et C (croisement automatique)**, **sans suggestion** (pas de B), et **faire de même chez les professionnels**. L'idée de départ était : *« une approche plus technologique d'appareillage entre vendeur et acheteur, avec des supports informatifs aux deux sur les quantités et prix expérimentés »*.

**Ce que l'on garde de la discussion** : **mêmes repères pour tous** ; **jamais de consigne individuelle** ; **le cours de repère officiel reste l'ancre** (BVMAC, adjudications) ; **peu d'échanges, rien d'affiché** ; **un nombre d'observations toujours écrit**.

**La séance de croisement** [DÉCIDÉ pour le principe, DEC-155 ; le détail est [PROPOSÉ]]

![Séance de croisement : un prix unique, des ordres réservés, un règlement par le partenaire](schemas/croisement.svg)

| Règle | Contenu proposé |
|---|---|
| **Les ordres** | **achat** (quantité, **prix maximum**) ou **vente** (quantité, **prix minimum**) sur un titre ; **le titre ou les fonds sont réservés** au dépôt de l'ordre |
| **La séance** | **à heure fixe** [fréquence INCONNUE : quotidienne ou hebdomadaire, PO-81] ; **annulation ou révision permises jusqu'à l'heure limite** |
| **Le prix** | **un seul prix** : celui qui **échange le plus de titres** ; à égalité, **le plus proche du cours de repère** ; **dans une bande autour du repère** (écart de 10 % par défaut, PO-81) |
| **La répartition** | **au prorata** au prix unique, **arrondie au multiple de la valeur nominale** ; **le reste est reconduit à la séance suivante ou libéré**, au choix de l'ordre |
| **L'information avant la séance (A)** | **un prix indicatif et un volume**, **sans noms** ; **affichés seulement s'il y a au moins trois ordres** de part et d'autre [seuil à fixer] |
| **L'information après la séance (A)** | **prix, volume, date** de chaque séance : ce sont **les repères observés** ; **seuil de cinq séances** avant tout calcul de médiane |
| **Le règlement** | **écritures internes** chez le partenaire (même partenaire pour les deux côtés, DEC-151) |
| **Les garde-fous** | **ordres toujours couverts** (anti faux intérêts) ; **plafond par client** ; **détection des ordres répétés et annulés** ; **détection de l'achat-revente entre comptes liés** (même ayant droit) |
| **Aucune suggestion** | **pas de signal « une annonce compatible existe »**, **pas de consigne personnalisée** (DEC-155) |

**Ce que cela change dans la qualification** : **un moteur qui croise des ordres à un prix unique est un marché organisé**. **Le design est décidé ; la mise en service reste soumise à l'avis sur la qualification et sur l'agrément éventuel** (PO-76). **Je maintiens ce point comme condition de mise en service**, pas comme obstacle à la conception.

**Ce que devient la discussion** : la messagerie anonyme (section 5) **reste** pour **poser des questions sur l'annonce** ; **le prix se fait par la séance** [INTERPRÉTÉ]. **Les deux modes peuvent-ils coexister** (accord par discussion **ou** séance) ? [PO-81].

**Ce que cela ajoute aux opérations** : un **carnet d'ordres** par titre ; une **séance planifiée** (tâche planifiée avec heure limite, croisement, écritures) ; un **calcul des repères** ; **deux écrans** (ordre ; prix indicatif) ; une **surveillance** ; un **texte** d'avertissement ; voir EM-16.

## 9. Questions bloquantes

| N° | Question | Point ouvert |
|---|---|---|
| 9.1 | **Qualification.** Une annonce **validée par la plateforme**, avec **messagerie** et **règlement par un partenaire**, est-elle l'exploitation d'un **système de négociation** ? Faut-il l'avis de la COSUMAF **avant d'ouvrir aux particuliers** ? | **PO-76** |
| 9.2 | **Le compte dédié** : dépôt, blocage chez le teneur d'origine, ou titre déjà au compte ? Quels frais et quels délais de transfert ? | **PO-77** |
| 9.3 | **La messagerie** : conservation, filtrage, signalement, responsabilité de la plateforme ; **le prix libre** sans repère | **PO-78** |
| 9.4 | **Les professionnels dans ce service** : identité visible ? étiquette ? **peuvent-ils voir les annonces des particuliers et l'inverse** ? | **PO-79** |
| 9.5 | **La catégorie « particulier »** : comment est-elle attestée ? Quel plafond par client ? | **PO-79** |
| 9.6 | **Les particuliers peuvent-ils aussi acheter** les annonces des professionnels du premier marché ? | **PO-79** |
| 9.7 | **La séance de croisement** : fréquence, règle de prix, bande, répartition, **coexistence avec la discussion** ; **qualification et agrément du moteur de croisement** | **PO-81**, **PO-76** |
