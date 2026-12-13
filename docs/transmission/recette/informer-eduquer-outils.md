# Plan de recette : informer, éduquer, outils

> **Couche 5, plan de recette.** Rédigé le 13 décembre 2026 à partir du catalogue des services, des calculs (exemples exécutés), des relevés du desk et du cahier de la cible. Il dit ce que le testeur constate à l'écran, dans les données et dans les traces, **indépendamment de la technologie** de la refonte. « À définir avec le propriétaire » marque un résultat que le code ne permet pas de lire : il n'est jamais inventé. Les données de test sont fictives. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

> Lot 5 du dossier de transmission. Couvre les natures 1 à 3 : Informer (I-01 à I-19), Éduquer (E-01 à E-10), Outils (O-01 à O-11), soit 40 fiches. Le plan dit ce que l'on constate à l'écran ou dans les données, sans présupposer la technologie de la nouvelle plateforme. Les valeurs chiffrées viennent des exemples exécutés de `docs/transmission/existant/calculs.md` (ids K-nn) ou de valeurs inventées ; aucune donnée de client réel, aucune clé. Ce que la maison reçoit de tiers : existe, voir fichier séparé confidentiel (jamais visible côté client, donc jamais à constater dans cette recette sauf pour vérifier son absence).

## Conventions communes à toutes les fiches

- Fichier de fiche : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (abrégé « fiche » ci-dessous).
- Comptes de recette : un **visiteur** (sans session), un **client connecté** sans ordre, un **client connecté avec ordres réglés** (données inventées), un **compte du desk**. Langues testées : français puis anglais.
- Contrôles transversaux, à refaire sur chaque écran qui montre un chiffre de marché : (a) une date ou une séance accompagne le chiffre ; (b) l'unité est écrite (FCFA, %, jours) ; (c) la mention de risque prévue par `ETALON.md` § 10 est présente (« risque de perte en capital », « les performances passées ne préjugent pas des performances futures ») ; (d) aucune mention de « commission », de rétrocession ni de destination des frais ; une seule ligne « Frais » ; (e) aucune urgence artificielle ; (f) téléphone étroit (environ 360 px) : pas de défilement horizontal de la page.
- « Donnée de recette » : jeu inventé chargé par l'agence (un bulletin de séance, quelques résultats d'adjudication, une société, un fonds). Son contenu est à fixer avec le propriétaire ; la recette ne le décrit qu'en valeurs d'exemple.
- « à définir avec le propriétaire » signale une valeur ou une règle que le code ne permet pas de lire.

---

## 1. Informer

### RC-I-01 · Cours et fiche d'une action cotée
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-01)
- Préalable : client connecté ; donnée de recette : les sept actions de la cote avec au moins deux séances de bulletin, dont une action absente du dernier bulletin ; un visiteur pour le cas d'aperçu.
- Étapes :
  1. Ouvrir la liste des titres (`/titres` ou équivalent), repérer une action.
  2. Ouvrir sa fiche : lire cours de clôture, variation, courbe, volumes, dividende, capitalisation, repères de liquidité.
  3. Changer la période de la courbe ; lire la date de « Dernière transaction » et la séance de la donnée.
  4. Ouvrir la même fiche en visiteur.
- Résultat attendu : le cours porte sa date de séance. Avec capitalisation = cours × titres : 32 000 FCFA × 1 242 000 titres = 39 744 000 000 FCFA (exemple de la fiche) ; rendement du dividende = dividende ÷ cours (2 200 / 32 000 = 6,875 %, exemple de la fiche) ; sur le jeu K-14 : capitalisation 10 000 000 000, rapport cours/bénéfice 10, cours/valeur comptable 1,25, rendement du dividende 5 %. Le dividende affiché est le brut de la société quand il correspond au net du bulletin. La mention « Communication à caractère promotionnel. Risque de perte en capital. » et « les performances passées ne préjugent pas… » figurent sur la fiche. Le visiteur voit l'identité de la ligne sans prix ni rendement.
- Cas limites : action absente du dernier bulletin : elle garde son dernier cours daté, sans valeur à zéro ; action peu échangée : volume nul affiché comme tel, courbe avec séances manquantes sans trait inventé ; anglais : libellés du dictionnaire anglais, sinon français sans erreur ; téléphone étroit : courbe lisible, texte du graphe non tronqué.
- Preuve de recette : captures de la liste et de la fiche (FR, EN, mobile), capture visiteur, export des lignes de cours de la séance de test avec leur date.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-02 · Cours et fiche d'une obligation cotée (marché secondaire)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-02)
- Préalable : client connecté ; une obligation cotée in fine (nominal 10 000, coupon 6 %, échéance 2029-06-30, dernier coupon 2026-06-30, cours 98 %) et une amortissable ; date de règlement fixée (T+3 jours ouvrés).
- Étapes :
  1. Ouvrir la liste des titres, repérer l'obligation.
  2. Ouvrir sa fiche, saisir un montant de 1 000 000 FCFA.
  3. Lire cours en % du nominal, coupon couru, rendement actuariel, échéance, échéancier.
  4. Ouvrir la fiche d'une obligation absente du bulletin du jour.
- Résultat attendu : pour 1 000 000 à 98 % (K-03) : 100 titres, 168 jours courus, couru 276,1644 par titre soit 27 616,44 au total, prix par titre 9 800, décaissement 1 007 616,44, gain 172 383,56, rendement 6,8629 % (rendement brut). Au pair le rendement égale le coupon (K-03, K-09). Règlement = jeudi 2026-12-10 + 3 jours ouvrés = 2026-12-15 (K-08). Pour l'amortissable semestrielle de K-07 : décaissement 1 007 540,98, rendement 7,3391 %. Le libellé « Dernière séance cotée » et la date sont visibles ; la mention « Rendements bruts, avant frais et fiscalité » est lisible près du chiffre de tête.
- Cas limites : montant inférieur au nominal : 0 titre, message clair, pas de division par zéro ; obligation absente de cinq séances : sortie de cote signalée, à définir avec le propriétaire pour le libellé exact ; échéance connue seulement par l'intitulé : marquée comme telle.
- Preuve de recette : captures de la fiche avec le montant saisi, tableau comparant les valeurs lues aux valeurs K-03, K-07, K-08.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-03 · Indice BVMAC All Share
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-03)
- Préalable : client connecté ; au moins 13 mois de séances de recette avec niveau d'indice imprimé ; un visiteur.
- Étapes :
  1. Ouvrir la page de l'indice : niveau, variation de la séance, un mois, depuis le 1er janvier, douze mois.
  2. Lire le poids de chaque société et le négoce de chaque séance.
  3. Télécharger la série (CSV) depuis la page.
  4. Ouvrir la page de l'indice en visiteur.
