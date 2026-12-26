# Cahier de la cible : Guichet, version 1

> **Couche 3 du dossier de transmission.** Ce que le propriétaire veut que l'agence livre, rédigé le 13 décembre 2026 à partir de l'entretien (`../entretien/notes.md`), du catalogue des services et du journal des décisions. Chaque affirmation porte l'une de ces marques : **[DÉCIDÉ]** (dit par le propriétaire), **[PROPOSÉ]** (proposé par l'auteur du dossier, à valider), **[INCONNU]** (question ouverte). Rien ici ne tient lieu de contrat. Rien de ce qui touche au modèle économique, aux rétrocessions ou au commissionnement n'est écrit : « existe, voir fichier séparé confidentiel », conservé hors du dépôt.

Retour à l'[index](../README.md).

## 1. Ce que l'agence doit faire

[DÉCIDÉ] L'agence **audite** l'existant, **conçoit** la suite, **développe** la version 1, puis **exploite** après la livraison. Le propriétaire répond à ses questions, personnellement. Le dossier est lu par des développeurs et un chef de projet.

[DÉCIDÉ] C'est une **refonte** : l'agence n'est liée à aucune technologie. Le code actuel (Next.js, Supabase, Vercel) est une **spécification vivante**, pas un socle imposé : on y lit ce que le produit fait, pas ce qu'il doit rester. Ce que l'agence doit reproduire est dit par le catalogue des services (`../existant/services.md`), les calculs avec leurs exemples chiffrés (`../existant/calculs.md`) et le journal des décisions (`../decisions/journal.md`).

## 2. La vision

- **Public :** « tout le monde » [DÉCIDÉ].
- **Promesse :** Guichet **connecte investisseurs et opportunités** [DÉCIDÉ]. Lecture de l'auteur du dossier : la Place de marché (publier une offre, négocier, conclure) et les offres de placement en sont le cœur [PROPOSÉ].
- **Pays :** les six pays de la CEMAC (Cameroun, Congo, Gabon, Guinée équatoriale, République centrafricaine, Tchad), **tous ouverts** à la livraison ; d'autres zones plus tard [DÉCIDÉ].
- **Langues :** français et anglais [DÉCIDÉ] ; espagnol à intégrer [DÉCIDÉ le 26 décembre 2026, DEC-157, étendue ouverte, PO-83]. État actuel : interface en français et dictionnaire anglais d'étendue non mesurée (`src/i18n`) ; les textes juridiques et l'aide sont à vérifier un par un [INCONNU].
- **Statut :** la maison opère sous une licence de la COSUMAF [DÉCIDÉ]. La nature exacte de l'agrément et son état (obtenu, en cours, à déposer) sont [INCONNU].

## 3. Le périmètre

[DÉCIDÉ] **Tout le catalogue de 116 services**, sans découpage dans le temps : « les délais sont les mêmes pour la totalité ». Les cinq services d'abord classés « après » (robot WhatsApp, espace des gestionnaires de fonds, appariement automatique de deux ordres, sondage d'avant séance, commissionnement) **sont dans le périmètre** [DÉCIDÉ le 13 décembre 2026].

[DÉCIDÉ] Le **mobile money** et le **règlement des opérations** doivent être **réels**. Aujourd'hui le premier est simulé et le second ne semble écrire aucun mouvement d'espèces (`../existant/services.md`, recoupement CV-06, à vérifier sur une base de test).

Le tableau suivant dit, pour chaque service, **l'écart à combler** : « Reproduire » (existe et fonctionne, à refaire dans la nouvelle technologie), « Compléter » (existe en partie), « Rendre réel » (simulé), « À qualifier avec le propriétaire » (le relevé ne permet pas de dire ce qui existe). Cette colonne est déduite de l'étiquette de certitude du catalogue ; elle mesure l'ampleur du travail, pas un ordre de priorité. La dernière colonne est une **dépendance externe probable** déduite par l'auteur du dossier [PROPOSÉ] : elle dit qui, hors de l'agence, peut borner la date.

