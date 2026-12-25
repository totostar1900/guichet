# Le marché boursier : la procédure cible d'un ordre sur la cote

> **Annexe du dossier de transmission, rédigée le 26 décembre 2026.** Elle décrit **la procédure cible** d'un ordre d'achat ou de vente sur la cote (actions et obligations de la BVMAC), à la lumière des décisions de la place de marché (DEC-134 à DEC-148). **Ce n'est pas une décision** : le propriétaire a dit que **Purpose Capital exécute directement à la BVMAC, au nom du client, avec son propre agrément**, et que la plateforme est **purement apporteur d'affaires** (DEC-149) ; **le reste est [PROPOSÉ]**, à valider.
>
> **Marques.** **[DÉCIDÉ]** dit par le propriétaire. **[IMPLÉMENTÉ]** présent dans le prototype. **[PROPOSÉ]** proposition de l'auteur du dossier. **[INCONNU]** réponse manquante, reprise en section 8. Rien ici ne tient lieu d'avis juridique. Rien de ce que la maison perçoit d'un partenaire n'y est écrit.

Retour à l'[index](../README.md). Le détail du code est dans [Transactions](../existant/services-4-transactions.md), fiches T-05 et T-06 ; la recette est dans [la recette des transactions](../recette/transactions.md), fiches RC-T-05 et RC-T-06.

## 1. En une page

**Aujourd'hui** [IMPLÉMENTÉ, PARTIEL] : le client signe un ordre, le desk le marque « transmise », saisit **à la main** le prix et la quantité exécutés, puis le règlement. **Aucun lien** avec une société de bourse, la BVMAC ou le dépositaire. Le code ne dit pas qui passe l'ordre à la bourse (T-05).

**Cible** [PROPOSÉ] : la plateforme **recueille et contrôle** l'ordre, puis le **transmet à l'intermédiaire agréé** (Purpose Capital ou un autre partenaire agréé), qui, **membre de la BVMAC**, **l'exécute directement, au nom du client** [DÉCIDÉ, DEC-149] ; l'argent transite par le **compte d'opérations cantonné** (DEC-148) ; la plateforme **met à jour la position** sur confirmation.

![Marché boursier : l'intermédiaire agréé, membre de la BVMAC, exécute au nom du client](schemas/marche-boursier.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Client | choisit une action ou une obligation cotée ; **signe l'ordre par son code** ; plafond « au plus » à l'achat |
| 2 | Plateforme | contrôle : **KYC**, **sous-compte titres ouvert**, plafond ; **estimation avec une seule ligne de frais** |
| 3 | Client | **alimente la provision** si elle ne couvre pas l'achat, sur le **compte d'opérations cantonné** (même RIB, DEC-148) |
| 4 | Plateforme | **transmet l'ordre** à l'intermédiaire par l'interface ; **apporteur d'affaires seulement** |
| 5 | Intermédiaire agréé | **revoit le dossier** (second niveau, sous sa responsabilité) ; **exécute directement sur la BVMAC, au nom du client** ; confirme prix et quantité |
| 6 | Intermédiaire agréé | **règlement-livraison** à la date de valeur ; **titres inscrits au nom du client** [INTERPRÉTÉ] |
| 7 | Plateforme | **position à jour**, **avis d'opéré**, **mouvement d'espèces écrit** |
| 8 | Client | voit sa position et son avis d'opéré |

## 2. Les acteurs [PROPOSÉ]

| Acteur | Rôle | Ce qu'il détient |
|---|---|---|
| **Client** | décide, signe | son dossier, son code personnel |
| **Plateforme** | interface : recueille, contrôle, transmet, informe | **ni fonds ni titres** ; le journal des ordres |
| **Intermédiaire agréé** (Purpose Capital ou un autre partenaire agréé) | **a l'agrément et le statut de membre** ; **fait tout le travail** : KYC complet, exécution **directe à la BVMAC au nom du client**, règlement | accès au compte d'opérations (association, DEC-148) ; compte du client à son nom |
| **Dépositaire, teneur de compte** | conserve les titres, inscrit | les titres, **au nom du client** [INTERPRÉTÉ] |
| **Banque** | tient le compte d'opérations cantonné | l'argent, en compte cantonné |

**La limite posée en 2026 (DEC-003)** : *la maison transmet à la BVMAC et n'exécute rien*. La plateforme **n'exécute donc jamais** ; elle transmet. **Elle est purement apporteur d'affaires** (DEC-149) : **l'intermédiaire agréé exécute, au nom du client**.

## 3. L'argent [PROPOSÉ]

- **Achat** : le client verse (T-18) sur le **compte d'opérations cantonné**, même RIB quel que soit l'intermédiaire. L'argent **est réservé** à la signature ; il est **débité** au règlement.
- **Vente** : les titres sont **bloqués** à la signature chez le teneur de compte ; le produit est **crédité sur la provision** au règlement.
- **Frais** : le client lit **une seule ligne**, les frais totaux à payer ; ni la destination ni la décomposition (règle de la maison). Ce que la maison reçoit de l'intermédiaire n'est écrit nulle part ici.

## 4. Les contrôles [PROPOSÉ]

| Contrôle | Contenu | Fait par |
|---|---|---|
| Dossier du client | identité, adresse, origine des fonds, profil, sanctions et personnes exposées | plateforme (premier niveau), puis intermédiaire (second niveau) |
| Sous-compte titres | **ouvert avant tout ordre** : l'ordre est refusé sinon (code actuel) | plateforme |
| Plafond | l'ordre fige le plafond de dépense ; **un prix exécuté au-dessus est refusé** (`depasseLePlafond`) | plateforme, intermédiaire |
| Adéquation | connaissances et expérience, test de caractère approprié | plateforme, rejoué par l'intermédiaire |
| Meilleure exécution | l'intermédiaire publie sa politique **avant** l'ordre | intermédiaire, contrôlé à l'accréditation |
| Alerte de marché | un ordre qui sort d'une fourchette du cours de la veille est signalé [seuil INCONNU] | plateforme |

## 5. Ce que le prototype fait déjà, et l'écart

| Sujet | Prototype | Écart avec la cible |
|---|---|---|
| Ordre, signature, documents | [IMPLÉMENTÉ] : T-01, T-02, T-04 | aucun |
| Transmission | **le desk marque « transmise »** à la main | **transmission automatique par interface** à l'intermédiaire |
| Exécution | **le desk saisit prix et quantité** | **confirmation reçue de l'intermédiaire** |
| Règlement | le desk saisit la date | confirmation du règlement-livraison par l'intermédiaire |
| **Mouvement d'espèces** | **ÉCART connu** : `settleOrderAction` passe l'ordre en « réglée » **sans écrire le mouvement d'espèces** (T-05, point d'attention) | à corriger avant toute mise en service |
| **Appariement interne** (T-06) | [IMPLÉMENTÉ], **fermé par défaut** ; le desk croise deux clients | **à retirer ou à confier à l'intermédiaire** : DEC-003 avait retiré « l'appariement » de la vitrine ; état réel en production [INCONNU] |
| Cours | lus sur le site de la BVMAC (BOC), dépôt manuel possible | inchangé ; **âge du cours écrit** |