- Résultat attendu : niveau et variation sont ceux du bulletin, sans retraitement, avec « lu depuis le bulletin du … ». Rotation du flottant : 250 000 000 / 7 950 000 000 = 3,145 % (fiche) ; sur le jeu K-14 : 2,5 %. Séance de chaque ligne visible. Le visiteur est renvoyé vers la connexion, sauf pour les notes (I-04). La vue « Flottant » est présentée comme lecture Guichet, non publiée par la BVMAC : à définir avec le propriétaire (la fiche ne confirme pas que cette étiquette est à l'écran). La mention sur le passé près des variations : à définir avec le propriétaire (la fiche relève qu'elle est absente aujourd'hui).
- Cas limites : séance sans bulletin : dernière valeur datée, pas de variation inventée ; contrôle de reconstitution en écart : l'écart est signalé au desk, pas masqué au client ; anglais et mobile : tableau des poids sans défilement horizontal de la page.
- Preuve de recette : captures, fichier CSV téléchargé avec nombre de lignes et dernière date, capture visiteur.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-04 · Notes de marché sur l'indice
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-04)
- Préalable : visiteur sans compte ; un trimestre clos avec séances de recette ; un compte desk pour la relecture.
- Étapes :
  1. Ouvrir l'archive des notes sans se connecter.
  2. Ouvrir la note d'un trimestre clos, puis son PDF.
  3. Relire les phrases : ce que l'indice a fait, sociétés derrière le chiffre, ce qui s'est échangé.
  4. Au desk, vérifier l'état de relecture de la note avant publication.
- Résultat attendu : l'archive et la note (page et PDF) sont publiques ; les phrases correspondent aux chiffres du trimestre ; le passage réglementaire de fin de note est celui du référentiel ; une réserve dit que la méthode est en cours de confirmation auprès de la BVMAC tant que la réponse manque. Le statut d'une note non relue (publique ou non) : à définir avec le propriétaire (le code actuel la rend publique dès que le trimestre est lu, le document de méthode dit le contraire). La note mensuelle reste réservée au desk.
- Cas limites : trimestre non clos : aucune note ; séance « à éclaircir » (variation non reconstituable) : signalée au desk ; trimestre sans séance de recette : message vide explicite.
- Preuve de recette : captures de l'archive visiteur, PDF d'une note, capture du statut de relecture au desk.
- Écart à combler (d'après le cahier de la cible) : Compléter

### RC-I-05 · Courbe des taux de la zone
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-05)
- Préalable : client connecté ; au moins quatre durées observées dans des séances d'adjudication relues ; données de recette pour trois Trésors (Cameroun, Congo, Gabon) ; compte desk.
- Étapes :
  1. Ouvrir la page Le marché et chercher la courbe des taux.
  2. Ouvrir le formulaire d'une adjudication : lire le repère « dernière séance comparable ».
  3. Au desk, ouvrir l'analyse des courbes : courbe ajustée et filigrane de la BEAC.
  4. Lire la page publique de présentation des placements et l'écran Le marché du dossier non ouvert.
- Résultat attendu : le repère « dernière séance comparable » est lisible dans le formulaire. Au desk, la courbe ajustée (modèle Nelson-Siegel, K-45 : taux à 4 ans 6,952 sur le jeu d'essai, refus sous 4 durées). Côté client, une page montrant la courbe : à définir avec le propriétaire (aujourd'hui aucune page client ne la trace alors que deux textes l'annoncent) ; en attendant, la recette exige que le texte ne promette pas ce que l'écran ne montre pas.
- Cas limites : moins de quatre durées : pas de courbe, message ; Trésor sans filigrane (trois sur six seulement) : absence dite, pas de courbe inventée ; mobile : courbe lisible avec échelle.
- Preuve de recette : captures du repère, de la courbe desk, relevé des textes qui parlent de « courbe des taux que nous publions ».
- Écart à combler (d'après le cahier de la cible) : Compléter

### RC-I-06 · Calendrier des adjudications
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-06)
- Préalable : client connecté ; trois séances de recette (ouverte, annoncée, close) de Trésors différents ; une ligne déjà suivie par le client.
- Étapes :
  1. Ouvrir le calendrier.
  2. Repérer chaque séance, sa clôture, son état.
  3. Suivre une séance depuis la liste ; ouvrir « Mes lignes suivies ».
  4. Au desk, publier une séance annoncée et la retrouver côté client.
- Résultat attendu : seules les séances ouvertes ou annoncées apparaissent, avec la clôture ; l'état vient de la règle de statut (ouverte, annoncée, close). Aucun prix n'est montré sur cette page. Une séance publiée par le desk (prix et ticket minimum fixés par lui seul) apparaît. Date de dernière mise à jour de la page : à définir avec le propriétaire (aucune aujourd'hui).
- Cas limites : aucune séance ouverte : message vide ; séance dont la clôture passe pendant la visite : état à jour au rechargement ; anglais : méta-description traduite.
- Preuve de recette : captures avant et après publication au desk, ligne du journal d'audit de la publication.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-07 · Résultats d'adjudications
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-07)
- Préalable : client connecté ; jeu de séances closes dont certaines confirmées par une personne, une non confirmée, une écartée ; l'une imprime son rendement, l'autre non.
- Étapes :
  1. Ouvrir la page des résultats d'adjudications.
  2. Lire pour une séance : annoncé, soumis, servi, taux ou prix min, max, limite, moyen, couverture.
  3. Comparer les séances confirmées et non confirmées.
  4. Lire l'origine du rendement (« imprimé » ou « calculé »).
- Résultat attendu : seules les séances confirmées et non écartées sont visibles ; la phrase « Séance du {date}, telle que le Trésor l'a publiée » est présente ; le carnet d'offres et la source des chiffres n'apparaissent pas. Pour un bon à 6 %, 91 jours, rendement calculé : composé 6,3217 % (K-10) ; l'étiquette « calculé » le dit (autres conventions du même bon : linéaire 6,1770, BEAC 6,0914 ; laquelle montrer au client : à définir avec le propriétaire). La dernière séance figure aussi sur la page Le marché.
- Cas limites : séance sans taux imprimé : rendement calculé et étiqueté ; couverture avant le 2023-02-01 : non présentée comme fiable (à définir avec le propriétaire pour le libellé) ; mobile : tableau large dans un défilement interne.
- Preuve de recette : captures, export des séances visibles comparé à l'export desk (écart = séances non confirmées et écartées).
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-08 · Valeurs liquidatives et fiches des fonds
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-08)
- Préalable : client connecté ; trois fonds de recette : ancien (plus de 12 mois), jeune (moins de 6 mois), à VL manquante ; historique de VL de recette.
- Étapes :
  1. Ouvrir la liste des fonds : dernière VL, performance passée, catégorie.
  2. Ouvrir la fiche d'un fonds : courbe de VL, historique.
  3. Lire la fiche du fonds jeune.
  4. Lire les frais du fonds.
