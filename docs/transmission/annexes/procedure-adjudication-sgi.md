# Procédure opérationnelle de l'adjudication, du communiqué à la livraison des titres : la place de marché des sociétés de bourse

> **Annexe du dossier de transmission, mise à jour le 26 décembre 2026 après les réponses du propriétaire** (`../entretien/notes.md`, bloc 5 ; `../decisions/journal.md`, DEC-134 à DEC-140). Elle décrit la procédure **cible** d'une adjudication quand **plusieurs sociétés de bourse** publient sur la plateforme leurs annonces de participation, de la publication du communiqué à la livraison des titres : étapes, parcours de l'ordre, approbations, parcours de l'argent, documents, échanges, délais, et **rôle du desk**. Elle complète `communiques-du-tresor.md` (les communiqués eux-mêmes) et `adjudication-de-bout-en-bout.md`, qui décrit le service **tel que le prototype le fait**, avec la maison pour seule intermédiaire.
>
> **Marques.** **[DÉCIDÉ]** : dit par le propriétaire. **[INTERPRÉTÉ]** : lecture de l'auteur d'une réponse du propriétaire. **[PROPOSÉ]** : proposition de l'auteur du dossier, à valider. **[INCONNU]** : réponse manquante, reprise en section 11. **[IMPLÉMENTÉ]** : présent dans le prototype. Rien ici ne tient lieu d'avis juridique. Rien de ce que la maison perçoit d'un partenaire n'y est écrit ; les montants d'abonnement, s'il y en a, sont dans le fichier confidentiel hors dépôt.
>
> **Vocabulaire.** « Société de bourse » (SDB) et « SGI » (société de gestion et d'intermédiation) sont employés comme synonymes par le propriétaire [HYPOTHÈSE : à confirmer]. « SVT » : spécialiste en valeurs du Trésor, la banque agréée qui dépose les ordres à l'adjudication (texte d'aide du prototype).

> **Mise à jour du 26 décembre 2026 (DEC-147).** Le propriétaire a décidé que l'adjudication passe par **un intermédiaire partenaire agréé en compte omnibus** ; **la section 13 l'emporte sur les sections 3 à 12** (variante C), qui ne sont pas encore réécrites.

Retour à l'[index](../README.md).

## 1. Ce qui est décidé, et ce que cela change

**Décisions du propriétaire [DÉCIDÉ] (26 décembre 2026).**

1. **Plusieurs sociétés de bourse**, non plus une seule partenaire. Chacune **publie ses annonces et ses conditions de participation aux enchères** : taux, taux actuariel, décote (DEC-134).
2. **La page Adjudications devient une place de marché** où **le même produit peut avoir un prix différent selon le vendeur** (DEC-134).
3. **Les annonces ne sont plus publiées par le seul desk** : tout détenteur d'un **accès professionnel** à la plateforme publie. Le desk publie aussi, **pour compte propre ou pour compte de tiers** (DEC-134).
4. **Le taux d'une annonce est ferme, mais la livraison n'est pas garantie** : elle dépend du résultat de l'adjudication. Le client doit rester réaliste sur ses chances d'être servi (DEC-135).
5. **Le client ne paie aucun frais** sur ces annonces. **Les sociétés de bourse paient un abonnement à la plateforme**, dû qu'un ordre s'exécute ou non, parce que la plateforme ne peut pas contrôler l'exécution jusqu'au bout (DEC-136).
6. **Le client fait ses propres affichages, tris et classements** : la plateforme n'impose aucun classement (DEC-137).
7. **Le propriétaire ne juge pas nécessaire de consulter la conformité** sur le statut de la plateforme dans cette organisation (DEC-138). Cette question reste écrite, une fois, en section 9, parce que l'agence et l'autorité peuvent la reposer ; elle n'est pas tranchée par le dossier.

**Conséquences, qui touchent le périmètre du cahier des charges** :

- Un **nouvel acteur** et un **nouvel espace** : la société de bourse accréditée, avec ses utilisateurs, ses droits, son espace de publication (cousin de l'« espace des gestionnaires de fonds », C-14).
- Une **procédure d'accréditation** avant toute publication [DÉCIDÉ, 26 décembre].
- La règle « les offres sont en lecture seule côté client, seul le desk fixe prix et ticket minimum » (`publishOffer`) **ne vaut plus** pour ces annonces : un utilisateur pro écrit ses propres annonces, jamais celles d'un autre [INTERPRÉTÉ].
- La règle « **une seule ligne « Frais » pour le client** » (DEC-045, DEC-049, DEC-050) **ne s'applique plus** sur ces annonces, puisque le client ne paie pas de frais : le prix est le **taux** annoncé. Ce que la société de bourse gagne entre son offre au Trésor et le taux qu'elle annonce au client **fait partie de son taux** ; la plateforme ne le voit pas. Pour les annonces de la maison pour compte propre : [INCONNU] (question 7).

## 2. Les acteurs

| Acteur | Rôle dans la procédure | Marque |
|---|---|---|
| **Trésor** (un par pays) | émetteur : annonce la séance, fixe le montant et les conditions, adjuge, rembourse | donnée lue [IMPLÉMENTÉ] |
| **BEAC** | tient la séance pour les Trésors ; publie communiqués et résultats | donnée lue [IMPLÉMENTÉ] |
| **SVT** | dépose les ordres à la séance ; reçoit les soumissions des sociétés de bourse ; livre ou fait livrer les titres | texte d'aide [IMPLÉMENTÉ] ; contrat avec chaque société [INCONNU] |
| **Société de bourse accréditée** (utilisateur pro) | publie ses annonces et son taux ferme ; accepte les clients, ouvre le compte-titres ; groupe les ordres, transmet au SVT ; reçoit les résultats ; alloue ; règle ; livre les titres au compte du client ; paie l'abonnement | [DÉCIDÉ] |
| **Plateforme** | accrédite ; fournit l'espace pro, la place de marché, les outils (estimation, dossier, suivi) ; perçoit l'abonnement | [DÉCIDÉ] |
| **Desk** de la plateforme | accrédite et modère ; vérifie la cohérence des annonces ; assiste le client (premier niveau) ; surveille la qualité des sociétés ; publie lui-même pour compte propre ou pour tiers | [DÉCIDÉ] (publier) ; le reste [PROPOSÉ] |
| **Investisseur (client)** | consulte, compare, choisit une annonce, partage son dossier, **signe un ordre ferme** (totalité, ou partiel avec minimum), paie, reçoit les titres | [IMPLÉMENTÉ] (dossier, signature) |
| **Banque partenaire** | détient l'argent des clients **pour les services de la maison** ; hors adjudication des sociétés de bourse | [DÉCIDÉ], à choisir |
| **Mobile money** | peut servir au client à payer la société de bourse, selon l'interface qu'elle offre | [INCONNU] |
| **Teneur de compte, dépositaire** | inscrit les titres, confirme le règlement-livraison | [INCONNU] |
| **Conformité, COSUMAF** | agrément des sociétés, démarchage, lutte contre le blanchiment, conservation | [INCONNU] ; consultation non prévue (DEC-138) |

## 3. Vue globale : le workflow, rôle par rôle

Cinq schémas, lus **de gauche à droite**, **un couloir par rôle**. Les numéros renvoient aux tableaux qui suivent chaque schéma. Les boîtes à **bord vert** sont faites **par la plateforme** ; celles à **bord orange pointillé** sont des **variantes non décidées** (variante E, § 9.7). Les délais cités viennent de cinq communiqués réels (`communiques-du-tresor.md`). **Un exemple chiffré, vu du client, de la société et de la plateforme, est en section 12.**

**Les six temps.** (1) Accréditation, une fois. (2) Communiqué et annonces. (3) Choix de l'annonce, partage de dossier. (4) Ordre et paiement. (5) Séance et résultats. (6) Règlement-livraison et vie du titre.

### 3.1 Les échéances d'une séance

![Les échéances d'une séance, du communiqué à la remise des titres](schemas/chronologie.svg)

*Pas à l'échelle. S est le jour de la séance ; V la date de valeur. Dans les cinq pièces lues, V = S + 2 jours calendaires, avant 15 h ; les résultats tombent le jour de S, avant 15 h ; l'heure limite de souscription est de 10 h ou 12 h, ou n'est pas écrite.*

### 3.2 Publier un communiqué

![Publier un communiqué d'annonce sur la plateforme](schemas/communique.svg)

| N° | Qui | Ce qui se passe | Contrainte |
|---|---|---|---|
| 1 | Trésor ou BEAC | publie le communiqué : PDF signé, cacheté, numéroté ; **aucune entité ne les centralise** | 3 à 6 jours avant la séance |
| 2 | Société de bourse | récupère le PDF et le **dépose** (ou saisit à la main) | le jour même |
| 3 | Plateforme | **lit** le PDF (des scans) et propose la retranscription, **chaque champ avec sa confiance** | minutes |
| 4 | Société de bourse | **relit contre le PDF** affiché à côté, corrige, complète, **valide** : la validation **l'engage** | avant l'heure de clôture |
| 5 | Plateforme | **contrôles de cohérence** (§ phase 1a), détection d'un doublon ; si écart, **renvoi à l'étape 4** ; sinon **publie** et **archive** le PDF | immédiat |
| 6 | Société de bourse | publie ses **annonces** sur ce communiqué (§ 3.3) | après publication |
| 7 | Desk | **ne valide pas en temps réel** ; surveille ; **peut retirer** un communiqué erroné, avec motif, et avertit les clients concernés | à tout moment |
| 8 | Clients | lisent dates, heures limites, SVT ; le PDF source reste consultable | |

### 3.3 De l'annonce de la société à l'ordre signé

![De l'annonce de la société à l'ordre signé](schemas/annonce.svg)

| N° | Qui | Ce qui se passe | Contrainte |
|---|---|---|---|
| 1 | Société de bourse | publie son **annonce** : taux ferme, décote, taux actuariel, minimum, heures limites, SVT utilisé | heure limite de la société **avant** celle du communiqué |
| 2 | Plateforme | vérifie la **cohérence** (taux, décote, taux actuariel, prix), publie sur la page de la séance | immédiat |
| 3 | Desk | surveille ; peut **retirer** une annonce avec un motif | à tout moment |
| 4 | Client | **compare, trie et classe lui-même** ; **simule** son décaissement (un calcul, pas un engagement) | |
| 5 | Client | remplit son **dossier une seule fois** ; **consent** à le partager avec la société choisie | KYC établi **avant** l'envoi des fonds |
| 6 | Société de bourse | **accepte ou refuse** le client (motif, délai borné) ; ouvre son compte-titres | délai affiché |
| 7 | Plateforme | affiche l'état : **déclaré par la société** | |
| 8 | Client | **signe un ordre ferme** au code : montant, **totalité ou partiel avec minimum**, taux de l'annonce, plafond de dépense figé | avant la clôture |

### 3.4 Les fonds, la clôture de la collecte, la soumission

![Les fonds, la clôture de la collecte et la soumission à la séance](schemas/argent.svg)

| N° | Qui | Ce qui se passe | Contrainte |
|---|---|---|---|
| 1 | Client | envoie ses fonds **à la société** (variante E : à la plateforme, qui les route) | **avant** l'heure limite ; l'heure exigée par le Trésor ou le SVT n'est écrite dans **aucune** des cinq pièces [INCONNU] |
| 2 | Société de bourse | **confirme la réception**, avec sa pièce | |
| 3 | Plateforme | **clôt la collecte** avant l'heure de la société ; affiche les états **déclarés** | séance moins quelques heures |
| 4 | Société de bourse | groupe les ordres, établit le **bordereau**, le remet à **un SVT de la liste du communiqué** | avant l'heure limite du communiqué |
| 5 | SVT | **dépose les ordres** à la séance | 10 h, 12 h ou heure non écrite |
| 6 | Trésor ou BEAC | tient la séance, **adjuge**, annonce les résultats | avant 15 h le jour de la séance |

### 3.5 Résultats, règlement-livraison, remise des titres

![Résultats, règlement-livraison et remise des titres](schemas/reglement.svg)

| N° | Qui | Ce qui se passe | Contrainte |
|---|---|---|---|
| 1 | Trésor ou BEAC | publie les **résultats** : taux ou prix servis, montants | S, avant 15 h |
| 2 | SVT | **informe la société** de ce qui est servi | |
| 3 | Société de bourse | **alloue ses clients** (prorata, arrondi à l'entier inférieur, **en respectant « totalité » ou le minimum de chaque ordre**) et saisit le résultat de chaque ordre | entre S et V |
| 4 | Plateforme | **contrôle** : servi égal à 0 ou compris entre le minimum et le demandé, coût au plus égal au plafond signé, cohérent avec le communiqué | immédiat |
| 5 | Client | reçoit l'avis **servi / non servi** ; le non-servi est **restitué** | |
| 6 | Société de bourse | à la **date de valeur**, règle le SVT ; les titres sont inscrits au nom du client | V, avant 15 h |
| 7 | SVT | livre les titres, reçoit le règlement | V |
| 8 | Société de bourse | **confirme** le règlement-livraison avec sa pièce | |
| 9 | Plateforme | met à jour la **position**, l'ordre passe à **réglé**, envoie l'**avis d'opéré** | |
| 10 | Client | **titres reçus** ; coupons et remboursement suivent | variante E : après cession |

### 3.6 Le rôle de chacun : ce qu'il décide, ce qu'il engage, ce qu'il ne fait pas

| Rôle | Il décide ou valide | Il engage | Il ne fait pas |
|---|---|---|---|
| **Trésor, BEAC** | l'émission, les volumes, les dates, les résultats | la signature du communiqué | ne publie pas sur la plateforme ; ne traite pas les clients |
| **SVT** | dépose les ordres à la séance, reçoit le règlement, livre | ses obligations de spécialiste agréé | n'annonce pas de taux au client ; sa relation avec la plateforme est [INCONNU] |
| **Société de bourse** | **valide la retranscription** du communiqué qu'elle dépose ; fixe son **taux ferme** ; **accepte ou refuse** un client ; alloue | l'exactitude de sa retranscription et de son annonce ; l'exécution, la livraison, la restitution | ne publie pas sans accréditation ; ne choisit pas un SVT hors de la liste du communiqué |
| **Plateforme** | accrédite ; contrôle la cohérence ; archive le PDF et la preuve du consentement | la fidélité de la transmission, la disponibilité, la loyauté de l'affichage | ne valide pas le fond d'un communiqué ; ne fixe pas le taux d'une autre société ; n'exécute pas ; ne garde ni fonds ni titres (variante C) |
| **Desk** | **retire** un communiqué ou une annonce erronés, avec motif ; modère après coup ; assiste le client | la motivation et la traçabilité de ses retraits | **ne valide pas en temps réel** ; ne classe pas ; ne conseille pas |
| **Client** | choisit, compare, consent, signe, paie | l'exactitude de ses déclarations ; ses fonds | n'a pas à lire le PDF (il peut) |

## 4. Les phases en détail

Chaque phase dit : **qui**, **ce qui se passe**, **approbations**, **ordres**, **argent**, **documents**, **délai et friction**.

### Phase 0 · Accréditation d'une société de bourse

- **Qui :** la société dépose un dossier ; le desk instruit ; la direction décide.
- **Ce qui se passe :** pièces d'agrément, identité des personnes habilitées, contrat d'abonnement et d'usage de la plateforme, preuve du lien avec un SVT, **coordonnées de règlement vérifiées** (le seul endroit où un numéro de compte entre dans la plateforme), engagements de service (délais d'acceptation, de confirmation, restitution du trop-perçu). La plateforme crée l'organisation, ses utilisateurs pro (second facteur obligatoire) et ses droits.
- **Approbations :** décision de la direction, par deux personnes distinctes ; **suspension et retrait** avec effet immédiat sur les annonces ouvertes [PROPOSÉ].
- **Documents :** dossier d'accréditation, contrat, annexe d'abonnement (montants : fichier confidentiel).
- **Friction :** une seule fois ; c'est le prix de la confiance : « les sociétés autorisées par la plateforme ».

### Phase 1 · Le communiqué est publié, puis les sociétés annoncent

#### 1a · Publier le communiqué [DÉCIDÉ, 26 décembre 2026, DEC-139]

**Le problème.** Les communiqués du Trésor sont **éparpillés** et **aucune entité ne les centralise** (`communiques-du-tresor.md`, § 6). **La réponse du propriétaire** : la plateforme **ouvre ses portes aux acteurs du marché** (société de bourse accréditée, desk), qui y **postent leurs communiqués**, **de préférence en PDF**, ou **à la main**.

- **Dépôt.** La société dépose le PDF (ou saisit les champs).
- **Lecture et retranscription.** Le PDF est **lu** et **retranscrit** champ par champ, chaque champ avec sa **confiance** ; ce qui est **supposé** (une heure absente, un titre composé) est marqué « à vérifier ». C'est **ce que le desk fait déjà** dans le prototype (file « À valider », `src/lib/intake/annonce.ts`, brouillon avec confiance par champ). Les cinq pièces lues sont des **scans sans couche de texte** : la lecture se fait **sur l'image**.
- **Validation par la société qui dépose.** Elle **relit contre le PDF** affiché à côté, corrige, complète et **valide**. La validation est **un acte horodaté, signé d'un utilisateur pro avec son second facteur** : elle **engage la société** sur l'exactitude de la retranscription [INTERPRÉTÉ].
- **Le desk ne valide pas en temps réel** [DÉCIDÉ]. Il **peut retirer** un communiqué dont il constate une erreur [DÉCIDÉ ; « déposer » lu comme « retirer de la publication », à confirmer] : **motif écrit**, journal d'audit, **avis aux clients** qui avaient exprimé un intérêt, PDF conservé.
- **Publication et archivage.** Dès que les contrôles passent : le communiqué est **publié**, le **PDF est archivé** avec son **empreinte**, la **version**, le **déposant**, le **valideur**, l'**horodatage**.
- **Ce que lit le client.** La retranscription, avec la mention *« Retranscription publiée par [société] le [date] ; seul le communiqué officiel fait foi »* et le lien vers le PDF (sous réserve des droits de réutilisation, PO-13).
- **Correction.** La société qui a déposé **corrige** : une **nouvelle version** est publiée, l'ancienne est conservée, les **annonces liées** et les clients qui avaient exprimé un intérêt sont **avertis**.
- **Doublon.** Un communiqué est identifié par **(pays, n° d'ordre)**. Si une autre société dépose le même, il est **rattaché** au communiqué existant (pas de seconde copie) ; elle peut le **confirmer** (« confirmé par n sociétés ») ou **signaler un écart**, que le desk examine [PROPOSÉ].
- **Authenticité.** La plateforme **ne peut pas prouver** qu'un PDF est authentique : elle garantit **qui l'a déposé** et qu'il est **archivé**. Garde-fous [PROPOSÉ] : seules les sociétés accréditées déposent ; recoupement avec la page de la BEAC lorsqu'elle existe ; signalement d'un client vers le desk ; **suspension** d'un déposant fautif.

**Contrôles de cohérence à la validation** [PROPOSÉ] (ce qu'aurait signalé chacune des anomalies de `communiques-du-tresor.md`, § 7) :

1. les **jours de la semaine** correspondent aux dates écrites (« mercredi 16 août 2026 » est faux : un dimanche) ;
2. l'**ordre des dates** : date du document ≤ heure limite ≤ résultats ≤ règlement = valeur, **valeur après la séance** ;
3. **valeur − séance** voisin de **2 jours** (alerte sinon) ;
4. **nominal selon l'instrument** : 1 000 000 pour un BTA, 10 000 pour un OTA (alerte sinon) ;
5. **code d'émission** : préfixe du pays ↔ pays émetteur ; type et échéance cohérents avec les champs (sans analyser la date abrégée du code) ;
6. **BTA** : la durée en semaines × 7 = échéance − date de valeur (26 semaines : 182 jours ; 52 : 364) ;
7. **OTA par abondement** : échéance après la valeur ; **durée restante** calculée de l'échéance, non de la désignation ;
8. **volume** : montant ÷ nominal = nombre de titres, lorsque les deux sont écrits ;
9. **heure absente** : convention 12 h 00, **signalée** ; heure limite avant l'annonce des résultats ;
10. **liste des SVT** non vide ; **doublon** (pays, n° d'ordre).

**Éléments clés à publier, pour un OTA et pour un BTA.** *« Communiqué »* : fait public, le même pour tous. *« Annonce »* : propre à chaque société (1b). *« Calculé »* : par la plateforme.

| Élément | **OTA** | **BTA** | Nature |
|---|---|---|---|
| Pays, émetteur, **n° du communiqué**, date du document, signataire | oui | oui | communiqué (le couple **pays + n°** identifie le document) |
| **Procédure** : adjudication, abondement, rachat de ligne, syndication domestique | oui | oui | communiqué |
| Désignation et **durée d'origine** | « 3 ans », « 5 ans » | « 26 semaines », « 52 semaines » | communiqué |
| **Code d'émission** (une ligne, un code) | oui | oui | communiqué |
| **Échéance** | oui | oui | communiqué |
| **Valeur nominale** unitaire | **10 000 FCFA** | **1 000 000 FCFA** | communiqué |
| **Volume** | millions ou milliards de FCFA, ou nombre de titres | idem | communiqué |
| **Intérêt** | **taux du coupon**, versé annuellement ; date du dernier coupon (abondement) | **précompté, aucun taux dans le communiqué** : le taux du Trésor s'adjuge (DEC-029) ; le taux qu'une société propose est **le sien**, dans son annonce | communiqué |
| **Date et heure limite** de souscription | oui (heure parfois absente) | oui | communiqué |
| **Annonce des résultats** (date, heure) | oui | oui | communiqué |
| **Règlement et valeur** | oui | oui | communiqué |
| **Liste des SVT** du communiqué | oui | oui | communiqué |
| **Lignes à racheter** (si rachat) | code, échéance, volume | idem | communiqué |
| **PDF source**, empreinte, version, déposant, valideur, horodatage | oui | oui | plateforme |
| **Durée restante**, coupon couru | oui | sans objet | calculé |
| **Prix, décaissement, décote, taux actuariel** pour un montant donné | rendement (K-03) | précompte (K-05) | calculé, **une seule formule officielle** (PO-45) |
| **Temps restant** avant la clôture (jours ouvrés, heures) | oui | oui | calculé |
| **Taux ferme ou prix**, décote, taux actuariel, minimum, multiples, **heure limite de la société**, **date limite des fonds**, **SVT utilisé** (dans la liste), capacité (compte propre ou tiers), pièces demandées | oui | oui | **annonce** de la société |

#### 1b · Les annonces des sociétés


- **Qui :** chaque société accréditée poste son annonce **sur une ligne d'un communiqué déjà publié (1a)** ; le desk, qui est aussi publieur, poste les siennes (compte propre ou tiers). Une société annonce **avant** l'heure limite du communiqué et fixe sa **propre** heure limite, plus tôt.
- **L'annonce est structurée, pas un texte libre.** Elle porte : la séance (pays, titre, OTA ou BTA, date), **le taux ferme** offert au client, avec ses grandeurs liées : **décote** et **taux actuariel** pour un bon, **prix** et **rendement** pour une obligation ; le montant minimum et les multiples ; l'**heure limite de réception des ordres de la société** ; la **date limite de réception des fonds** ; les pièces demandées ; l'étiquette de capacité : *compte propre / pour tiers* et pour qui.
- **Une seule grandeur saisie, le reste dérivé.** La société saisit **le taux ou le prix** ; **la plateforme calcule** décote, taux actuariel, prix, décaissement pour un montant donné, avec **une seule formule officielle** (K-03, K-05). Si la société saisit plusieurs grandeurs, la plateforme **vérifie qu'elles se recoupent** et refuse sinon. **Cette formule officielle reste à fixer** : le dossier relève trois rendements différents pour un même bon (EF-02 du cahier des charges, `../existant/calculs.md`, K-05). Comparer des vendeurs sur une formule qui change selon la page n'est pas tenable.
- **Ce que la plateforme affiche à côté du taux** pour que le client reste réaliste : les **résultats des séances précédentes** (taux servis, taux moyen, tension) que le prototype calcule déjà (`niveau-marche`, `tension-adjudication`), avec une phrase simple : le taux est ferme, **il n'est servi que si la séance l'accepte**. Le ton suit `ETALON.md` § 10 : rassurer sans rien retirer.
- **Approbations :** la plateforme **contrôle la cohérence** (formules, dates par rapport au communiqué, heure limite avant la séance, coordonnées inchangées depuis l'accréditation) ; **pas de validation de fond a priori** pour une société accréditée qui reste dans ses conditions d'accréditation [PROPOSÉ] ; un écart (taux hors d'une bande de plausibilité, date incohérente) **attend le desk**. Le desk surveille et peut **retirer** une annonce avec motif.
- **Affichage :** la page d'une séance **liste toutes les annonces** de cette séance ; **aucun classement n'est imposé** : le client trie et filtre lui-même (par taux, par société, par minimum, par heure limite) (DEC-137). L'ordre par défaut est **neutre** (par exemple l'heure de publication) et dit comme tel ; **jamais** un « meilleur taux » mis en avant par la plateforme.
- **Documents :** annonce, fiche de séance ; le communiqué reste la source.


### Phase 2 · L'investisseur compare et choisit une annonce

> **Pas de sondage dans l'adjudication** [DÉCIDÉ, DEC-140]. Il n'existe **que des prises fermes** : le client ne « manifeste » pas un intérêt, il **passe un ordre**. Le sondage d'avant séance (le recueil de la demande attendue) est **un service à part**, que le dossier décrira plus tard ; il n'entre dans aucune des phases ci-dessous, et la société de bourse **n'en reçoit aucun compte agrégé**.

- **Qui :** le client, sur la page de la séance.
- **Ce qui se passe :** il compare les annonces et en choisit une. Un **simulateur** lui montre, pour un montant et une annonce, le **décaissement estimé** et le **taux ferme sous réserve d'adjudication**. C'est **un calcul, pas un engagement** : rien n'est transmis à une société, rien n'est enregistré comme demande.
- **Ce que le client doit comprendre :** (1) le taux est ferme ; (2) **la quantité servie est incertaine** : plus le taux est favorable à la société (donc moins à lui), plus il a de chances d'être servi, et inversement ; (3) il peut ne rien recevoir ; (4) dans ce cas rien n'est dû, et ses fonds lui sont restitués. La phrase exacte est un **texte de risque** : il suit `ETALON.md` § 10 et est validé par qui de droit.
- **Argent :** aucun.

### Phase 3 · Partage du dossier avec la société choisie : où l'anonymat s'arrête

- **Pourquoi l'anonymat total est impossible ici** [INTERPRÉTÉ] : la société de bourse est la **contrepartie réglementée** : elle doit connaître son client (obligations de lutte contre le blanchiment, ouverture d'un compte-titres **au nom du client**, titres inscrits à son nom). Une société qui ne sait pas qui est son client ne peut ni ouvrir le compte, ni livrer les titres. La Place de marché de gré à gré peut garder l'anonymat entre acheteur et vendeur parce que **la plateforme est l'arrangeur** (`docs/place-de-marche.md`) ; ici elle ne l'est pas. Le choix du propriétaire revient donc à **fournir le client à la société de bourse** : la plateforme **apporte** le client.
- **Ce qui reste protégé :**
  - **Avant la décision du client**, la société ne voit **rien de lui** : ni identité, ni nombre d'« intéressés », ni montant agrégé (il n'y a pas de sondage, DEC-140). Elle ne connaît que les ordres **fermes** de ceux qui ont partagé leur dossier.
  - **À la décision**, le client lit un écran qui dit : *« Je partage mon dossier avec [société] pour qu'elle ouvre mon compte-titres et traite mon ordre »*, et ce qui est partagé (identité, pièces, canaux, profil investisseur). Il **confirme**, par un acte, sinon rien ne part. La plateforme garde la **preuve du consentement**.
  - **La société ne reçoit que ce dont elle a besoin** pour cette séance et ce client ; le client peut **retirer son consentement** pour la suite ; la société reste tenue par ses propres obligations de conservation.
- **Pourquoi c'est aussi le gain principal de temps :** le client remplit son dossier **une seule fois**, chez la plateforme, et le partage à chaque société qu'il choisit.
- **Approbations :** la société **accepte ou refuse** le client avec motif (sanctions, profil, pièce manquante) dans un délai **affiché et borné** ; la plateforme n'approuve pas à sa place.
- **Documents :** dossier client, attestations, preuve du consentement, convention de compte de la société (signée par le client), accusé.
- **Conséquence sur le contournement :** une fois le client connu de la société, la plateforme n'a **aucun moyen de l'empêcher de traiter directement** la fois suivante. Cela ne coûte rien au modèle retenu : **le revenu est un abonnement forfaitaire** (section 9), pas une part des transactions. C'est un argument pour la clause d'exclusivité de la Place de marché **de ne pas être reprise ici**.

### Phase 4 · L'ordre

- **Qui :** le client ; la société.
- **Ce qui se passe :** le client **signe un ordre ferme** : **montant, taux accepté (celui de l'annonce)**, plafond de dépense figé, et **sa façon d'être servi** (voir ci-dessous).
- **La façon d'être servi, que le client doit choisir** [DÉCIDÉ, DEC-140] : aucune case n'est pré-cochée, l'ordre ne se signe pas tant que le client n'a pas répondu.
  1. **Uniquement la totalité** de la somme (tout ou rien) : l'ordre est servi **pour tout le montant demandé, ou pas du tout**.
  2. **Partiellement** : le client **fixe le minimum** en dessous duquel il ne veut plus rien ; l'ordre est servi **pour au moins ce minimum, au plus le montant demandé, ou pas du tout**.
  - **Contraintes de saisie** [PROPOSÉ] : le minimum est **au plus égal au montant demandé**, **au moins égal au minimum de l'annonce**, et **un multiple de la valeur nominale** (10 000 FCFA pour un OTA, 1 000 000 FCFA pour un BTA) ; « totalité » est un minimum égal au montant, **écrit comme tel**.
  - **Règle de contrôle** : la quantité servie vaut **0, ou une valeur entre le minimum et le montant demandé** ; pour « totalité », **0 ou le montant**. Un résultat hors de ces valeurs est refusé à la saisie de la société.
  - **Les fonds** : le client verse le **montant demandé** (le plafond), jamais le seul minimum ; la partie non servie lui est **restituée**. **Où se signe l'ordre ? [INCONNU]** (question 3) : (a) **dans la plateforme**, avec le PIN du compte, et le bulletin horodaté est remis à la société comme pièce ; (b) **dans l'espace de la société**, avec sa propre convention. La valeur probante de (a) pour la société et pour un tiers est à établir ; la plateforme peut offrir les deux, **au choix de chaque société à l'accréditation**.
- **Ordres (états proposés)** : *Dossier partagé* → *Accepté par la société* (ou *Refusé*) → *Ordre ferme signé* → *Transmis au SVT* (déclaré par la société) → *Servi* / *Non servi* → *Réglé* ; côtés : *Retiré*, *Annulé*. Les états du prototype (`recue`, `confirmee`, `transmise`, `servie`, `non_servie`, `reglee`, `annulee`) en sont la base ; **« dossier partagé » et « accepté par la société » sont nouveaux** [PROPOSÉ].
- **Approbations :** signature du client ; acceptation de la société ; le desk n'intervient ni ne valide.
- **Documents :** bulletin d'ordre signé, accusé de la société.

### Phase 5 · L'argent

- **Le client paie la société de bourse directement.** Les coordonnées de règlement viennent de **l'accréditation**, **jamais du texte de l'annonce** (protection contre le détournement). La plateforme ne reçoit, ne retient ni ne reverse aucun argent pour ces annonces [DÉCIDÉ : pas de frais côté client ; abonnement des sociétés] [INTERPRÉTÉ : pas de garde].
- **Quand ?** À la soumission au SVT, ou seulement à la date de valeur : **[INCONNU]** (question 4). C'est la question qui détermine la friction du client : plus tôt, plus d'argent immobilisé avant de savoir s'il sera servi.
- **Ce que la plateforme montre :** l'état du paiement tel que la **société le déclare** (« reçu », « en attente »), avec l'étiquette *déclaré par la société* ; jamais « confirmé par la plateforme ».
- **Trop-perçu** (fonds versés pour plus que ce qui est servi) : **restitué par la société** ; la plateforme **affiche la restitution attendue**, ne l'effectue pas.
- **Paiement par mobile money** : possible seulement si la société accepte et offre un point de collecte ; la plateforme peut **initier** le paiement depuis l'application, l'argent est **encaissé par la société** [INCONNU].

### Phase 6 · Clôture du carnet de la société et soumission au SVT

- **Qui :** la société, avant son heure limite, puis le SVT.
- **Ce qui se passe :** elle groupe ses ordres, envoie son bordereau au SVT, reçoit un accusé. Dans la version 1, l'envoi est **manuel, par lot** [DÉCIDÉ] ; **la communication société–SVT est hors plateforme**. La société **déclare** l'état de son lot (envoyé, accusé), la plateforme l'affiche comme *déclaré*. Plus tard, des passerelles (cible long terme du propriétaire).
- **Approbations :** à l'intérieur de la société ; la plateforme n'est pas dans la boucle.
- **Documents :** bordereau, annexes, accusé du SVT.

### Phase 7 · Séance et résultats

- **Qui :** le SVT dépose ; la BEAC tient la séance ; le Trésor adjuge ; le SVT informe la société ; la société alloue à ses clients et publie le résultat de chaque ordre sur la plateforme (saisie ou lot).
- **Règles de la séance et de l'allocation :** [INCONNU] (question 5).
- **Allocation et façon d'être servi.** La société alloue **ses clients** (prorata, arrondi à l'entier inférieur) **en respectant le mode de chaque ordre** : un ordre « totalité » qui ne peut pas être servi **en entier** passe à **non servi** (ses fonds sont restitués) ; un ordre partiel dont la part prorata, arrondie, est **inférieure à son minimum**, passe à **non servi**. **L'ordre dans lequel la société retire ces ordres et redistribue ce qui reste est [INCONNU]** (question 18).
- **Ce que la plateforme contrôle :** quantité servie **égale à 0, ou comprise entre le minimum du client et son montant** (pour « totalité » : 0 ou le montant) ; coût au taux ferme au plus égal au plafond signé ; cohérence avec le communiqué de résultats (taux servi, montants).
- **Avis au client :** *servi* (titres, taux, montant à régler s'il reste dû) ou *non servi* (rien n'est dû).
- **Argent :** à ce stade rien ne bouge côté plateforme.

### Phase 8 · Règlement-livraison

- **Qui :** le client (s'il lui reste à payer), la société, le SVT, le teneur de compte.
- **Ce qui se passe, à la date de valeur :** la société règle le SVT ; les titres sont inscrits au **compte-titres du client chez la société** (ou chez son teneur) ; elle **confirme** à la plateforme ; la plateforme met à jour la position et envoie l'avis. **« Réglé » se lit à la confirmation de la société avec sa pièce** ; sans pièce, l'état reste *déclaré par la société*.
- **Documents :** avis d'opéré, relevé de position, attestation d'inscription au compte-titres.

### Phase 9 · Vie du titre

Avis de coupon à J-3 et J, remboursement à l'échéance ; le gain d'un bon est la différence entre le prix précompté payé et le nominal remboursé (K-05). Qui verse au client (la société, son teneur) dépend du modèle de compte : [INCONNU].

## 5. Le parcours de l'argent

**Un seul schéma pour les annonces des sociétés de bourse :**

```
 CLIENT ──paiement (virement, mobile money encaissé par la société)──► COMPTE DE LA SOCIÉTÉ  (coordonnées de l'accréditation)
                                                                       │ la société règle le SVT à la date de valeur
                                                                       ▼
                                                                      SVT ──► BEAC / Trésor ──► titres ──► compte-titres du client
 trop-perçu éventuel ◄──── restitué par la SOCIÉTÉ
 coupons, remboursement ◄── Trésor ◄─ teneur de compte ◄─ société  (selon le modèle de compte, [INCONNU])

 PLATEFORME : ne détient aucun fonds ni aucun titre pour ces annonces ;
              elle reçoit un ABONNEMENT de la société, dû exécution ou non.
```

**Pour les annonces de la maison pour compte propre** (le desk publie comme une société de bourse) : le client paie la **maison**, et l'argent suit les mécanismes déjà décrits dans `adjudication-de-bout-en-bout.md` (provision, banque partenaire, règlement) [INTERPRÉTÉ] : **la maison est alors une société de bourse comme les autres**, avec les obligations de comptabilité, de séparation des fonds et de confirmation qui en découlent. Pour une annonce **pour compte de tiers**, la maison publie au nom de la société qui l'a mandatée : **qui est la contrepartie du client ? [INCONNU]** (question 7).

**Ce que cela simplifie à construire :** pas de grand livre d'espèces pour ces annonces, pas de rapprochement bancaire, pas de séparation de fonds, pas de garde de titres. **Ce que cela exige :** une **confiance organisée** : accréditation exigeante, engagements de service, états *déclaré / confirmé*, restitution du trop-perçu par la société, suspension immédiate d'une société défaillante.

## 6. Les documents

| Document | Émis par | Destinataire | Moment |
|---|---|---|---|
| Dossier d'accréditation, contrat d'abonnement | société, plateforme | plateforme, société | Phase 0 |
| Communiqué du Trésor, de la BEAC | Trésor, BEAC | sociétés, plateforme | Phase 1 |
| Annonce structurée (taux ferme, décote, taux actuariel, conditions) | société, desk | clients, via la plateforme | Phase 1 |
| Simulation du décaissement (non engageante) | plateforme | client | Phase 2 |
| Dossier client, pièces, attestations | client | plateforme, puis société avec consentement | Phase 3 |
| Preuve du consentement au partage | plateforme | société | Phase 3 |
| Convention de compte de la société | société | client | Phase 3 |
| Bulletin d'ordre signé | plateforme ou société | société, client | Phase 4 |
| Accusé d'acceptation (ou de refus motivé) | société | client | Phase 3 ou 4 |
| Coordonnées de règlement (issues de l'accréditation) | plateforme | client | Phase 5 |
| Bordereau de soumission, annexes | société | SVT | Phase 6 |
| Accusé du SVT | SVT | société | Phase 6 |
| Communiqué de résultats | Trésor, BEAC | sociétés, plateforme | Phase 7 |
| Avis servi / non servi | société, plateforme | client | Phase 7 |
| Instruction de livraison ; confirmation du teneur | société, teneur | SVT, plateforme | Phase 8 |
| Avis d'opéré, attestation d'inscription, relevé | société, plateforme | client | Phase 8 |
| Avis de coupon, de remboursement | société, plateforme | client | Phase 9 |

## 7. Qui dit quoi à qui

| De | Vers | Message | Canal v1 | Canal cible |
|---|---|---|---|---|
| Trésor, BEAC | sociétés de bourse | communiqué, résultats | PDF, courriel, site ; **aucune entité ne les centralise** | |
| Société de bourse | plateforme | **communiqué déposé** (PDF), retranscription **validée** | dépôt dans l'espace pro | lecture directe, interface programmable |
| Société | plateforme | annonce ; état du lot, des paiements, du règlement ; résultats | **espace pro** (formulaires, dépôt de fichiers) | interface programmable |
| Plateforme | société | demandes de clients avec dossier partagé ; ordres signés ; consentements | page ou lot de l'espace pro | interface programmable |
| Société | SVT | bordereau, annexes | manuel [DÉCIDÉ] | passerelle (long terme) |
| SVT | société | accusé, résultats, confirmation de livraison | manuel | passerelle |
| Plateforme | client | accusés, acceptation, résultats, avis | WhatsApp, courriel, notification, suivi dans l'application | idem |
| Client | plateforme | choix, dossier, ordre ferme | application | idem |

**Principe :** à chaque flèche, un **accusé** ; à chaque lot, une **empreinte** ; à chaque message d'un tiers, la marque *déclaré* (par lui) ou *confirmé* (par une pièce) [PROPOSÉ].

## 8. Délais et frictions

| Où | Cause | Remède |
|---|---|---|
| Entre communiqué et annonce | saisie manuelle | annonce structurée, grandeurs dérivées par la plateforme, contrôles automatiques : publication en minutes |
| Entre choix et ordre | dossier à refaire chez chaque société | **dossier unique**, partage avec consentement |
| Entre demande et acceptation | la société répond lentement | délai d'acceptation **affiché**, mesuré, comparé entre sociétés ; relance automatique |
| Paiement | virement lent, coordonnées incertaines | coordonnées issues de l'accréditation ; référence stable ; paiement guidé |
| Résultats | saisie manuelle par la société | lot structuré ; contrôles de cohérence |
| Règlement-livraison | confirmation externe tardive | délai affiché ; *déclaré* puis *confirmé* |

**Trois frictions comptent** : le dossier, le paiement, l'attente d'un acteur externe. La plateforme supprime la première par construction ; elle **mesure** la troisième par société, ce qui est aussi un outil de qualité pour le desk.

## 9. Le rôle du desk et de la plateforme : la décision et ses conséquences

### 9.1 Ce qui est retenu

Le propriétaire a répondu à la question « mise en relation ou transaction facilitée » par un ensemble de décisions qui la tranchent dans les faits [INTERPRÉTÉ] : la plateforme est une **place de marché qui apporte des clients à des sociétés de bourse accréditées et les outille, sans exécuter, sans garder de fonds ni de titres, sans percevoir de frais du client, contre un abonnement forfaitaire**. C'est de la **mise en relation outillée** : la mise en relation est complétée par les outils qui suppriment la friction (dossier unique, annonce comparable, suivi), mais **le contrat d'achat et son exécution sont entre le client et la société**.

### 9.2 Ce que fait le desk, et ce qu'il ne fait pas

| Le desk fait | Le desk ne fait pas |
|---|---|
| accrédite, suspend, retire une société | exécute un ordre, transmet au SVT |
| vérifie la cohérence des annonces, retire une annonce avec motif | fixe le prix d'une annonce d'une autre société |
| assiste le client (dossier, compréhension de la page) sans conseiller | recommande une société ou un taux, classe les annonces |
| surveille la qualité (délais, plaintes, litiges), alerte | détient les fonds ou les titres du client |
| publie **comme les autres** (compte propre, ou pour tiers), avec l'étiquette | bénéficie d'un traitement de faveur dans l'affichage |
| traite les incidents (société qui ne répond plus) : relance, suspension, information du client | garantit la livraison ni le taux |

### 9.3 Responsabilités

| Responsable de | Qui |
|---|---|
| exactitude de ce que dit l'annonce (taux, conditions) | **la société** ; la plateforme contrôle la **cohérence** (formules, dates), pas le fond |
| acceptation du client, ouverture du compte-titres, lutte contre le blanchiment | **la société** |
| exécution de l'ordre, livraison des titres, restitution du trop-perçu | **la société** |
| accréditation, qualité de l'information sur la place, loyauté de l'affichage, preuve du consentement, protection des données | **la plateforme** |
| fidélité de la transmission des ordres et des dossiers à la société, disponibilité de la place | **la plateforme** |
| annonces pour compte propre de la maison | **la maison, comme société de bourse** |

**La plateforme s'engage** à une chose précise : **ce que le client lui confie parvient à la société tel qu'il l'a donné** (dossier, ordre, consentement), et ce que la société déclare lui est montré tel quel. **Elle ne promet pas** que la société exécute.

### 9.4 Revenus : ce que le choix implique

- **Abonnement forfaitaire des sociétés, dû exécution ou non** [DÉCIDÉ]. Il est **indépendant de la transaction** : la plateforme n'a donc **pas besoin de contrôler l'exécution** ni de **prouver** une transaction, et **le contournement après la première mise en relation ne lui coûte rien**.
- **Le revenu suit la responsabilité** : parce que la plateforme n'est pas payée à la transaction, elle ne prend pas la responsabilité de l'exécution. C'est cohérent ; **si un jour la plateforme voulait des revenus liés à l'exécution, elle devrait aussi prendre la responsabilité de la contrôler** (statut, confirmations, preuves).
- **Pas de frais pour le client** (DEC-136) : l'argument commercial de la place (un taux, rien d'autre).
- **Ce qui doit se discuter dans le fichier confidentiel** (hors dépôt) : niveaux d'abonnement (par exemple outils inclus ou non : espace pro, tableau de qualité, passerelle), durée, résiliation, ce qui est dû en cas de suspension. Aucun montant n'est écrit ici.
- **Conséquence sur le barème des frais du client** (`src/lib/domain/frais.ts`, cinq règles dont « adjudication.souscription ») : cette règle ne s'applique **pas** aux annonces des sociétés ; elle reste pour les annonces de la maison pour compte propre **si** le propriétaire le décide (question 7).

### 9.5 Le point de conformité, noté une fois

Le propriétaire ne juge **pas nécessaire** de consulter la conformité sur le statut de la plateforme (démarchage, réception-transmission d'ordres, apport de clients) (DEC-138). Le dossier le consigne. **Il ne tranche pas la question** : l'agence, l'autorité ou une société accréditée peut la poser, et la **mise en relation outillée** (transmission de dossiers et d'ordres signés) en est **plus proche** qu'une simple annonce. À garder visible dans `../points-ouverts.md` (PO-42) ; pas de blocage de la construction.

### 9.6 Idée évoquée le 26 décembre 2026 : la plateforme ouvre les comptes-titres et fait transiter fonds et titres [ENVISAGÉ]

**L'idée** (du propriétaire) : la plateforme **ouvre les comptes-titres** de ses clients, **transfère les fonds** des clients intéressés à la société de bourse concernée, **exige de la société qu'elle livre les titres** dans le compte des clients ; ou, **pour plus d'anonymat**, qu'elle les livre dans **le compte-titres d'opération de la plateforme**, qui les **restitue ensuite** aux clients dans leurs comptes respectifs. Elle n'est **pas décidée** : elle est consignée comme **[ENVISAGÉ]** (`../entretien/notes.md`, bloc 5 ; PO-47) ; sa suite, la variante E, est en 9.7.

**Deux variantes :**

- **D1, comptes nominatifs tenus par la plateforme (ou un teneur choisi par elle).** Le client est client de la maison. Fonds : client → plateforme (compte clients de la banque partenaire) → société, **à la date où la société livre**. Titres : la société livre au compte nominatif du client. La société **voit** le client (numéro de compte, nom) : pas d'anonymat à son égard.
- **D2, compte d'opération collectif de la plateforme (« omnibus »).** Les titres sont livrés au compte d'opération de la maison, qui les **répartit** en interne entre ses clients. La société ne voit que **la maison**. L'anonymat est total à son égard ; **la maison conserve le client**.

**Ce que ces variantes apportent** : la **livraison contre paiement** (la plateforme ne verse les fonds à la société qu'à la confirmation de la livraison : la protection la plus forte du client) ; l'**argent déjà prêt** si le client a une provision (un ordre sans virement externe : moins de friction qu'en C pour un client qui revient) ; la **maîtrise du trop-perçu** et des restitutions ; la **visibilité complète** (la plateforme **sait** si les fonds et les titres sont arrivés : fini l'état « déclaré par la société ») ; **le client reste celui de la maison** (plus de contournement possible après la première mise en relation, donc des revenus qui peuvent suivre l'activité) ; une base partielle déjà dans le prototype (journal d'espèces, réserve, journal de titres calculé, ouverture d'un compte-titres chez le SVT à l'approbation).

**Ce qu'elles coûtent :**

| Sujet | D1 | D2 |
|---|---|---|
| Statut de la maison | **teneur de compte, ou client d'un teneur tiers** : détention de fonds et de titres de tiers ; nature de l'agrément (PO-16) à établir | idem, et **intermédiaire (client collectif) auprès de la société** ; celle-ci **doit pouvoir se reposer** sur la connaissance du client faite par la maison : la maison porte seule la lutte contre le blanchiment de tous ses clients |
| Titres | inscrits au nom de chaque client | **inscrits au nom de la maison** pendant l'intervalle : **si la maison défaille, les titres des clients sont exposés** sans séparation et registre impeccables |
| Registre | chez le teneur | **registre interne** de la maison (comme l'option A de la Place de marché, § 2 de `docs/place-de-marche.md`, que le propriétaire n'a pas retenue le 28 novembre 2026 : il avait choisi le teneur de compte tiers) |
| Fonds | compte clients, rapprochement quotidien, séparation | idem |
| Responsabilité | défaillance de la société après paiement : la maison est entre le client et la société | idem, plus erreur de répartition des titres |
| Anonymat vis-à-vis de la société | non | **oui** |
| Construction | grand livre d'espèces avec rapprochement, comptes-titres, livraison contre paiement, passerelle de livraison | D1, plus registre interne et répartition quotidienne |
| Calendrier du 31 janvier | **lourd** | **plus lourd** |

**Interactions avec les décisions déjà prises** :

- **DEC-136** (pas de frais au client ; abonnement dû exécution ou non, « parce qu'il sera difficile de contrôler l'exécution jusqu'au bout ») : **avec D1 ou D2, la plateforme contrôle l'exécution** (elle tient fonds et titres). Le motif de l'abonnement seul disparaît ; **les coûts et les risques montent**, alors que le revenu resterait un abonnement forfaitaire. À reposer avec le fichier confidentiel : le revenu suit-il la responsabilité ?
- **DEC-138** (pas de consultation de la conformité) : détenir fonds et titres de tiers est **l'activité réglementée la plus nette** ; la variante D **ne peut pas** se construire sans établir ce que l'agrément permet. Le dossier ne tranche pas : il écrit que **cette variante en dépend**.
- **Question de fond (PO-47)** : **être une place de marché** (légère, abonnement, la société garde le client, fonds et titres) ou **un courtier qui route vers plusieurs sociétés exécutantes** (garde, livraison contre paiement, client conservé, frais possibles). Ce sont **deux métiers** ; les réponses déjà données (abonnement, aucun frais client, aucune consultation) cadrent le premier ; l'idée du 26 décembre cadre le second. Les mélanger donne les coûts du courtier avec les revenus de la place.

**Ce qu'on peut faire sans choisir tout de suite** [PROPOSÉ] :

1. **Version 1 en variante C** (orchestration, paiement direct à la société, titres livrés chez elle), **avec une architecture qui accepte D** : les coordonnées de règlement, la destination de livraison et le compte de titres sont des **champs de configuration par société**, pas du code ; le module d'espèces et le journal de titres existent déjà côté maison et se réutilisent.
2. **Une option pour le client, par société** : « payer directement la société » ou « payer par ma provision et recevoir mes titres sur mon compte-titres Guichet », **offerte seulement** par les sociétés qui acceptent la livraison contre paiement et qui s'engagent à livrer sur le compte indiqué. Ce n'est plus exclusif : la maison ne prend la garde **que** pour les clients qui la choisissent.
3. **Décider D après l'avis sur l'agrément** (PO-16) et la décision sur le modèle de revenus.

### 9.7 Suite de l'idée, 26 décembre 2026 : la plateforme, cliente de la société, puis cession aux clients (variante E) [ENVISAGÉ]

**L'idée du propriétaire, telle que je la comprends.**

1. La plateforme s'interpose entre les clients intéressés et la société de bourse. Elle est **officiellement la cliente de la société** : un seul client, qui en représente une multitude.
2. Le Trésor exige que les **fonds soient disponibles** : la plateforme **collecte** ceux des clients et **les route** vers la société.
3. La société souscrit **au nom de la plateforme** ; les titres sont **livrés au nom de la plateforme**.
4. La plateforme **remet ensuite les titres aux clients réels**, à leur nom : un « primaire » (la plateforme auprès de la société), suivi d'un « secondaire » (les clients auprès de la plateforme).
5. Avant la séance, la plateforme **promet** au client de lui livrer les titres à son nom **si sa proposition est retenue** à l'adjudication.
6. Le tout en **quelques jours**.

Marque : **[ENVISAGÉ]**, non décidée (`../entretien/notes.md`, bloc 5 ; PO-47, PO-48).

**Ce que E change par rapport à D2** (§ 9.6) : en D2 la société livrait au compte d'opération de la plateforme, mais le client restait le client de la société. **En E la société n'a qu'un client, la plateforme**, qui seule doit quelque chose aux investisseurs. La promesse de livraison est **celle de la plateforme**, non celle de la société. C'est ce qui donne l'anonymat total, et c'est ce qui déplace toute la responsabilité.

#### Le parcours

```
 CLIENTS ─(1) ordre ferme + provision ─► PLATEFORME ─(2) fonds routés, ordre groupé ─► SOCIÉTÉ ─(3) soumission ─► SVT / Trésor
    ▲                                    │  « promesse : titres à votre nom si retenu »                          │
    │                                    │                                                                       ▼
    │                                    ◄────────(5) titres livrés AU NOM DE LA PLATEFORME ◄───── séance, résultats, valeur
    └──(6) remise des titres à chaque client, à son nom ; restitution du solde non servi ◄──────┘
```

| Temps | Qui | Ce qui se passe | Argent | Titres | Le client voit |
|---|---|---|---|---|---|
| **S − n** | client, plateforme | ordre ferme ; **promesse conditionnelle** ; fonds mis en provision | client → compte clients (banque partenaire) | rien | « promesse de livraison si servi » |
| **S − 1** | plateforme | clôture de sa collecte ; calcule l'ordre **groupé par annonce** ; route les fonds | compte clients → **société** (avant l'exigence du Trésor) | rien | « ordre transmis » |
| **S** | société, SVT | soumission **au nom de la plateforme** ; séance | fonds chez la société | rien | « en séance » |
| **S + résultats** | société, plateforme | allocation à la plateforme ; **la plateforme répartit entre ses clients** (règle publiée, arrondis) | le non-servi est restitué | rien | « servi : x titres » ou « non servi » |
| **V (valeur)** | société, teneur | règlement-livraison ; titres inscrits **au compte de la plateforme** | la société règle le SVT | **chez la plateforme** | « titres en route » |
| **V + n** | plateforme, teneur | **cession / remise** : transfert vers le compte-titres de chaque client | aucun mouvement de prix (même prix) | **chez le client** | « titres reçus » |

*Les délais exacts de la séance, de la date de valeur et du transfert entre comptes sont **[INCONNU]** (PO-44) ; ils décident de la durée pendant laquelle la plateforme détient les titres des clients.*

#### Ce que l'idée apporte

- **L'anonymat total à l'égard de la société, du SVT et du Trésor** : ils ne connaissent que la plateforme.
- **Une seule relation, un seul contrat, un seul accès** pour la société : plus de dossier client à instruire, plus de convention à signer par chaque investisseur. L'argument commercial est fort pour attirer les sociétés.
- **Les fonds sont disponibles à l'heure exigée**, parce que la plateforme les a rassemblés avant.
- **Aucun virement externe pour le client** qui a déjà une provision.
- **Le suivi est complet**, puisque la plateforme tient toute la chaîne.
- **Le risque de marché de la plateforme peut rester nul** : si elle soumet **exactement les montants collectés**, au **prix de l'annonce**, et répartit **au prorata** de ce qui lui est servi, elle ne garde ni position ni écart de prix (restent les arrondis, voir plus bas).

#### Le point juridique central : qu'est-ce que la « cession » ?

Deux lectures, à faire trancher par un juriste [HYPOTHÈSE de l'auteur, pas un avis]. **Le propriétaire a relevé (26 décembre) que l'achat-revente et la promesse sont « assez similaires » : il a raison, je les réunis en une seule lecture, E2**, avec deux façons de rédiger le contrat.

| Lecture | Qui est propriétaire des titres entre V et V + n | Si la plateforme fait faillite | Remarque |
|---|---|---|---|
| **E1 · mandat** : la plateforme souscrit **en son nom pour le compte des clients** (commission) | **les clients, dès l'allocation** ; la plateforme n'est que titulaire inscrite | les clients **devraient** revendiquer leurs titres, **si** le montage et les registres le prouvent | le plus protecteur ; le transfert n'est qu'un changement d'inscription, pas une vente |
| **E2 · la plateforme, propriétaire intermédiaire** : elle **souscrit pour elle**, puis **remet** les titres aux clients | **la plateforme**, jusqu'à la remise | **les clients sont créanciers ordinaires** de la plateforme : ils peuvent perdre | la plateforme est **contrepartie** du client, avec le statut que cela suppose |

**E2 se rédige de deux façons** (c'est le contrat du client qui change, pas la structure) :

| Rédaction | Ce que dit le contrat | Ce que le client peut exiger |
|---|---|---|
| **E2-a · promesse de livraison** | la plateforme **promet de livrer** des titres à son nom, **si** sa proposition est retenue ; pas nécessairement une « vente » | la livraison (ou le remboursement, à défaut) |
| **E2-b · revente à zéro frais** | la plateforme **revend** au client les titres obtenus, **au prix de l'adjudication**, sans frais | la même chose, formulée comme une vente |

**Ce que l'étiquette ne change pas** : un juge ou une autorité regarde **ce qui se passe** (qui détient, qui supporte quoi), pas le mot choisi. Appeler « promesse de livraison » ce qui est en fait une détention puis une vente **ne retire pas** la qualification, ni le risque de faillite pour le client. La rédaction décide de **trois choses** seulement : **le moment** où la propriété et le risque passent au client, **ce que le client peut réclamer** en cas de manquement, et **le texte du risque** qu'il lit. À faire relire par un juriste avant toute mise en ligne.

**Ce que le propriétaire a décrit est donc E2** : **la lecture la plus engageante pour la plateforme, et la plus risquée pour le client**. **E1 est préférable** pour protéger le client, au prix d'un montage plus strict. **Le mot « marché secondaire » est à éviter** dans les textes : il désigne un lieu de négociation régulé ; **« remise des titres »** dit ce qui se passe.

**Prix.** La remise se fait **au prix de l'adjudication**, sans écart : c'est ce qui préserve le « client sans frais » (DEC-136). Un écart ferait de la plateforme un négociateur pour compte propre.

#### À quel instrument connu la promesse ressemble-t-elle ? [HYPOTHÈSE de l'auteur, pas un avis]

Question du propriétaire (26 décembre 2026) : la promesse de livraison s'apparente-t-elle à un *forward* entre le client et la plateforme, ou à un autre instrument bien connu ?

| Analogie | Ce qui ressemble | Ce qui diffère | Conséquence si la qualification est retenue |
|---|---|---|---|
| **Contrat à terme (forward)** : prix fixé maintenant, livraison à la date de valeur | prix connu à l'avance (le taux de l'annonce) ; livraison plus tard | la promesse est **conditionnelle à l'allocation** : si rien n'est servi, rien n'est dû ; le prix est celui de l'adjudication, sans écart de marché | des règles propres aux instruments à terme peuvent s'appliquer (qui peut en vendre, avec quel statut) |
| **Opération « à émettre » (*when-issued*)** : vente à terme d'un titre pas encore émis | le titre n'existe pas au moment de l'engagement ; livraison une fois émis | une telle opération se traite en principe entre professionnels, sur un marché ; ici la plateforme n'a pas de position ni de risque de prix | idem ; en outre, la notion de lieu de négociation peut être évoquée |
| **Option** | engagement conditionnel | **à écarter** : dans une option le détenteur paie une prime et **choisit** d'exercer ; ici le client ne paie pas de prime et **n'a pas le choix** : si des titres lui sont servis, il doit payer. L'analogie exacte est un **contrat à terme conditionnel** (condition : l'allocation, plus les fonds à temps et le KYC) | |
| **Souscription par un intermédiaire** (placement primaire : l'intermédiaire souscrit pour ses clients, puis leur remet les titres) | c'est le schéma décrit ; **E1 (mandat)** s'y rattache directement | | la qualification la plus courante pour un placement primaire ; **rien d'un dérivé** |
| **Précommande** (produit pas encore créé, prix fixé, livraison suit) | image simple pour le client | langage de consommation, sans valeur de qualification | |

**Lecture.** Quelle que soit l'étiquette, **la qualification se juge sur ce qui se passe** (qui détient, qui supporte quoi), et elle appartient à un juriste. **Un argument de plus pour E1** : il se lit comme une souscription par intermédiaire, non comme un instrument dérivé. Si la rédaction E2 (promesse ou revente) est retenue, **vérifier qu'elle n'entraîne pas** les règles propres aux instruments à terme ou aux opérations « à émettre » dans chacun des six pays [INCONNU]. À rattacher à PO-48.

#### Le contrat du client : signé automatiquement, valable sous conditions [ENVISAGÉ, 26 décembre 2026]

**Ce que le propriétaire décrit.** Un contrat **à rédiger**, **signé automatiquement** dans l'application, **valable à deux conditions** : (1) le client **a acheminé ses fonds à temps** ; (2) son **KYC est bien établi**.

**Lecture de l'auteur : ce sont des conditions suspensives.** La promesse de la plateforme **ne naît** que si les deux sont remplies avant l'heure de clôture ; sinon **elle ne s'applique pas**, et **rien n'est transmis** à la société. Ce n'est pas une exclusion de responsabilité : c'est ce qui **définit** la promesse.

| Condition | À définir précisément | Si elle n'est pas remplie |
|---|---|---|
| **Fonds à temps** | **« reçus »** veut dire : **crédités et disponibles** sur le compte dédié, pas « paiement initié » (un virement ou un paiement mobile peut tarder) ; **heure limite** de la plateforme, **avant** celle de la société ; **montant** : au moins celui de l'ordre ; **origine** : le compte du client lui-même | **pas de promesse, pas de transmission**, restitution des fonds reçus tardivement, sans frais ; le client est averti **tout de suite** |
| **KYC établi** | **quel niveau** exactement (identité vérifiée, justificatif d'adresse, origine des fonds au-delà d'un seuil, filtrage sanctions et personnes exposées) ; **quand** : **avant** la collecte de fonds, pas après | **pas d'ordre** ; **aucun fonds accepté** d'un client sans KYC, pour ne pas détenir des fonds d'origine inconnue |
| **Adjudication** | la promesse est **de livrer si servi** ; la **quantité servie** dépend de la séance | non servi : **restitution intégrale**, rien d'autre n'est dû |
| **Livraison par la société** | ce que la plateforme promet **si la société ne livre pas** (délai, remboursement, recours) | à rédiger avec soin : c'est le point où la plateforme est le plus exposée |

**Ordre des étapes proposé** [PROPOSÉ] : **KYC d'abord**, puis **signature** du contrat, puis **fonds**. L'ordre n'entre pas dans l'état *promesse faite* tant que les deux conditions ne sont pas remplies (états à ajouter : *en attente de KYC*, *en attente de fonds*, *promesse faite*, *caduque*).

**Signature automatique.** Le prototype signe déjà **au PIN du compte** (DEC-072). Il faut : le **texte exact et sa version** affichés **avant** la signature, **les conditions en évidence** (pas dans un lien), l'**horodatage**, l'empreinte de ce qui a été accepté, la conservation. La **valeur juridique** d'une signature électronique sur ce contrat, **dans chacun des six pays**, est **[INCONNU]**. Un contrat **d'adhésion** (le client ne le négocie pas) est exposé à la lecture des clauses abusives : tout ce qui retire un droit doit être clair.

**Contenu minimal du contrat** (squelette à faire rédiger) : les parties ; l'objet (promesse de livraison, ou revente à zéro frais) ; **le prix = celui de l'annonce, aucun frais** ; **les conditions** ci-dessus ; la **règle d'allocation** (prorata, arrondi à l'entier inférieur, **destination des résidus**) ; les **délais** (remise des titres, restitution) ; le **compte-titres** du client ; **ce qui arrive si la société ne livre pas** ; le **droit de se retirer** avant l'heure limite ; la **conservation et la transmission aux autorités** des données du client ; la loi et la juridiction **par pays** ; les **deux langues** (français, anglais) ; le **texte du risque** (le taux est ferme, la quantité servie ne l'est pas ; `ETALON.md` § 10).

#### Ce que cela demande à la plateforme

| Côté | Contrainte |
|---|---|
| **Entité** | une personne morale, avec des comptes bancaires **dédiés** (compte clients séparé), et **un compte-titres à son nom** chez un teneur ; **un par pays** si les six pays ont chacun leur SVT et leur dépositaire [INCONNU] |
| **Société de bourse** | accepte la plateforme comme **cliente** (compte omnibus) : elle exigera la preuve du statut de la plateforme, de ses contrôles de lutte contre le blanchiment et de ses garanties. **C'est la société elle-même, régulée, qui posera la question du statut** : la décision de ne pas consulter la conformité (DEC-138) ne la supprime pas, elle la déplace vers le contrat |
| **Trésor, SVT** | acceptation d'un participant **non bancaire** et **agrégé** ; plafonds par participant ; heure de réception des fonds ; **nature de l'ordre** (concurrent ou non concurrent) [INCONNU] |
| **Clients** | contrat clair : promesse conditionnelle, règle d'allocation, ce qui arrive en cas de non-livraison par la société ; **leur compte-titres** (à ouvrir, chez qui ?) |
| **Autorités** | identification **du bénéficiaire effectif** : l'anonymat vis-à-vis de la société est **commercial**, il **ne tient pas** face à une autorité qui peut exiger de remonter aux clients ; la plateforme doit **pouvoir les nommer** |
| **Six pays** | une règle fiscale, un dépositaire, un régime de la cession et de l'agrément **par pays** |

#### Les risques

| Risque | Ce qui se passe | Gravité | Parade possible |
|---|---|---|---|
| **Faillite de la plateforme** entre V et V + n (et pour les fonds, entre la collecte et le règlement) | en E2, **les clients sont créanciers ordinaires** ; en E1, ils revendiquent si le montage et les registres le prouvent | **majeure** | E1, comptes de tiers dédiés, registre quotidien, délai V → V + n le plus court possible, audit externe |
| **Défaillance de la société** (ne livre pas, ou en retard) | **la plateforme a promis** au client : elle doit livrer ou rembourser, quel que soit le recours qu'elle a contre la société | **majeure** | contrat avec la société : délais, pénalités, garantie ; **limiter** la promesse (« sous réserve de livraison par la société ») dans la mesure permise ; plafonner l'exposition par société |
| **Concentration** : tous les fonds partent chez une ou quelques sociétés | une défaillance atteint des milliers de clients | élevée | plafond par société et par séance, répartition |
| **Statut** : activité de **détention de fonds** et de **titres de tiers**, de **négociation** pour compte propre (E2), ou de **commission** (E1) | **peut exiger un agrément** que la plateforme n'a pas ; la société peut refuser le compte ou le rompre | **majeure** | qualification juridique **avant** de contracter ; sonder une société candidate sur ce qu'elle exige (PO-48) |
| **Blanchiment** : un compte omnibus agrège des clients inconnus de la société | la société ne peut pas vérifier ; elle risque sa propre responsabilité ; le compte peut être refusé | élevée | contrôles de la plateforme **auditables**, déclaration de confiance contractuelle, accès de la société à des attestations |
| **Erreur d'allocation ou d'arrondi** | l'allocation entre clients (prorata, arrondi à l'entier inférieur comme K-30) laisse des **résidus** de titres ou de fonds ; un client réclame | moyenne | règle **publiée avant** ; résidus affectés selon une règle écrite (au client ou à un compte d'attente, jamais à la plateforme) ; rapprochement quotidien |
| **Fonds avancés** : la plateforme règle la société avant que les clients aient payé | elle **fait crédit** | élevée | **ne jamais avancer** ; clôturer la collecte avant l'heure ; accepter seulement des fonds reçus |
| **Fonds immobilisés** : le client attend des jours sans savoir | friction, réclamations | moyenne | délais affichés ; restitution immédiate du non-servi |
| **Fiscalité** : droits sur la cession, précompte d'un bon, retenue sur coupon (le gain d'un bon est la différence entre le prix précompté et le nominal) ; **date de propriété** qui décale | le client peut payer deux fois ou perdre un droit | moyenne à élevée | qualifier **par pays** ; si E1, la remise n'est qu'une inscription |
| **Dépendance à un acteur** : le registre de la plateforme (fait **foi**) | une erreur de la plateforme est une erreur de **propriété** | élevée | grand livre des titres **par client**, double écriture, rapprochement quotidien avec le teneur |
| **Promesse mal lue par le client** | « promesse de livrer » lu comme « garantie d'être servi » | élevée (conformité du texte) | texte `ETALON.md` § 10 : le taux est ferme, **la quantité servie ne l'est pas** ; la promesse est **conditionnelle** et dit exactement à quoi |
| **Réputation** : un incident touche toute la place | | élevée | pilote borné |
| **Perte du revenu d'abonnement** | si la société paie un abonnement alors qu'elle n'a plus de relation client à gagner, sa valeur baisse ; si la plateforme perçoit un frais, il faut le dire (DEC-136) | moyenne | rediscuter dans le fichier confidentiel |

#### Constructions nécessaires

Déjà présent dans le prototype (base, **non suffisant**) : journal d'espèces par client, réserve (K-33), calcul d'allocation à l'entier inférieur (K-30), états de l'ordre. Écarts connus qui touchent E directement : un seul des trois chemins vers « réglée » écrit l'espèce (P3) ; le sous-compte non ouvert n'est pas filtré au bordereau (P5).

À construire pour E : un **grand livre des titres par client**, distinct du compte de la plateforme et rapproché de celui du teneur ; un **moteur d'allocation** (règle publiée, résidus) ; un **moteur de remise** (instructions de transfert, états *à remettre / remis / en erreur*) ; la **contrepartie « société »** (un compte omnibus par société et par pays, plafonds) ; la **promesse** et ses **conditions** comme objets de première classe, avec preuve horodatée ; les **états d'ordre** *promesse faite*, *fonds routés*, *servi*, *titres à la plateforme*, *remis* ; un **rapprochement quotidien** (clients, plateforme, société, teneur) ; la **piste d'audit** vers le bénéficiaire effectif. **Beaucoup plus lourd que la variante C.**

#### Mon avis

**E est la réponse la plus cohérente à « anonymat, aucune friction, un seul interlocuteur », et la plus lourde.** Elle ne déplace pas le risque de marché (qui peut rester nul), elle concentre **le risque de garde, de statut et de promesse sur la plateforme**. Conditions pour l'envisager, dans l'ordre :

1. **Une société candidate** qui accepte, par écrit, d'ouvrir un compte omnibus à une plateforme non régulée, et ce qu'elle exige (c'est une question commerciale, pas une consultation de la conformité) : **PO-48**.
2. **Une qualification du montage par un juriste compétent** : choisir **E1 (mandat)** plutôt que E2 (les deux rédactions comprises), et vérifier qu'il protège réellement les titres des clients.
3. **Une structure qui résiste à la faillite** : comptes de tiers dédiés, registre propre, séparation.
4. **Les règles de neutralité** : prix de l'annonce, montants exactement collectés, répartition au prorata, résidus à une règle écrite.
5. **Un texte de promesse** relu (`ETALON.md` § 10).
6. **Un pilote** : une société, un pays, une séance, un plafond bas.

**Cheminement possible [PROPOSÉ] :** version 1 en variante C ; E en **pilote après la version 1**, la configuration par société (coordonnées, destination de livraison, mode « omnibus ») étant prévue dès maintenant. Mélanger E avec les revenus de la place (abonnement seul) reste un risque : la plateforme prendrait la responsabilité d'un courtier sans la rémunération d'un courtier.

## 10. Ce que cela change dans le dossier

- **Cahier des charges** : nouveaux services (espace pro des sociétés, accréditation, annonce structurée avec dérivation des grandeurs, partage de dossier avec consentement, tableau de qualité par société, suivi *déclaré / confirmé*, abonnement), EF-01 « 116 services » devient « 116 plus ceux-ci », EP-03 (« société de bourse ») devient « sociétés de bourse accréditées, plusieurs », EF-04 (« une seule ligne Frais ») s'adapte (voir plus haut) [**à intégrer après validation du propriétaire** : le cahier de la cible et le cahier des charges portent aujourd'hui une note renvoyant à cette annexe].
- **Sécurité** : une société ne lit que ses annonces, ses clients **consentants** et leurs ordres ; aucune société ne lit les clients d'une autre ; les coordonnées de règlement ne sortent que par l'accréditation ; une annonce ne contient jamais un numéro de compte libre ; un utilisateur pro n'écrit que dans son organisation ; second facteur obligatoire ; journal de ses actes.
- **Recette** : fiches nouvelles pour chaque phase ; bouchons `SDB` (plusieurs, avec des conditions différentes) et `SVT`.
- **Calculs** : une formule officielle de taux actuariel, décote, prix, rendement (EF-02) avant de comparer des vendeurs.

## 11. Questions bloquantes

| # | Question | Pourquoi elle bloque |
|---|---|---|
| 1 | Société de bourse et SGI : synonymes ? La maison est-elle elle-même une société de bourse qui publie à côté des autres ? | rôle de la maison |
| 2 | **Accréditation** : critères, qui décide, durée, motifs de suspension, engagements de service (délais d'acceptation, de confirmation, de restitution), pénalités | contrat, qualité |
| 3 | **Où se signe l'ordre** : dans la plateforme (PIN du compte, valeur probante pour la société ?) ou dans l'espace de la société ? | preuve, contrat |
| 4 | **À quelle date l'argent est-il exigé** : à la soumission au SVT, ou à la date de valeur ? | friction du client ; immobilisation |
| 5 | **Règles de la séance et de l'allocation** : prix unique ou non, soumissions non concurrentielles, allocation par société puis par client, quotas | calcul des résultats, texte au client |
| 6 | **Formule officielle** du taux actuariel, de la décote, du rendement : laquelle des trois ? | comparer des vendeurs |
| 7 | **Annonces de la maison** : pour compte propre, la maison applique-t-elle des frais (le barème existe) ou comme les autres un taux sans frais ? Pour compte de tiers : qui est la contrepartie du client, la société mandante ou la maison ? | EF-04, barème, responsabilité |
| 8 | **Partage de dossier** : une société accepte-t-elle un dossier constitué ailleurs, quelles pièces complémentaires, quel texte de consentement (validé par qui ?) | principal gain de temps |
| 9 | **Défaillance d'une société** après paiement du client (séance passée) : qui rembourse, quelles garanties | risque principal du client |
| 10 | **Qui tient le compte-titres** du client : la société, un teneur tiers ? Où sont inscrits les titres livrés ? Qui verse coupons et remboursement ? | livraison, position |
| 11 | **Six pays** : une société par pays ? un SVT par pays ? règles locales | multiplie les cas |
| 12 | **Retrait de consentement** et conservation : durée côté société, droit à l'effacement | protection des données |
| 13 | **Niveaux d'abonnement** et outils inclus (à traiter **dans le fichier confidentiel**) | modèle économique |
| 14 | **Qui peut déposer un communiqué** : seulement une société de bourse accréditée, ou aussi un SVT, un Trésor, une société de gestion ? La validation exige-t-elle deux personnes de la société ? | confiance dans la source (PO-49) |
| 15 | **Responsabilité d'une retranscription fausse** (une date, une heure limite) qui fait manquer une séance à un client ; clause avec la société qui valide ; PDF falsifié | risque principal du communiqué |
| 16 | **Syndication domestique, rachat de ligne, communiqué à plusieurs lignes** : la version 1 les traite-t-elle (RCA, Guinée équatoriale) ? | périmètre (PO-50) |
| 17 | **Heure à laquelle le Trésor ou le SVT exige les fonds** : aucune des cinq pièces ne l'écrit, seule la date de règlement l'est | friction, clôture de la collecte |
| 18 | **Allocation avec des ordres « totalité » et des minimums** : dans quel ordre la société les retire-t-elle quand le prorata ne les satisfait pas, et redistribue-t-elle le reliquat aux autres ? La règle est-elle publiée avant la séance ? | équité entre clients, résidus (PO-51) |

## 12. Un exemple de bout en bout, avec des personnes fictives

> **Tout est fictif, sauf le communiqué** : la ligne est celle du communiqué du Congo n° 00656 (BTA 26 semaines, séance du mardi 29 décembre 2026, valeur le jeudi 31 décembre, 15 000 M FCFA, nominal 1 000 000 FCFA, échéance le 1ᵉʳ juillet 2027, soit 182 jours). Les personnes, la société (« **Brazza Valeurs** »), le SVT (« **SVT-A** »), les taux, les heures et les montants sont **inventés** pour montrer le déroulement ; aucune ne désigne une personne ou une société réelle. Les heures marquées **(hypothèse)** ne figurent pas dans le communiqué. Le prix suit une **formule indicative** (décote = taux × jours ÷ 360) ; la formule officielle n'est pas arrêtée (PO-45). **L'exemple tient dans quatre jours ouvrés** : le 25 décembre est férié, le 26 et le 27 tombent un week-end.

### 12.1 Le décor

| Élément | Valeur dans l'exemple |
|---|---|
| Titre | BTA 26 semaines du Congo, code `CG1200002232`, échéance 1ᵉʳ juillet 2027 |
| Annonce de Brazza Valeurs | **taux ferme 5,00 %**, minimum 1 bon, fonds à recevoir **avant le lundi 28 décembre, 16 h** (hypothèse), clôture de ses ordres à **17 h** (hypothèse), SVT utilisé : **SVT-A** (dans la liste du communiqué) |
| Prix d'un bon à ce taux | décote = 1 000 000 × 5 % × 182 ÷ 360 = **25 278 FCFA** ; prix = **974 722 FCFA** |
| Ce que Brazza Valeurs soumet au SVT | **600 bons**, la somme des ordres fermes de ses clients |
| Ce que le Trésor sert à Brazza Valeurs | **420 bons**, soit 70 % de la soumission (hypothèse) |
| Frais pour le client | **aucun** (DEC-136) ; Brazza Valeurs paie un abonnement à la plateforme, dû qu'un ordre s'exécute ou non (montant dans le fichier confidentiel) |

### 12.2 Vu par le client : deux clients, deux façons d'être servi

**M. Ngoma** (fictif, Brazzaville, KYC déjà établi sur la plateforme) veut **12 bons** et accepte d'en recevoir **au moins 8** : il choisit **« partiellement, minimum 8 bons »**. **Mme Okemba** (fictive) veut **20 bons** et ne veut **que la totalité** : elle choisit **« uniquement la totalité »**.

| Quand | M. Ngoma voit et fait | Ce que cela change pour lui |
|---|---|---|
| Lundi 28 déc., 9 h 40 | la page de la séance liste **les annonces des sociétés** ; il trie par taux et retient Brazza Valeurs (5,00 %) | rien n'est transmis à personne |
| 9 h 45 | le **simulateur** montre : 12 bons = **11 696 664 FCFA** au plus ; « taux ferme sous réserve d'adjudication ; vous pouvez ne rien recevoir » | un calcul, **aucun engagement** (pas de sondage) |
| 10 h 05 | il **partage son dossier** avec Brazza Valeurs (consentement lu et confirmé) | la société voit son identité **à partir de là seulement** |
| 10 h 40 | Brazza Valeurs **l'accepte** ; notification | il peut ordonner |
| 11 h 05 | il **signe l'ordre ferme** : 12 bons, taux 5,00 %, plafond 11 696 664 FCFA, **« partiellement, minimum 8 bons »** (la case n'est pas pré-cochée) | l'ordre l'**engage** |
| 14 h 20 | il **vire** 11 696 664 FCFA à Brazza Valeurs, avant 16 h (variante C) | l'argent va **à la société**, pas à la plateforme |
| 15 h 10 | « **fonds reçus** — déclaré par Brazza Valeurs » | état déclaré, pas constaté par la plateforme |
| Mercredi 30 déc., matin | « **servi : 8 bons** » ; coût **7 797 776 FCFA** ; **3 898 888 FCFA à restituer** | 8,4 arrondi à 8, **égal à son minimum** : il est servi |
| Jeudi 31 déc., 16 h | « **titres reçus** » ; avis d'opéré ; position mise à jour | échéance le 1ᵉʳ juillet 2027 |

**Mme Okemba**, même parcours jusqu'à la signature (**20 bons, 19 494 440 FCFA, « uniquement la totalité »**). Le mercredi matin, avis : **« non servi »**. Sa part prorata serait de 14 bons, **moins que les 20 demandés** : **rien n'est dû** et ses **19 494 440 FCFA lui sont restitués** en entier.

### 12.3 Vu par la société de bourse (Brazza Valeurs)

**Avant le lundi 9 h.** Elle a déposé le communiqué n° 00656 le jeudi 24 au soir (PDF), relu la retranscription, **validé** : elle engage sa responsabilité sur les dates. Puis elle a publié son annonce (taux 5,00 %, minimum 1 bon, SVT-A, heures).

**Lundi.** Elle voit arriver des dossiers, **accepte ou refuse** chaque client (délai affiché), **confirme la réception de chaque virement**. À 17 h elle **clôt** : le carnet est de **600 bons**.

| Client | Demandé | Façon d'être servi | Part au prorata (70 %) | Résultat |
|---|---|---|---|---|
| M. Ngoma | 12 | minimum 8 | 8,4 → **8** | **servi 8** (≥ 8) |
| Mme Okemba | 20 | totalité | 14 | **non servi** (14 < 20) |
| M. Mabiala | 100 | minimum 50 | 70 | **servi 70** |
| Mme Tchicaya | 8 | totalité | 5,6 | **non servi** |
| 36 autres ordres (partiels) | 460 | minimums faibles | 322 | **servis 322** (arrondis inclus) |
| **Total** | **600** | | **420** | **servis 400 ; 20 bons restent** |

**Mardi.** À 8 h 30 (hypothèse) elle remet son **bordereau** à SVT-A : 600 bons au taux de son annonce. La séance se tient ; le Trésor annonce ses résultats avant 15 h ; SVT-A l'informe qu'elle est servie de **420 bons**. Elle **alloue** comme ci-dessus et **saisit** le résultat de chaque ordre sur la plateforme.

**Les 20 bons qui restent** viennent des ordres « totalité » écartés et des arrondis. **Ce qu'elle en fait n'est pas décidé** : redistribuer aux ordres partiels, les garder pour compte propre, ou autre règle **publiée avant la séance** (question 18, PO-51). L'exemple ne tranche pas.

**Jeudi 31.** À la date de valeur elle **règle SVT-A**, les titres sont **inscrits au nom des clients servis**, elle **confirme** le règlement-livraison sur la plateforme, avec sa pièce, et **restitue** les fonds non servis (3 898 888 FCFA à M. Ngoma, 19 494 440 à Mme Okemba, etc.) dans un délai qu'elle affiche.

### 12.4 Vu par la plateforme

| Moment | Ce que la plateforme fait | Ce qu'elle ne fait pas |
|---|---|---|
| Jeu. 24 déc. au soir | reçoit le PDF, le **lit**, propose la retranscription avec la confiance de chaque champ ; Brazza Valeurs corrige et **valide** ; contrôles de cohérence (jours de la semaine, ordre des dates, valeur = séance + 2, nominal 1 000 000, durée 182 jours = 26 semaines) ; **archive** le PDF, **publie** | ne valide pas le fond du communiqué ; **le desk n'a rien à faire** |
| Lun. 9 h | **publie** l'annonce après contrôle de cohérence (taux, décote, prix) | ne fixe pas le taux de Brazza Valeurs ; ne classe pas les annonces |
| Lun. 9 h 40 à 11 h 05 | affiche les annonces à **chaque client, qui les trie lui-même** ; fait le **simulateur** ; recueille le **consentement** et le conserve ; transmet le dossier ; enregistre l'**ordre ferme** avec **sa façon d'être servi** (refuse de signer sans choix ; refuse un minimum de 0 ou supérieur au montant) | ne transmet **aucune** intention à la société avant l'ordre (pas de sondage) |
| Lun. jusqu'à 15 h 10 | affiche « fonds reçus **déclaré par** Brazza Valeurs » | **ne reçoit ni ne garde l'argent** (variante C) |
| Lun. 17 h | **clôt la collecte** avant l'heure de la société | |
| Mar. ou mer. | publie le résultat de chaque ordre **après contrôle** : servi = **0** ou **entre le minimum et le montant** (pour « totalité » : 0 ou le montant), coût ≤ plafond signé, cohérent avec le communiqué de résultats ; **refuserait** « servi 6 » pour M. Ngoma (minimum 8) ou « servi 12 » pour Mme Okemba (20, totalité) | n'**alloue** pas : c'est Brazza Valeurs qui répartit |
| Mar. ou mer., avis | envoie à chaque client son avis **servi** ou **non servi**, et le montant **à restituer attendu** | n'effectue pas la restitution |
| Jeu. 31 | reçoit la confirmation de règlement-livraison, met à jour les **positions**, passe l'ordre à **réglé**, envoie l'**avis d'opéré** | |
| Toujours | **journal d'audit** : qui a déposé, validé, annoncé, consenti, saisi, avant et après ; abonnement de Brazza Valeurs **dû**, qu'un ordre ait été servi ou non | **aucun frais** pour le client ; aucune commission dans un écran |

### 12.5 Ce que l'exemple suppose, et ce qu'il laisse ouvert

- **Variante C** (paiement direct à la société) : en variante E, l'argent de M. Ngoma passerait par la plateforme (compte dédié) et le titre lui serait remis après cession.
- **Prix et taux** : formule indicative, non arrêtée (PO-45) ; le client paie **le prix de l'annonce quel que soit le taux d'adjudication du Trésor** (DEC-135).
- **Heures non écrites dans le communiqué** (limite de souscription, heure d'exigibilité des fonds) : choisies par l'exemple (PO-44).
- **Allocation des ordres « totalité » et du reliquat** : **ouverte** (PO-51).
- **Restitution** : délai et moyen à fixer avec la société ; non tranché (voir aussi la question 9, défaillance d'une société).


## 13. Le montage retenu le 26 décembre 2026 : un intermédiaire agréé, un compte omnibus, des titres livrés en deux temps [DÉCIDÉ, DEC-147]

> **Cette section l'emporte sur les sections 3 à 12.** Celles-ci décrivent le parcours de la **variante C** (le client paie directement la société de bourse, qui le connaît et lui livre ses titres). Le propriétaire a décidé ensuite que **la plateforme centralise l'adjudication à travers un intermédiaire partenaire agréé**, ce qui introduit **la notion d'omnibus** même dans l'adjudication. **Les sections 3 à 12 ne sont pas encore réécrites** : le propriétaire doit d'abord confirmer les points de la fin de cette section.

**Ce qui est décidé** (propos du propriétaire, repris dans `../entretien/notes.md`) :

1. **La plateforme agit comme interface de communication** : elle **centralise les transactions auprès de l'intermédiaire partenaire agréé**.
2. **L'intermédiaire a accès à tout le KYC** et aux détails des clients et de leurs participations.
3. **Le partenaire route les fonds consolidés vers les sociétés de bourse choisies par les clients.**
4. **Ces sociétés présentent les fonds aux SVT pour la procédure d'enchères sous la bannière du partenaire agréé, et non pour chaque client.**
5. **Les titres sont livrés en deux temps** : **d'abord au nom du partenaire**, qui **les alloue ensuite aux noms des clients**.
6. **Le client choisit toujours la société de bourse** dont il retient l'annonce (DEC-134), et **passe toujours un ordre ferme** (totalité, ou partiel avec minimum : DEC-140).

![Adjudication avec un intermédiaire agréé : ordres consolidés, titres livrés en deux temps](schemas/adjudication-omnibus.svg)

| N° | Qui | Ce qui se passe |
|---|---|---|
| 1 | Client | choisit une annonce d'une société de bourse ; **ordre ferme** (totalité, ou partiel avec minimum) ; signe |
| 2 | Plateforme | contrôle, **centralise les ordres de tous les clients** et les transmet au partenaire |
| 3 | Client | **verse les fonds sur le compte d'opérations cantonné** (même RIB, DEC-148 ; plus à la société de bourse) |
| 4 | Intermédiaire agréé | **détient tout le KYC** ; **consolide** par société de bourse et par annonce ; **route les fonds** |
| 5 | Société de bourse choisie | reçoit les fonds **consolidés** ; **présente l'offre au SVT sous la bannière du partenaire** |
| 6 | SVT | tient la séance ; publie les résultats |
| 7 | Société de bourse | reçoit les titres servis, **au nom du partenaire** |
| 8 | Intermédiaire agréé | titres inscrits à son nom ; **alloue aux clients** (totalité, minimum) ; **restitue le non-servi** |
| 9 | Intermédiaire agréé | **second temps** : titres inscrits **au nom de chaque client** |
| 10 | Plateforme | avis d'opéré, position à jour, ordre par ordre |
| 11 | Client | voit ses titres, **à son nom** ; **ne contacte pas** la société de bourse |

**Ce que cela change dans ce qui précède**

| Sujet | Avant (variante C, sections 3 à 12) | Maintenant (DEC-147) |
|---|---|---|
| **Qui est le client de la société de bourse** | **chaque client** | **le partenaire agréé seul** |
| **Qui connaît le client** | la société, après consentement (EM-08) | **le partenaire** ; la société **voit le partenaire**, non les clients [INTERPRÉTÉ, à confirmer] |
| **L'anonymat du client** | incompatible (EM-08) | **atteint à l'égard de la société de bourse et du SVT** ; le partenaire et la plateforme connaissent le client |
| **Où va l'argent** | du client à la société | **du client au compte d'opérations cantonné** (auquel le partenaire est associé), puis **consolidé** vers chaque société |
| **Qui soumet au SVT** | la société, pour chaque client | la société, **pour le partenaire** (un seul ordre consolidé par annonce) |
| **Qui alloue entre clients** | **la société** (prorata, totalité, minimum) | **le partenaire**, qui reçoit un résultat global et applique **la règle de chaque ordre** (PO-51 devient la règle du partenaire) |
| **La livraison** | titres au nom du client | **deux temps** : au nom du partenaire, puis au nom de chaque client (PO-64) |
| **Le consentement du client** | partager son dossier avec la société choisie | **transmettre son dossier au partenaire** (même parcours que pour les fonds) |
| **Le rôle de la société de bourse** | **tout le parcours client** | **présenter l'offre**, recevoir les fonds consolidés et les titres, **sans relation avec les clients** |

**Dans les trois services bancarisés**, la même logique s'applique : **un partenaire de choix par service** (boursier, fonds, adjudication), **la plateforme comme interface et centralisation**. **Seul le marché secondaire permet un contact direct entre les parties** (`partenaires.md`, § 1 bis).

**Ce qui reste à confirmer** (PO-63 à PO-65)
- **Qui est l'intermédiaire de l'adjudication** : Purpose Capital, ou un autre partenaire ? Le même que pour le marché boursier et pour les fonds, ou un partenaire par service ?
- **La société de bourse voit-elle les clients ?** L'auteur lit « non » (elle voit le partenaire) ; le propriétaire dit que le partenaire seul a le KYC.
- **Le SVT accepte-t-il une soumission au nom d'un intermédiaire qui regroupe des clients** ? Que dit la règle de l'adjudication (soumission concurrentielle ou non, plafonds par soumissionnaire, montants minimaux) ? [INCONNU]
- **Le second temps** : qui tient les comptes-titres des clients, dans quel délai, qui répond d'un titre entre les deux temps, comment les coupons et le remboursement reviennent aux clients.
- **L'allocation entre clients au niveau du partenaire** : règle publiée avant la séance, ordre de retrait des « totalité », sort du reliquat (PO-51).
