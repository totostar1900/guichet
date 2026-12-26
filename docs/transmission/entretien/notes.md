# Entretien avec le propriétaire : notes brutes

> **Couche 3, matière du cahier de la cible.** Réponses du propriétaire, recueillies le 13 décembre 2026, retranscrites sans les interpréter plus qu'indiqué. Une réponse écrite ici est **[DÉCIDÉ]** si le propriétaire l'a donnée telle quelle, **[INTERPRÉTÉ]** si je l'ai lue (la lecture est dite), **[INCONNU]** si la question est restée sans réponse. Rien de ce qui touche au modèle économique, aux rétrocessions ou au commissionnement n'est écrit ici : « existe, voir fichier séparé confidentiel », conservé hors du dépôt.

Retour à l'[index](../README.md).

## Bloc 1 : l'attente de l'agence

| Question | Réponse | Certitude |
|---|---|---|
| Que doit faire l'agence ? | Auditer, concevoir la suite, développer la version 1, puis exploiter après la livraison. | [DÉCIDÉ] |
| Échéance | « 31 janvier » ; lu comme le **31 janvier 2027**, livraison de la version 1 (non confirmé : mise en service ou livraison ?). | [INTERPRÉTÉ] |
| Fichier confidentiel | Hors du dépôt. | [DÉCIDÉ] |
| Lecteurs du dossier côté agence | Développeurs et chef de projet. | [DÉCIDÉ] |
| Qui répond aux questions de l'agence | Le propriétaire. | [DÉCIDÉ] |

## Bloc 2 : vision, public, périmètre