- Résultat attendu : VL avec sa date. Rendement annualisé : 10 000 puis 10 463 sur 365 jours = 4,63 % ; 10 000 puis 11 000 sur 730 jours = 4,88 % (exemples de la fiche) ; rien sous 30 jours (K-19 : 20 jours donne « pas de chiffre », 100 vers 108 sur 400 jours = 7,2752 %). Variation sur 12 mois +11,0 % depuis 2025-12-05 sur la série K-17 ; courbe K-18 : série 100 à 111, cumul depuis le début d'année 11 %. Fonds jeune : « douze mois vide » avec la raison (« jeune »). « Les performances passées ne préjugent pas… » visible. Les frais du fonds : une seule ligne « Frais », sans décomposition ni destination.
- Cas limites : VL aberrante (nulle, antérieure à la création, plus de 7 jours dans le futur) : non affichée ou signalée, pas de courbe cassée ; historique : pas de donnée avant le 3 mars 2023, dit à l'écran ; anglais : libellés de catégories.
- Preuve de recette : captures liste et fiche (FR et EN), tableau valeurs lues contre K-16 à K-19.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-09 · Sociétés cotées : états financiers et dividendes
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-09)
- Préalable : client connecté ; une société de recette avec deux exercices, une autre dont le dernier exercice date de deux ans, une dont le résultat net dépasse les produits.
- Étapes :
  1. Ouvrir la liste des sociétés puis la fiche d'une société.
  2. Lire identité, actionnaires, chiffres clés par exercice, dividende, ratios, documents publiés.
  3. Ouvrir la société au comptes anciens et celle au résultat supérieur aux produits.
  4. Ouvrir le rapport PDF de la société.
- Résultat attendu : marge nette 840 686 520 / 10 456 986 789 = 8,04 %, rentabilité des fonds propres 17,63 %, part des fonds propres 60,74 % (exemples de la fiche) ; sur K-14 : marge 10 %, rentabilité 12,5 %, part des fonds propres 20 %, cours/bénéfice 10, cours/valeur comptable 1,25, rendement 5 %. Résultat net supérieur aux produits : marge non affichée (K-14 : 59,5 / 30,3 = rien), pas « 196 % ». Chaque ligne indique source, unité, année ; la date des comptes est visible près du cours/bénéfice. Droit d'ouverture du rapport PDF aux visiteurs : à définir avec le propriétaire (fermé aujourd'hui malgré un commentaire « public »).
- Cas limites : exercice ancien : date lisible, ratio non masqué ; document absent : lien absent sans erreur ; anglais.
- Preuve de recette : captures, tableau ratios lus contre K-14.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-10 · Émetteurs obligataires
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-10)
- Préalable : client connecté ; un émetteur privé avec chiffre d'affaires sur deux années, un Trésor.
- Étapes :
  1. Ouvrir la fiche d'un émetteur depuis une ligne cotée.
  2. Lire famille, pays, activité, chiffres clés, lignes cotées.
  3. Essayer d'ouvrir la fiche d'un Trésor.
- Résultat attendu : la fiche porte une ou deux phrases sourcées, des chiffres avec année, et la liste de ses lignes cotées. Croissance du chiffre d'affaires et marge cohérentes avec la règle de marge de I-09 (pas de marge trompeuse). Les six Trésors, la BDEAC et la BEAC n'ont pas de lien de fiche. Le titre de la page est traduit en anglais : à définir avec le propriétaire (non traduit aujourd'hui).
- Cas limites : émetteur sans chiffres : section absente sans trou ; émetteur sans ligne cotée : message ; mobile.
- Preuve de recette : captures de deux fiches ; contrôle manuel de la marge et de la croissance contre les chiffres saisis.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-11 · Pays : fiches (indicateurs, notations, budgets, encours)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-11)
- Préalable : client connecté ; fiche pays de recette avec indicateurs FMI et Banque mondiale, une notation citée avec lien de pièce, un budget en milliards, un encours officiel du dernier mois, séances de l'État.
- Étapes :
  1. Ouvrir la fiche d'un pays.
  2. Lire indicateurs (dette, solde, croissance, inflation) avec année et source.
  3. Lire notations, budget, encours, séances.
  4. Ouvrir la copie d'une pièce citée.
- Résultat attendu : chaque valeur porte son année, sa source et, le cas échéant, « estimation ou prévision » ; « Encours au dernier mois connu » donne le mois et la BEAC ; aucune phrase de commentaire de la maison. Une pièce citée s'ouvre avec son empreinte SHA-256. La phrase « Les chiffres décrivent le passé et des projections de leur source ; ils ne sont ni un conseil ni une prévision de Guichet » est présente. Le solde du budget n'est jamais recalculé.
- Cas limites : source indisponible : valeurs précédentes conservées, rien n'est vidé ; encours du mois absent : message ; une institution (BDEAC, BEAC) sans indicateurs de pays.
- Preuve de recette : captures, relevé des dates et sources lues par valeur, empreinte de la pièce.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-12 · Actualités du marché
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-12)
- Préalable : client connecté ; articles de recette en statuts reçu, brouillon, publié, écarté ; un publié de plus de 30 jours ; un bilingue, un monolingue ; un client suivant une ligne concernée.
- Étapes :
  1. Ouvrir la page des actualités ; filtrer par rubrique (Trésors, BVMAC, Sociétés, Fonds, Réglementation).
  2. Lire titre, date, « pourquoi ça compte » (deux lignes), lien.
  3. Chercher par mot (paramètre de recherche).
  4. Ouvrir une fiche de ligne concernée : bande d'actualités liées.
- Résultat attendu : seuls les articles publiés et récents (30 jours par défaut) sont visibles, le reste en archive ; jamais le corps de l'article, seulement un lien ; langue par article avec repli sur le français ; la bande « ce qui concerne vos lignes » ne montre que celles du client. Relecture de conformité du « pourquoi ça compte » : à définir avec le propriétaire.
- Cas limites : lien mort le lendemain : signalé au desk, article non cassé pour le client ; aucune actualité : message vide ; anglais : article sans version anglaise affiché en français.
- Preuve de recette : captures, liste des articles visibles contre la liste des statuts.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-13 · Le marché (page d'ensemble)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-13)
- Préalable : client connecté ; données de recette de I-03, I-04, I-07, I-12 présentes.
- Étapes :
  1. Ouvrir Le marché.
  2. Lire le pouls de l'indice, les trois sociétés qui pèsent l'essentiel, la dernière séance d'adjudication, la dernière note, une leçon.
  3. Choisir deux lignes dans le comparateur et lancer la comparaison.
  4. Rechercher la courbe des taux.
- Résultat attendu : chaque bloc montre la même valeur et la même date que sa page source (I-03, I-04, I-07, I-12) ; parts de capitalisation en %, somme cohérente ; la phrase « Guichet ne mesure personne contre l'indice » est présente. Le bouton du comparateur ouvre O-01 avec les deux lignes. Mention de passé près des variations : à définir avec le propriétaire. La courbe des taux n'y est pas (voir RC-I-05).
- Cas limites : un bloc sans donnée (aucune note) : bloc absent, pas de zéro ; anglais ; mobile : blocs empilés.
- Preuve de recette : captures de la page et rapprochement valeur par valeur avec les pages sources.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-14 · Bulletin de la BVMAC (la pièce)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-14)
- Préalable : compte desk ; compte client ; un bulletin de recette déposé.
- Étapes :
  1. Au desk, ouvrir la liste des bulletins et le dépôt ; ouvrir le PDF d'une date.
  2. En client, tenter d'ouvrir l'adresse du PDF.
  3. Vérifier que les chiffres du bulletin se retrouvent sur les fiches (I-01, I-02, I-03, I-08).
