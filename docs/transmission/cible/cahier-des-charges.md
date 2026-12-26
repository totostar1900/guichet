# Cahier des charges : Guichet, version 1

> **Projet de cahier des charges, à compléter et à faire valider avant signature.** Rédigé le 14 décembre 2026, **complété le 26 décembre 2026 par les services de la place de marché des sociétés de bourse** (section 4.2), à partir du cahier de la cible (`cahier.md`), de l'entretien (`../entretien/notes.md`), du journal des décisions, du plan de recette, des exigences de sécurité et du dossier d'exploitation. Il met ces pièces sous la forme d'un document contractuel : des exigences numérotées, vérifiables, avec les conditions de livraison et de recette. **Il ne tient pas lieu de contrat** : tout ce qui est juridique ou financier y est un **modèle** que le propriétaire et son conseil complètent. Rien de ce qui touche au modèle économique, aux rétrocessions ou au commissionnement n'y est écrit : « existe, voir fichier séparé confidentiel », conservé hors du dépôt.

Marques : **[DÉCIDÉ]** (dit par le propriétaire, ou consigné en DEC-134 à DEC-157), **[PROPOSÉ]** (proposé par l'auteur du dossier, à valider), **[INCONNU]** (réponse manquante), **[À COMPLÉTER]** (case que seul le propriétaire peut remplir : aucune valeur n'est inventée). Retour à l'[index](../README.md) ; le périmètre détaillé service par service est dans le [cahier de la cible](cahier.md).

## 1. Objet et contexte

**1.1 Objet.** Le présent cahier définit ce que **l'agence** (le prestataire) doit **auditer, concevoir, développer, livrer puis exploiter** pour le compte du **propriétaire** (le commanditaire) : la version 1 de la plateforme **Guichet**. [DÉCIDÉ]

**1.2 Contexte.** Guichet est une plateforme qui **connecte investisseurs et opportunités** : placements (titres du Trésor, actions, fonds), Place de marché de gré à gré, comptes, règlements, avec un desk interne qui opère. Elle existe aujourd'hui sous la forme d'un **prototype** (Next.js, Supabase, Vercel) que le propriétaire a décidé de **ne pas corriger** mais de **refondre** [DÉCIDÉ]. Le prototype est une **spécification vivante** : il dit ce que le produit fait, pas ce qu'il doit rester. L'agence n'est liée à aucune technologie [DÉCIDÉ].

**1.3 Public et zone.** Public : « tout le monde ». Pays ouverts à la livraison : les six pays de la CEMAC (Cameroun, Congo, Gabon, Guinée équatoriale, République centrafricaine, Tchad). Langues : français et anglais [DÉCIDÉ] ; espagnol à intégrer [DÉCIDÉ, DEC-157, étendue ouverte, PO-83]. La maison opère sous une licence de la COSUMAF ; la nature et l'état de l'agrément sont [INCONNU].

**1.4 Documents du dossier.** Ils font partie du présent cahier, par renvoi :

| Pièce | Chemin | Ce qu'elle fixe |
|---|---|---|
| Cahier de la cible | `cible/cahier.md` | le périmètre de 116 services, l'écart à combler pour chacun, les partenaires, les règles de la maison |
| Catalogue des services | `existant/services.md` et ses trois relevés | ce que chaque service fait aujourd'hui, avec sa preuve dans le code |
| Calculs | `existant/calculs.md` | 45 calculs financiers avec exemples chiffrés (K-01 à K-45) |
| Données | `existant/donnees.md` | l'origine de chaque famille de données (réel, simulé, démonstration) |
| Journal des décisions | `decisions/journal.md` | 157 décisions (DEC-001 à DEC-157) |
| Plan de recette | `recette/*.md` | une fiche par service (RC-…) et les parcours de bout en bout |
| Sécurité | `securite/securite.md` | constats (S, X) et 24 exigences (E-01 à E-24) |
| Exploitation | `exploitation/exploitation.md` | l'exploitation actuelle, 20 incidents types, la liste de contrôle de bascule |
| Communiqués du Trésor | `annexes/communiques-du-tresor.md` | cinq communiqués réels lus (OTA, BTA, abondement, rachat, syndication), leurs champs, leurs anomalies, le temps disponible |
| Procédure de la place de marché | `annexes/procedure-adjudication-sgi.md` | le workflow cible du communiqué à la livraison des titres : cinq schémas en couloirs par rôle, états de l'ordre, parcours de l'argent, contrôles |
| Adjudication, état du prototype | `annexes/adjudication-de-bout-en-bout.md` | ce que le prototype fait aujourd'hui, avec la maison pour seule intermédiaire |
| Glossaire | `annexes/glossaire.md` | 90 termes |
| Points ouverts | `points-ouverts.md` | 88 questions sans réponse |

**1.5 Ordre de priorité en cas de contradiction** [PROPOSÉ] : (1) le présent cahier ; (2) les décisions du propriétaire datées postérieurement au dossier, consignées par écrit ; (3) le cahier de la cible ; (4) le plan de recette ; (5) la sécurité et l'exploitation ; (6) le catalogue, les calculs et les données ; (7) le code du prototype. **Une contradiction entre le code et le dossier se signale, elle ne se tranche pas seule** : l'agence la remonte au propriétaire (voir 12.2).

## 2. Parties et rôles

| Rôle | Qui | Ce qu'il fait |
|---|---|---|
| Propriétaire (commanditaire) | [À COMPLÉTER : raison sociale, représentant] | décide, répond aux questions de l'agence, personnellement ; valide chaque livrable ; prononce la recette |
| Agence (prestataire) | [À COMPLÉTER : raison sociale, représentant, chef de projet nommé] | audite, conçoit, développe, livre, exploite |
| Direction de la maison | le propriétaire ou son délégué | détient les gestes réservés (barèmes, règlement, mesures, commissionnement) |
| Conformité | [À COMPLÉTER : nom ou fonction] | valide les textes juridiques, la durée de conservation, la signature d'acte, le dispositif de lutte contre le blanchiment |
| Partenaires | banque partenaire (à choisir), Orange et MTN, **sociétés de bourse accréditées (plusieurs)**, sociétés de gestion, teneur de compte | voir section 6 |
| Sociétés de bourse accréditées | plusieurs, choisies et accréditées par la plateforme [DÉCIDÉ, DEC-134] | publient des communiqués et leurs annonces, acceptent ou refusent des clients, exécutent, allouent, livrent ; paient un abonnement (DEC-136) ; voir 4.2 |
| Trésors et BEAC, spécialistes en valeurs du Trésor (SVT) | tiers du marché, sans lien contractuel avec la plateforme [INCONNU pour les SVT] | émettent, tiennent la séance, déposent les ordres ; **la plateforme ne leur fournit aucun service et ne les remplace pas** |

Le dossier est lu par des **développeurs** et un **chef de projet** [DÉCIDÉ]. Le propriétaire est l'interlocuteur unique de l'agence : toute question reçoit une réponse écrite, datée, versée au journal des décisions.

## 3. Périmètre