## 6. Exemple fictif

> **Exemple fictif.** M. Nzamba veut acheter **10 actions** d'une société cotée, plafond **120 000 FCFA**. Il signe ; la plateforme vérifie son dossier et son sous-compte titres, puis affiche l'estimation avec **une ligne de frais**. Sa provision couvre **90 000** : il vire **30 000** sur le compte d'opérations (même RIB que d'habitude). L'ordre part chez l'intermédiaire, qui l'exécute directement à la BVMAC au nom de M. Nzamba. L'exécution est confirmée à **11 800** par action (**118 000** au total) : sous le plafond. À la date de valeur, le règlement est confirmé ; la plateforme **écrit le débit**, met à jour la position et envoie l'avis d'opéré. Tous les noms et montants sont inventés.

## 7. Ce que cela change dans le dossier

| Où | Changement |
|---|---|
| `existant/services-4-transactions.md` T-05 | « qui exécute » : cible par l'intermédiaire ; le code reste manuel |
| Cahier des charges | EM-12 ajouté (marché boursier) ; EP-15 déjà posé (un partenaire par service) |
| Rail | la procédure « Marché boursier » pointe ici en premier |

## 8. Questions bloquantes

| N° | Question | Point ouvert |
|---|---|---|
| 8.1 | ~~Qui exécute à la BVMAC~~ : **tranché**, l'intermédiaire agréé exécute directement, au nom du client (DEC-149). | tranché |
| 8.2 | **Titres au nom du client** : lu comme **inscrits au nom du client** (exécution au nom du client) et **non en deux temps** comme l'adjudication ; à confirmer, ainsi que **la convention de compte du client avec l'intermédiaire** (le client la signe-t-il, comme l'option 1 des fonds ?) | **PO-73** |
| 8.3 | **Que devient l'appariement interne** (T-06) : retiré, ou confié à l'intermédiaire ? | **PO-70** |
| 8.4 | **Quelle interface** entre la plateforme et l'intermédiaire (API, fichier, saisie) ? Quel délai de confirmation ? | **PO-70** |
| 8.5 | **Qui paie les frais de bourse** et comment sont-ils inclus dans la ligne unique du client ? | cahier 17 |