- Résultat attendu : le desk lit la pièce et son état de lecture ; le client reçoit un refus ou une redirection, jamais le PDF ; les chiffres du bulletin déposé (cours, VL, indice) apparaissent à l'identique côté client. Droit de reproduire le bulletin : à définir avec le propriétaire.
- Cas limites : bulletin de date inconnue : message, pas d'erreur serveur ; séance manquée : rattrapée à l'exécution suivante de la chaîne ; bulletin déposé deux fois : un seul jeu de cours.
- Preuve de recette : capture du refus client, journal de lecture du bulletin, comparaison des cours.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-15 · Encours de dette
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-15)
- Préalable : client connecté ; compte desk ; encours officiel de recette pour un pays et un mois ; encours ligne par ligne issu d'un bulletin.
- Étapes :
  1. Sur la fiche pays, lire « Encours au dernier mois connu ».
  2. Au desk, ouvrir l'analyse de la dette : encours coté et adjugé, mur d'échéances, alertes.
  3. Chercher un équivalent côté client.
- Résultat attendu : le client ne voit que le chiffre du dernier mois, avec le mois et la BEAC. Le desk voit le détail, le mur d'échéances et l'alerte de silence si le chiffre est ancien. Une page de dette pour le client (mur d'échéances) : à définir avec le propriétaire (absente aujourd'hui).
- Cas limites : mois non publié : dernier mois connu, daté ; pays sans encours : section absente ; contrôle titres × nominal résiduel × cours en écart : signalé au desk.
- Preuve de recette : captures client et desk, ligne de l'alerte de silence.
- Écart à combler (d'après le cahier de la cible) : Compléter

### RC-I-16 · Données de la BEAC (annonces, statistiques, courbes)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-16)
- Préalable : compte desk ; une annonce de la BEAC de recette ; un jeu de statistiques mensuelles ; un communiqué de résultats.
- Étapes :
  1. Au desk, lancer ou attendre la lecture quotidienne des annonces ; ouvrir le journal des observations.
  2. Vérifier la présence de l'annonce dans « À valider » (rien n'est publié seul).
  3. Charger les statistiques mensuelles et vérifier l'encours par pays.
  4. Lire un communiqué de résultats, le confirmer, le retrouver en I-07.
- Résultat attendu : chaque jour sans annonce laisse une ligne dans le journal ; une annonce crée un dépôt « À valider » ; rien n'est visible du client avant confirmation par une personne ; le chiffre d'encours mensuel arrive à la fiche pays (I-11, I-15). L'automatisation des statistiques mensuelles et de la lecture des résultats : à définir avec le propriétaire (aujourd'hui un script manuel et un traitement non planifié).
- Cas limites : source BEAC muette : alerte « silence de la BEAC » au desk ; page de la source modifiée : échec signalé sans effacer de donnée ; communiqué illisible : saisie manuelle possible.
- Preuve de recette : journal des observations, ligne d'audit de la confirmation, captures des écrans client concernés.
- Écart à combler (d'après le cahier de la cible) : Compléter

### RC-I-17 · Annonce de la maison (bandeau)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-17)
- Préalable : compte desk ; client connecté ; visiteur.
- Étapes :
  1. Au desk, saisir une annonce de 8 à 140 caractères avec une date de fin à moins de 30 jours.
  2. Essayer une annonce avec un mot interdit (« meilleur », « garanti », « urgent »…), une de 141 caractères, une de 31 jours.
  3. Lire le bandeau côté client et côté visiteur.
  4. Poser une seconde annonce.
- Résultat attendu : l'annonce valide s'affiche une seule à la fois au-dessus des pages ; les trois essais invalides sont refusés avec un message ; la seconde annonce remplace la première sans effacer l'historique (une ligne par annonce). Visibilité pour le visiteur : à définir avec le propriétaire. Texte en anglais : à définir avec le propriétaire (un seul champ de texte aujourd'hui).
- Cas limites : date de fin passée : bandeau retiré ; aucune annonce : aucun bandeau, pas de trou de mise en page ; mobile : texte de 140 caractères sur deux lignes sans débordement.
- Preuve de recette : captures du bandeau, des refus, ligne d'audit de chaque annonce.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-18 · « À la une » et « Sélection du desk »
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-18)
- Préalable : compte desk ; client connecté ; quatre lignes publiées.
- Étapes :
  1. Au desk, mettre trois lignes à la une avec une raison de la liste et une date de fin ; essayer une quatrième.
  2. Essayer un texte libre contenant « recommandé ».
  3. Lire côté client la sélection et l'ordre de tri par défaut.
  4. Laisser passer la date de fin.
- Résultat attendu : au plus trois lignes, chacune avec sa raison factuelle ; la quatrième et le mot interdit sont refusés ; la sélection est en tête du tri par défaut ; à la date de fin elle disparaît ; chaque mise en avant laisse une ligne d'audit. Maintien de la raison « Rendement le plus élevé du primaire en ce moment » : à définir avec le propriétaire (question de conformité ouverte).
- Cas limites : ligne retirée de la vente pendant sa mise en avant : retirée de la sélection ; aucune sélection : bloc absent ; anglais : raisons de la liste traduites.
- Preuve de recette : captures, ligne d'audit de la mise en avant.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-I-19 · Brève hebdomadaire des actualités
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche I-19)
- Préalable : deux clients de recette, l'un avec consentement promotionnel (canal de recette), l'autre sans ; huit articles et plus publiés dans la semaine ; canal d'envoi de recette (boîte ou numéro d'essai fournis par l'agence).
- Étapes :
  1. Déclencher l'envoi du vendredi.
  2. Lire le message reçu par le client consentant.
  3. Vérifier que le client non consentant ne reçoit rien.
  4. Suivre la consigne de désabonnement et le lien public.