**3.1 Ce qui est dans le périmètre.** Les **116 services** du catalogue, **sans découpage dans le temps** : « les délais sont les mêmes pour la totalité » [DÉCIDÉ]. Les cinq services d'abord classés « après » en font partie : robot WhatsApp, espace des gestionnaires de fonds, appariement automatique de deux ordres, sondage d'avant séance, commissionnement [DÉCIDÉ le 13 décembre 2026]. Le tableau service par service, avec l'écart à combler, est dans `cahier.md`, section 3 (Reproduire 59, Compléter 33, À qualifier 14, Reproduire puis qualifier 6, Rendre réel 4).

**3.1 bis Les services de la place de marché, en plus du catalogue.** Le 26 décembre 2026 le propriétaire a décidé que plusieurs sociétés de bourse publient sur la plateforme (DEC-134 à DEC-157). Les services correspondants **ne sont pas dans les 116 du catalogue** : ils forment un lot supplémentaire, décrit en 4.2 (exigences EM-01 à EM-13), qui **ne renumérote pas** le catalogue. Ils relèvent de la procédure de changement du 12.3 : **le propriétaire l'accepte en les commandant, mais leur chiffrage en délai et en coût reste à faire par l'agence à l'audit** [PROPOSÉ]. Le propriétaire refusant tout découpage dans le temps, ils sont dans la livraison, sous la réserve de risque du 13.3.

