# Catalogue des services aux clients

**Couche 2, carte de l'existant.** Relevé du 13 décembre 2026. Il répond à la demande : *la liste détaillée des services, en distinguant les services de transaction des données informatives et éducatives.*

## 1. Comment lire

### Les sept natures

| Nature | Ce qui la définit | Engage de l'argent ou des titres |
|---|---|---|
| **1 Informer** | donnée de marché ou de référence qu'on lit | non |
| **2 Éduquer** | contenu qui explique : aide, guide, glossaire, risques | non |
| **3 Outils** | aide à décider ou à suivre : comparateur, simulateur, alertes, performance | non |
| **4 Transactions** | geste qui engage ou déplace de l'argent ou des titres | **oui** |
| **5 Compte et conformité** | ouvrir et tenir un compte, preuves, documents, sécurité | non, mais obligatoire |
| **6 Relation** | contact, réclamation, notifications | non |
| **7 Interne** | ce que fait l'équipe (desk, direction, gestionnaires) | sans objet |

Un écran peut mêler plusieurs natures (la fiche d'une ligne informe **et** porte le bouton « Investir »). On classe donc le **service**, et les écrans en sont la preuve.

### Étiquettes de certitude

`[IMPLÉMENTÉ]` présent et fonctionnel dans le code · `[PARTIEL]` commencé, incomplet ou non branché · `[SIMULÉ]` maquette, donnée fictive ou saisie à la main · `[HYPOTHÈSE]` déduction de l'auteur · `[INCONNU]` information manquante (entre dans les points ouverts). `[DÉCIDÉ]` et `[ENVISAGÉ]` ne figurent pas ici : ils relèvent du journal des décisions (lot 3).

### Fiches

Chaque fiche dit : ce que fait le service, les écrans et actions du serveur qui le portent, qui l'utilise, **qui l'exécute réellement** (plateforme seule, équipe de Purpose Capital, prestataire, banque), le cycle de vie, les tables touchées, les intégrations (branchée, simulée ou absente), les calculs utilisés, l'étiquette et les fichiers de preuve. Pour les données d'information : la **provenance** (source, mode de chargement, fréquence, réelle ou simulée).

| Fichier | Contenu |
|---|---|
| [`services-1-3-informer-eduquer-outils.md`](services-1-3-informer-eduquer-outils.md) | natures 1, 2 et 3, avec les dix chaînes de chargement de données |
| [`services-4-transactions.md`](services-4-transactions.md) | nature 4 |
| [`services-5-7-compte-relation-interne.md`](services-5-7-compte-relation-interne.md) | natures 5, 6 et 7, avec l'annexe des champs du dossier KYC |

## 2. Synthèse : 116 services

| Id | Nature | Service | Étiquette | Fiche |
| --- | --- | --- | --- | --- |
| I-01 | 1 Informer | Cours et fiche d'une action cotée | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-01) |
| I-02 | 1 Informer | Cours et fiche d'une obligation cotée (marché secondaire) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-02) |
| I-03 | 1 Informer | Indice BVMAC All Share | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-03) |
| I-04 | 1 Informer | Notes de marché sur l'indice | [PARTIEL] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-04) |
| I-05 | 1 Informer | Courbe des taux de la zone | [PARTIEL] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-05) |
| I-06 | 1 Informer | Calendrier des adjudications | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-06) |
| I-07 | 1 Informer | Résultats d'adjudications | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-07) |
| I-08 | 1 Informer | Valeurs liquidatives et fiches des fonds | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-08) |
| I-09 | 1 Informer | Sociétés cotées : états financiers et dividendes | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-09) |
| I-10 | 1 Informer | Émetteurs obligataires | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-10) |
| I-11 | 1 Informer | Pays : fiches (indicateurs, notations, budgets, encours) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-11) |
| I-12 | 1 Informer | Actualités du marché | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-12) |
| I-13 | 1 Informer | Le marché (page d'ensemble) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-13) |
| I-14 | 1 Informer | Bulletin de la BVMAC (la pièce) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-14) |
| I-15 | 1 Informer | Encours de dette | [PARTIEL] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-15) |
| I-16 | 1 Informer | Données de la BEAC (annonces, statistiques, courbes) | [IMPLÉMENTÉ] [PARTIEL] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-16) |
| I-17 | 1 Informer | Annonce de la maison (bandeau) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-17) |
| I-18 | 1 Informer | « À la une » et « Sélection du desk » | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-18) |
| I-19 | 1 Informer | Brève hebdomadaire des actualités | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#i-19) |
| E-01 | 2 Éduquer | Aide (questions et chapitres) | [PARTIEL] [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-01) |
| E-02 | 2 Éduquer | Comprendre en cinq minutes | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-02) |
| E-03 | 2 Éduquer | Comprendre l'investissement et « Guichet en bref » | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-03) |
| E-04 | 2 Éduquer | Éclairages (huit leçons de deux à trois minutes) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-04) |
| E-05 | 2 Éduquer | Parcours « Le marché CEMAC » | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-05) |
| E-06 | 2 Éduquer | Glossaire | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-06) |
| E-07 | 2 Éduquer | Bulles d'information « i » et cartes de chiffres expliquées | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-07) |
| E-08 | 2 Éduquer | Risques et limites, avertissements et pieds de page | [PARTIEL] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-08) |
| E-09 | 2 Éduquer | Coachs et visites guidées | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-09) |
| E-10 | 2 Éduquer | Pages `/info/*` à caractère juridique (frontière avec la nature 5) | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#e-10) |
| O-01 | 3 Outils | Comparateur de deux lignes | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-01) |
| O-02 | 3 Outils | Simulateur d'obligation et calcul de référence d'une ligne | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-02) |
| O-03 | 3 Outils | Recherche | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-03) |
| O-04 | 3 Outils | Suivi d'une ligne | [IMPLÉMENTÉ] [INCONNU] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-04) |
| O-05 | 3 Outils | Favoris | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-05) |
| O-06 | 3 Outils | Alertes de seuil et de série | [IMPLÉMENTÉ] [INCONNU] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-06) |
| O-07 | 3 Outils | Performance (lecture) : « Ce que mon épargne a rapporté » | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-07) |
| O-08 | 3 Outils | Portefeuille (lecture) : tableau de bord et positions | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-08) |
| O-09 | 3 Outils | Échéancier des flux | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-09) |
| O-10 | 3 Outils | « Ce qui ferme bientôt » | [IMPLÉMENTÉ] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-10) |
| O-11 | 3 Outils | Sondage d'avant séance (frontière : nature 3 ou 6, [HYPOTHÈSE]) | [HYPOTHÈSE] | [1-3-informer-eduquer-outils](services-1-3-informer-eduquer-outils.md#o-11) |
| T-01 | 4 Transactions | Déclarer un ordre (« intention ») | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-01) |
| T-02 | 4 Transactions | Signer l'ordre (code du compte) | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-02) |
| T-03 | 4 Transactions | Suivre, retirer son ordre, répondre à une contre-proposition | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-03) |
| T-04 | 4 Transactions | Avis d'opéré et pièces de l'ordre | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-04) |
| T-05 | 4 Transactions | Ordre d'achat ou de vente sur la cote | [PARTIEL] | [4-transactions](services-4-transactions.md#t-05) |
| T-06 | 4 Transactions | Appariement interne de deux ordres de clients | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-06) |
| T-07 | 4 Transactions | Se porter preneur à une adjudication (demande puis ordre ferme à plafond) | [PARTIEL] | [4-transactions](services-4-transactions.md#t-07) |
| T-08 | 4 Transactions | Bordereau SVT et transmission d'une adjudication (desk) | [PARTIEL] | [4-transactions](services-4-transactions.md#t-08) |
| T-09 | 4 Transactions | Dépouillement et règlement d'une adjudication | [PARTIEL] | [4-transactions](services-4-transactions.md#t-09) |
| T-10 | 4 Transactions | Sondage d'avant séance | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-10) |
| T-11 | 4 Transactions | Souscription à une émission (APE, IPO, prix fixé) | [PARTIEL] | [4-transactions](services-4-transactions.md#t-11) |
| T-12 | 4 Transactions | Rachat du Trésor (cession avant terme) | [PARTIEL] | [4-transactions](services-4-transactions.md#t-12) |
| T-13 | 4 Transactions | Souscrire des parts de fonds | [PARTIEL] | [4-transactions](services-4-transactions.md#t-13) |
| T-14 | 4 Transactions | Racheter des parts de fonds | [PARTIEL] | [4-transactions](services-4-transactions.md#t-14) |
| T-15 | 4 Transactions | Arbitrage entre lignes | [PARTIEL] | [4-transactions](services-4-transactions.md#t-15) |
| T-16 | 4 Transactions | Épargne programmée | [IMPLÉMENTÉ] [PARTIEL] | [4-transactions](services-4-transactions.md#t-16) |
| T-17 | 4 Transactions | Réinvestissement des coupons et remboursements | [PARTIEL] | [4-transactions](services-4-transactions.md#t-17) |
| T-18 | 4 Transactions | Alimenter la provision par virement | [PARTIEL] | [4-transactions](services-4-transactions.md#t-18) |
| T-19 | 4 Transactions | Verser par mobile money | [SIMULÉ] | [4-transactions](services-4-transactions.md#t-19) |
| T-20 | 4 Transactions | Reprendre (retirer) sa provision | [PARTIEL] | [4-transactions](services-4-transactions.md#t-20) |
| T-21 | 4 Transactions | Placer sa provision en fonds monétaire | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-21) |
| T-22 | 4 Transactions | Mandat de prélèvement (autorisation) | [IMPLÉMENTÉ] [INCONNU] | [4-transactions](services-4-transactions.md#t-22) |
| T-23 | 4 Transactions | Remises et tirages de prélèvement (côté desk, effet côté client) | [PARTIEL] | [4-transactions](services-4-transactions.md#t-23) |
| T-24 | 4 Transactions | Déposer, retirer, renouveler une annonce | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-24) |
| T-25 | 4 Transactions | Négocier par tours et conclure l'accord de principe | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-25) |
| T-26 | 4 Transactions | Contrat d'échange : frais convenus, signature, blocage et règlement | [PARTIEL] | [4-transactions](services-4-transactions.md#t-26) |
| T-27 | 4 Transactions | Garde des titres et droits de garde | [IMPLÉMENTÉ] | [4-transactions](services-4-transactions.md#t-27) |
| T-28 | 4 Transactions | Constat d'encaissement d'un coupon ou d'un remboursement | [PARTIEL] | [4-transactions](services-4-transactions.md#t-28) |
| T-29 | 4 Transactions | Ordre de transfert de titres et clôture de compte | [PARTIEL] | [4-transactions](services-4-transactions.md#t-29) |
| C-01 | 5 Compte et conformité | Création de compte | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-01) |
| C-02 | 5 Compte et conformité | Connexion par code | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-02) |
| C-03 | 5 Compte et conformité | Appareils de confiance, code du compte, verrou, passkey | [IMPLÉMENTÉ] [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-03) |
| C-04 | 5 Compte et conformité | Second facteur du desk (TOTP) | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-04) |
| C-05 | 5 Compte et conformité | Preuve de canal (téléphone / e-mail) | [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-05) |
| C-06 | 5 Compte et conformité | Ouverture de compte et dossier KYC (5 étapes, 4 types de client) | [IMPLÉMENTÉ] [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-06) |
| C-07 | 5 Compte et conformité | Pièces justificatives et adresse à l'étranger | [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-07) |
| C-08 | 5 Compte et conformité | Revue du dossier par le desk | [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-08) |
| C-09 | 5 Compte et conformité | Convention de compte et acceptation par code | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-09) |
| C-10 | 5 Compte et conformité | Mandat de prélèvement | [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-10) |
| C-11 | 5 Compte et conformité | Documents, relevés, attestations, avis d'opéré | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-11) |
| C-12 | 5 Compte et conformité | Comptes à plusieurs mains | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-12) |
| C-13 | 5 Compte et conformité | Mesures sur un compte | [IMPLÉMENTÉ] [HYPOTHÈSE] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-13) |
| C-14 | 5 Compte et conformité | Espace gestionnaire | [HYPOTHÈSE] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-14) |
| C-15 | 5 Compte et conformité | Profil, identité, coordonnées, préférences, consentements | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-15) |
| C-16 | 5 Compte et conformité | Textes juridiques et versions | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-16) |
| C-17 | 5 Compte et conformité | Clôture du compte | [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-17) |
| C-18 | 5 Compte et conformité | Données personnelles : accès, effacement, archivage | [SIMULÉ] [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#c-18) |
| R-01 | 6 Relation | Messages et contact | [IMPLÉMENTÉ] [HYPOTHÈSE] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-01) |
| R-02 | 6 Relation | Réclamations | [PARTIEL] [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-02) |
| R-03 | 6 Relation | Notifications | [IMPLÉMENTÉ] [PARTIEL] [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-03) |
| R-04 | 6 Relation | Relances des procédures | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-04) |
| R-05 | 6 Relation | Robot WhatsApp | [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-05) |
| R-06 | 6 Relation | Courriel entrant | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-06) |
| R-07 | 6 Relation | Désabonnement et consentements promotionnels | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-07) |
| R-08 | 6 Relation | Langues | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-08) |
| R-09 | 6 Relation | Support et guide | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-09) |
| R-10 | 6 Relation | Statuts d'accueil (renvoi) | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#r-10) |
| D-01 | 7 Interne | Accès, rôles, équipe, second facteur | [HYPOTHÈSE] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-01) |
| D-02 | 7 Interne | Approbations « quatre yeux » et fenêtre déléguée | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-02) |
| D-03 | 7 Interne | Journal d'audit | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-03) |
| D-04 | 7 Interne | « À valider » et publication des lignes | [IMPLÉMENTÉ] [HYPOTHÈSE] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-04) |
| D-05 | 7 Interne | Carnet et traitement des intentions | [HYPOTHÈSE] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-05) |
| D-06 | 7 Interne | Revue des dossiers et gestion des clients | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-06) |
| D-07 | 7 Interne | Registre des personnes écartées | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-07) |
| D-08 | 7 Interne | Messages et banc d'essai du robot | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-08) |
| D-09 | 7 Interne | Documents émis (desk) | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-09) |
| D-10 | 7 Interne | Résultats, adjudications, règlement | [SIMULÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-10) |
| D-11 | 7 Interne | Encaissements, virements reçus, rapprochement, prélèvements | [SIMULÉ] [PARTIEL] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-11) |
| D-12 | 7 Interne | Droits de garde et frais (barème) | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-12) |
| D-13 | 7 Interne | Commissionnement, gestionnaires, registre des parts | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-13) |
| D-14 | 7 Interne | Marché (cotes, bulletins, BEAC, dette) | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-14) |
| D-15 | 7 Interne | Publications | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-15) |
| D-16 | 7 Interne | Référentiel | [IMPLÉMENTÉ] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-16) |
| D-17 | 7 Interne | Santé et reporting | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-17) |
| D-18 | 7 Interne | Documentation et guide du desk | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-18) |
| D-19 | 7 Interne | Vue client et place de marché | [INCONNU] | [5-7-compte-relation-interne](services-5-7-compte-relation-interne.md#d-19) |

**Couverture inégale, à dire.** Les natures 1 à 6 sont décrites fiche par fiche, avec preuves. La **nature 7 (interne)** l'est de façon plus courte : 71 écrans du desk regroupés en 19 fonctions, dont plusieurs fiches sont `[HYPOTHÈSE]` ou `[INCONNU]` faute d'avoir été relues écran par écran. Elle demande un passage dédié (lot suivant). Le sondage d'avant séance figure deux fois (O-11 en outil, et dans les transactions) : il informe le desk sans engager le client.

## 3. Recoupements faits par l'auteur du dossier

Les fiches sont des lectures du code par des lecteurs distincts. Les points les plus lourds ont été **recoupés** avant d'être écrits : le 13 décembre 2026, par lecture du code et par interrogation **de la structure** de la base de production (politiques, droits, nombre de lignes par type). **Aucune donnée de client n'a été lue ni écrite.**

| Id | Constat | Preuve | Étiquette | Décision |
|---|---|---|---|---|
| **CV-01** | **Un client connecté peut modifier directement, avec la clé publique et sa propre session, toutes les colonnes de son dossier KYC et de son profil**, y compris `client_files.status`, `screening`, `review`, et `profiles.tier`, `mesure`, `mesure_*`, `phone_verified_at`, `terms_*`. Seule la colonne `role` est protégée par la politique de mise à jour. | Politiques en production : `client_files` « kyc : le client voit et édite son dossier » (ALL, `user_id = auth.uid()`) ; `profiles` « mise à jour de soi (hors rôle) ». Droit `UPDATE` du rôle `authenticated` sur toutes les colonnes des deux tables (`information_schema.column_privileges`). Aucun déclencheur de garde (seul `touch_updated_at`). | **État de la base : `[IMPLÉMENTÉ]`. Exploitation : `[HYPOTHÈSE]`** : non essayée, et non essayable sans base de test. | à prendre : corriger par une migration (retirer le droit de colonne, ou n'écrire ces champs que par le serveur). Voir PO-08 |
| **CV-02** | Le registre des **personnes écartées** (nom, date de naissance, numéro de pièce, motif, parfois déclaration à l'ANIF) est conçu pour vivre dans la table `reference`, dont la lecture est **publique** (n'importe qui avec la clé publique). Contraire à la règle de la maison (`CLAUDE.md` : la table `reference` ne porte aucune donnée sensible). | `src/app/desk/referentiel/registre/actions.ts` (`saveReferenceDraft(REF.ecartes, …)`) ; politique « reference : lecture publique » (`using (true)`) en production. **En production, aucune ligne de ce type n'existe aujourd'hui** (types présents : `bond_term` 33, `statut` 2). | Mécanisme `[IMPLÉMENTÉ]` ; exposition `[HYPOTHÈSE]` : elle naît à la première publication d'une inscription. | à prendre : déplacer ce registre vers `desk_prive` (comme la migration 0130 l'a fait pour d'autres données) **avant** toute inscription. Voir PO-09 |
| **CV-03** | Le code à six chiffres qui sert à signer la convention de compte et le mandat de prélèvement est tiré avec `Math.random`, qui n'est pas un générateur cryptographique. Le condensé du code se sale avec `AUTH_SECRET`, avec un sel de repli `"guichet"` si la variable manque (elle est posée en production). | `src/lib/signature/code.ts` lignes 23 et 25 ; usages : `src/app/ouvrir-un-compte/actions.ts`, `src/app/moi/prelevements/actions.ts`. | `[IMPLÉMENTÉ]` | à prendre : tirage cryptographique ; valeur probante à poser à la conformité |
| **CV-04** | Le webhook WhatsApp vérifie le jeton à l'inscription (GET) mais **ne vérifie aucune signature** sur les messages reçus (POST). | `src/app/api/whatsapp/webhook/route.ts` : aucune lecture d'en-tête de signature ni de secret d'application. | `[IMPLÉMENTÉ]` | à prendre |
| **CV-05** | La migration 0137 (politiques de la Place) **est appliquée en production** ; son en-tête dit encore « non appliquée » : texte périmé. La migration 0138 (versements mobile money) **n'est pas appliquée**. | `pg_policies` de `desk_prive` (mentionne `place_accord`) ; table `mobile_money_payments` absente de la production. | `[IMPLÉMENTÉ]` | corriger l'en-tête de 0137 |
| **CV-06** | Au règlement d'un ordre (`applySettlement`), l'application passe l'ordre à « réglée », génère l'avis d'opéré, mais **n'écrit aucun mouvement d'espèces** dans cette fonction. Une écriture ailleurs n'a pas été trouvée dans la lecture. | `src/lib/results/service.ts` (`applySettlement`). | `[HYPOTHÈSE]` : à vérifier sur une base de test avant d'en conclure un écart. | à vérifier |
| **CV-07** | Une migration ne peut pas toujours être déduite des tables : cinq tables n'ont pas leur sécurité par ligne dans les migrations (voir `reference/tables.md`), alors que la production l'a sur toutes. | lot 1 | `[INCONNU]` : d'où elle vient | PO-03 |

## 4. Relevés des lecteurs, non recoupés

Ces constats viennent des fiches et sont à **confirmer** lors de l'audit de l'agence. Ils sont dans les fichiers de fiches avec leurs preuves.

- **Circuit réel d'un ordre** (transaction 4) : aucun lien codé avec le SVT, la bourse ni le dépositaire. Les états « transmise », « servie » et « réglée » sont cliqués ou saisis par le desk. `[INCONNU]` : comment l'ordre part réellement.
- **Arbitrage** : le plancher et la date seraient contrôlés après la vente de la première jambe, contrairement à ce que promettent les commentaires du code (`[HYPOTHÈSE]`).
- **Paiement par carte** : n'existe pas dans le code ; `src/data/docs/operations.ts` le cite.
- **Vérification d'identité automatique** : absente ; aucun fournisseur de signature électronique branché ; le selfie n'est qu'une pièce déposée.
- **LBC/FT** : aucune déclaration de soupçon n'est codée ; l'approbation d'un dossier n'a pas de second regard (« quatre yeux ») ; le criblage (listes de sanctions) est une attestation du desk, avec un pré-criblage OpenSanctions facultatif dont l'état en production est `[INCONNU]`.
- **Pièces d'identité** : le texte des conditions dit qu'elles sont conservées « de façon chiffrée » ; le code les range en octets bruts dans le stockage privé ; la lecture d'une pièce par le desk n'est pas journalisée.
- **Conservation** : les textes parlent de 10 ans après la fin de la relation et de 13 mois pour le journal des gestes ; seule la purge des gestes est codée.
- **Mode de démonstration** : `devLogin` crée des sessions sans code, y compris de direction, hors production ; sa fermeture en production repose sur l'absence de variables (`[HYPOTHÈSE]`).
- **Données de démonstration en production** : l'instantané de production du 30 septembre 2026 contient dix offres marquées « exemple » ; sept correspondent à de vrais communiqués de septembre 2026, et seule la fiche (pas les cartes de liste) affiche « exemple ». Leur présence aujourd'hui est `[INCONNU]`. Trois comptes d'essai sont en production par décision du 10 octobre 2026. Savoir si `seed.sql` a été exécuté en production est `[INCONNU]`.
- **Notes trimestrielles de l'indice** : publiques avant toute relecture, alors que la tâche planifiée et la documentation parlent d'une relecture avant diffusion (`[PARTIEL]`, question pour la conformité).
- **Courbe des taux** : visible côté desk seulement, mais annoncée aux clients par des pages publiques (`src/app/placements/page.tsx`, `src/app/Dossier.tsx`).
- **Droits de réutilisation** des données (BVMAC, BEAC, Trésors, plateforme d'adjudication, FMI, Banque mondiale) : `[INCONNU]` pour toutes les sources ; aucune réponse de la BVMAC n'est versée au dépôt et le courrier de septembre 2026 est un brouillon.
- **Mentions de risque** : absentes à côté des variations de l'indice et dans les alertes de seuil (question pour la conformité). Les libellés « rendement le plus élevé » sont-ils une recommandation ? (question).
- **Documentation interne en écart avec le code** : glossaire « soixante-six mots » contre 77 entrées ; parcours « vingt leçons » contre 21 ; une page recalcule marge et croissance en ligne contre la règle `finance.ts`.

## 5. Questions pour la conformité (non tranchées)

Les fiches posent chacune leur question. Les plus structurantes : la réception et la transmission d'ordres pour compte de tiers ; l'appariement interne de la Place ; la tenue des espèces (provision) et la garde ; la collecte par prélèvement et mobile money ; le rôle d'arrangeur de la Place ; la valeur probante d'une signature par code à six chiffres ; le niveau de collecte avant la soumission d'un dossier ; la durée de conservation et le chiffrement des pièces ; le dispositif de déclaration de soupçon. **Rien ici ne dit qu'un dispositif est conforme ou ne l'est pas.**

## 6. Ce qui reste à traiter

- Lire écran par écran les 71 écrans du desk (nature 7).
- Provenance et droits de réutilisation des données (`[INCONNU]` pour toutes les sources : à demander aux sources).
- Confirmer CV-01 et CV-06 sur une base de test.
- La liste consolidée des points ouverts de ces fiches entrera au lot 5.