- Résultat attendu : un message avec au plus huit liens des sept derniers jours, composé en français quelle que soit la langue du lecteur ; la consigne « Répondez STOP » et le lien de désinscription y figurent ; le client sans consentement n'a aucune ligne d'envoi ; après désabonnement, plus d'envoi. Suffisance du désabonnement et langue du message : à définir avec le propriétaire.
- Cas limites : aucun article dans la semaine : aucun envoi ; canal d'envoi non configuré : envoi marqué « non envoyé », sans erreur pour le client ; client ayant retiré le consentement entre-temps : exclu.
- Preuve de recette : message reçu (capture), ligne de notification par client, export de la liste des destinataires.
- Écart à combler (d'après le cahier de la cible) : Reproduire

---

## 2. Éduquer

### RC-E-01 · Aide (questions et chapitres)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-01)
- Préalable : visiteur ; client connecté ; navigateur réglé en français puis en anglais.
- Étapes :
  1. Ouvrir l'aide sans compte : lire les 14 chapitres (six « par peur », huit classiques).
  2. Ouvrir « Est-ce sûr ? » et « Puis-je perdre de l'argent ? ».
  3. Passer en anglais ; ouvrir un chapitre classique puis un chapitre « par peur ».
  4. Chercher le bouton « Nous contacter » en visiteur puis en client.
- Résultat attendu : les 14 chapitres sont lisibles sans compte ; les réponses de risque contiennent « risque de perte en capital » et « ne préjugent pas des performances futures » ; aucune réponse ne parle de commission ni de rétrocession, les frais sont une seule ligne « Frais » ; « Nous contacter » n'est offert qu'au client connecté. En anglais, les 45 lignes des chapitres classiques sont traduites ; les 29 réponses « par peur » restent en français aujourd'hui : l'anglais cible est à définir avec le propriétaire (validation du français d'abord).
- Cas limites : question sans réponse en anglais : repli sur le français signalé ou accepté, à définir avec le propriétaire ; recherche sans résultat : message ; mobile : chapitres en accordéon.
- Preuve de recette : captures FR et EN des deux réponses de risque ; tableau chapitres × langue (traduit oui/non).
- Écart à combler (d'après le cahier de la cible) : Compléter

### RC-E-02 · Comprendre en cinq minutes
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-02)
- Préalable : visiteur.
- Étapes :
  1. Ouvrir le parcours « Comprendre en cinq minutes » sans compte.
  2. Parcourir les cinq étapes jusqu'à la fin.
  3. Suivre le lien vers « Risques et limites ».
- Résultat attendu : cinq étapes qui reprennent des questions de l'Aide sans texte nouveau ; « risque de perte en capital » écrit en toutes lettres ; un seul lien vers « Risques et limites ».
- Cas limites : retour arrière à l'étape 2 : l'étape reste cohérente ; anglais : cadre traduit, questions « par peur » en français (voir E-01) ; téléphone étroit.
- Preuve de recette : captures des cinq étapes (FR) et de la fin (EN).
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-03 · Comprendre l'investissement et « Guichet en bref »
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-03)
- Préalable : visiteur ; client connecté pour le bouton « En bref » des listes.
- Étapes :
  1. Ouvrir la page « Comprendre l'investissement » : dix sections.
  2. Ouvrir « Guichet en bref » : ce que fait la maison, comment lire les chiffres d'une ligne.
  3. En client, ouvrir « En bref » depuis une liste.
- Résultat attendu : dix sections lisibles ; la mention « Les chiffres sont des exemples » est écrite sous le titre ; « En bref » dit ce que fait la maison et comment lire une ligne ; version anglaise complète. Les chiffres d'exemple ne reprennent aucune offre réelle en cours : à définir avec le propriétaire (aucun contrôle aujourd'hui).
- Cas limites : liste vide : le bouton reste cohérent ; anglais ; mobile.
- Preuve de recette : captures FR et EN, relevé des chiffres d'exemple cités.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-04 · Éclairages (huit leçons de deux à trois minutes)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-04)
- Préalable : visiteur ; au moins une ligne obligataire publiée et ouverte ; une ligne marquée « exemple » en base de recette.
- Étapes :
  1. Ouvrir la liste des huit éclairages (rendement, coupon, adjudication, bons précomptés, durée et risque, action cotée, fonds, quatre risques).
  2. Ouvrir « rendement » : déplacer le curseur de prix.
  3. Répondre à la question de fin.
  4. Ouvrir la leçon sur les fonds avec un montant.
- Résultat attendu : chaque leçon propose un widget alimenté par une vraie ligne publiée, ouverte de préférence ; le curseur prix puis rendement suit la règle K-03/K-04 : par exemple prix 98 % sur le jeu K-03 donne 6,8629 % ; cible 7,28 % donne un prix de 97,0738 (K-04). La leçon sur les fonds ignore le barème de frais réel : le net affiché est donc un exemple, ce qui doit être dit (à définir avec le propriétaire pour la formulation). Mention « éducatif, jamais un conseil » dans le widget : à définir avec le propriétaire (non vérifiée). La ligne choisie ne doit pas être une ligne marquée « exemple » : à définir avec le propriétaire (le code actuel ne l'exclut pas).
- Cas limites : aucune ligne ouverte : repli sur toute ligne publiée du bon type, sinon message ; aucune ligne du type : leçon sans widget mais lisible ; anglais.
- Preuve de recette : captures du widget à deux positions du curseur, tableau valeur lue contre K-03/K-04.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-05 · Parcours « Le marché CEMAC »
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-05)
- Préalable : visiteur ; un navigateur dont on peut vider la mémoire locale.
- Étapes :
  1. Ouvrir le parcours : cinq sections (acteurs, instruments, risques…).
  2. Terminer une leçon ; lire la barre de progression.
  3. Recharger la page sur le même appareil, puis sur un autre navigateur.
- Résultat attendu : la progression est conservée sur l'appareil seulement (acquis marqués localement) ; la barre reflète le nombre de leçons terminées. Nombre de leçons attendu : le catalogue compte 37 éclairages (8 + 21 + 8) alors que le texte de la page dit « vingt leçons » : le nombre à afficher est à définir avec le propriétaire.
- Cas limites : mémoire locale refusée (navigation privée) : le parcours reste lisible sans progression ; leçon sans traduction : repli français ; mobile.
- Preuve de recette : captures avant et après recharge, relevé du nombre de leçons affiché contre le nombre réel.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-06 · Glossaire
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-06)
- Préalable : visiteur ; un terme surchargé au référentiel du desk (valeur inventée).
- Étapes :
  1. Ouvrir le glossaire ; chercher « rendement ».
  2. Lire la définition ; suivre une bulle « i » depuis une fiche vers son terme.
  3. Parcourir la liste à la recherche d'un terme interne au desk.
  4. Surcharger une définition au desk et recharger.
- Résultat attendu : la définition du rendement dit « brut » ; aucun terme interne au desk ni mot de rétrocession ; la surcharge du desk remplace la définition par défaut ; le nombre de mots annoncé par la page égale le nombre d'entrées (aujourd'hui 66 annoncés pour 77 entrées : le nombre exact est à définir avec le propriétaire).
- Cas limites : terme sans traduction anglaise : repli français ; bulle « i » d'un terme supprimé : pas de lien mort ; mobile.
- Preuve de recette : captures, comptage des entrées contre le texte de la page.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-07 · Bulles d'information « i » et cartes de chiffres expliquées
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-07)
- Préalable : client connecté ; une fiche d'obligation avec montant saisi.
- Étapes :
  1. Sur la fiche, ouvrir la bulle « i » d'un chiffre (rendement, décaissement, gain).
  2. Lire la décomposition, ce que le chiffre ne comprend pas, la définition, la leçon liée.
  3. Changer le montant et rouvrir la bulle.
- Résultat attendu : la bulle reprend les valeurs du moteur de calcul (pour 1 000 000 à 98 % : couru 27 616,44, décaissement 1 007 616,44, K-03) ; elle dit ce que la section dit, sans nommer d'où vient la donnée ; elle renvoie à la leçon. Compatibilité avec une obligation de citer la source d'un tiers : à définir avec le propriétaire. Les bulles suivent la langue de la page.
- Cas limites : chiffre indisponible (ligne sans prix) : bulle explicative sans valeur, pas de zéro ; fermeture au clavier et au toucher ; mobile.
- Preuve de recette : captures de trois bulles avant et après changement de montant.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-08 · Risques et limites, avertissements et pieds de page
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-08)
- Préalable : visiteur ; client connecté ; une fiche d'action, une de fonds, une d'obligation.
- Étapes :
  1. Ouvrir la page publique « Risques et limites » ; noter la version (2026-09-30) et ses six identifiants.
  2. Ouvrir « Services et risques associés ».
  3. Ouvrir les pieds de fiche d'action, de fonds et d'obligation.
  4. Chercher la mention courte sur les pages de liste, d'indice, de marché, de comparaison.