**3.2 Ce qui doit devenir réel.** Le **mobile money** (aujourd'hui simulé) et le **règlement des opérations** (aujourd'hui, un seul des trois chemins de passage à « réglée » écrit le mouvement d'espèces) [DÉCIDÉ].

**3.3 Hors périmètre.** Les pays hors CEMAC ; le modèle économique et la tarification (fichier séparé confidentiel) ; l'avis juridique (tout texte juridique est un **projet** que la conformité fait valider ; **le propriétaire ne prévoit pas de consulter la conformité sur le statut de la plateforme dans la place de marché**, DEC-138, et le dossier ne tranche pas la question, PO-42) ; le **montant des abonnements** des sociétés de bourse (fichier séparé confidentiel) ; l'exploitation commerciale (acquisition de clients, marketing) [PROPOSÉ].

**3.4 Ce que le périmètre ne dit pas.** Si un service demandé n'est pas dans le catalogue, la procédure de changement du 12.3 s'applique. Aucun service du catalogue n'est facultatif.

## 4. Exigences fonctionnelles

> **Principe.** Chaque service du catalogue est une exigence fonctionnelle, identifiée par le même numéro dans le catalogue, le cahier et le plan de recette. L'exigence est satisfaite quand la **fiche de recette correspondante** passe. Le présent cahier ne recopie pas les 116 fiches : il fixe les règles qui valent pour toutes.

| Id | Exigence | Vérification |
|---|---|---|
| **EF-01** | Chaque service du catalogue est livré avec le comportement décrit par sa fiche de recette (`recette/*.md`, RC-<id>), à l'écart près que `cahier.md` déclare (Reproduire, Compléter, Rendre réel, À qualifier). Pour un service « À qualifier », l'agence propose le comportement et le propriétaire le valide **avant** le développement. | Fiche de recette du service passée |
| **EF-02** | **Les calculs financiers donnent les résultats du dossier** (K-01 à K-45) pour les exemples chiffrés. Là où le dossier relève des incohérences (rendement 6,177 / 6,322 / 6,091 %, TRI 6,8629 / 6,8552, frais d'un fonds), l'agence **demande au propriétaire laquelle est juste** avant de coder ; elle ne choisit pas. | Tests unitaires reprenant les exemples ; décision écrite pour chaque écart |
| **EF-03** | **Un calcul a une seule source** dans le code, et chaque calcul porte un test. | Revue ; test de non-duplication |
| **EF-04** | **Une seule ligne « Frais » pour le client** sur toute transaction (estimation, récapitulatif, avis, annexe) : jamais la décomposition, jamais le mot « commission », jamais la destination. Ce que la maison reçoit d'un tiers n'apparaît dans aucune page, aucune table lisible par un client ou un visiteur, aucun journal d'audit (DEC-045, DEC-049, DEC-050, DEC-052). | Test commun à toutes les fiches de transaction (recette 0.4) ; essai de lecture sans authentification (E-01, E-16) |
| **EF-05** | **La signature d'une transaction** se fait dans l'application par un code personnel vérifié côté serveur, et le PDF part par e-mail et par WhatsApp (DEC-072, DEC-073). La signature fait passer l'ordre de « reçue » à « confirmée » ; le desk constate, transmet ou annule, il ne valide pas (DEC-074). Le texte de l'article 4 de la convention est mis en accord avec le mode de signature réel. | Fiches de transaction ; revue du texte par la conformité |
| **EF-06** | **Second regard (« quatre yeux »)** : deux personnes distinctes pour les gestes sensibles listés en E-06. Le propriétaire dit lesquels s'ajoutent à ceux de l'existant. | Essai paramétré sur la matrice des gestes |
| **EF-07** | **Mesures sur un compte** (restriction, gel) posées par la direction seule, avec motif et durée, et levées par elle. | Fiche de recette des mesures |
| **EF-08** | **Aucun chiffre sans date ni unité**, aucune urgence artificielle sur un ordre qui engage de l'argent réel. | Revue d'écran |
| **EF-09** | **Les mises en garde rassurent sans rien retirer** : le geste avant la menace, les mentions obligatoires écrites en toutes lettres (`ETALON.md` § 10 du prototype, repris par le propriétaire). La conformité décide du fond, l'agence n'en retire aucune. | Revue par la conformité |
| **EF-10** | **Multilingue** : toute l'interface, les messages d'erreur, les e-mails, les documents PDF d'ordre et l'aide existent en français et en anglais, et **en espagnol à intégrer** (DEC-157, étendue et calendrier ouverts, PO-83) ; les textes juridiques sont traduits **et validés** par la conformité. Une chaîne sans traduction est refusée par un test. | Test de couverture ; relecture des textes juridiques |
| **EF-11** | **Six pays** : l'ouverture de compte, les devises, les marchés et les documents fonctionnent pour chacun des six pays à la livraison. Les différences par pays (formats, pièces, règles locales) sont listées par l'agence à l'audit et validées. | Parcours d'ouverture de compte rejoué pour chaque pays |
| **EF-12** | **Voix de la maison** : « Mes » pour ce qui est au client, « Votre » pour la maison. | Revue d'écran |
| **EF-13** | **Accessibilité et appareils** : l'usage est d'abord sur téléphone, souvent sur réseau lent. Les écrans clients fonctionnent à 390 px de large, au pouce (cibles d'au moins 44 px), lisibles sans la couleur seule. | Essais sur appareils et réseau ralenti |
| **EF-14** | **Le desk** (écrans d'opération, de conformité, de direction) offre au moins les fonctions des 81 fiches du desk relevées (`existant/desk-A-L.md`, `desk-M-Z.md`), sauf celles que le propriétaire écarte par écrit. | Fiches de recette du desk |

### 4.2 Exigences de la place de marché des sociétés de bourse

> **Statut.** Les décisions qui fondent ces exigences sont **[DÉCIDÉ]** (DEC-134 à DEC-157) ; leur mise en forme ci-dessous est **[PROPOSÉ]** et **n'a pas été relue par le propriétaire**. La description détaillée, avec les cinq schémas par rôle, est `annexes/procedure-adjudication-sgi.md` ; le format des communiqués est `annexes/communiques-du-tresor.md`. Les fiches de recette de ce lot **ne sont pas écrites** (voir 11.7).

**Le principe.** La page Adjudications devient une **place de marché** : plusieurs sociétés de bourse accréditées y publient leurs annonces de participation à une séance (taux ferme, décote, taux actuariel, minimum, heures limites), le client compare, choisit et **ordonne ferme** (pas de sondage : DEC-140). Le même produit peut avoir un **prix différent selon le vendeur**. Le **client ne paie aucun frais** sur ces annonces ; les sociétés paient un **abonnement**, dû qu'un ordre s'exécute ou non. Le desk publie aussi, pour compte propre ou pour compte de tiers.

| Id | Exigence | Vérification |
|---|---|---|
| **EM-01** | **Accréditation et espace professionnel.** Seules les sociétés **accréditées** par la plateforme publient (DEC-134). Chaque société a des **comptes nominatifs**, avec rôles distincts (déposer, valider, publier une annonce, voir les ordres), second facteur obligatoire, et peut être **suspendue** sans effacer son historique. L'abonnement est suivi par société ; **son montant n'est écrit dans aucun fichier partagé**. Critères d'accréditation et documents demandés : [À COMPLÉTER] par le propriétaire et la conformité. | Parcours d'accréditation et de suspension ; essai d'accès entre sociétés (une société ne voit ni les annonces en brouillon ni les clients d'une autre) |
| **EM-02** | **Publication d'un communiqué** (DEC-139). Un acteur du marché accrédité **dépose** le PDF (ou saisit à la main) ; le PDF est **lu et retranscrit champ par champ, chacun avec sa confiance** ; la société déposante **relit contre le PDF affiché à côté et valide** (acte horodaté, signé d'un utilisateur avec son second facteur, qui **engage la société**) ; le PDF est **archivé avec son empreinte**, sa version, le déposant, le valideur. Le client lit la retranscription avec la mention « retranscription ; seul le communiqué officiel fait foi ». **Le desk ne valide pas en temps réel** ; il peut **retirer** un communiqué erroné avec un motif, et les clients concernés sont avertis. Une correction est une **nouvelle version** ; l'ancienne est conservée. Un communiqué est identifié par **(pays, numéro d'ordre)** : un doublon est rattaché, jamais copié. | Parcours de dépôt sur les cinq pièces de `communiques-du-tresor.md` ; essai de retrait par le desk ; essai de doublon |
| **EM-03** | **Contrôles de cohérence à la validation** : les dix de `procedure-adjudication-sgi.md`, phase 1a (jours de la semaine, ordre des dates, valeur − séance voisine de 2 jours, nominal selon l'instrument, code d'émission, durée d'un BTA, durée restante d'un OTA, volume, heure absente signalée, liste des SVT, doublon). Un écart **renvoie à la validation**, il ne bloque pas définitivement : la société peut passer outre avec un motif écrit. | Jeu d'essai reprenant les anomalies relevées (jour de semaine faux, désignation et code qui se contredisent) |
| **EM-04** | **Éléments clés d'un OTA et d'un BTA.** Pour un **OTA** : coupon annuel fixe, valeur nominale 10 000 FCFA, échéance, durée restante, date du dernier coupon (abondement). Pour un **BTA** : intérêts précomptés, valeur nominale 1 000 000 FCFA, **aucun taux dans le communiqué** (il s'adjuge, DEC-029) ; durée en semaines. Communs : pays, émetteur, numéro, code d'émission, procédure, dates et heures (limite, résultats, règlement et valeur), liste des SVT. Le tableau complet est dans la procédure, phase 1a. | Fiches de recette par instrument ; EF-02 pour les calculs |
| **EM-05** | **Communiqués à plusieurs lignes, abondement, rachat de ligne, syndication domestique.** Le modèle de données distingue le **communiqué** (document public), la **ligne** (un instrument avec son code) et l'**annonce** d'une société (son offre sur une ligne). Le prototype ne gère qu'une ligne par brouillon. **Le périmètre de la version 1 sur ces cas est à arrêter** (PO-50) ; en l'absence de décision, ils sont dans le périmètre. | Parcours sur les communiqués RCA (3 lignes, 2 rachats) et Guinée équatoriale (syndication) |
| **EM-06** | **Annonces des sociétés.** Une annonce se rattache à une **ligne d'un communiqué publié**, nomme un **SVT de la liste du communiqué**, fixe sa propre heure limite (**avant** celle du communiqué) et sa date limite de réception des fonds. **Le taux est ferme, la livraison n'est pas garantie** (DEC-135) : l'écran le dit en toutes lettres, avec les chances d'être servi comme une réserve, jamais une promesse. La plateforme contrôle la cohérence (taux, décote, taux actuariel, prix) avec **une seule formule officielle** (PO-45). Le desk peut retirer une annonce avec un motif. | Fiches de recette ; EF-03 ; EF-09 |
| **EM-07** | **Affichage client.** Le client voit **toutes** les annonces d'une séance et **fait lui-même ses tris, filtres et classements** : la plateforme n'en impose aucun (DEC-137). Aucun frais n'est affiché sur ces annonces (DEC-136) : **le prix est le taux annoncé**. Ceci **restreint la portée de EF-04 sur ces annonces** (une ligne « Frais » reste vraie pour les autres transactions) ; ce que la maison reçoit d'une société ou de tout tiers n'apparaît dans aucune page. Pour un BTA, **aucun taux n'est affiché avant les résultats** sauf celui qu'une société annonce, qui est le sien et est écrit comme tel. | Test commun de la recette 0.4 ; revue d'écran |
| **EM-08** | **Dossier partagé et consentement.** Le client remplit son dossier (identité, pièces, KYC) **une seule fois** ; il **consent explicitement**, société par société, à le partager avec celle qu'il choisit ; le consentement est **enregistré, daté, révocable** pour l'avenir. La société **accepte ou refuse** le client avec un motif, dans un **délai borné affiché**. Le client ne peut pas envoyer de fonds avant que son **KYC soit établi**. **L'anonymat total du client vis-à-vis de la société est incompatible avec ce modèle** (la société doit connaître son client pour le servir) : il n'existe que si la variante E est retenue, où la plateforme est la cliente de la société (PO-47, PO-48). | Parcours de consentement et de refus ; essai de lecture hors consentement |
| **EM-09** | **Ordre ferme sur une annonce.** L'adjudication **ne comporte aucun sondage : il n'y a que des prises fermes** (DEC-140) ; le **sondage d'avant séance est un service à part, à décrire plus tard**, et la société de bourse n'en reçoit aucun compte agrégé. Le client **signe l'ordre** dans l'application (code personnel vérifié côté serveur, EF-05) ; l'ordre fige le **montant**, le **taux de l'annonce**, la société, le **plafond de dépense**, l'heure limite, et **la façon d'être servi, que le client doit choisir sans case pré-cochée** : **uniquement la totalité**, ou **partiellement avec un minimum** (au plus le montant, au moins le minimum de l'annonce, multiple de la valeur nominale). Un simulateur calcule le décaissement **sans rien transmettre**. Où la signature se fait et sa valeur probante pour la société : PO-43. | Fiches de transaction ; essai de refus d'un ordre sans choix ou à minimum invalide |
| **EM-10** | **Parcours de l'argent. Révisé le 26 décembre 2026 (DEC-147) : l'adjudication passe par un intermédiaire partenaire agréé en compte omnibus.** Le client verse sur le **compte d'opérations cantonné** (ni au partenaire ni à la plateforme, **même RIB** quel que soit le partenaire, DEC-148) ; le partenaire **consolide** et **route les fonds** vers les sociétés de bourse choisies par les clients ; elles présentent l'offre au SVT **sous la bannière du partenaire** ; les titres sont livrés **en deux temps** (au nom du partenaire, puis au nom de chaque client). La plateforme **centralise les ordres et ne garde ni fonds ni titres**. L'ancienne **variante C** (paiement direct du client à la société) est **écartée** ; les variantes D et E sont **remplacées** par ce montage, dont la qualification reste ouverte (PO-48, PO-63 à PO-65). L'heure à laquelle le Trésor ou le SVT exige les fonds n'est écrite dans aucun des cinq communiqués (PO-44). | Décision écrite ; essai de bout en bout sur bouchon |
| **EM-11** | **Résultats, règlement-livraison, vie du titre.** La société **alloue** ses clients (prorata, arrondi à l'entier inférieur) **en respectant la façon d'être servi de chaque ordre** (un ordre « totalité » non servi en entier, ou dont la part arrondie est sous son minimum, est **non servi**) et saisit le résultat de chaque ordre ; **le sort du reliquat est à décider** (PO-51) ; la plateforme **contrôle** (servi **égal à 0 ou compris entre le minimum du client et son montant**, coût au plus égal au plafond signé, cohérence avec le communiqué) ; le client reçoit l'avis **servi / non servi** et le non-servi est **restitué** ; à la date de valeur la société **confirme** le règlement-livraison avec sa pièce ; la plateforme met à jour la **position** et envoie l'**avis d'opéré**. Les coupons et le remboursement suivent les services existants du catalogue. | Fiches de recette ; EP-03 |
| **EM-12** | **Marché boursier** [PROPOSÉ] : l'ordre sur la cote est **transmis par interface** à l'intermédiaire agréé, qui l'**exécute directement à la BVMAC au nom du client** (DEC-149) et **confirme** ; **la plateforme n'exécute jamais** (DEC-003) ; le **mouvement d'espèces est écrit** au règlement (écart connu de T-05). Procédure : `annexes/procedure-marche-boursier.md` (PO-69, PO-70). | Essai de bout en bout sur bouchon ; essai de l'écriture des espèces |
| **EM-13** | **Gré à gré professionnel, version initiale** [PROPOSÉ] : annonce anonyme, négociation par tours, accord de principe, **contact entre les parties** (moment à décider), contrat d'échange, **blocage et livraison contre paiement par l'intermédiaire**. Procédure : `annexes/procedure-marche-secondaire.md` (PO-71, PO-72). | Parcours complet sur bouchon ; essai du contournement |
| **EM-14** | **Gré à gré professionnel** (DEC-153) : les **sociétés de bourse s'enregistrent comme professionnelles** (KYC, agrément, personnes habilitées, double validation) ; la plateforme **met en relation**. Procédure : `annexes/procedure-marche-secondaire.md`, section 2 bis (PO-79). | Fiche d'inscription ; essai de refus d'un professionnel sans agrément |
| **EM-15** | **Gré à gré particuliers** (DEC-153), **service à part** : **demande de vente validée** par la plateforme et son partenaire ; **titre mis de côté** dans un compte titres dédié ; **annonce anonyme** ; **messagerie anonyme conservée** ; **accord figé et signé** ; **livraison contre paiement par écriture interne** chez le partenaire. Procédure : `annexes/procedure-marche-secondaire-particuliers.md` (PO-76 à PO-79). | Parcours complet sur bouchon ; essai du filtrage des coordonnées ; essai du retrait d'une annonce |
| **EM-16** | **Information et séance de croisement du gré à gré** (DEC-155), **chez les particuliers et chez les professionnels** : **ordres couverts** (titre ou fonds réservés), **séance à heure fixe**, **prix unique** qui échange le plus de titres dans une **bande autour du repère**, **répartition au prorata**, **règlement par écritures internes** chez le partenaire ; **prix indicatif et volume sans noms** avant la séance (au-dessus d'un seuil), **prix et volume publiés après** comme **repères observés** ; **aucune suggestion, aucune consigne personnalisée** ; **surveillance** (ordres annulés, comptes liés). **Mise en service soumise à PO-76.** Annexes : `procedure-marche-secondaire-particuliers.md` section 8 bis, `procedure-marche-secondaire.md` section 4 bis (PO-81). | Essai de la séance sur bouchon ; essai du seuil d'affichage ; essai d'un ordre non couvert ; essai d'un achat-revente entre comptes liés |
| **EM-17** | **Architecture des services** (DEC-156) : **cinq services principaux**, et **des fonctionnalités transversales** (versements et épargne récurrents, gestion de comptes titres, arbitrage, et d'autres) qui **lancent des ordres dans un service ou lisent ce qu'il a produit**, sans partenaire propre. Annexe `architecture-des-services.md` (PO-82). | Revue du tableau avec le propriétaire ; essai d'une instruction permanente vers chaque service ; essai d'un arbitrage entre deux partenaires |
| **EM-18** | **Dossier de rapatriement de l'investisseur diaspora** [PROPOSÉ] : qualification de résidence, **preuve d'apport constituée à l'entrée**, simulation avant le premier apport, **demande de sortie** avec double validation et **suivi par étapes**, retour **uniquement vers un compte étranger au nom du client** ; section du desk (file, pièces manquantes, indicateurs). **Aucune ouverture aux non-résidents avant la levée de PO-84 et PO-85.** Annexe `diaspora-et-rapatriement.md` (PO-84 à PO-88). | Parcours complet sur bouchon ; essai d'une sortie vers le compte d'un tiers (refusée) ; essai d'un dossier sans preuve d'apport (bloqué avant la sortie) |
| **EM-12** | **Rôle du desk.** Le desk **modère après coup** (retrait avec motif, journal d'audit), **assiste le client**, et publie ses propres annonces (compte propre ou compte de tiers). Il **ne valide pas en temps réel, ne classe pas, ne conseille pas**. Pour compte propre : frais du barème ou taux sans frais (PO-46) ; pour compte de tiers : qui est la contrepartie du client (PO-46). | Matrice des gestes (EF-06) ; essai de retrait |
| **EM-13** | **Traçabilité et célérité.** Chaque dépôt, validation, retrait, annonce, consentement et allocation porte son auteur, son horodatage, **avant et après** (audit) et ne se modifie pas : on corrige par une nouvelle version. Les délais réels vont de **moins d'une demi-journée à environ trois jours ouvrés** entre la date du communiqué et la séance : la publication d'un communiqué doit être **possible en quelques minutes** (EN-08). | Essai de chronologie sur les cinq pièces |

### 4.3 Exigences du sondage d'avant séance

> **Statut.** Description du propriétaire du 26 décembre 2026 (DEC-141) : **[DÉCIDÉ]** ; mise en forme : **[PROPOSÉ]**. Le prototype contient déjà un sondage (O-11, T-10) qui **ne correspond pas** : il est ouvert au desk et à tous les clients, sans marge ni partenaire privilégié. Voir `../annexes/sondage-avant-seance.md`.

| Id | Exigence |
|---|---|
| **SO-01** | **Un service distinct de l'adjudication**, avec son environnement et sa page dédiée. Il n'ouvre aucun ordre, aucune signature, aucun mouvement d'argent. |
| **SO-02** | **Seuls des partenaires privilégiés** peuvent sonder une ligne OTA ou BTA ; le rôle, son accréditation et ses droits sont journalisés (PO-52). |
| **SO-03** | Le sondage **simule la participation du public** à la ligne poussée ; il porte partout la mention « simulation : rien n'engage » (PO-53). |
| **SO-04** | Une intention capture le **rendement minimum** pour lequel le client serait partant, une **plage de dates**, un **montant fixe**, la **ligne** et le **pays** ; **aucune marge** (DEC-142). |
| **SO-05** | Les intentions sont **retenues** pour un usage ultérieur : durée, consentement et finalités écrits avant la mise en service ; le client peut les retirer (PO-55). |
| **SO-06** | Le partenaire lit une **demande agrégée sans noms** ; aucune identité ne lui est transmise sans l'accord du client [PROPOSÉ]. |
| **SO-07** | Le client **ne voit pas** la demande agrégée avant de répondre (doctrine du prototype). |
| **SO-08** | Chaque sondage, réponse, lecture et suspension porte son auteur, son horodatage, **avant et après** (audit). |
| **SO-09** | Un sondage a une **durée limitée** : la **date de fermeture** est fixée à l'ouverture et visible du public (DEC-143, PO-59). |
| **SO-10** | Le public est **prévenu par notification push** à l'ouverture ; un second canal existe pour qui n'a pas activé le push [PROPOSÉ]. |
| **SO-11** | Le sondage **se ferme automatiquement** à la date prévue ; aucune réponse n'est reçue après. |
| **SO-12** | Après la fermeture, le **desk analyse** le sondage ; l'état « analysé » **clôt le cycle** : aucune réouverture, aucun ordre automatique. |

## 5. Exigences sur les données et la migration

| Id | Exigence |
|---|---|
| **ED-01** | **Migration ou départ à neuf : [INCONNU].** L'agence propose les deux scénarios à l'audit, avec leur coût et leur risque, et le propriétaire tranche. Aucune donnée réelle de client n'est lue ni copiée avant cette décision. |
| **ED-02** | Les données de **démonstration et de simulation** ne se mêlent jamais aux données réelles ; chaque famille de données porte son origine (`existant/donnees.md`). |
| **ED-03** | Les **données de marché** (cours, bulletins, adjudications, courbes) gardent leur source, leur date et leur droit de réutilisation. Les droits de réutilisation des sources sont [INCONNU] : l'agence ne republie rien dont le droit n'est pas établi. |
| **ED-04** | Le **modèle de données** est documenté (schéma, dictionnaire) et livré avec le code. |
| **ED-05** | **Localisation des données :** [INCONNU]. L'agence chiffre les options et le propriétaire arrête. |
| **ED-07** | **Données de la place de marché.** Les **PDF de communiqués** déposés sont conservés avec leur empreinte ; **leur droit de réutilisation est [INCONNU]** (PO-13) : l'agence ne les rend pas lisibles publiquement sans la décision du propriétaire, et ne les verse jamais dans le dépôt de code. Le **dossier partagé** d'un client n'est lisible que de la société consentie. |
| **ED-06** | **Conservation et effacement :** durées par catégorie approuvées par la conformité (E-21). Les textes actuels parlent de dix ans pour l'identification et les ordres ; aucune durée n'est codée aujourd'hui. |

## 6. Exigences sur les partenaires et les passerelles

> **Mise à jour du 26 décembre 2026.** Il n'y a plus **une** société de bourse partenaire mais **plusieurs**, accréditées, qui publient sur une place de marché où le prix varie selon le vendeur, sans frais pour le client et contre un abonnement (DEC-134 à DEC-138), et qui déposent aussi les communiqués (DEC-139). Le détail est en 4.2 ; la ligne « Société de bourse » du tableau ci-dessous est lue en conséquence.

| Partenaire | Rôle | Mode à la livraison | Exigence |
|---|---|---|---|
| Banque partenaire | détient l'argent des clients | **à choisir** ; [À COMPLÉTER : banque et calendrier] | **EP-01** : rapprochement bancaire sur relevé importé, non déclaré à la main ; séparation des fonds clients (E-17) |
| Orange et MTN | mobile money | **par API**, réel | **EP-02** : versement et retrait réels, avis signés vérifiés, doublons, retards et désordre tolérés ; la couverture par pays est à établir (le code actuel ne couvre que le Cameroun) |
| Sociétés de bourse accréditées (plusieurs) | publient communiqués et annonces ; acceptent les clients ; exécutent ; allouent ; livrent | **espace professionnel** de la plateforme, **lots manuels** pour ce qui n'y est pas | **EP-03** : la plateforme prépare les lots, enregistre les retours **déclarés par chaque société**, rapproche les exécutions ; **aucune société n'a accès aux données d'une autre** ; voir 4.2 |
| Trésors, BEAC, spécialistes en valeurs du Trésor | source des communiqués ; séance ; dépôt des ordres | **aucun** : la plateforme n'est liée à aucun d'eux | **EP-07** : les communiqués sont **déposés par les sociétés** (EM-02), **aucune entité ne les centralise** ; la plateforme ne lit aucun site du Trésor sans que le droit de réutilisation soit établi (ED-03) |
| Sociétés de gestion | souscriptions et rachats de fonds | **lots manuels** | **EP-04** : bordereaux, valeur liquidative de centralisation, parts confirmées |
| Teneur de compte, dépositaire | titres | confirmations | **EP-05** : blocage, livraison, transfert, crédit des coupons |

**EP-06 — Passerelles remplaçables** [PROPOSÉ]. Le propriétaire veut automatiser le plus possible à long terme, sans date. Chaque échange avec un partenaire est donc conçu comme une **interface remplaçable** : aujourd'hui un lot (fichier ou saisie par le desk), plus tard un appel automatique, sans toucher au reste. Le **format des lots** est [INCONNU] et se fixe avec chaque partenaire ; tant qu'il manque, la recette utilise les bouchons décrits en `recette/transactions.md`, 0.2.

**6 bis Fiche, logins et cycle de vie d'un partenaire** (DEC-144, `../annexes/partenaires.md`) [PROPOSÉ].

| Id | Exigence |
|---|---|
| **EP-08** | **Registre des partenaires** : fiche d'identité commune (entité, représentants, bénéficiaires effectifs, agrément, RIB par usage, conventions, diligence), **versionnée**, visible du desk et de la direction. |
| **EP-09** | **Accréditation et cycle de vie** : candidature, revue KYB, convention, accréditation, activation, revue **annuelle**, suspension avec motif, sortie avec réversibilité (PO-58). |
| **EP-10** | **Logins nominatifs** des personnes qui initient et valident, **deux facteurs**, **double validation** (initiateur ≠ validateur) pour publier, allouer, communiquer et **changer un RIB** ; revue trimestrielle ; journal d'audit. |
| **EP-11** | **Contrôle de l'agrément** à l'entrée et à échéance, **alerte** avant expiration ; **aucun virement vers un RIB non validé** (second canal, délai avant premier paiement). |
| **EP-12** | **Apport d'ordres dans les fonds** (DEC-146) : la plateforme **apporte** ; le **client choisit le fonds** ; un **partenaire agréé** souscrit pour le client auprès des sociétés de gestion. **Aucune décision d'investissement** de la plateforme. Montage de contrat : **option 1 tripartite illustrée**, **à confirmer** (PO-60). |
| **EP-13** | **Contrôles avant le premier ordre** : **KYB du partenaire** (agrément vérifié à la source, bénéficiaires effectifs, compte cantonné, personnes habilitées) et **KYC du client** (identité, adresse, origine des fonds, sanctions et personnes exposées, profil, compte de retrait à son nom), **premier niveau par la plateforme, second niveau par le partenaire sous sa responsabilité**. |
| **EP-14** | **Partenaire remplaçable** : **contrat-cadre à champs versionné**, **acceptation du client conservée avec la version et le partenaire**, **préavis et droit de sortie**, **transfert d'encours** de partenaire à partenaire, **accès de dernier recours** du client ; **un ordre dans plusieurs fonds de plusieurs gestionnaires** est éclaté en lignes par fonds, agrégé par le partenaire et rapproché (PO-62). |
| **EP-15** | **Un partenaire de choix par service** (DEC-147) : marché boursier, fonds, adjudication ; la plateforme est l'**interface** et centralise les ordres ; **seul le marché secondaire** met les parties en contact direct. Pour l'adjudication : **ordres consolidés par annonce**, **allocation entre clients par le partenaire** selon la règle de chaque ordre, **titres livrés en deux temps** (PO-63 à PO-65). |
| **EP-16** | **Comptes d'opérations** (DEC-148) : **comptes cantonnés** tenus par une banque (et un opérateur de monnaie mobile), **ni aux partenaires ni à la plateforme** ; le **partenaire y est associé** ; **avis de changement à la banque** avec **double validation, second canal et délai** ; **RIB et numéro de monnaie mobile inchangés** ; **affectation par client** dans le registre du partenaire, **rapprochée chaque jour** de la banque (PO-66 à PO-68). |
| **EP-17** | **Ouverture des comptes avant toute transaction** (DEC-150) : **aucun ordre** tant que le compte du service n'est pas ouvert chez le partenaire choisi ; **la plateforme conduit l'ouverture** (dossier commun, consentement, transmission, **suivi de l'état par compte**, avis au client, refus motivé) ; **réouverture** à l'expiration d'une pièce ou au changement de partenaire ; **par service**, au premier ordre, **jusqu'à 5 jours ouvrés** ; pièces complémentaires à tout moment ; **refus possible sans recours** (DEC-151, PO-75) ; **convention globale sans nom de partenaire**, avec information des clients existants. |

## 7. Exigences de sécurité et de conformité

**ES-01.** Les **24 exigences de sécurité E-01 à E-24** de `securite/securite.md`, section 9, sont des exigences du présent cahier, chacune avec sa vérification. L'agence peut proposer une autre réponse à une exigence ; elle ne la supprime pas sans accord écrit.

**ES-02. Les constats connus se ferment par construction.** Le propriétaire a décidé de ne pas corriger l'existant (13 décembre 2026) et demande à la refonte de les fermer. À la recette, l'agence **prouve** pour chacun de ces constats, par un essai contre une vraie base jetable, qu'il n'existe plus : un client ne peut pas modifier son propre statut de conformité, son palier ni ses mesures (PO-08) ; aucune donnée de conformité n'est lisible sans authentification (PO-09) ; les codes et signatures utilisent un générateur cryptographique, et tout webhook est vérifié (PO-10) ; les accès du Référentiel, les fonctions sans garde, l'audit des frais et le second regard sur les espèces sont corrigés (PO-11).

**ES-03. Revue externe.** Une revue de sécurité par un tiers indépendant avant l'ouverture est **recommandée** [PROPOSÉ] ; le propriétaire dit s'il l'exige et qui la paie (point ouvert).

**ES-04. Régulateur.** Les thèmes de `securite/securite.md`, 9.2 (traçabilité des ordres, conservation, séparation des fonds, lutte contre le blanchiment, gouvernance, données personnelles, continuité, intégrité de l'information publiée, accès de l'autorité) sont **instruits avec la conformité** ; l'agence ne cite aucune disposition qu'elle n'a pas vue écrite, et la conformité décide.

**ES-05. Aucune clef, aucun secret dans le code, dans le dépôt ni dans la documentation** ; les secrets vivent dans un coffre d'équipe, avec leurs détenteurs et leur rotation documentés (E-07).

## 8. Exigences non fonctionnelles

Toutes les valeurs cibles ci-dessous sont **[À COMPLÉTER]** : le propriétaire n'a donné ni volumes, ni heures de service, ni taille de l'équipe de support (`../entretien/notes.md`, bloc 4). **L'agence propose des valeurs chiffrées à l'audit ; le propriétaire les arrête par écrit ; elles deviennent alors des critères de recette.** Une exigence sans valeur arrêtée n'est pas recevable.

| Id | Sujet | Valeur cible | Mesure |
|---|---|---|---|
| **EN-01** | Utilisateurs simultanés, clients inscrits, ordres par jour | [À COMPLÉTER] | essai de charge |
| **EN-02** | Disponibilité, heures de service (séance de bourse, heures du desk) | [À COMPLÉTER] | supervision externe |
| **EN-03** | Temps de réponse des écrans clients sur réseau lent | [À COMPLÉTER] | essai à 390 px, réseau ralenti |
| **EN-04** | **RPO** et **RTO** (perte et durée d'interruption admissibles) | [À COMPLÉTER] (E-20 les exige écrits) | essai de restauration daté |
| **EN-05** | Support : canaux, horaires, délais de prise en charge par gravité | [À COMPLÉTER] | contrat de service, section 10 |
| **EN-06** | Hébergement et région | [À COMPLÉTER] | revue d'architecture |
| **EN-07** | Navigateurs et appareils pris en charge | [À COMPLÉTER] | matrice d'essai |
| **EN-08** | Délai entre le dépôt d'un PDF de communiqué et sa publication validée ; temps de lecture automatique d'un scan | [À COMPLÉTER] ; contrainte observée : de moins d'une demi-journée à environ trois jours ouvrés avant la séance | essai sur les cinq pièces, chronométré |
| **EN-09** | Nombre de sociétés, d'annonces par séance et de clients par annonce ; pointe à l'approche de l'heure limite | [À COMPLÉTER] | essai de charge sur une séance simulée |

## 9. Livrables

| Id | Livrable | Contenu | Validé par |
|---|---|---|---|
| **L-1** | **Rapport d'audit** | confirmation ou correction de chaque constat du dossier (catalogue, calculs, dette, sécurité) ; écarts entre le dossier et le prototype ; liste des questions à poser | le propriétaire |
| **L-2** | **Dossier de conception** | architecture, modèle de données, interfaces avec les partenaires (format des lots), plan de migration ou de départ à neuf, **modèle de données de la place de marché (communiqué, ligne, annonce, consentement)**, plan de sécurité, plan de recette adapté, valeurs de la section 8 proposées | le propriétaire, la conformité |
| **L-3** | **Version 1** | la plateforme complète du périmètre 3.1, déployée sur une préproduction puis en production, code source, schéma, scripts d'installation | recette (section 11) |
| **L-4** | **Documentation** | installation depuis zéro (rejouée sur un poste vierge), exploitation, runbook, schéma de données, matrice des rôles, journal des décisions tenu à jour | le propriétaire |
| **L-5** | **Preuves de sécurité** | résultats des essais E-01 à E-24, rapport d'audit des dépendances, procès-verbal d'essai de restauration | le propriétaire ; l'évaluateur externe si ES-03 |
| **L-6** | **Bouchons de partenaires** | les simulateurs BQ, MM, SB, SG, TC de la recette (`recette/transactions.md`, 0.2) ; **un bouchon de société de bourse dans l'espace professionnel** (dépôt, annonce, acceptation, allocation, confirmation) [À COMPLÉTER par l'agence : le bouchon SB actuel ne connaît qu'une société] | la recette |
| **L-7** | **Exploitation** | service rendu après la livraison, section 10 | le propriétaire |
| **L-8** | **Transfert de connaissances** | sessions de formation du desk et de la direction ; remise des accès et des secrets selon la section 14 | le propriétaire |

## 10. Exploitation après la livraison

Le propriétaire attend de l'agence qu'elle **exploite** la plateforme après la livraison [DÉCIDÉ]. Quand elle commence, pour quelle durée et à quel prix sont [INCONNU] / [À COMPLÉTER] (PO-15).

**EX-01 — Ce que l'exploitation couvre** [PROPOSÉ] : supervision (disponibilité, erreurs, tâches planifiées, coûts), gestion des incidents selon le runbook (`exploitation/exploitation.md`, section 8, vingt incidents types), mises à jour de sécurité et des dépendances, sauvegardes et **essais de restauration périodiques**, application des migrations par un outil, rotation des secrets, support au desk.

**EX-02 — Ce qui était absent du prototype et qui est exigé de la livraison** : intégration continue obligatoire ; préproduction séparée avec données fictives ; sauvegarde restaurable ; suivi d'erreurs et sonde externe ; astreinte et escalade nommées, **avec au moins deux personnes** pour ne plus dépendre d'une seule ; plafonds et alertes de budget sur les services payants.

**EX-03 — Niveaux de service** : [À COMPLÉTER] (EN-02, EN-05). Pénalités : [À COMPLÉTER] ou aucune, au choix du propriétaire.

**EX-04 — Liste de contrôle de bascule.** Avant l'ouverture au public, la liste de `exploitation/exploitation.md`, section 10, est parcourue point par point : aucun mode démonstration atteignable, aucun compte de démonstration, secrets neufs, sauvegarde essayée, chaîne de livraison en place, canaux et supervision en service. Un procès-verbal signé la clôt.

## 11. Recette

**11.1 Principe.** La plateforme est **recettée contre le plan de recette du dossier** : une fiche par service (RC-…), les parcours de bout en bout, les essais de sécurité E-01 à E-24. Les partenaires réels n'étant pas tous disponibles, la recette s'exécute **d'abord sur les bouchons** (`[SIMULÉ-xx]`), puis sur chaque partenaire réel quand il est branché. `recette/transactions.md`, « Ce que la recette ne peut pas prouver sans le partenaire réel », dit ce qui reste à prouver en réel.

**11.2 Comptes et données de recette.** Comptes fictifs `RECETTE-…`, sans donnée de client réel ; les rôles et l'état de chaque compte sont fixés en `recette/transactions.md`, 0.1.

**11.3 Déroulement** [PROPOSÉ] : (1) l'agence dépose une version et son rapport d'essais ; (2) le propriétaire ou son délégué rejoue les fiches par lots ; (3) chaque fiche est « passée », « non passée » ou « non vérifiable » ; (4) les anomalies sont classées en trois gravités (voir 11.4) ; (5) un procès-verbal est signé à chaque lot.

**11.4 Gravité des anomalies** [PROPOSÉ] :

| Gravité | Définition | Effet |
|---|---|---|
| **Bloquante** | argent ou titres mal comptés, donnée de client exposée, signature contournable, impossibilité de passer un ordre, fuite de ce que la maison reçoit d'un tiers | pas de recette tant qu'elle n'est pas corrigée et rejouée |
| **Majeure** | un service du catalogue ne fait pas ce que sa fiche dit, sans perte d'argent ni d'information | correction exigée avant la mise en service ; le propriétaire peut accepter une réserve par écrit |
| **Mineure** | libellé, présentation, confort | correction dans un délai convenu ; ne retient pas la recette |

**11.5 Critères d'acceptation de la version 1** [PROPOSÉ] : aucune anomalie bloquante ouverte ; aucune anomalie majeure ouverte sans réserve écrite du propriétaire ; 100 % des fiches des services « Rendre réel » (mobile money, règlement) passées sur le partenaire réel ou, à défaut, sur bouchon avec réserve écrite ; 100 % des essais de sécurité ES-02 passés ; essai de restauration réussi ; procès-verbal de bascule signé ; textes juridiques validés par la conformité ; **les cinq parcours du 11.6 bis passés sur bouchon, avec la variante d'argent retenue par le propriétaire**.

**11.6 bis Recette de la place de marché (4.2).** Les **fiches de recette de ce lot ne sont pas écrites** : le plan de recette du dossier couvre les 116 services. L'agence les rédige à l'audit, une par exigence EM, avec au moins ces parcours de bout en bout : (1) dépôt, lecture, validation et retrait d'un communiqué, sur les cinq pièces ; (2) deux sociétés annoncent des taux différents sur la même ligne, le client trie et ordonne ; **(2 bis) un ordre « totalité » et un ordre à minimum, servis par prorata, avec restitution** ; (3) consentement, refus, acceptation ; (4) ordre, collecte, soumission, résultat partiel, restitution ; (5) société suspendue en cours de séance. Le propriétaire valide ces fiches avant le développement (EF-01).

**11.6 Garantie** : durée et étendue [À COMPLÉTER] ; pendant la garantie, toute anomalie bloquante ou majeure se corrige sans frais.

## 12. Gouvernance et conduite de projet

**12.1 Instances** [PROPOSÉ] : un point hebdomadaire propriétaire / chef de projet de l'agence (avancement, questions, risques) ; un compte rendu écrit à chaque point ; un jalon formel à chaque livrable.

**12.2 Questions et contradictions.** L'agence **pose ses questions par écrit** ; le propriétaire répond par écrit ; chaque réponse est versée au journal des décisions avec sa date. Une contradiction entre le dossier et le prototype, ou entre deux pièces du dossier, est remontée, non tranchée par l'agence.

**12.3 Changements.** Tout ajout, retrait ou modification d'un service ou d'une exigence passe par une demande de changement écrite, chiffrée en délai et en coût, acceptée par le propriétaire avant exécution. Un changement sans accord écrit n'est pas facturable.

**12.4 Rapports** : l'agence tient à jour, visible du propriétaire, l'état de chacun des 116 services (non commencé, en cours, livré, recetté) et la liste des risques.

## 13. Planning

**13.1 Échéance du propriétaire.** **31 janvier 2027** [DÉCIDÉ]. Est-ce la **livraison** de la version 1 ou la **mise en service** ? [INCONNU] (PO-15) : tant que ce n'est pas tranché, le planning ci-dessous n'est pas arrêté.

**13.2 Jalons à fixer** (dates : [À COMPLÉTER] avec l'agence) : J0 signature ; J1 rapport d'audit (L-1) ; J2 dossier de conception validé (L-2) ; J3 préproduction livrée ; J4 recette des services par lots ; J5 recette de sécurité et de bascule ; J6 mise en service ; J7 début de l'exploitation.

**13.3 Risque déclaré** [PROPOSÉ]. Environ sept semaines séparent la rédaction de ce cahier de l'échéance. Elles doivent contenir l'audit, la conception, le développement des 116 services, les flux d'argent réels et l'ouverture dans six pays. La date peut être bornée par des tiers que l'agence ne contrôle pas : la banque partenaire (à choisir), les contrats mobile money, les sociétés de bourse **à accréditer et à brancher** (aucune n'est nommée) et les sociétés de gestion, l'avis de la conformité, l'agrément. **La place de marché des sociétés de bourse s'ajoute au périmètre de 116 services sans allonger le délai**, ce qui aggrave ce risque. **L'agence dit à l'audit, par écrit, ce qui est tenable à la date et ce qui ne l'est pas**, et le propriétaire décide (réduire, repousser, ouvrir en deux temps). Le propriétaire a refusé tout découpage dans le temps ; ce refus est respecté tant qu'il n'est pas levé par écrit.

## 14. Propriété, confidentialité, réversibilité (modèle à valider par un conseil)

> Cette section est un **modèle** : elle dit ce que le propriétaire est présumé vouloir, pour que son conseil la rédige. Elle n'a aucune valeur juridique en l'état.

- **Propriété du code et des livrables** [PROPOSÉ] : propriété du propriétaire dès paiement ; l'agence reste libre de ses outils et composants préexistants, qu'elle déclare à l'audit avec leur licence. [À COMPLÉTER]
- **Licences tierces** : l'agence tient l'inventaire des composants et de leurs licences ; aucun composant dont la licence interdit un usage commercial.
- **Confidentialité** : le dossier de transmission est confidentiel (il contient des constats de sécurité). Il n'est partagé qu'avec les personnes nommées de l'agence. **Le fichier confidentiel du modèle économique n'est jamais remis à l'agence sans décision écrite du propriétaire** [PROPOSÉ]. Les commissionnements et rétrocessions, s'ils doivent être mis en œuvre, le sont par un chemin que le propriétaire désigne.
- **Données personnelles** : l'agence agit pour le compte du propriétaire ; elle n'utilise aucune donnée de client réel avant la décision ED-01 ; aucun traitement hors de la zone décidée en ED-05. [À COMPLÉTER]
- **Sous-traitance** : toute sous-traitance est déclarée et acceptée par écrit.
- **Accès et secrets** : l'agence reçoit les accès strictement nécessaires, nominatifs, retirés à la fin de la mission ; **tous les secrets sont remplacés à la fin** (rotation).
- **Réversibilité** : à tout moment et à la fin du contrat, l'agence remet le code, le schéma, les données exportées dans un format ouvert, la documentation à jour et les accès, et accompagne le transfert pendant [À COMPLÉTER].

## 15. Conditions financières

**Aucune valeur n'est proposée dans ce projet : le propriétaire n'a donné ni budget ni mode de prix.** Cases à remplir :

| Sujet | Choix du propriétaire |
|---|---|
| Mode de prix (forfait, régie, mixte) | [À COMPLÉTER] |
| Prix de l'audit, de la conception, de la version 1 | [À COMPLÉTER] |
| Jalons et échéancier de paiement | [À COMPLÉTER] |
| Prix de l'exploitation, durée, reconduction | [À COMPLÉTER] |
| Frais des services tiers (hébergement, e-mail, WhatsApp, IA, mobile money) : qui les porte | [À COMPLÉTER] |
| Pénalités de retard et plafond | [À COMPLÉTER] |
| Révision des prix, taxes, monnaie de facturation | [À COMPLÉTER] |

## 16. Risques majeurs

| Risque | Effet | Parade proposée |
|---|---|---|
| Échéance du 31 janvier trop proche pour la totalité du périmètre | livraison partielle ou retard | verdict écrit de l'agence à l'audit, décision du propriétaire (13.3) |
| Banque partenaire non choisie, contrats mobile money non signés | règlement et mobile money non réels | décision rapide du propriétaire ; recette sur bouchons avec réserve écrite |
| Agrément COSUMAF d'état inconnu | impossible d'ouvrir au public | le propriétaire instruit auprès de la conformité avant J3 |
| Données de marché sans droit de réutilisation établi | publication illicite | ED-03 ; l'agence ne republie que ce qui est établi |
| Constats de sécurité repris dans la refonte | exposition de données de clients | ES-02, preuve par essai à la recette |
| Calculs incohérents repris tels quels | mauvais chiffres affichés aux clients | EF-02 : le propriétaire tranche chaque écart |
| Communiqué mal retranscrit ou falsifié, publié sous la responsabilité d'une société | un client manque une séance ou ordonne sur de fausses dates | validation par la société déposante, contrôles EM-03, retrait par le desk, PDF archivé ; **qui répond de l'erreur : PO-49** |
| Statut de la plateforme dans la place de marché non instruit (démarchage, réception-transmission d'ordres, apport de clients) ; le propriétaire ne prévoit pas de consultation (DEC-138) | exposition réglementaire à l'ouverture | le point reste visible (PO-42) ; l'agence ne conçoit aucun montage qui le suppose résolu ; la variante C limite ce que la plateforme détient |
| Variante d'argent non choisie (C, D ou E) | la conception de l'argent, des états et de l'agrément ne peut pas être figée | décision du propriétaire avant J2 (PO-47, PO-48) ; la variante C est celle de la version 1 [PROPOSÉ] |
| Lecture des scans de communiqués (cachets, écritures, erreurs de l'émetteur) | retranscription fausse | confiance par champ, relecture par la société, essai sur les cinq pièces (PO-50) |
| Aucune société de bourse candidate nommée ; aucun volume | place de marché vide à l'ouverture | le propriétaire nomme des sociétés pilotes avant J3 [À COMPLÉTER] |
| Personne unique pour la connaissance du produit | blocage de l'agence | questions écrites, journal des décisions, réponses sous délai convenu |

## 17. Ce qui reste à faire pour que ce cahier soit signable

1. Répondre aux **questions ouvertes** du cahier de la cible (section 10) et des points ouverts, en particulier PO-15 (31 janvier : livraison ou mise en service ?).
2. Compléter toutes les cases **[À COMPLÉTER]** : parties, budget, jalons, niveaux de service, garantie, pénalités.
3. Faire arrêter les **valeurs de la section 8** après la proposition de l'agence.
4. Faire valider par la **conformité** : agrément, textes juridiques, conservation, signature d'acte, lutte contre le blanchiment.
5. Faire relire les sections 12, 14 et 15 par un **conseil juridique** : elles sont des modèles.
6. Décider du sort du **fichier confidentiel** (support, qui y accède).
7. **Valider la section 4.2** : relire EM-01 à EM-13, confirmer que « déposer » veut dire « retirer » (EM-02), choisir la **variante d'argent** de la version 1 (EM-10 ; PO-47, PO-48), dire qui peut déposer un communiqué et qui répond d'une erreur (PO-49), arrêter le périmètre sur les communiqués à plusieurs lignes, abondements, rachats et syndications (PO-50), et nommer les **sociétés de bourse pilotes**.
