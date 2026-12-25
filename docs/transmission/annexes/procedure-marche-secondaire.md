# Le gré à gré professionnel : la procédure cible d'un échange entre deux clients

> **Nom (DEC-154).** Ce service s'appelait « marché secondaire » ; il s'appelle désormais **« gré à gré professionnel »**, par le propriétaire (26 décembre 2026). Les fichiers gardent leur nom d'origine.
>
> **Annexe du dossier de transmission, rédigée le 26 décembre 2026.** Elle décrit **la procédure cible** de la place de marché de gré à gré, où **un client vend à un autre client** un titre du Trésor. Le propriétaire a dit que **le gré à gré est le seul service qui permet un contact direct entre les parties** et que la plateforme y **facilite la communication** entre acheteur et vendeur (DEC-147). **Tout le reste est [PROPOSÉ]** ou décrit le prototype.
>
> **Marques.** **[DÉCIDÉ]** dit par le propriétaire. **[IMPLÉMENTÉ]** présent dans le prototype. **[PARTIEL]** en partie. **[PROPOSÉ]** proposition de l'auteur du dossier. **[INCONNU]** réponse manquante, reprise en section 8. Rien ici ne tient lieu d'avis juridique.

> **Mise à jour du 26 décembre 2026 (DEC-153).** Cette annexe décrit le **gré à gré professionnel**. **Les particuliers ont un service à part**, décrit dans [`procedure-marche-secondaire-particuliers.md`](procedure-marche-secondaire-particuliers.md). Les **sociétés de bourse s'enregistrent comme professionnelles** auprès de la plateforme (section 2 bis).

Retour à l'[index](../README.md). Le détail du code est dans [Transactions](../existant/services-4-transactions.md), section 7 (fiches T-24 à T-26) ; la recette dans [la recette des transactions](../recette/transactions.md), fiches RC-T-24 à RC-T-26.

## 1. En une page

**Aujourd'hui** [IMPLÉMENTÉ, PARTIEL] : une annonce **anonyme**, une négociation **par tours** (dix au plus ; chaque prix engage 48 h), un **accord de principe** de 72 h, un **contrat d'échange** signé par les deux, puis **blocage et règlement saisis par le desk**. L'application **ne déplace aucun titre ni argent** (T-26).

**Cible** [PROPOSÉ] : même parcours, avec trois changements voulus par le propriétaire ou imposés par DEC-147 et DEC-148 : **les parties peuvent se parler** ; **le règlement passe par l'intermédiaire agréé** et le **compte d'opérations cantonné** ; **le client lit une seule ligne de frais**.

![Gré à gré professionnel : les parties se parlent, l'intermédiaire règle la livraison contre paiement](schemas/marche-secondaire.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Client vendeur | dépose une annonce : titre, taux, échéance, nominal, prix ; **elle est anonyme** |
| 2 | Plateforme | **publie tout de suite**, modère **après coup**, **vérifie la détention** auprès du teneur de compte |
| 3 | Client acheteur | propose un prix et une quantité |
| 4 | Client vendeur | **accepte, décline ou contre-propose** (dix tours au plus ; chaque prix engage son auteur **48 h**) |
| 5 | Plateforme | **accord de principe** (72 h) ; **met les parties en contact** [à décider : quand les identités se révèlent, 8.1] |
| 6 | Client acheteur (et vendeur) | lit le **contrat d'échange**, frais convenus ; **le signe par son code** |
| 7 | Intermédiaire agréé | **bloque** les titres du vendeur et les fonds de l'acheteur (compte d'opérations cantonné) |
| 8 | Intermédiaire agréé | **livre les titres contre paiement** ; confirme |
| 9 | Plateforme | positions à jour ; **avis d'opéré aux deux parties** |

## 2. Les acteurs [PROPOSÉ]

| Acteur | Rôle | Ce qu'il détient |
|---|---|---|
| **Vendeur, acheteur** | clients de la plateforme | leurs dossiers (KYC complet) |
| **Plateforme** | **facilite** : publie, modère, met en relation, fait signer, informe | **ni fonds ni titres** |
| **Intermédiaire agréé** | **règle** : blocage, livraison contre paiement, registre | accès au compte d'opérations ; registre par client |
| **Teneur de compte** | bloque et livre les titres | les titres du vendeur, puis de l'acheteur |
| **Banque** | compte d'opérations cantonné | l'argent, en compte cantonné |
| **Arrangeur** | aujourd'hui Purpose Capital, qui **fixe les frais de chaque partie dans une fourchette** | rien du client |

## 2 bis. L'inscription des professionnels [DÉCIDÉ, DEC-153]

**Règle** (propos du propriétaire). Sur le gré à gré professionnel, **les sociétés de bourse s'enregistrent comme professionnelles auprès de la plateforme**, avec **leur KYC, leur agrément et toutes les informations nécessaires**. Le contenu est celui de la **fiche d'identité commune** de `partenaires.md` (§ 2) : agrément vérifié à la source, bénéficiaires effectifs, personnes habilitées avec logins nominatifs et double validation, compte de règlement validé par un second canal.

**Ce qui reste à trancher** (PO-79) : **les clients des sociétés de bourse** peuvent-ils être publiés **sous la bannière de la société** ? **Un professionnel peut-il vendre ou acheter pour son compte propre** et pour ses clients ? **Comment se distingue-t-il** d'un particulier qui entrerait sur ce marché ?

## 3. Le contact direct : ce qui est décidé et ce qui ne l'est pas

**Décidé** [DÉCIDÉ, DEC-147] : le gré à gré est **le seul service où les parties se parlent** ; la plateforme **facilite la communication**.