- Résultat attendu : la page est publique, bilingue, datée ; chaque opération liste ce qu'elle engage et sa limite ; sur les fiches d'action et de fonds figure « Communication à caractère promotionnel. Risque de perte en capital. » ; les passages sur une garantie d'investisseurs ou une assurance sont à écrire avec la conformité (état à ce jour : à écrire). Les pages où la mention est exigée (liste, indice, marché, comparaison) : à définir avec le propriétaire et la conformité.
- Cas limites : texte absent en anglais : repli français signalé en recette ; version de la page modifiée : date et version changent ; mobile : pied de fiche lisible.
- Preuve de recette : captures des pieds de fiche, tableau page × mention présente oui/non.
- Écart à combler (d'après le cahier de la cible) : Compléter

### RC-E-09 · Coachs et visites guidées
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-09)
- Préalable : appareil neuf (mémoire locale vide) ; client connecté.
- Étapes :
  1. À la première visite, lire les écrans de démarrage (« Premiers pas »).
  2. Ouvrir une fiche : lancer « Comment lire cette page ? » et parcourir les arrêts.
  3. Recharger : la visite ne se rejoue pas ; la relancer à la demande.
- Résultat attendu : les écrans de démarrage s'affichent une fois par appareil ; la visite de fiche met en lumière des éléments réels de la page, avec la phrase sur une performance passée « qui ne préjuge pas de l'avenir » ; elle se joue dans la langue de la page.
- Cas limites : mémoire locale refusée : la visite se rejoue à chaque visite sans erreur ; élément ciblé absent de la page : arrêt sauté ; téléphone étroit : projecteur sans débordement.
- Preuve de recette : captures de trois arrêts, capture de l'absence de rejeu.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-E-10 · Pages /info/* à caractère juridique (frontière avec la nature 5)
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche E-10)
- Préalable : visiteur.
- Étapes :
  1. Ouvrir « Textes et conditions » sans compte.
  2. Ouvrir mentions, conditions, convention, réclamations, données personnelles.
  3. Passer en anglais.
- Résultat attendu : le sommaire est un renvoi (« un sujet, un domicile ») sans signature ; chaque page est publique, bilingue, avec sa version. Tout texte juridique reste un projet que la conformité fait valider : le contenu opposable exact est à définir avec le propriétaire. La classification (nature 2 ou 5) est à arbitrer avec l'équipe de la nature 5.
- Cas limites : version juridique remplacée : l'ancienne reste consultable, à définir avec le propriétaire ; anglais incomplet : repli français ; mobile.
- Preuve de recette : captures de chaque page FR et EN, tableau page × version.
- Écart à combler (d'après le cahier de la cible) : Reproduire

---

## 3. Outils

### RC-O-01 · Comparateur de deux lignes
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-01)
- Préalable : client connecté ; un fonds (VL 100 puis 110 sur un an), une obligation, un bon, une OTA ; historiques de recette.
- Étapes :
  1. Ouvrir le comparateur, choisir deux lignes (« À partir d'aujourd'hui »).
  2. Lire rendement, échéance, ticket, calcul de référence, poids dans l'indice pour une action.
  3. Passer en mode « Sur une période passée » avec deux lignes sur dates communes.
  4. Choisir une OTA dans la période passée.
- Résultat attendu : tableau côte à côte avec la mention « Brut, avant frais et fiscalité. Le passé ne préjuge pas de l'avenir ». Fonds : VL 100 puis 110 sur un an = 10 % cumulé et annualisé (fiche) ; 100 vers 108 sur 400 jours = 7,2752 % annualisé, cumulé 8 (K-19) ; période de moins de 30 jours : pas d'annualisé. Bon roulé 13 semaines du 2026-01-01 au 2026-09-01, banque 2 % : cumulé 3,5016, annualisé 5,3056, 2 placements, 61 jours sans placement (K-19). Horizons 90 jours contre 400 jours : « horizons » (K-19). Cours d'une action ou d'une obligation : variation hors dividendes ni coupons, dit à l'écran. OTA : aucune mesure sur période, dit. Maintien du repère « rendement le plus élevé » : à définir avec le propriétaire.
- Cas limites : deux fois la même ligne : refus ou message ; ligne sans historique commun : message sans chiffre ; anglais ; mobile : deux colonnes lisibles.
- Preuve de recette : captures des deux modes, tableau valeurs lues contre K-19.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-02 · Simulateur d'obligation et calcul de référence d'une ligne
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-02)
- Préalable : visiteur pour le simulateur public ; client connecté pour le calcul de référence ; une ligne obligataire et une ligne de bon publiées.
- Étapes :
  1. Ouvrir le simulateur sans compte ; en mode OTA, saisir nominal 10 000, coupon 6 %, règlement 2026-12-15, échéance 2029-06-30, dernier coupon 2026-06-30, montant 1 000 000, prix 98 %.
  2. Passer le prix à 100 %.
  3. Mode BTA : nominal 1 000 000, règlement 2026-12-15, échéance 2027-03-16, précompte 5,5 %, montant 10 000 000.
  4. En client, ouvrir une fiche et lire le « calcul de référence » pour un montant.
- Résultat attendu : OTA (K-03) : 100 titres, 168 jours courus, décaissement 1 007 616,44, gain 172 383,56, rendement 6,8629 % ; au pair 6 % (le coupon) ; montant inférieur au nominal : 0 titre. BTA (K-05) : 91 jours, 10 bons, prix 986 097,22 par bon, décaissement 9 860 972,22, gain 139 027,78, rendement 5,6550 % ; avec 500 000 : 0 bon. Écran : « Résultats bruts, avant fiscalité, convention Exact/Exact. Ne constitue ni une offre ni un conseil ». Les valeurs initiales du simulateur (aujourd'hui 10 000 000, 6,5 %, 95 %, 5,5 %, règlement 2026-09-16, échéance 2028-09-16) et leur éloignement d'une offre réelle : à définir avec le propriétaire. Le rendement du bon dépend de la convention retenue (linéaire 6,1770, composé 6,3217, BEAC 6,0914 pour un bon à 6 % sur 91 jours, K-10) : choix à définir avec le propriétaire.
- Cas limites : échéance antérieure au règlement : message, aucun chiffre ; nombre saisi avec espaces ; anglais ; mobile : champs et résultat sur une colonne.
- Preuve de recette : captures des saisies et résultats, tableau valeurs lues contre K-03 et K-05.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-03 · Recherche
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-03)
- Préalable : client connecté ; visiteur ; contenus de recette (aide, glossaire, éclairages, lignes).
- Étapes :
  1. Ouvrir la recherche connectée, saisir « rendement » puis un terme sans résultat.
  2. Ouvrir un résultat de chaque type (aide, glossaire, éclairage, page).
  3. Sur une liste de lignes, filtrer par texte.
  4. En visiteur, utiliser la recherche du guide public.
