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

## 8 bis. L'appariement assisté : l'informatique aide les deux parties à réviser leur position [PROPOSÉ]

> **Idée du propriétaire, 26 décembre 2026** : *« peut-être rajouter, à la possibilité de discussion, une approche plus technologique d'appareillage entre vendeur et acheteur, avec des supports informatifs aux deux sur les quantités et prix expérimentés pour les guider dans leur décision de révision de leur position initiale. »* **Ce n'est pas encore une décision** : je la décris, je la challenge, et je propose une forme.

**Ce que cela pourrait être** : à côté de la discussion, la plateforme **rapproche** les annonces et les **intérêts d'achat**, et **montre aux deux parties des repères chiffrés** (prix et quantités **réellement observés**) pour qu'elles **révisent leur prix ou leur quantité** si elles le souhaitent.

| Brique | Contenu | Pour qui |
|---|---|---|
| **Intérêt d'achat** | l'acheteur **déclare** « je prendrais jusqu'à Q à un prix P au plus » (même geste que le sondage, **sans engager**) | acheteur |
| **Suggestion de rapprochement** | la plateforme **signale** « une annonce compatible existe » (prix, quantité), **sans noms** | les deux |
| **Repères observés** | **derniers échanges** du même titre : **prix médian, fourchette, quantités, délai moyen de vente**, avec **le nombre d'observations** | les deux |
| **Profondeur anonyme** | « **3 intérêts d'achat à 98,8 % ou plus**, quantité totale 4 titres » | vendeur |
| **Profondeur de l'offre** | « **2 annonces entre 99,0 % et 99,4 %** » | acheteur |
| **Geste de révision** | **réviser mon prix ou ma quantité** ; **l'historique des révisions** reste visible **à la plateforme** | les deux |

**Trois niveaux possibles**

| Niveau | Ce que fait l'informatique | Qualification |
|---|---|---|
| **A. Information seule** | affiche des **repères observés** ; rien n'est suggéré | **la plus sûre** : c'est de l'information |
| **B. Suggestions non contraignantes** | **signale les annonces et intérêts compatibles** ; **chacun décide**, la discussion s'ouvre si les deux le veulent | **intermédiaire** : proche d'un tableau d'annonces |
| **C. Appariement automatique** | **croise** les intérêts à **un prix unique** à heure fixe (enchère de croisement) | **le plus lourd** : c'est la définition d'un **système de négociation multilatéral** |

**Ce que je conteste**

1. **Information ou conseil.** Dire « **baissez à 98,8 %** » est **un conseil personnalisé** (régulé). Dire « **les 5 derniers échanges : 98,7 à 99,1 %** » est de l'**information**. **Règle proposée** : **mêmes repères pour tous**, **jamais une consigne individuelle** ; **fourchettes**, jamais une cible ; ton calme (ETALON § 10).
2. **Peu de données.** Avec **peu d'échanges**, une médiane **trompe**. **Seuil proposé** : **ne rien afficher sous 5 échanges** (ou 3 contreparties distinctes) et **toujours écrire « n observations » et la date** ; sinon **« pas assez d'échanges »**. Cela **protège aussi l'anonymat** : une statistique sur deux échanges **désigne** les parties.
3. **Manipulation.** Un **faux intérêt d'achat** (jamais honoré) **tire les prix** ; un vendeur qui voit une forte demande **retient son titre**. **Garde-fous** : **un intérêt d'achat est adossé à une provision réservée** (ou limité en nombre et en durée), **surveillance** des intérêts jamais suivis, **plafond par client**.
4. **Le repère reste externe.** Si le repère est **calculé sur ses propres échanges**, il **s'auto-entretient** (circularité). **Le cours de repère officiel (BVMAC, adjudications) reste l'ancre** ; les **prix observés** s'y **ajoutent**.
5. **L'appariement automatique change la nature du service.** Une annonce avec chat est **un tableau d'annonces**. **Un moteur qui croise les intérêts** est **un marché organisé** : la qualification (PO-76) **s'alourdit** et **peut exiger un agrément**. **Je recommande A et B en version 1** ; **C seulement après avis juridique**.
6. **Symétrie des informations.** **Mêmes repères pour le vendeur, l'acheteur, le particulier et le professionnel** : sinon **le mieux informé gagne**.

**Recommandation** [PROPOSÉ] : **A + B**, **non contraignant**, avec le seuil de cinq échanges, **sans consigne personnalisée**, **repère officiel conservé comme ancre**. C'est cohérent avec **la pratique occidentale** : le particulier **voit des prix observés et des cotations affichées** ; le **croisement automatique** est réservé aux **places réglementées**.

**Ce que cela ajoute aux opérations** : un **registre des intérêts d'achat**, un **calcul des repères** (tâche planifiée), **deux écrans** (repères sur l'annonce, repères dans la discussion), un **geste de révision**, une **surveillance des abus** (faux intérêts, aller-retours) et **un texte** d'avertissement ; voir EM-16.

## 9. Questions bloquantes

| N° | Question | Point ouvert |
|---|---|---|
| 9.1 | **Qualification.** Une annonce **validée par la plateforme**, avec **messagerie** et **règlement par un partenaire**, est-elle l'exploitation d'un **système de négociation** ? Faut-il l'avis de la COSUMAF **avant d'ouvrir aux particuliers** ? | **PO-76** |
| 9.2 | **Le compte dédié** : dépôt, blocage chez le teneur d'origine, ou titre déjà au compte ? Quels frais et quels délais de transfert ? | **PO-77** |
| 9.3 | **La messagerie** : conservation, filtrage, signalement, responsabilité de la plateforme ; **le prix libre** sans repère | **PO-78** |
| 9.4 | **Les professionnels dans ce service** : identité visible ? étiquette ? **peuvent-ils voir les annonces des particuliers et l'inverse** ? | **PO-79** |
| 9.5 | **La catégorie « particulier »** : comment est-elle attestée ? Quel plafond par client ? | **PO-79** |
| 9.6 | **Les particuliers peuvent-ils aussi acheter** les annonces des professionnels du premier marché ? | **PO-79** |
| 9.7 | **L'appariement assisté** : information seule, suggestions non contraignantes, ou croisement automatique ? seuil d'observations ; garde-fous contre les faux intérêts ; incidence sur la qualification | **PO-80** |