| Id | Service | Aujourd'hui | Ce que doit faire l'agence | Dépendance externe probable |
|---|---|---|---|---|
| I-01 | Cours et fiche d'une action cotée | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-02 | Cours et fiche d'une obligation cotée (marché secondaire) | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-03 | Indice BVMAC All Share | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-04 | Notes de marché sur l'indice | [PARTIEL] | Compléter | — |
| I-05 | Courbe des taux de la zone | [PARTIEL] | Compléter | source de la BEAC ou d'organismes publics |
| I-06 | Calendrier des adjudications | [IMPLÉMENTÉ] | Reproduire | source de la BEAC ou d'organismes publics |
| I-07 | Résultats d'adjudications | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-08 | Valeurs liquidatives et fiches des fonds | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-09 | Sociétés cotées : états financiers et dividendes | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-10 | Émetteurs obligataires | [IMPLÉMENTÉ] | Reproduire | — |
| I-11 | Pays : fiches (indicateurs, notations, budgets, encours) | [IMPLÉMENTÉ] | Reproduire | source de la BEAC ou d'organismes publics |
| I-12 | Actualités du marché | [IMPLÉMENTÉ] | Reproduire | — |
| I-13 | Le marché (page d'ensemble) | [IMPLÉMENTÉ] | Reproduire | — |
| I-14 | Bulletin de la BVMAC (la pièce) | [IMPLÉMENTÉ] | Reproduire | source de la bourse |
| I-15 | Encours de dette | [PARTIEL] | Compléter | source de la bourse |
| I-16 | Données de la BEAC (annonces, statistiques, courbes) | [IMPLÉMENTÉ] [PARTIEL] | Compléter | source de la BEAC ou d'organismes publics |
| I-17 | Annonce de la maison (bandeau) | [IMPLÉMENTÉ] | Reproduire | — |
| I-18 | « À la une » et « Sélection du desk » | [IMPLÉMENTÉ] | Reproduire | — |
| I-19 | Brève hebdomadaire des actualités | [IMPLÉMENTÉ] | Reproduire | — |
| E-01 | Aide (questions et chapitres) | [PARTIEL] [IMPLÉMENTÉ] | Compléter | — |
| E-02 | Comprendre en cinq minutes | [IMPLÉMENTÉ] | Reproduire | — |
| E-03 | Comprendre l'investissement et « Guichet en bref » | [IMPLÉMENTÉ] | Reproduire | — |
| E-04 | Éclairages (huit leçons de deux à trois minutes) | [IMPLÉMENTÉ] | Reproduire | — |
| E-05 | Parcours « Le marché CEMAC » | [IMPLÉMENTÉ] | Reproduire | — |
| E-06 | Glossaire | [IMPLÉMENTÉ] | Reproduire | — |
| E-07 | Bulles d'information « i » et cartes de chiffres expliquées | [IMPLÉMENTÉ] | Reproduire | — |
| E-08 | Risques et limites, avertissements et pieds de page | [PARTIEL] | Compléter | — |
| E-09 | Coachs et visites guidées | [IMPLÉMENTÉ] | Reproduire | — |
| E-10 | Pages `/info/*` à caractère juridique (frontière avec la nature 5) | [IMPLÉMENTÉ] | Reproduire | — |
| O-01 | Comparateur de deux lignes | [IMPLÉMENTÉ] | Reproduire | — |
| O-02 | Simulateur d'obligation et calcul de référence d'une ligne | [IMPLÉMENTÉ] | Reproduire | — |
| O-03 | Recherche | [IMPLÉMENTÉ] | Reproduire | — |
| O-04 | Suivi d'une ligne | [IMPLÉMENTÉ] [INCONNU] | Reproduire, puis qualifier une part | — |
| O-05 | Favoris | [IMPLÉMENTÉ] | Reproduire | — |
| O-06 | Alertes de seuil et de série | [IMPLÉMENTÉ] [INCONNU] | Reproduire, puis qualifier une part | — |
| O-07 | Performance (lecture) : « Ce que mon épargne a rapporté » | [IMPLÉMENTÉ] | Reproduire | — |
| O-08 | Portefeuille (lecture) : tableau de bord et positions | [IMPLÉMENTÉ] | Reproduire | — |
| O-09 | Échéancier des flux | [IMPLÉMENTÉ] | Reproduire | — |
| O-10 | « Ce qui ferme bientôt » | [IMPLÉMENTÉ] | Reproduire | — |
| O-11 | Sondage d'avant séance (frontière : nature 3 ou 6, [HYPOTHÈSE]) (hors version 1 jusqu'au 13 décembre 2026, désormais dans le périmètre) | [HYPOTHÈSE] | À qualifier avec le propriétaire | — |
| T-01 | Déclarer un ordre (« intention ») | [IMPLÉMENTÉ] | Reproduire | — |
| T-02 | Signer l'ordre (code du compte) | [IMPLÉMENTÉ] | Reproduire | — |
| T-03 | Suivre, retirer son ordre, répondre à une contre-proposition | [IMPLÉMENTÉ] | Reproduire | — |
| T-04 | Avis d'opéré et pièces de l'ordre | [IMPLÉMENTÉ] | Reproduire | — |
| T-05 | Ordre d'achat ou de vente sur la cote | [PARTIEL] | Compléter | société de bourse partenaire (lots) |
| T-06 | Appariement interne de deux ordres de clients (hors version 1 jusqu'au 13 décembre 2026, désormais dans le périmètre) | [IMPLÉMENTÉ] | Reproduire | — |
| T-07 | Se porter preneur à une adjudication (demande puis ordre ferme à plafond) | [PARTIEL] | Compléter | société de bourse partenaire (lots) |
| T-08 | Bordereau SVT et transmission d'une adjudication (desk) | [PARTIEL] | Compléter | société de bourse partenaire (lots) |
| T-09 | Dépouillement et règlement d'une adjudication | [PARTIEL] | Compléter | société de bourse partenaire (lots) |
| T-10 | Sondage d'avant séance (hors version 1 jusqu'au 13 décembre 2026, désormais dans le périmètre) | [IMPLÉMENTÉ] | Reproduire | — |
| T-11 | Souscription à une émission (APE, IPO, prix fixé) | [PARTIEL] | Compléter | sociétés de gestion (lots) |
| T-12 | Rachat du Trésor (cession avant terme) | [PARTIEL] | Compléter | société de bourse partenaire (lots) |
| T-13 | Souscrire des parts de fonds | [PARTIEL] | Compléter | sociétés de gestion (lots) |
| T-14 | Racheter des parts de fonds | [PARTIEL] | Compléter | sociétés de gestion (lots) |
| T-15 | Arbitrage entre lignes | [PARTIEL] | Compléter | — |
| T-16 | Épargne programmée | [IMPLÉMENTÉ] [PARTIEL] | Compléter | — |
| T-17 | Réinvestissement des coupons et remboursements | [PARTIEL] | Compléter | sociétés de gestion (lots) |
| T-18 | Alimenter la provision par virement | [PARTIEL] | Compléter | banque partenaire |
| T-19 | Verser par mobile money | [SIMULÉ] | Rendre réel | Orange et MTN (API) |
| T-20 | Reprendre (retirer) sa provision | [PARTIEL] | Compléter | banque partenaire |
| T-21 | Placer sa provision en fonds monétaire | [IMPLÉMENTÉ] | Reproduire | sociétés de gestion (lots) |
| T-22 | Mandat de prélèvement (autorisation) | [IMPLÉMENTÉ] [INCONNU] | Reproduire, puis qualifier une part | banque partenaire |
| T-23 | Remises et tirages de prélèvement (côté desk, effet côté client) | [PARTIEL] | Compléter | banque partenaire |
| T-24 | Déposer, retirer, renouveler une annonce | [IMPLÉMENTÉ] | Reproduire | — |
| T-25 | Négocier par tours et conclure l'accord de principe | [IMPLÉMENTÉ] | Reproduire | — |
| T-26 | Contrat d'échange : frais convenus, signature, blocage et règlement | [PARTIEL] | Compléter | banque partenaire, société de bourse |
| T-27 | Garde des titres et droits de garde | [IMPLÉMENTÉ] | Reproduire | dépositaire ou teneur de compte |
| T-28 | Constat d'encaissement d'un coupon ou d'un remboursement | [PARTIEL] | Compléter | banque partenaire |
| T-29 | Ordre de transfert de titres et clôture de compte | [PARTIEL] | Compléter | dépositaire ou teneur de compte |
| C-01 | Création de compte | [IMPLÉMENTÉ] | Reproduire | — |
| C-02 | Connexion par code | [IMPLÉMENTÉ] | Reproduire | — |
| C-03 | Appareils de confiance, code du compte, verrou, passkey | [IMPLÉMENTÉ] [PARTIEL] | Compléter | — |
| C-04 | Second facteur du desk (TOTP) | [IMPLÉMENTÉ] | Reproduire | — |
| C-05 | Preuve de canal (téléphone / e-mail) | [PARTIEL] | Compléter | WhatsApp, e-mail |
| C-06 | Ouverture de compte et dossier KYC (5 étapes, 4 types de client) | [IMPLÉMENTÉ] [PARTIEL] | Compléter | vérification d'identité, listes de sanctions |
| C-07 | Pièces justificatives et adresse à l'étranger | [PARTIEL] | Compléter | vérification d'identité, listes de sanctions |
| C-08 | Revue du dossier par le desk | [PARTIEL] | Compléter | vérification d'identité, listes de sanctions |
| C-09 | Convention de compte et acceptation par code | [IMPLÉMENTÉ] | Reproduire | — |
| C-10 | Mandat de prélèvement | [PARTIEL] | Compléter | banque partenaire |
| C-11 | Documents, relevés, attestations, avis d'opéré | [IMPLÉMENTÉ] | Reproduire | — |
| C-12 | Comptes à plusieurs mains | [IMPLÉMENTÉ] | Reproduire | — |
| C-13 | Mesures sur un compte | [IMPLÉMENTÉ] [HYPOTHÈSE] | Reproduire, puis qualifier une part | — |
| C-14 | Espace gestionnaire (hors version 1 jusqu'au 13 décembre 2026, désormais dans le périmètre) | [HYPOTHÈSE] | À qualifier avec le propriétaire | sociétés de gestion |
| C-15 | Profil, identité, coordonnées, préférences, consentements | [IMPLÉMENTÉ] | Reproduire | — |
| C-16 | Textes juridiques et versions | [IMPLÉMENTÉ] | Reproduire | — |
| C-17 | Clôture du compte | [PARTIEL] | Compléter | dépositaire ou teneur de compte |
| C-18 | Données personnelles : accès, effacement, archivage | [SIMULÉ] [INCONNU] | Rendre réel | — |
| R-01 | Messages et contact | [IMPLÉMENTÉ] [HYPOTHÈSE] | Reproduire, puis qualifier une part | — |
| R-02 | Réclamations | [PARTIEL] [INCONNU] | Compléter | — |
| R-03 | Notifications | [IMPLÉMENTÉ] [PARTIEL] [INCONNU] | Compléter | WhatsApp, e-mail |
| R-04 | Relances des procédures | [IMPLÉMENTÉ] | Reproduire | — |
| R-05 | Robot WhatsApp (hors version 1 jusqu'au 13 décembre 2026, désormais dans le périmètre) | [PARTIEL] | Compléter | WhatsApp |
| R-06 | Courriel entrant | [IMPLÉMENTÉ] | Reproduire | WhatsApp, e-mail |
| R-07 | Désabonnement et consentements promotionnels | [IMPLÉMENTÉ] | Reproduire | — |
| R-08 | Langues | [INCONNU] | À qualifier avec le propriétaire | — |
| R-09 | Support et guide | [IMPLÉMENTÉ] | Reproduire | — |
| R-10 | Statuts d'accueil (renvoi) | [IMPLÉMENTÉ] | Reproduire | — |
| D-01 | Accès, rôles, équipe, second facteur | [HYPOTHÈSE] | À qualifier avec le propriétaire | — |
| D-02 | Approbations « quatre yeux » et fenêtre déléguée | [IMPLÉMENTÉ] | Reproduire | — |
| D-03 | Journal d'audit | [IMPLÉMENTÉ] | Reproduire | — |
| D-04 | « À valider » et publication des lignes | [IMPLÉMENTÉ] [HYPOTHÈSE] | Reproduire, puis qualifier une part | — |
| D-05 | Carnet et traitement des intentions | [HYPOTHÈSE] | À qualifier avec le propriétaire | — |
| D-06 | Revue des dossiers et gestion des clients | [INCONNU] | À qualifier avec le propriétaire | — |
| D-07 | Registre des personnes écartées | [IMPLÉMENTÉ] | Reproduire | vérification d'identité, listes de sanctions |
| D-08 | Messages et banc d'essai du robot | [INCONNU] | À qualifier avec le propriétaire | — |
| D-09 | Documents émis (desk) | [INCONNU] | À qualifier avec le propriétaire | — |
| D-10 | Résultats, adjudications, règlement | [SIMULÉ] | Rendre réel | — |
| D-11 | Encaissements, virements reçus, rapprochement, prélèvements | [SIMULÉ] [PARTIEL] | Rendre réel | — |
| D-12 | Droits de garde et frais (barème) | [IMPLÉMENTÉ] | Reproduire | — |
| D-13 | Commissionnement, gestionnaires, registre des parts (hors version 1 jusqu'au 13 décembre 2026, désormais dans le périmètre) | [INCONNU] | À qualifier avec le propriétaire | sociétés de gestion |
| D-14 | Marché (cotes, bulletins, BEAC, dette) | [INCONNU] | À qualifier avec le propriétaire | — |
| D-15 | Publications | [INCONNU] | À qualifier avec le propriétaire | — |
| D-16 | Référentiel | [IMPLÉMENTÉ] | Reproduire | — |
| D-17 | Santé et reporting | [INCONNU] | À qualifier avec le propriétaire | — |
| D-18 | Documentation et guide du desk | [INCONNU] | À qualifier avec le propriétaire | — |
| D-19 | Vue client et place de marché | [INCONNU] | À qualifier avec le propriétaire | — |

## 4. Les partenaires et les passerelles

> **Mise à jour du 26 décembre 2026 (à intégrer après validation du propriétaire).** Il n'y aura plus une seule société de bourse partenaire mais plusieurs, accréditées, qui publient leurs annonces sur une place de marché où le prix varie selon le vendeur, sans frais pour le client et contre un abonnement (DEC-134 à DEC-138). Les sections qui parlent d'« **une** société de bourse partenaire » sont à lire à la lumière de `../annexes/procedure-adjudication-sgi.md`.


| Partenaire | Rôle | État | Certitude |
|---|---|---|---|
| Banque partenaire | détient l'argent des clients | **à choisir** | [DÉCIDÉ] ; choix [INCONNU] |
| Orange et MTN | mobile money, par API | à contractualiser ; disponibilité par pays non vérifiée (le code actuel ne couvre que le Cameroun) | [DÉCIDÉ] ; couverture [HYPOTHÈSE] |
| Société de bourse partenaire | exécution des ordres de bourse ; elle pousse aussi les résultats d'adjudication | échanges **manuels, par lot** | [DÉCIDÉ] |
| Sociétés de gestion de fonds | souscriptions et rachats de parts | échanges **manuels, par lot** | [DÉCIDÉ] |
| COSUMAF | autorité de la licence | agrément à préciser | [INCONNU] |

**Exigence de conception [PROPOSÉ]** : le propriétaire veut, à long terme, automatiser autant que possible par des **passerelles** entre la plateforme et chaque partenaire, sans date. L'agence doit donc concevoir chaque échange avec un partenaire comme une **interface remplaçable** : aujourd'hui un lot (fichier ou saisie par une personne du desk), plus tard un appel automatique, sans toucher au reste de la plateforme. Le format actuel des lots est [INCONNU] (voir les questions ouvertes).

## 5. Les règles de la maison à conserver

Ces règles viennent du journal des décisions. Elles sont **présumées valables** pour la refonte ; le propriétaire confirmera ou renversera chacune.

- **Une seule ligne « Frais » pour le client**, jamais la destination ni la décomposition ; ce que la maison reçoit d'un tiers ne sort jamais du desk (`DEC-052` du journal, « existe, voir fichier séparé confidentiel »).
- **Toute écriture métier est journalisée** avec son avant et son après, et les termes financiers passent par un motif d'approbation.
- **Second regard (« quatre yeux ») sur les gestes sensibles** et **mesures sur un compte** posées par la direction seule.
- **Le ton des mises en garde :** rassurer sans rien retirer ; les mentions obligatoires restent écrites en toutes lettres.
- **Aucun chiffre sans date ni unité**, aucune urgence artificielle sur un ordre qui engage de l'argent réel.
- **Les calculs ont une seule source** et chaque calcul porte un test.
- **La voix :** « Mes » pour ce qui est au client, « Votre » pour la maison.

[PROPOSÉ] Les failles de conception relevées dans le dépôt actuel (`../existant/dette.md`, fiches de gravité haute) doivent être **résolues par construction** dans la refonte ; une revue de sécurité externe avant l'ouverture est recommandée. Le propriétaire n'a pas encore répondu : [INCONNU].

## 6. Les exigences non fonctionnelles

Volumes attendus, heures de service, taille de l'équipe de support, hébergement et localisation des données, migration des données existantes : **toutes [INCONNU]**, le propriétaire les discutera avec l'agence (`../entretien/notes.md`, bloc 4). L'agence les chiffre et les fait valider avant de concevoir.

## 7. Le calendrier

[DÉCIDÉ] Échéance : **31 janvier 2027**. Est-ce la livraison de la version 1 ou la mise en service, et à quelle étape l'exploitation commence-t-elle ? [INCONNU].

**Risque déclaré [PROPOSÉ].** L'audit, la refonte, les flux d'argent réels et l'ouverture de comptes dans les six pays tiennent en environ sept semaines. La date peut être bornée par des tiers que l'agence ne contrôle pas : la banque partenaire (à choisir), les contrats mobile money, la société de bourse et les sociétés de gestion, l'avis de la conformité. Le cahier ne hiérarchise pas les services dans le temps, à la demande du propriétaire ; la dernière colonne du tableau du périmètre dit qui peut borner chacun.

## 8. Ce que l'agence rend

[PROPOSÉ] Aux jalons à fixer avec le propriétaire : un **audit** de l'existant (confirmation ou correction des constats du dossier) ; une **conception** (architecture, modèle de données, interfaces avec les partenaires, plan de migration éventuel) ; la **version 1** ; un **plan de recette** (écrit au lot 5 de ce dossier) ; l'**exploitation** (supervision, sauvegardes restaurables, gestion des incidents, mises à jour de sécurité).

## 9. Hors périmètre

Aucun service du catalogue n'est hors périmètre. Hors périmètre aussi : les pays hors CEMAC (« ensuite »), le **modèle économique** et la **tarification** (fichier séparé, hors du dépôt), l'avis juridique (tout texte juridique est un **projet** que la conformité fait valider).

## 10. Questions ouvertes

1. Le 31 janvier : livraison ou mise en service ? Quand l'exploitation commence-t-elle ?
2. Nature et état de l'agrément COSUMAF.
3. Quelle banque partenaire, et selon quel calendrier ?
4. Orange et MTN : disponibilité de l'API dans chacun des six pays, contrats, frais.
5. Format, fréquence et préparation des lots avec la société de bourse et les sociétés de gestion.
6. Volumes, heures de service, taille de l'équipe de support.
7. Les failles connues, résolues par construction, et revue de sécurité externe avant l'ouverture.
8. Migration des données existantes ou départ à neuf.
9. Exigence de localisation des données.
10. Les règles de la section 5 : toutes confirmées ?
11. Étendue réelle de l'anglais : textes juridiques, aide, documents.