- Résultat attendu : les résultats viennent de l'aide, du glossaire, des éclairages et des pages ; le visiteur n'obtient aucun résultat menant à une page fermée (garde posée après l'incident du 24 octobre 2026) ; le filtre de liste réduit les lignes sans recharger les données. Terme absent : message « aucun résultat ».
- Cas limites : accents et majuscules ; saisie en anglais en interface anglaise : index anglais ; recherche vide : aucune erreur.
- Preuve de recette : captures, liste des résultats du visiteur avec leur accessibilité vérifiée un par un.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-04 · Suivi d'une ligne
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-04)
- Préalable : client connecté ; une ligne cotée dont le chiffre change entre deux séances de recette, une séance ouverte ; canal d'envoi de recette ; le client a un consentement de canal.
- Étapes :
  1. Suivre les deux lignes avec le bouton de suivi.
  2. Ouvrir « Mes lignes suivies ».
  3. Déclencher la chaîne quotidienne du matin après le bulletin de la veille.
  4. Lire le message reçu ; cliquer le lien du rappel de clôture.
  5. Retirer le suivi.
- Résultat attendu : la liste montre les lignes suivies de ce client seulement ; le message d'une ligne qui a changé donne le chiffre de tête, sans conseil ; le rappel d'une séance dit le temps qui reste jusqu'à la clôture (K-42 : 0 « aujourd'hui », 1 « demain », 5 « dans 5 jours ») et mène à « Déclarer une intention » ; le message part en français quelle que soit la langue du client ; aucune alerte en cours de séance. Envoi réel en production : à définir avec le propriétaire (dépend des clés posées).
- Cas limites : ligne sans changement : aucun message ; deux changements le même jour : un seul message ; ligne sortie de la cote : suivi conservé avec état.
- Preuve de recette : message reçu (capture), ligne de notification, trace du lancement de la chaîne.
- Écart à combler (d'après le cahier de la cible) : Reproduire, puis qualifier une part

### RC-O-05 · Favoris
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-05)
- Préalable : deux clients de recette A et B ; une ligne et une page interne.
- Étapes :
  1. Client A : mettre une ligne en favori (étoile) et une page interne.
  2. Ouvrir la liste des favoris.
  3. Client B : ouvrir la sienne.
  4. Tenter d'ajouter un lien externe ou une page du desk comme favori.
- Résultat attendu : A voit ses deux favoris, B n'en voit aucun de A ; l'étoile et le suivi sont un seul geste (« une seule étoile ») ; seuls des chemins internes sont acceptés, jamais un domaine externe ni une page du desk ; retrait immédiat.
- Cas limites : ligne retirée du catalogue : favori conservé mais signalé ; anglais ; mobile.
- Preuve de recette : captures des deux comptes, ligne de journal de la tentative refusée.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-06 · Alertes de seuil et de série
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-06)
- Préalable : client connecté ; une action, un fonds, une obligation cotée ; un Trésor avec une série d'adjudications ; canal d'envoi de recette.
- Étapes :
  1. Fixer un seuil sur le cours de l'action, sur la VL, sur le rendement ; en fixer 11.
  2. Faire franchir le cours au bulletin de recette ; lancer la chaîne quotidienne.
  3. Suivre une série (même Trésor, même instrument) ; annoncer une nouvelle séance.
  4. Poser un seuil sur une séance en cours.
- Résultat attendu : au plus 10 seuils par client (le 11e est refusé) ; un seuil franchi envoie un message avec le chiffre et le niveau fixé, « sans conseil ni urgence », puis s'éteint ; une nouvelle séance de la série envoie un message ; une séance n'a pas de seuil. Mention de risque dans le message : à définir avec le propriétaire. Envoi réel en production : à définir avec le propriétaire.
- Cas limites : valeur déjà au-dessus du seuil à la création : comportement à définir avec le propriétaire (non lisible dans la fiche) ; le même seuil évalué deux jours de suite : un seul message ; anglais : message en français.
- Preuve de recette : captures des alertes, messages reçus, lignes de notification.
- Écart à combler (d'après le cahier de la cible) : Reproduire, puis qualifier une part

### RC-O-07 · Performance (lecture) : « Ce que mon épargne a rapporté »
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-07)
- Préalable : client A avec ordres réglés inventés (une OTA primaire sans prix de marché, un fonds de 95 parts à coût 950 000 et valeur 997 500, un coupon échu non constaté) ; client B sans ordre réglé.
- Étapes :
  1. Client A : ouvrir la page de performance.
  2. Lire investi, valorisé, gain, taux, répartition par famille, échéancier.
  3. Client B : ouvrir la même page.
- Résultat attendu : sur le jeu K-40 : investi 1 000 000, valorisé 997 500, gain −2 500, taux −0,9186 %, 1 ligne « non valorisée » (OTA primaire, 980 000 à part). Argent doublé en un an = 100 % ; mise récupérée = 0 ; flux de même signe : pas de taux (K-40) ; un coupon échu non constaté n'est pas compté et le dit. « Les performances passées ne préjugent pas des performances futures. » est lu. Client B : rien n'est rendu (pas de zéro). Aucun libellé de la répartition n'oriente une allocation : relecture à définir avec le propriétaire.
- Cas limites : ligne sans prix : exclue et signalée ; compte d'essai : jamais mêlé aux rapports de la maison ; anglais ; mobile.
- Preuve de recette : captures, tableau valeurs lues contre K-40.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-08 · Portefeuille (lecture) : tableau de bord et positions
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-08)
- Préalable : client A avec positions réglées (OTA 100 titres à coût 980 000 sans valeur de marché, fonds 95 parts à coût 950 000, valeur 997 500) ; client sans dossier ouvert ; l'ancienne adresse du portefeuille.
- Étapes :
  1. Client A : ouvrir l'accueil (tableau de bord).
  2. Lire positions, valeur, prochain flux, ce qui attend.
  3. Ouvrir l'ancienne adresse du portefeuille.
  4. Client sans dossier ouvert : ouvrir l'accueil.
- Résultat attendu : K-39 : OTA 100 titres, coût 980 000, mention « Pas encore de valorisation » (et non « 0 FCFA »), 3 flux à venir ; fonds 95 parts, coût 950 000, valeur 997 500, valorisé au dernier cours ou à la dernière VL, avec date. L'ancienne adresse renvoie vers l'accueil. Le client sans dossier ouvert voit le tableau de départ du dossier, pas de positions. Courbe du portefeuille : points mensuels, valeur du jour exclue (K-41).
- Cas limites : cours manquant : dernier cours daté ; position vendue en totalité : disparaît ; client avec ordres non réglés : pas de position.
- Preuve de recette : captures, tableau positions lues contre K-39 et K-41.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-09 · Échéancier des flux
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-09)
- Préalable : client avec des lignes détenues générant 30 000 en 2026-12 et 15 000 en 2027-01 (K-42), et un flux hors fenêtre ; date du jour 2026-12-13.
- Étapes :
  1. Ouvrir l'échéancier de la page de performance.
  2. Lire les douze mois et le détail d'un mois.
  3. Ouvrir la frise de calendrier d'une fiche.
  4. Lire la mention sur la nature des montants.
