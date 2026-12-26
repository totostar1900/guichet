# L'architecture des services : cinq services principaux, des fonctionnalités autour

> **Annexe du dossier de transmission, rédigée le 26 décembre 2026.** Le propriétaire a fixé la structure (DEC-156) : **cinq services principaux**, et **des fonctionnalités qui se greffent autour**. **La structure est [DÉCIDÉE]** ; **les descriptifs, points importants et points d'attention sont [PROPOSÉS]** par l'auteur du dossier, et plusieurs sont des hypothèses non vérifiées (PO-82). Rien n'est écrit ici de ce que la maison perçoit d'un partenaire.

Retour à l'[index](../README.md).

## 1. Les cinq services principaux [DÉCIDÉ, DEC-156]

Chacun a **un partenaire unique** (DEC-147, DEC-151) et **un compte ouvert au premier ordre** (DEC-150).

| Service | Descriptif bref | Points importants | Points d'attention |
|---|---|---|---|
| **Marché boursier** | Le client achète et vend des titres cotés à la BVMAC. | - Purpose (ou un autre partenaire agréé) exécute au nom du client<br>- La plateforme est apporteur d'affaires (DEC-149)<br>- Titres inscrits au nom du client | - Le partenaire peut refuser sans recours<br>- Qui tient le compte titres (PO-73)<br>- Marché peu échangé : un cours ancien se lit comme « pas d'échange » |
| **Accès aux fonds (FCP)** | Le client souscrit et rachète des parts de fonds de plusieurs sociétés de gestion. | - Option 1 tripartite : CGU de la plateforme et convention de compte du partenaire (DEC-146)<br>- KYC et KYB<br>- Plusieurs fonds, plusieurs gestionnaires | - Valeur liquidative à date fixe, pas de prix immédiat<br>- Délais de rachat<br>- Un seul « Frais » lu par le client, jamais la décomposition |
| **Adjudications** | Le client participe aux émissions du Trésor (BTA, OTA). | - Prises fermes seulement (DEC-140)<br>- Intermédiaire agréé en omnibus<br>- Titres livrés en deux temps (DEC-147) | - Dates imposées par le Trésor<br>- Ordre servi en tout ou partie<br>- Détention des titres à vérifier avant la publication |
| **Gré à gré professionnel** | Les sociétés de bourse inscrites se mettent en relation et croisent leurs ordres. | - Inscription : KYC, agrément, personnes habilitées (DEC-153)<br>- Contact direct maintenu<br>- Séance de croisement à prix unique (DEC-155) | - Qualification du moteur de croisement (PO-76)<br>- Clients des sociétés sous leur bannière (PO-79)<br>- Règlement entre teneurs de compte (PO-72) |
| **Gré à gré particuliers** | Un particulier vend un titre à un autre, par annonce validée et séance de croisement. | - Vente validée par la plateforme et le partenaire<br>- Titre mis de côté dans un compte dédié<br>- Règlement par écriture interne chez le partenaire | - Compte dédié : dépôt, blocage ou titre déjà au compte (PO-77)<br>- Messagerie anonyme conservée (PO-78)<br>- Protection : cours de repère, plafond par client |

Procédures : `procedure-marche-boursier.md`, `partenaires.md` (fonds), `procedure-adjudication-sgi.md`, `procedure-marche-secondaire.md` (gré à gré professionnel), `procedure-marche-secondaire-particuliers.md` (gré à gré particuliers).

## 2. Les fonctionnalités transversales [DÉCIDÉ pour le principe, DEC-156]

**Une fonctionnalité n'a pas de partenaire propre** : elle **lance des ordres dans l'un des cinq services**, ou **lit** ce qu'ils ont produit. Le propriétaire a cité : **versements et épargne récurrents**, **gestion de comptes titres**, **arbitrage entre instruments**, « … » (la liste reste ouverte). **Les cinq dernières lignes du tableau sont des ajouts [PROPOSÉS]**, à confirmer ou retirer (PO-82).

| Fonctionnalité | Descriptif bref | Points importants | Points d'attention |
|---|---|---|---|
| **Versements et épargne récurrents** | Le client donne une instruction permanente : un montant, un rythme, un instrument. | - L'argent entre par le compte d'opérations (DEC-148)<br>- Chaque occurrence est un ordre complet, avec ses contrôles<br>- Elle vise un seul service (boursier ou fonds) | - Pas d'achat à date libre en adjudication ni en gré à gré : l'instruction attend la prochaine date<br>- Fonds insuffisants : l'occurrence saute et le client le sait<br>- Le client peut suspendre sans frais |
| **Gestion des comptes titres** | Vue unique des positions, des relevés, des transferts et des événements du titre. | - Positions chez chaque partenaire, lues au même endroit<br>- Coupons, dividendes, remboursements<br>- Transferts entrants et sortants | - Dépend de ce que chaque partenaire fournit (PO-77)<br>- Sans retour fiable, la position est déclarée, pas constatée : l'écrire<br>- Fiscalité par pays |
| **Arbitrage entre instruments** | Passer d'une ligne à une autre. | - Ce sont deux ordres : vendre, puis acheter<br>- La plateforme enchaîne et montre où en est chaque étape | - Ne jamais promettre l'enchaînement : la vente se règle avant que l'achat parte<br>- Deux partenaires possibles, deux délais<br>- Le client peut rester temporairement en espèces |
| **Réinvestissement des coupons** [ajout] | Les coupons et dividendes reçus repartent en achat. | - Se branche sur une instruction permanente<br>- Suit les événements du compte titres | - Montants souvent sous le minimum d'ordre<br>- Un coupon à l'échéance n'est pas réinvesti si le titre est remboursé |
| **Suivi et valorisation** [ajout] | Un chiffre unique de patrimoine, au cours de repère. | - Même repère que les services<br>- Âge du cours affiché | - Un cours ancien ne doit pas se lire comme stable<br>- Valeur d'un fonds = dernière valeur liquidative |
| **Alertes** [ajout] | Échéance proche, adjudication annoncée, prix atteint, séance de croisement. | - Même source que le sondage et les communiqués<br>- Un seul canal choisi par le client | - Aucune urgence artificielle<br>- Ni conseil ni consigne |
| **Avis d'opéré et relevé fiscal** [ajout] | Preuve de chaque opération et état annuel. | - Un avis par ordre exécuté<br>- Une ligne « Frais » | - Retenue sur coupon, droits sur cession : à confirmer par pays<br>- Conservation des documents |
| **Sorties : retrait et clôture** [ajout] | Retrait vers le RIB ou le mobile money, et clôture d'un compte de service. | - Même RIB, même mobile money (DEC-148)<br>- Clôture par service | - Titres à rendre ou à transférer avant clôture<br>- Délai de retrait après un règlement |

## 3. Ce que l'auteur du dossier n'a pas vérifié

- **Fiscalité, délais de retrait, tenue des comptes** : ce sont **des hypothèses**, pas des constats du prototype.
- **Ce que le prototype fait déjà** : l'instruction permanente (glossaire, terme 76) et l'arbitrage (terme 57) existent comme **notions**, **leur fonctionnement n'a pas été relu ligne à ligne** ici ; voir `existant/services-4-transactions.md`.
- **Le lien avec les sept natures de service du catalogue existant** (`existant/services.md`) n'est pas fait : le catalogue du prototype décrit **ce qui est construit**, cette annexe décrit **la cible** (PO-82).