| Question | Réponse | Certitude |
|---|---|---|
| Public | « Tout le monde ». | [DÉCIDÉ] |
| Promesse | « Connecte investisseurs et opportunités ». Lue comme le cœur de la Place de marché et des offres. | [DÉCIDÉ] (lecture : [INTERPRÉTÉ]) |
| Périmètre | **Tout le catalogue**, sans découpage dans le temps : « les délais sont les mêmes pour la totalité ». | [DÉCIDÉ] |
| Services simulés ou partiels | Le mobile money et le règlement des opérations **doivent être réels**. | [DÉCIDÉ] |
| Technologie | **Refonte** : l'agence n'est liée à aucune technologie. | [DÉCIDÉ] |
| Langues | Français et anglais. | [DÉCIDÉ] |
| Pays | Les six pays de la CEMAC, **tous ouverts** ; la zone CEMAC d'abord, d'autres ensuite. | [DÉCIDÉ] |
| Les cinq services « après » (robot WhatsApp, espace des gestionnaires de fonds, appariement automatique, sondage d'avant séance, commissionnement) sont-ils dans le périmètre ? | Question posée, **sans réponse** à ce jour. | [INCONNU] |

## Bloc 3 : réglementaire et partenaires

| Question | Réponse | Certitude |
|---|---|---|
| Statut de la maison | Une licence COSUMAF (nature exacte de l'agrément non précisée). | [DÉCIDÉ] ; nature [INCONNU] |
| Détention de l'argent des clients | Une **banque partenaire, à choisir**. | [DÉCIDÉ] |
| Mobile money | **Orange et MTN, par API.** Disponibilité de chaque opérateur dans chacun des six pays : non vérifiée. | [DÉCIDÉ] ; couverture par pays [HYPOTHÈSE] |
| Ordres de bourse | **Manuels, par lot (« batch »)** pour le moment. | [DÉCIDÉ] |
| Adjudications | **Manuelles**, poussées par une société de bourse partenaire. | [DÉCIDÉ] |
| Investissements et retraits sur fonds | **Manuels, par lot.** | [DÉCIDÉ] |
| Cible à long terme | Automatiser autant que possible par des **passerelles entre la plateforme et les partenaires**. Aucune date. | [DÉCIDÉ] |

## Bloc 4 : exploitation, sécurité, données existantes

Six questions posées le 13 décembre 2026 ; le propriétaire a répondu qu'elles « restent ouvertes pour le moment » et **seront discutées avec l'agence**. Toutes sont **[INCONNU]** dans ce dossier, et à traiter à la prise de contact :

1. Format, préparation et fréquence des lots envoyés à la société de bourse partenaire et aux sociétés de gestion ; un exemple vide, sans donnée de client.
2. Volumes de clients et d'ordres à l'ouverture et à douze mois.
3. Heures de service et taille de l'équipe de support.
4. L'agence traite-t-elle par construction les failles déjà relevées, et un audit de sécurité externe précède-t-il l'ouverture ?
5. Migration des profils et ordres existants, ou départ à neuf.
6. Exigence éventuelle de localisation des données (pays ou zone) ; l'hébergement actuel est hors zone.

## Bloc 5 : la place de marché des sociétés de bourse (26 décembre 2026)

Réponses du propriétaire après la discussion sur le rôle du desk (`../annexes/procedure-adjudication-sgi.md`).

| Question | Réponse | Certitude |
|---|---|---|
| Combien de sociétés de bourse ? | **Plusieurs**, non plus une seule partenaire. Elles publient leurs annonces et leurs conditions de participation aux enchères (taux, taux actuariel, décote). | [DÉCIDÉ] |
| La page Adjudications | Elle devient une **place de marché** : le même produit peut avoir **un prix différent selon le vendeur**. | [DÉCIDÉ] |
| Qui publie ? | Plus seulement le desk : **tous ceux qui ont un accès professionnel** à la plateforme. Le desk publie aussi, **pour compte propre ou pour compte de tiers**. | [DÉCIDÉ] |
| Seules les sociétés accréditées publient ? | Oui : « seules les sociétés autorisées par la plateforme » (message du 26 décembre). | [DÉCIDÉ] |
| Le taux d'une annonce | **Ferme, mais non garanti** : la livraison dépend des résultats de l'adjudication ; le client doit rester réaliste sur ses chances d'être servi. | [DÉCIDÉ] |
| Anonymat du client vis-à-vis de la société de bourse | Question posée par le propriétaire : « comment le client peut-il rester celui de la société dans une anonymité totale ? si pas possible, cela reviendrait à fournir le client à la société ». **Lecture : l'anonymat total est impossible** (la société doit connaître son client et ouvrir un compte-titres à son nom) ; la plateforme apporte le client avec son consentement. À confirmer. | [INTERPRÉTÉ] |
| Consulter la conformité sur le statut de la plateforme | « Pas besoin. » Consigné ; la question reste écrite dans les points ouverts. | [DÉCIDÉ] |
| Classement des annonces | Le client fait ses propres affichages, tris et classements. | [DÉCIDÉ] |
| Frais et revenus | **Le client ne paie pas de frais.** Les sociétés de bourse paient **un abonnement** à la plateforme, dû **exécution ou non**, parce qu'il sera difficile de contrôler l'exécution jusqu'au bout. | [DÉCIDÉ] |
| Idée évoquée plus tard le même jour | La plateforme pourrait **ouvrir les comptes-titres** de ses clients, **transférer les fonds** des clients intéressés à la société de bourse, **exiger de la société la livraison** dans le compte des clients ou, pour plus d'anonymat, **dans le compte-titres d'opération de la plateforme**, qui restituerait les titres aux clients. Discutée, **non décidée**. | [ENVISAGÉ] |
| Suite de l'idée, même jour | Pour garder l'anonymat : la plateforme est **officiellement la cliente de la société de bourse**, **route les fonds** (le Trésor exige qu'ils soient disponibles), la société **investit au nom de la plateforme** et **livre les titres à son nom** ; la plateforme **les remet ensuite aux clients réels** (« marché primaire suivi du secondaire », en quelques jours) et **promet** aux clients de leur livrer les titres à leur nom **si la proposition est retenue**. Développée en variante E (`../annexes/procedure-adjudication-sgi.md`, 9.7) ; **non décidée**. | [ENVISAGÉ] |
| Précision, même jour | Le propriétaire juge **E2 (achat-revente) et E3 (promesse) assez similaires** : elles ne diffèrent que par le langage du contrat avec le client (promesse de livraison, non nécessairement revente ; ou revente à zéro frais). Le contrat est **à rédiger**, **signé automatiquement**, et **valable sous condition que le client ait acheminé ses fonds à temps et que son KYC soit bien établi**. | [ENVISAGÉ] |
| Les communiqués d'annonce (OTA, BTA) | Ils sont **éparpillés**, **aucune entité ne les centralise**. La plateforme **ouvre ses portes aux acteurs du marché** qui y **postent leurs communiqués**, de préférence en **PDF**, ou **à la main**. Chaque PDF est **lu et retranscrit** dans la plateforme, **validé par la société de bourse qui le poste avant publication**, et **archivé**. **Le desk ne valide pas en temps réel** mais **a la capacité de les « déposer »** (lu : retirer) **si des erreurs sont constatées**. Certains communiqués ont **une ligne**, d'autres **trois** ; d'autres sont des **abondements** (le Trésor réémet une ligne existante pour la compléter auprès du public si le niveau d'investissement initial était insuffisant). Cinq communiqués remis (Congo ×3, RCA, Guinée équatoriale), décrits dans `../annexes/communiques-du-tresor.md`. **Le 26 décembre 2026 le propriétaire a demandé que les cinq PDF figurent dans le dossier HTML** (réponse « Oui, publiez ») : ils sont versés à `../annexes/communiques/` et téléchargeables depuis le HTML. | [DÉCIDÉ] ; « déposer » lu comme « retirer » : [INTERPRÉTÉ] |
| La prise ferme, la totalité ou un minimum | **Dans l'adjudication il n'y a pas de sondage, mais que des prises fermes.** Le sondage est un service à part que l'on décrira plus tard. **Les clients devront spécifier s'ils sont partants partiellement ou uniquement pour la totalité de la somme, et si partiellement, le minimum possible.** Le propriétaire demande aussi un **exemple concret** (client fictif, société de bourse, plateforme), ajouté en section 12 de `../annexes/procedure-adjudication-sgi.md`. | [DÉCIDÉ] |
| Le sondage d'avant séance | **Service différent de l'adjudication**, qui consiste à **sonder le public sur l'attractivité d'une certaine ligne**. **Environnement distinct** de la plateforme, qui mérite **une page dédiée**. **Seuls certains partenaires privilégiés ont le droit de sonder, en simulant la participation du public à la ligne qu'ils poussent.** Les intentions sont **retenues pour utilisation ultérieure**. **OTA et BTA** sont concernés. Le sondage **capture les rendements demandés avec une marge ±, de même la date de l'opération, la ligne, le pays, les montants**… Le propriétaire demande de **discuter la compréhension** par rapport à ce qui a été discuté et implémenté, et de réafficher les écrans construits. | [DÉCIDÉ] |
| Sondage : la marge | **« Retirons la marge »** : les clients diront **le rendement minimum pour lequel ils seraient partants**. **Le montant est fixe** et **la date est une plage**. | [DÉCIDÉ] |
| Sondage : durée et fin | **Le sondage a une durée limitée.** Le public est **prévenu par notification push**. Il **ferme automatiquement à la date prévue**. **Le desk procède alors à l'analyse du sondage, et ça s'arrête là.** | [DÉCIDÉ] |
| Les partenaires | **Chaque partenaire est défini par son identité et son rôle.** Le partenaire de l'adjudication présente **son identité, son agrément, le RIB de ses opérations, son KYC, et les logins** (personnes qui initient les transactions et communications sur la plateforme). **De même le partenaire du marché boursier**, par qui les ordres transiteront. **Il y aura aussi des partenaires bancaires.** Demande d'**étendre la discussion**, d'**enrichir avec les standards occidentaux**, de **définir le rôle de chacun** en s'inspirant des plateformes internationales. | [DÉCIDÉ] |
| Fonds : gestion déléguée | **Côté fonds, la plateforme opte pour la gestion déléguée** : elle **collecte les fonds auprès des clients** et les **investit de manière groupée dans les fonds sélectionnés**. | [DÉCIDÉ] |
| Apporteur d'affaires, partenaires agréés | **« La plateforme est en effet apporteur d'affaires, c'est une solution digitale et non un gestionnaire de fonds. »** **Purpose Capital fait de la gestion individuelle sous mandat.** **Le client choisit le fonds, la plateforme et son partenaire exécutent l'ordre.** **Sur tous les services la plateforme s'appuie sur un partenaire agréé** : marché boursier avec Purpose ; adjudication avec les sociétés de bourse choisies par les clients ; fonds avec le partenaire agréé ; marché secondaire, intermédiaire entre acheteur et vendeur pour faciliter leur communication. **La plateforme doit pouvoir changer de partenaire et transporter l'encours rapidement** ; les contrats qui mentionnent le partenaire sont **dynamiques**. **Les données personnelles sont transmises au partenaire.** | [DÉCIDÉ] |
| Mandat, omnibus (propos du propriétaire) | **« La plateforme a son propre modèle de signature de mandat. Le mandat est entre la plateforme et le client. Les partenaires choisis ne doivent rien au client. Toutes transactions, ordres passent par la plateforme. Le client ne saurait outrepasser la plateforme une fois les fonds investis, l'omnibus ne prévoit pas cela. »** L'auteur du dossier a signalé que cette combinaison place la plateforme en mandataire et en seul client du partenaire, ce qui n'est plus un simple apport (PO-60). | [DÉCIDÉ] pour le propos ; le montage est ouvert |
| Illustration demandée | **« Illustrer l'option 1 en affichant les contraintes KYC du client et du partenaire »**, en supposant Purpose ou un gestionnaire agréé comme partenaire, et **des ordres de placement dans plusieurs fonds auprès de plusieurs gestionnaires**. | [DÉCIDÉ] (la demande) |
| Adjudication : intermédiaire agréé et omnibus | **« Pour les adjudications le workflow prendra en compte l'intermédiaire SDB qui fait le lien entre les clients et les SDB sélectionnés par les clients. Même dans le parcours d'adjudication la notion d'omnibus est présente. La plateforme agit comme interface de communication en centralisant les transactions auprès de l'intermédiaire partenaire agréé. Celui-ci a accès à tout le KYC et aux détails des clients et des participations. Le partenaire route les fonds consolidés vers les SDB sélectionnés par les clients. Ces derniers sont celles qui présenteront les fonds auprès des SVT pour procédure d'enchères sous la bannière du partenaire agréé et non pour chaque client. Par la suite les titres seront livrés en deux temps, d'abord au nom du partenaire qui par la suite les allouera aux noms des clients. »** | [DÉCIDÉ] |
| Principe général des services | **Par défaut, partir du principe que la plateforme centralise les services à travers un partenaire de choix par service : pour le boursier, l'accès aux fonds et les adjudications. Seul le service de marché secondaire permet un contact direct entre les parties.** | [DÉCIDÉ] |
| Comptes d'opérations | **« Les comptes d'opérations n'appartiennent pas aux partenaires mais à la plateforme, ce qui permet un changement rapide de partenaire sans risquer que les clients fassent des virements et dépôts dans le mauvais RIB après. »** Puis, après discussion (trois options) : **« OK pour l'option B. Le compte n'est pas au nom de la plateforme mais c'est un compte cantonné d'opération dont la plateforme peut associer le partenaire choisi pour faciliter les opérations. En cas de changement la plateforme signale le nouveau partenaire auprès de la banque. Ça permet de garder le même RIB et mobile money pour lequel le même principe s'applique. »** | [DÉCIDÉ] (le premier propos est remplacé par le second) |
| Marché boursier : exécution | **« C'est Purpose qui exécute à la BVMAC directement au nom du client, Purpose a l'agrément. Dans le marché financier la plateforme est purement apporteur d'affaires, Purpose ou autre partenaire agréé fait tout le travail. »** | [DÉCIDÉ] |
| Ouverture des comptes | **« Tout client avant toute transaction sur la plateforme devra ouvrir les comptes nécessaires pour le marché des titres et le marché financier. La plateforme se charge de la procédure d'ouverture auprès du partenaire choisi. »** | [DÉCIDÉ] |
| Ouverture des comptes : précisions | **« 1. Par service et non tout d'un coup. 2. Oui, le partenaire peut refuser et le client n'a aucun recours puisque c'est un partenaire unique par service. 3. Les délais dépendent de la validation du KYC, ça peut prendre 5 jours ouvrés ; de même des documents complémentaires peuvent être demandés à tout moment. 4. Un partenaire unique par typologie de service. On pourrait penser à une convention globale qui ne liste pas explicitement le partenaire, de sorte que les changements de partenaires ne déclenchent pas de mise à jour des conventions mais juste une information aux clients existants. »** | [DÉCIDÉ] |
| Recommandations 1 à 4 | **« OK pour les reco 1 à 4. »** | [DÉCIDÉ] |
| Marché secondaire professionnel | **« On pourrait avoir un marché secondaire pro, où les SDB s'enregistrent en tant que pro auprès de la plateforme avec leur KYC, agrément et toutes les infos nécessaires. Les pros auront la plateforme de marché secondaire telle déjà décrite, où la plateforme joue le rôle de mise en relation. »** | [DÉCIDÉ] |
| Marché secondaire des particuliers | **« Pour les particuliers, passer un ordre de vente requiert l'approbation de la plateforme, toute annonce de vente passe par une procédure de validation de la plateforme et de son partenaire. Le client est demandé de déposer le titre dans un compte titre dédié pour validation et s'assurer que le titre est bien dispo à la vente. Par la suite son annonce atterrit sur la plateforme. Acheteur et vendeur peuvent alors chatter anonymement sur la plateforme et s'accorder sur le prix et la quantité. L'échange cash/titre est opéré par le partenaire. Une telle approche concerne principalement les particuliers même si les pros peuvent s'y mêler. »** Demande : discuter, élaborer, challenger, créer un service supplémentaire dédié (marché secondaire particuliers) et les opérations qui vont avec. | [DÉCIDÉ] |
| Nom des marchés secondaires | **« Renomme les marchés secondaires en gré à gré pro et gré à gré particuliers. »** | [DÉCIDÉ] |
| Appariement assisté (idée) | **« Peut-être rajouter, à la possibilité de discussion, une approche plus technologique d'appareillage entre vendeur et acheteur, avec des supports informatifs aux deux sur les quantités et prix expérimentés pour les guider dans leur décision de révision de leur position initiale. »** | [DÉCIDÉ] pour l'idée ; la forme est ouverte (PO-80) |
| Appariement : choix | **« Allons-y avec A et C, pas de suggestion. Faire de même chez les pros. »** | [DÉCIDÉ] |
| Architecture des services | **« 5 services principaux : marché boursier, accès au FCP, adjudications, gré à gré pro, gré à gré particulier. Autour de ces services principaux se greffent des fonctionnalités : versements/épargnes récurrents, gestion de comptes titres, arbitrage entre instruments… »** Demande : développer et compléter brièvement. Puis : compléter le tableau avec les points supplémentaires, en listes, avec descriptif bref, points importants et points d'attention. « Enregistrer. » | [DÉCIDÉ] |
| Espagnol | **« Rajouter l'espagnol comme langue à intégrer. »** | [DÉCIDÉ] |
| Diaspora et rapatriement | **« Quelle est la procédure adaptée pour une diaspora qui souhaiterait participer aux marchés financiers tout en ayant la capacité de rapatrier les fonds hors de la zone CEMAC ? »** puis **« Quelle est la procédure auprès de la BEAC pour faciliter le rapatriement des devises ? »** puis **« Fais un audit complet de la question et prépare les étapes nécessaires pour garantir le rapatriement des fonds pour l'investisseur diaspora. »** | [DÉCIDÉ] pour la demande ; contenu [PROPOSÉ] |

## Questions restées ouvertes

- Mise en service ou livraison au 31 janvier ?
- Les cinq services « après » sont-ils dans le périmètre ?
- Nature exacte de l'agrément COSUMAF, et son état (obtenu, en cours, à déposer) ?
- Quel est le format des lots échangés avec la société de bourse partenaire et les sociétés de gestion ?