- Résultat attendu : douze mois toujours rendus, même vides ; sur trois mois depuis 2026-12-13 : 2026-12 = 30 000, 2027-01 = 15 000, 2027-02 = 0, flux hors fenêtre ignoré (K-42) ; deux flux du même mois sont additionnés (300 000 + 12 500 = 312 500 FCFA). L'écran dit « échéances, pas encaissements » de façon visible ; sa visibilité suffisante est à définir avec le propriétaire.
- Cas limites : aucune ligne détenue : douze mois à zéro avec explication ; coupon dont les modalités sont incertaines : signalé, à définir avec le propriétaire ; mobile : histogramme lisible.
- Preuve de recette : captures, tableau valeurs lues contre K-42.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-10 · « Ce qui ferme bientôt »
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-10)
- Préalable : client connecté ; séances fermant dans 0, 1, 5, 7, 8, 14, 15 et 31 jours.
- Étapes :
  1. Ouvrir la page des échéances et la bande de l'accueil.
  2. Lire chaque séance : temps restant et palier.
  3. Comparer avec le calendrier (I-06).
- Résultat attendu : seules les séances à 30 jours ou moins apparaissent ; paliers : 7 jours ou moins « urgent », 8 à 14 « bientôt », au-delà « calme » (K-42) ; mots : 0 « aujourd'hui », 1 « demain », 5 « dans 5 jours » ; un écart de 7 jours 2 heures compte 8 jours (arrondi au-dessus, K-42). Aucune séance : message vide. Cohérence du mot « urgent » avec l'interdiction du même mot dans les annonces : à définir avec le propriétaire.
- Cas limites : séance close pendant la visite : retirée au rechargement ; fuseau horaire : la veille de la clôture compte « demain » à l'heure de Douala ; mobile.
- Preuve de recette : captures, tableau séance × palier lu contre K-42.
- Écart à combler (d'après le cahier de la cible) : Reproduire

### RC-O-11 · Sondage d'avant séance
- Source : `docs/transmission/existant/services-1-3-informer-eduquer-outils.md` (fiche O-11)
- Préalable : deux clients de recette ; une ligne sondée à venir (échéance et coupon d'exemple) ; compte desk.
- Étapes :
  1. Client A : ouvrir le sondage ; déclarer montant, délai, ligne attendue.
  2. Client B : faire de même avec un autre montant.
  3. Chercher dans l'écran de A une trace du montant de B.
  4. Au desk, lire la synthèse ; laisser passer l'échéance de l'attente.
- Résultat attendu : chaque client enregistre sa réponse ; aucun écran client ne montre le consensus ni la réponse d'un autre ; le desk lit la synthèse ; la chaîne quotidienne expire les attentes échues ; le rendement de la ligne sondée est celui de K-03 pour les mêmes entrées. Le sondage est une intention portée au desk, non un ordre. Sa nature (outil ou relation) et le texte de conformité sur la commercialisation : à définir avec le propriétaire.
- Cas limites : attente échue : sortie du sondage sans effacer la trace desk ; montant nul ou négatif : refus ; anglais : écrans traduits.
- Preuve de recette : captures client et desk, ligne d'audit d'une réponse, trace de l'expiration.
- Écart à combler (d'après le cahier de la cible) : À qualifier avec le propriétaire

---

## Parcours de bout en bout

### RC-P-01 · Un visiteur découvre le marché puis comprend un risque
- Préalable : visiteur sans compte, navigateur en français ; données de recette : une séance de bulletin avec indice, un trimestre clos, un fonds, une obligation ; textes d'aide et de risque publiés.
- Étapes :
  1. Arriver sur la page publique d'accueil ; lire la vitrine et l'éventuel bandeau d'annonce (RC-I-17).
  2. Ouvrir « Comprendre en cinq minutes » (RC-E-02) et lire jusqu'à la fin.
  3. Ouvrir la note de marché d'un trimestre clos (RC-I-04), sans connexion.
  4. Utiliser le simulateur public avec 1 000 000 à 98 % (RC-O-02).
  5. Ouvrir « Risques et limites » (RC-E-08) puis une réponse d'aide sur la perte en capital (RC-E-01).
  6. Tenter d'ouvrir l'indice (RC-I-03) et le marché : être invité à créer un compte.
- Résultat attendu : tout ce qui est public s'ouvre sans compte (accueil, aide, comprendre, notes, simulateur, risques, textes) ; le simulateur rend 100 titres, décaissement 1 007 616,44, rendement 6,8629 % (K-03) avec « avant fiscalité … ni une offre ni un conseil » ; la page des risques et l'aide disent « risque de perte en capital » et « ne préjugent pas des performances futures » en toutes lettres ; l'indice et les fiches de ligne renvoient vers la connexion ou ne donnent aucun prix au visiteur ; aucun écran ne parle de commission ni de rétrocession. Aucune page publique ne promet une courbe des taux absente (RC-I-05).
- Cas limites : même parcours en anglais (les réponses « par peur » restent en français aujourd'hui, à définir avec le propriétaire) ; téléphone étroit à chaque étape ; mémoire locale refusée.
- Preuve de recette : enregistrement d'écran ou série de captures du parcours (FR puis EN), liste des adresses visitées avec leur code d'accès (ouvert ou renvoi vers la connexion).

### RC-P-02 · Un client prépare une décision avec le simulateur puis le portefeuille
- Préalable : client connecté avec ordres réglés inventés (jeu de RC-O-07 et RC-O-08) ; une obligation cotée et une ligne de bon publiées ; date du jour 2026-12-13.
- Étapes :
  1. Ouvrir la fiche d'une obligation cotée ; lire cours, rendement, mention de risque (RC-I-02) ; ouvrir la bulle « i » du rendement (RC-E-07).
  2. Saisir 1 000 000 FCFA dans le calcul de référence ; relire décaissement et gain (RC-O-02).
  3. Comparer avec une seconde ligne dans le comparateur (RC-O-01).
  4. Fixer un seuil de rendement et suivre la ligne (RC-O-06, RC-O-04).
  5. Ouvrir l'accueil du client : positions et valeur (RC-O-08), puis la performance (RC-O-07) et l'échéancier (RC-O-09).
  6. Ouvrir « Ce qui ferme bientôt » (RC-O-10) et revenir à la fiche.
- Résultat attendu : les chiffres de l'étape 2 sont identiques à ceux de la fiche de l'étape 1 et au simulateur public (K-03 : 100 titres, 1 007 616,44, 6,8629 %) ; la comparaison porte la mention « avant frais et fiscalité » ; le seuil est enregistré (dix au plus) ; le portefeuille montre l'OTA sans valorisation (« Pas encore de valorisation ») et le fonds à 997 500 (K-39) ; la performance affiche gain −2 500 et taux −0,9186 % (K-40) ; l'échéancier rend douze mois et dit « échéances, pas encaissements » ; les séances proches portent leur palier (K-42). Aucun écran ne présente un ordre comme urgent sans date factuelle ; aucune recommandation personnalisée n'apparaît.
- Cas limites : client sans ordre réglé (la performance n'affiche rien, pas de zéro) ; ligne sans prix de marché ; anglais (les messages du suivi restent en français, voir RC-O-04).
- Preuve de recette : série de captures numérotées, tableau « valeur lue contre valeur attendue (id K-nn) » pour chaque chiffre, lignes de journal du seuil et du suivi.
