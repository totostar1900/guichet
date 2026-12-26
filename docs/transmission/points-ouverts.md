# Points ouverts consolidés

> **Annexe du dossier de transmission**, rédigée le 13 décembre 2026. Elle réunit en un seul tableau les questions restées sans réponse dans les cinq lots : les points du lot 1 (PO-01 à PO-14), l'entretien (`entretien/notes.md`), le cahier de la cible (`cible/cahier.md`, section 10) et le journal des décisions (`decisions/journal.md`, questions ouvertes). Une ligne dit **qui doit répondre**, **ce que la réponse bloque** et **l'état au 13 décembre 2026**. Les états : **ouvert**, **tranché** (le propriétaire a répondu ; la réponse est citée) et **à fermer par la refonte** (connu, non traité sur l'existant, à résoudre par construction).

Retour à l'[index](README.md).

## 1. Ce qui est tranché

| Id | Question | Réponse | Où |
|---|---|---|---|
| PO-01 | Quelle est l'attente de l'agence ? | Auditer, concevoir la suite, développer la version 1, exploiter après la livraison. | `entretien/notes.md`, bloc 1 |
| PO-06 | Où va le fichier confidentiel (modèle économique, rétrocessions, commissionnement) ? | Hors du dépôt. Son support reste à choisir (PO-38). | `entretien/notes.md`, bloc 1 |
| PO-47 | Place de marché (la société garde client, fonds et titres) ou courtier qui route vers plusieurs sociétés ? | **Tranché le 26 décembre 2026 : un intermédiaire agréé en compte omnibus** ; la société de bourse présente l'offre sous la bannière du partenaire (DEC-147). Variante C écartée. | `annexes/procedure-adjudication-sgi.md`, section 13 |
| PO-54 | Sondage : la marge ± est-elle symétrique ou seulement une borne basse ? | **Sans objet : la marge est retirée.** Le client dit le rendement minimum pour lequel il serait partant, le montant est fixe, la date est une plage (DEC-142). | `annexes/sondage-avant-seance.md`, § 5 |
| PO-69 | Marché boursier : qui exécute à la BVMAC ? | **Tranché le 26 décembre 2026 : l'intermédiaire agréé (Purpose ou un autre partenaire agréé) exécute directement, au nom du client** (DEC-149). La part « titres au nom du client » est lue, non dite : PO-73. | `annexes/procedure-marche-boursier.md` |
| PO-74 | Ouverture des comptes : tous à l'inscription ou par service ? refus du partenaire ? délai ? | **Tranché le 26 décembre 2026 (DEC-151)** : par service ; le partenaire peut refuser sans recours (partenaire unique par service) ; jusqu'à 5 jours ouvrés, pièces complémentaires à tout moment ; convention globale sans nom de partenaire. Recours et information : PO-75. | `annexes/partenaires.md`, § 1 quater |
| PO-75 | Refus d'un partenaire, convention globale sans nom, gel des ordres | **Tranché le 26 décembre 2026 (DEC-152)** : refus motivé avec réexamen, réclamation et médiateur ; gel des seuls nouveaux ordres ; convention globale avec annexe publique, préavis de 30 jours, sortie sans frais. Reste : délai du réexamen, identité du médiateur. | `annexes/partenaires.md`, § 1 quater |
| PO-80 | Gré à gré particuliers, appariement assisté : information seule, suggestions ou croisement automatique ? | **Tranché le 26 décembre 2026 (DEC-155)** : information (A) et croisement automatique (C), sans suggestion, chez les particuliers et les professionnels. Détail : PO-81. | `annexes/procedure-marche-secondaire-particuliers.md`, section 8 bis |
| PO-07 | Où versionner le dossier ? | Dans le dépôt, sous `docs/transmission/`. | `README.md` |

## 2. À fermer par la refonte

Le propriétaire a décidé de **ne pas corriger l'existant** (13 décembre 2026) et a demandé une refonte. Ces constats doivent être fermés **par construction** dans la nouvelle plateforme, et la recette doit le prouver (`recette/` : scénarios négatifs de sécurité).

| Id | Constat | Source |
|---|---|---|
| PO-08 | Un client connecté peut, selon les politiques et droits de colonne en production, modifier lui-même son statut KYC, son palier et ses mesures. | `existant/services.md`, CV-01 ; `existant/dette.md`, D-01 |
| PO-09 | Le registre des personnes écartées est prévu dans une table lisible par tous. | CV-02 ; D-02 |
| PO-10 | Code de signature tiré par un générateur non cryptographique ; webhook WhatsApp sans vérification de signature. | CV-03, CV-04 ; D-03, D-04 |
| PO-11 | Accès trop large du Référentiel, fonctions sans garde, audit des frais qui écrit les champs « reçu de tiers », espèces sans second regard. | `README.md`, section 5 bis |

## 3. Ouverts, pour le propriétaire

| Id | Question | Bloque | Source |
|---|---|---|---|
| PO-15 | Le 31 janvier 2027 est-il la date de **livraison** de la version 1 ou de **mise en service** ? Quand l'exploitation commence-t-elle ? | le plan de l'agence | cahier, section 7 |
| PO-16 | Nature exacte et état de l'agrément COSUMAF (obtenu, en cours, à déposer). | le périmètre réglementaire | entretien, bloc 3 |
| PO-17 | Quelle banque partenaire, selon quel calendrier ? | l'argent des clients, le règlement | entretien, bloc 3 |
| PO-18 | Orange et MTN : contrats, frais, et disponibilité de l'API dans chacun des six pays (le code actuel ne couvre que le Cameroun). | le mobile money réel | entretien ; journal, DEC-025 |
| PO-19 | Format, préparation et fréquence des lots échangés avec la société de bourse partenaire et les sociétés de gestion ; un exemple vide sans donnée client. | les passerelles, la recette des ordres | entretien, bloc 4 |
| PO-20 | Volumes de clients et d'ordres à l'ouverture et à douze mois. | le dimensionnement | entretien, bloc 4 |
| PO-21 | Heures de service et taille de l'équipe de support. | l'exploitation | entretien, bloc 4 |
| PO-22 | Les failles de la section 2 sont-elles fermées par construction, avec une revue de sécurité externe avant l'ouverture ? (Recommandé.) | le plan de sécurité | entretien, bloc 4 ; cahier, section 5 |
| PO-23 | Migrer les profils et ordres existants, ou repartir à neuf ? | le plan de bascule | entretien, bloc 4 |
| PO-24 | Une règle impose-t-elle que les données restent dans un pays ou une zone ? L'hébergement actuel est hors zone. | le choix d'hébergement | entretien, bloc 4 |
| PO-25 | Les règles de la section 5 du cahier (ligne unique de frais, second regard, ton des mises en garde…) restent-elles toutes valables pour la refonte ? | la conception | cahier, section 5 |
| PO-12 | Quel calcul fait foi quand deux fonctions divergent (rendement d'un bon, frais d'un fonds) ? | la recette des calculs | `existant/calculs.md` |
| PO-31 | Que recouvre la notion de « marge » sur les prix des Trésors ? Retirée des maquettes sans être tranchée. | les maquettes de tarification | journal, DEC-042 |
| PO-35 | Renommer la page « Éclairages » ? | la navigation | journal, DEC-100 |
| PO-36 | État de la liste de mise en ligne (plans payants, clés d'alerte, liste d'équipe, revue juridique) : non lisible dans le dépôt. | la bascule | journal, DEC-123 |
| PO-37 | Mode test du desk sur la Place de marché : retrait à dater. Il est posé en production par une variable d'environnement depuis le 13 décembre 2026. | l'ouverture | journal, DEC-023 |
| PO-38 | Support du fichier confidentiel (document Claude Docs gardé par le propriétaire, ou rien d'écrit). | le fichier confidentiel | entretien |
| PO-39 | Les décisions orales du propriétaire qui ne sont écrites nulle part : à recueillir par entretien. | le journal des décisions | journal, « Ce qui n'est pas relevé » |
| PO-03 | D'où vient la sécurité par ligne des cinq tables absentes des migrations (`debit_batches`, `debit_draws`, `direct_debit_mandates`, `incoming_transfers`, `relectures_mesurees`) ? | l'audit des données | `README.md` |
| PO-04 | Export du schéma complet de production (SQL) à joindre au dossier. | l'audit des données | `README.md` |
| PO-43 | Où se signe l'ordre sur une annonce d'une société de bourse : dans la plateforme (PIN du compte) ou dans son espace ? Valeur probante de la signature pour la société. | l'ordre, la preuve | procédure SGI, phase 4 |
| PO-44 | À quelle date l'argent est-il exigé (soumission au SVT ou date de valeur) ? Règles de la séance et de l'allocation (prix unique, soumissions non concurrentielles, quotas). | la friction du client, le calcul des résultats | procédure SGI, phases 5 et 7 |
| PO-45 | Quelle formule officielle pour le taux actuariel, la décote et le rendement (trois rendements différents aujourd'hui) ? | la comparaison de vendeurs | `existant/calculs.md`, K-05 |
| PO-46 | Annonces de la maison : pour compte propre, des frais du barème ou un taux sans frais comme les autres ? Pour compte de tiers : qui est la contrepartie du client ? | EF-04, le barème, la responsabilité | procédure SGI, question 7 |
| PO-48 | Compte omnibus de l'intermédiaire agréé (adjudication et fonds) : quelle qualification juridique (mandat, nominee, achat-revente), quelles garanties pour les titres et les fonds des clients si le partenaire ou la plateforme défaille, quel traitement fiscal par pays ? | la faisabilité, la protection des clients | `annexes/procedure-adjudication-sgi.md`, section 13 |
| PO-49 | Communiqués : qui peut en déposer (société de bourse accréditée seule, ou aussi un SVT, un Trésor, une société de gestion) ? La validation exige-t-elle deux personnes de la société ? Qui répond d'une retranscription fausse qui fait manquer une séance à un client ? « Déposer », côté desk, veut-il dire « retirer de la publication » ? | la confiance dans la source, la responsabilité | procédure SGI, phase 1a |
| PO-51 | Allocation avec des ordres « totalité » et des minimums : dans quel ordre la société retire-t-elle les ordres que le prorata ne satisfait pas, redistribue-t-elle le reliquat (20 bons sur 600 dans l'exemple), et la règle est-elle publiée avant la séance ? | l'équité entre clients, les résidus | procédure SGI, phase 7 et section 12 |
| PO-52 | Sondage d'avant séance : qui sont les « partenaires privilégiés » (sociétés de bourse accréditées, SVT, Trésors, sociétés de gestion, arrangeurs), comment sont-ils choisis, à quelles conditions, et le desk continue-t-il de sonder comme dans le prototype ? | l'accréditation, les droits, le modèle économique | `annexes/sondage-avant-seance.md`, question 1 |
| PO-53 | Sondage : « simuler la participation du public » veut-il dire que des clients réels répondent sans s'engager (lecture de l'auteur), que le partenaire saisit lui-même des intentions fictives, ou que la plateforme simule un public ? Le public est-il informé qu'il s'agit d'une simulation ? | tout le service ; la loyauté de l'information | idem, question 2 |
| PO-55 | Sondage : quelle « utilisation ultérieure » des intentions retenues, pour quelle durée, avec quel consentement, et la demande agrégée peut-elle être remise à un Trésor ou à un SVT ? | la conformité, les données personnelles | idem, question 6 |
| PO-56 | Sondage : un partenaire qui sonde la ligne qu'il pousse a un intérêt. Qui contrôle que la demande n'est ni sollicitée ni fabriquée, et le statut de l'opération (communication promotionnelle, sollicitation, conseil) ? | la confiance, la conformité | idem, questions 9 et 10 |
| PO-57 | Statut de la plateforme dans la zone (apporteur d'affaires, agent, mandataire) et agrément éventuel qu'il exige ; licence de gestion individuelle sous mandat de Purpose Capital (numéro, périmètre, date) à documenter, DEC-002 étant à corriger | l'agrément, la responsabilité | `annexes/partenaires.md`, § 5 D |
| PO-58 | Partenaires : qui accrédite (direction seule ?), sur quels critères et quelles pièces ; double validation obligatoire pour toutes les sociétés ; second canal pour les changements de RIB ; qui est le partenaire du marché boursier, avec quel dépositaire et quel teneur de compte ? | l'accréditation, les logins, le règlement-livraison | `annexes/partenaires.md`, § 9 |
| PO-59 | Sondage : durée minimale et maximale (qui la fixe), second canal pour les clients sans notification push, contenu de la notification, sort de l'analyse du desk (rapport, transmission au partenaire, archivage), refus d'une réponse tardive | le cycle de vie du sondage | `annexes/sondage-avant-seance.md`, § 1 |
| PO-60 | Montage de contrat des fonds : tripartite (le client signe les conditions de la plateforme et la convention du partenaire, accès direct de dernier recours) ou mandat entre la plateforme et le client avec compte omnibus (variante E, partenaires sans lien avec le client) ? | l'agrément, la protection du client, la conception | `annexes/partenaires.md`, § 5 D |
| PO-61 | Lien entre la plateforme et Purpose Capital ; conflit d'intérêts si la plateforme oriente vers Purpose ; ouverture à d'autres partenaires aux mêmes conditions | la conformité | idem |
| PO-62 | Changer de partenaire : préavis, droit de refus ou de sortie du client, portabilité des positions, contrats à champ dynamique | le contrat-cadre, le transfert d'encours | idem |
| PO-63 | Adjudication en omnibus : qui est l'intermédiaire (Purpose Capital ou un autre), le même pour le marché boursier, les fonds et l'adjudication ou un par service ; la société de bourse voit-elle les clients ou le seul partenaire ? | l'architecture, l'anonymat, les contrats | `annexes/procedure-adjudication-sgi.md`, section 13 |
| PO-64 | Titres livrés en deux temps : qui tient les comptes-titres des clients, dans quel délai le second temps, qui répond d'un titre entre les deux temps, comment reviennent coupons et remboursement, quelle fiscalité ? | le règlement-livraison, la protection des clients | idem |
| PO-65 | Un SVT accepte-t-il une soumission au nom d'un intermédiaire qui regroupe des clients (soumission concurrentielle ou non, plafond par soumissionnaire, montant minimal) ? Règle publiée d'allocation entre clients au niveau du partenaire (rejoint PO-51) | la faisabilité de l'adjudication consolidée | idem |
| PO-66 | Compte d'opérations cantonné : qui en est le titulaire (banque, fiduciaire, séquestre) ? La banque (qui a refusé un compte par client le 9 octobre 2026) accepte-t-elle un compte unique auquel plusieurs partenaires successifs sont associés ? Même question pour le compte marchand ou portefeuille de monnaie mobile : quelle personne morale, quel opérateur ? | le montage de l'argent, l'agrément | `annexes/partenaires.md`, § 1 ter |
| PO-67 | « Associer » le partenaire au compte : procuration pour donner des ordres, ou désignation pour lire ? Si la plateforme désigne qui peut débiter le compte, a-t-elle le contrôle de fait des fonds clients (qualification, PO-57, PO-60) ? | le statut, la responsabilité | idem |
| PO-68 | Avis de changement à la banque : double validation, second canal, délai avant premier mouvement, responsabilité en cas d'erreur de partenaire ; sort des sommes reçues pendant la bascule | le contrat avec la banque, la fraude | idem |
| PO-70 | Marché boursier : que devient l'appariement interne (T-06), fermé par défaut ? Quelle interface entre la plateforme et l'intermédiaire, quel délai de confirmation ? | l'exécution, DEC-003 | idem |
| PO-71 | Marché secondaire : à quel moment les parties se connaissent-elles (accord de principe, signature, ou messagerie sans noms) ? | le contact direct, l'anonymat, le contournement | `annexes/procedure-marche-secondaire.md`, section 8 |
| PO-72 | Marché secondaire : qui règle (intermédiaire du compte d'opérations ou teneurs de compte des parties) ; statut de l'arrangeur ; valeur de l'accord de principe ; détention vérifiée avant publication | le règlement, la conformité | idem |
| PO-73 | Marché boursier : titres inscrits au nom du client (lu, non dit) ; quel dépositaire ? La convention de compte du client avec l'intermédiaire est posée par DEC-150 (le client ouvre ses comptes) ; son contenu reste à écrire | la conservation, le contrat | `annexes/procedure-marche-boursier.md`, section 8 |
| PO-76 | Marché secondaire des particuliers : une annonce validée par la plateforme, avec messagerie et règlement par un partenaire, est-elle l'exploitation d'un système de négociation ? Faut-il l'avis de la COSUMAF avant l'ouverture aux particuliers ? | l'ouverture du service, le statut | `annexes/procedure-marche-secondaire-particuliers.md`, section 9 |
| PO-77 | Compte titres dédié : dépôt, blocage chez le teneur d'origine, ou titre déjà au compte du partenaire ? Frais et délais de transfert ? Coopération des teneurs de compte ? | la mise en vente | idem |
| PO-78 | Messagerie anonyme : conservation, filtrage des coordonnées, signalement, responsabilité de la plateforme ; prix libre sans repère : plafond par client, avertissement ? | la protection des particuliers | idem |
| PO-79 | Professionnels : leurs clients sous leur bannière ? compte propre ? Dans le service des particuliers : identité visible, étiquette, annonces croisées ? Catégorie « particulier » : attestation, plafond ? Les particuliers peuvent-ils acheter sur le marché professionnel ? | les deux services, la distinction | `annexes/procedure-marche-secondaire.md`, section 2 bis ; idem |
| PO-81 | Séance de croisement (DEC-155) : fréquence (quotidienne, hebdomadaire) et heure limite ; règle de prix et bande autour du repère ; répartition au prorata ; seuils d'affichage de l'indicatif (au moins trois ordres de part et d'autre ?) ; discussion et séance coexistent-elles ? Séances séparées pour les professionnels ? | la conception de la séance | `annexes/procedure-marche-secondaire-particuliers.md`, section 8 bis |
| PO-82 | Architecture des services (DEC-156) : confirmer ou retirer les cinq fonctionnalités ajoutées (réinvestissement des coupons, suivi et valorisation, alertes, avis et relevé fiscal, sorties) ; vérifier fiscalité, délais de retrait et tenue des comptes ; rattacher l'annexe aux sept natures du catalogue existant | la liste des fonctionnalités | `annexes/architecture-des-services.md`, section 3 |
| PO-83 | Espagnol (DEC-157) : pourquoi et pour quel public (Guinée équatoriale ?) ; périmètre (interface, e-mails, PDF d'ordre, aide, textes juridiques, desk) ; textes juridiques traduits et validés par la conformité ; la règle « français validé d'abord » (DEC-121) s'applique-t-elle ; communiqués du Trésor en espagnol dans l'extraction ; sélecteur FR · EN · ES et langue par défaut selon le pays ; calendrier | la langue du produit, la conformité | `cible/cahier-des-charges.md`, EF-10 |
| PO-84 | Diaspora : lire et faire analyser les textes primaires de la BEAC (règlement 02/18, instruction 003/GR/2020, lettres circulaires 014/2020, 025/2019, 004/2019) ; régime du produit de cession, des coupons et des intérêts d'un non-résident ; seuil de 100 millions de FCFA ; position écrite BEAC, COSUMAF, BVMAC | l'ouverture du service aux non-résidents | `annexes/diaspora-et-rapatriement.md`, § 9.1 |
| PO-85 | Diaspora : banque domiciliataire pour les non-résidents (convention, délais, frais, devises, motifs de refus, escalade) | le rapatriement | idem, § 9.2 |
| PO-86 | Diaspora : démarchage à l'étranger (France, Espagne, États-Unis, Royaume-Uni), exclusion des personnes américaines, services ouverts aux non-résidents | le statut de la plateforme | idem, § 9.3 |
| PO-87 | Diaspora : fiscalité par pays (retenue sur coupon, conventions, déclaration du client dans son pays de résidence) | le client et la conformité | idem, § 9.4 |
| PO-88 | Diaspora : politique de risque (plafonds par client et par an, devises, titres publics compris) | la limite de l'offre | idem, § 9.5 |

## 4. Ouverts, pour la conformité et le juriste

| Id | Question | Bloque | Source |
|---|---|---|---|
| PO-14 | L'article 4 de la convention dit « code à usage unique » alors que la signature est au PIN du compte depuis le 23 novembre 2026. Quel texte fait foi ? | la signature d'un ordre | journal, DEC-073 |
| PO-26 | Étendue réelle de l'anglais : textes juridiques, aide, documents ; une traduction juridique est un projet validé par la conformité. | la livraison bilingue | cahier |
| PO-27 | Les échéances internes sur les réclamations (accusé à 2 jours, réponse à 30 jours dans le code, 5 jours dans la doctrine) ne s'alignent sur rien. | le traitement des réclamations | journal, DEC-063 |
| PO-28 | Place de marché : bloc 5 du contrat, clause d'exclusivité, rôle d'arrangeur, vérification de la détention, engagement de 48 heures, accès sans dossier approuvé, dépôt sans validation, option B du teneur. | la Place de marché | journal, DEC-016 à DEC-024 |
| PO-29 | La COSUMAF impose-t-elle que le client voie les coûts avant de signer ? L'article 6 publié ne contient aucune grille. | la signature d'un ordre | journal, DEC-061 |
| PO-30 | La méthodologie de l'indice BVMAC All Share est-elle confirmée par la BVMAC ? Le courrier existe ; son envoi n'est pas lisible. | la publication de l'indice | journal, DEC-035 |
| PO-13 | Droits de réutilisation des données BVMAC, BEAC et des pièces d'émetteurs : aucune autorisation n'est versée au dépôt ; les cinq communiqués sont toutefois versés au dossier **confidentiel** sur décision du propriétaire (26 décembre 2026), sans que leur republication publique soit établie. | l'affichage et la republication | `existant/donnees.md` |
| PO-32 | Les conventions de gestionnaires permettent-elles de montrer l'encours et le nombre de porteurs de nos clients ? | les fiches de fonds | journal, DEC-014 |
| PO-42 | Statut de la plateforme dans la place de marché des sociétés de bourse (démarchage, réception-transmission d'ordres, apport de clients). **Le propriétaire ne prévoit pas de consultation (DEC-138)** ; le dossier ne tranche pas. | le niveau d'outillage de la mise en relation | procédure SGI, 9.5 |

## 5. Ouverts, pour l'agence

| Id | Question | Source |
|---|---|---|
| PO-02 | Reformuler le contrôle de poste du dépôt actuel pour un poste sans `.env.local` (il le déclare bloquant à tort). Sans objet si l'agence repart de zéro. | `README.md` |
| PO-05 | Relire les 8 routes sans garde reconnue lors de l'audit de sécurité. | `README.md` |
| PO-33 | Choisir le fournisseur d'envoi des codes et des avis (SMS ou WhatsApp Business) ; WhatsApp est absent en production. | journal, DEC-086, DEC-090 |
| PO-34 | Les films d'accueil et le teaser : récit, voix, recours à une IA générative, droits, relecture des prénoms par pays. | journal, DEC-114 |
| PO-40 | Chiffrer volumes, hébergement, support et plan de bascule (PO-20 à PO-24) et les faire valider avant de concevoir. | cahier, section 6 |
| PO-41 | Établir, par un essai contre une vraie base, ce que les politiques de sécurité garantissent réellement (aucun essai n'existe aujourd'hui). | `existant/dette.md` |
| PO-50 | Modèle de données et lecture des communiqués à plusieurs lignes, avec abondement, rachat de ligne et syndication domestique (RCA, Guinée équatoriale) ; lecture des scans avec cachets et écritures manuscrites ; **essai du lecteur du prototype sur les cinq pièces remises**, jamais fait pour ce dossier ; échantillon à compléter pour le Cameroun, le Gabon et le Tchad. | le périmètre de la publication | `annexes/communiques-du-tresor.md`, § 3, 4 et 8 |