**Ce que dit le prototype** [IMPLÉMENTÉ] : **l'anonymat des parties est préservé** pendant toute la négociation (T-25). **La décision du propriétaire contredit cela**, ou le déplace : à quel moment les parties se connaissent-elles ?

| Option | Ce que les parties voient | Conséquence |
|---|---|---|
| A. À l'accord de principe | noms et coordonnées après **acceptation** | le plus **simple** ; le risque est qu'elles **contournent** la plateforme et ses frais |
| B. À la signature | identités dans le **contrat d'échange** seulement | l'anonymat tient presque jusqu'au bout ; peu de « contact direct » |
| C. Messagerie dans la plateforme | **échange de messages sans coordonnées**, à tout moment | contact réel, **plateforme au courant**, traçable ; les noms restent cachés tant que le contrat n'est pas signé |

**Recommandation** [PROPOSÉ] : **C**, puis **A** à la signature. Un contact direct **sans messagerie** fait sortir la transaction de la plateforme ; **les standards occidentaux** des places de gré à gré gardent la communication dans leur système et ne livrent les noms qu'à l'exécution.

## 4. L'argent et les titres [PROPOSÉ]

- **Blocage** : au contrat signé, les **titres du vendeur** sont bloqués chez le teneur de compte et les **fonds de l'acheteur** sont versés sur le **compte d'opérations cantonné** (même RIB, DEC-148).
- **Règlement** : **livraison contre paiement** à la date de valeur, **par l'intermédiaire** ; si un côté manque : **échec** et **restitution**.
- **Séquestre** : le prototype l'a **éteint par défaut** ; il devient **le compte d'opérations** [INTERPRÉTÉ].
- **Frais** : **une ligne par partie**, convenue dans une fourchette (`fraisPermis`) ; ce que la maison perçoit n'est écrit nulle part ici.

## 4 bis. L'information et la séance de croisement [DÉCIDÉ, DEC-155]

**Décision du propriétaire** : **faire de même chez les professionnels** : **information (A) et croisement automatique (C), sans suggestion**. La mécanique est celle de la section 8 bis de [`procedure-marche-secondaire-particuliers.md`](procedure-marche-secondaire-particuliers.md) ; **la séance des professionnels est distincte** de celle des particuliers [INTERPRÉTÉ].

| Différence | Gré à gré professionnel |
|---|---|
| **Qui dépose un ordre** | **la société de bourse inscrite**, pour son compte ou celui de ses clients (PO-79) |
| **Contact direct** | **maintenu** (DEC-147) **en plus** de la séance : **deux voies**, l'accord direct **ou** la séance [PO-81] |
| **Seuils** | **tailles plus grandes**, **facial minimum** (1 000 000 FCFA par défaut) ; **seuil d'affichage de l'indicatif** à fixer |
| **Règlement** | par l'intermédiaire, **entre teneurs de compte** si besoin (PO-72) |

## 5. Les contrôles [PROPOSÉ]

| Contrôle | Contenu | Fait par |
|---|---|---|
| Détention | **vérifiée avant la publication**, non après (aujourd'hui : à la modération) | plateforme, teneur de compte |
| Dossier | KYC des **deux** parties ; **un client sans dossier approuvé** peut aujourd'hui déposer : à revoir | plateforme, puis intermédiaire |
| Écart au repère | le prix reste dans un écart (10 % par défaut) du cours de repère | plateforme |
| Facial minimum | 1 000 000 FCFA par défaut | plateforme |
| Compte propre du desk | **mode test à retirer** (`PLACE_DESK_COMPTE_PROPRE`) | plateforme |

## 6. Exemple fictif

> **Exemple fictif.** Mme Bikouta vend **5 000 000 FCFA** nominal d'un OTA ; elle fixe **99,2 %**. M. Ondongo propose **98,9 %** ; elle contre-propose **99,0 %** ; il accepte : **accord de principe**, valable 72 h. La messagerie s'ouvre ; les noms restent cachés. Ils signent le contrat ; **les titres** de Mme Bikouta sont bloqués chez son teneur de compte, **4 950 000 FCFA** de M. Ondongo arrivent sur le compte d'opérations. À la date de valeur, l'intermédiaire livre contre paiement. Chacun reçoit son avis d'opéré avec **sa ligne de frais**. Tous les noms et montants sont inventés.

## 7. Ce que cela change dans le dossier

| Où | Changement |
|---|---|
| T-24 à T-26 | « qui exécute » : l'intermédiaire règle ; l'application ne déplace encore rien |
| Cahier des charges | EM-13 ajouté (gré à gré) ; EP-15 (un partenaire par service, sauf contact direct) |
| Rail | la procédure « Gré à gré » pointe ici en premier |

## 8. Questions bloquantes

| N° | Question | Point ouvert |
|---|---|---|
| 8.1 | **Quand les parties se connaissent-elles** ? option A, B ou C (section 3) | **PO-71** |
| 8.2 | **Qui règle** : l'**intermédiaire agréé** du compte d'opérations, ou un **teneur de compte** de chaque partie ? | **PO-72** |
| 8.3 | **Le statut de l'arrangeur** qui fixe les frais, reçoit ou immobilise des fonds : exploitation d'un système de négociation ? (T-26, conformité) | **PO-57**, **PO-72** |
| 8.4 | **La valeur de l'accord de principe** (72 h) et de l'engagement de prix (48 h) ; texte du juriste du bloc 5 du contrat | **PO-72** |
| 8.5 | **La détention avant publication** : possible avec les teneurs de compte ? | **PO-72** |
