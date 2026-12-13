# Lot 2 : inventaire des calculs financiers de Guichet

> **Couche 2, carte de l'existant.** Relevé du 13 décembre 2026 par lecture du code. Les exemples chiffrés ont été obtenus en **exécutant les vraies fonctions** avec des valeurs inventées (jamais de donnée de client) ; l'exemple d'une fiche marquée [HYPOTHÈSE] n'a pas été exécuté. Ce que la maison perçoit de tiers n'est pas décrit : « existe, voir fichier séparé confidentiel ».

Retour à l'[index](../README.md).

Relevé en lecture seule du dépôt `/home/user/guichet` (date de relevé : 2026-12-13).

## Conventions du document

- Certitude : [IMPLÉMENTÉ] code lu et exécuté ; [PARTIEL] code présent mais couvre une partie du besoin ; [SIMULÉ] données ou comportement fictifs ; [HYPOTHÈSE] comportement déduit, non prouvé ; [INCONNU] non vérifié.
- Les exemples « EXÉCUTÉ » viennent de la vraie fonction du dépôt, lancée avec des valeurs inventées dans un script placé hors du dépôt (fuseau `TZ=UTC`). Aucun exemple n'utilise de donnée de client. Les barèmes et taux d'exemple sont fictifs.
- Les tests du dépôt n'ont pas été relancés : seuls leurs chemins sont cités comme garde.
- Montants en XAF (FCFA, sans décimale à l'affichage). Taux en %. Durées en jours.
- Confidentialité : tout ce que la maison reçoit d'un tiers (rétrocession, part des droits, commissionnement) n'est PAS décrit. Côté frais, seul ce que le client paie est décrit : une ligne « Frais ».
- Chemins relatifs à `/home/user/guichet`.

---

## A. Obligations, bons et titres

### K-01 Dates, durées, jours ouvrés
- Où : `src/lib/finance.ts:9` (parseDate), `:14` (daysBetween), `:18` (yearsBetween), `:28` (tenorText), `:329` (addBusinessDays).
- Utilisé par : toutes les fonctions de titres, `src/lib/domain/status.ts`, `src/lib/documents/position.ts`, `src/lib/health.ts`.
- Entrées : dates ISO `AAAA-MM-JJ` ; entier de jours ouvrés.
- Sortie : Date, nombre de jours, nombre d'années, libellé « 2 ans et 11 mois ».
- Formule : parseDate lit une date seule à minuit LOCAL. daysBetween = écart de dates en jours (base calendaire). yearsBetween = jours / 365. tenorText = durée arrondie au mois le plus proche (19 jours donnent « 1 mois »). addBusinessDays saute samedi et dimanche (calcul en UTC), aucun jour férié.
- Arrondis : tenorText arrondit au mois ; daysBetween entier.
- EXÉCUTÉ : daysBetween 2026-01-01 → 2026-12-31 = 364 ; yearsBetween 2026-01-01 → 2027-01-01 = 1 ; tenorText 2026-03-04 → 2029-02-01 = « 2 ans et 11 mois », 01-01 → 03-01 = « 2 mois », 01-01 → 01-20 = « 1 mois » ; addBusinessDays jeudi 2026-12-10 +3 = 2026-12-15 ; vendredi 12-11 +1 = 12-14 ; lundi 12-14 −3 = 12-09 ; n=0 un samedi (12-12) renvoie 12-12.
- Garde : `src/lib/finance.test.ts` (tenor).
- Ambigu : mélange de fuseaux (parseDate local, addBusinessDays UTC) ; jours fériés non modélisés ; six variantes de « jours entre » dans le dépôt (voir Incohérences).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-02 Dates de coupon et TRI par dichotomie
- Où : `src/lib/finance.ts:76` (couponDates), `:92` (solveIrr).
- Utilisé par : bondCalc, amortCalc.
- Entrées : date de règlement, échéance ; flux (t en années, montant).
- Sortie : liste des dates de coupon à venir ; taux annuel en %.
- Formule : couponDates remonte d'un an en un an depuis l'échéance jusqu'après le règlement. solveIrr cherche r tel que somme(flux / (1+r)^t) = prix, dichotomie sur [−0,5 ; 2], 80 itérations.
- EXÉCUTÉ : couponDates(2026-12-15 → 2029-06-30) = 2027-06-30, 2028-06-30, 2029-06-30 ; solveIrr(950 000 ; flux t=0,5 : 50 000 et t=1,5 : 1 050 000) = 10,6218 %.
- Garde : aucun test direct (couvert via `src/lib/finance.test.ts` bondCalc).
- Ambigu : bornes fixes ; pas de signalement si le TRI sort des bornes.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-03 Obligation (OTA / APE) : bondCalc
- Où : `src/lib/finance.ts:106`.
- Utilisé par : `src/components/Simulator.tsx`, `OrderFlows.tsx`, `src/app/offres/[id]/FicheReading.tsx`, `SimulationSeance.tsx`, `src/lib/domain/status.ts`, `positionFor`.
- Entrées : nominal (XAF), coupon %, date de règlement, échéance, dernier coupon, montant investi, prix en % du nominal, taux de commission optionnel.
- Sortie : titres, jours courus, coupon couru par titre et total, prix par titre, décaissement, gain, TRI %, flux.
- Formule : titres = floor(montant / nominal) ; couru = coupon × nominal/100 × jours/365 ; décaissement = titres × prix + couru (+ commission de ligne) ; TRI par solveIrr avec t = fraction ICMA du premier coupon puis +1 an.
- Arrondis : floor sur les titres ; commission de ligne NON arrondie.
- Conventions : ICMA exact/exact, coupon annuel, in fine, 365 pour le couru.
- EXÉCUTÉ : nominal 10 000, coupon 6 %, règlement 2026-12-15, échéance 2029-06-30, dernier coupon 2026-06-30, 1 000 000 à 98 → 100 titres, 168 jours courus, 276,1644 par titre, couru 27 616,44, prix par titre 9 800, décaissement 1 007 616,44, gain 172 383,56, TRI 6,8629 %, flux t = 0,5397 / 1,5397 / 2,5397 (60 000 ; 60 000 ; 1 060 000). Au pair le TRI vaut 5,99999 (le coupon). Montant < nominal → 0 titre. Taux de ligne 1 % → commission 10 076,16 (non arrondie).
- Garde : `src/lib/finance.test.ts` (lignes A/B/C).
- Ambigu : le TRI ne se calcule pas comme celui d'amortCalc (K-07).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-04 Prix pour un rendement cible
- Où : `src/lib/finance.ts:170` (prixPourRendement).
- Utilisé par : `src/app/desk/a-valider/NiveauEtPrix.tsx`.
- Entrées : rendement cible %, paramètres de l'obligation.
- Sortie : prix en % du nominal, ou rien.
- Formule : dichotomie sur le prix, en réutilisant bondCalc, bornes de prix [1 ; 300].
- EXÉCUTÉ : cible 7,28 % → prix 97,0738 (rebouclage bondCalc : 7,28) ; cible 400 % → indéfini ; NaN → indéfini.
- Garde : `src/test/prix-pour-rendement.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-05 Bon du Trésor (BTA) : btaCalc et prix précompté
- Où : `src/lib/finance.ts:235` (prixDuBonEnPartDuNominal), `:237` (btaCalc), `:254` (btaAmountForBonds).
- Utilisé par : Simulator, OrderFlows, FicheReading, `positionFor`, desk à-valider.
- Entrées : nominal, date de règlement, échéance, taux de précompte %, montant.
- Sortie : nombre de bons, prix, décaissement, remboursement, gain, rendement %.
- Formule : P = 1 − r × j / 360 (part du nominal) ; bons = floor(montant / (nominal × P)) ; rendement LINÉAIRE = (1/P − 1) × 365 / j.
- Arrondis : floor sur les bons ; btaAmountForBonds ajoute 1 franc (arrondi au-dessus).
- EXÉCUTÉ : nominal 1 000 000, règlement 2026-12-15, échéance 2027-03-16 (91 j), 5,5 %, 10 000 000 → 10 bons, prix 986 097,22, décaissement 9 860 972,22, remboursement 10 000 000, gain 139 027,78, rendement 5,6550 % ; prixDuBonEnPartDuNominal(5,5 ; 91) = 0,98609722 ; 500 000 → 0 bon ; btaAmountForBonds(10) = 9 860 973,22.
- Garde : `src/lib/finance.test.ts` (BTA 52 semaines).
- Ambigu : rendement linéaire ici, composé dans `market/yield.ts` (voir Incohérences n°1).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-06 Taux de précompte pour un rendement cible
- Où : `src/lib/finance.ts:201`.
- Utilisé par : `src/app/desk/a-valider/ValidateForm.tsx`, `NiveauEtPrix.tsx`.
- Formule : dichotomie sur le taux de précompte en réutilisant btaCalc.
- EXÉCUTÉ : cible 5,8 % → taux de précompte 5,6390 % (bouclage 5,8000).
- Garde : `src/test/prix-pour-rendement.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-07 Obligation amortissable : amortCalc
- Où : `src/lib/finance.ts:271` (paymentDates), `:289` (amortCalc).
- Utilisé par : `src/lib/domain/status.ts`, `annonce-flux.ts`, `FicheReading.tsx`.
- Entrées : comme bondCalc plus périodicité, différé jusqu'à une date.
- Sortie : même forme que bondCalc.
- Formule : dates de paiement remontées depuis l'échéance par pas de 12/périodicité mois ; échéances égales après différé ; couru actual/actual sur la période en cours ; TRI en base actual/365.
- EXÉCUTÉ : semestriel 6 %, différé jusqu'à 2027-06-30, 1 000 000 à 98 → 168 jours courus, 275,41 par titre, décaissement 1 007 540,98, TRI 7,3391 %, flux 30 000 ; 30 000 ; 280 000 ; 272 500 ; 265 000 ; 257 500. Même OTA in fine (périodicité 1) : TRI 6,8552 contre 6,8629 pour bondCalc, couru identique.
- Garde : `src/lib/amort.test.ts`.
- Ambigu : deux bases de temps pour le TRI selon le type de titre.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/finance.ts`

### K-08 Titre coté : entrées de marché
- Où : `src/lib/domain/status.ts:148` (marketAmortInput), `:170` (marketBondCalc), `:182` (marketBondInput).
- Utilisé par : IntentForm, `estimate.ts`, `sheet.ts`, `explain.ts`.
- Formule : règlement = date du jour + 3 jours ouvrés (T+3) ; dernier coupon déduit de l'anniversaire si absent ; titre échu → rien.
- EXÉCUTÉ : jeudi 2026-12-10, T+3 → règlement 2026-12-15 ; 1 000 000 à 98,5 → 100 titres, 168 j, décaissement 1 012 616,44, TRI 6,6401 % ; sans dernier coupon, anniversaire déduit 2026-06-30 ; ligne échue → null.
- Garde : `src/test/yield.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/status.ts`

### K-09 Rendement affiché
- Où : `src/lib/domain/status.ts:229` (displayYield), `:270` (auPairJamaisSousLeCoupon), `:299` (headlineYield).
- Utilisé par : OfferBrowser, Kpis, FicheAction, ComparerBody, notifications, bot.
- Formule : selon le type : TRI obligation, rendement BTA, rendement action = dividende / prix ; au pair l'affichage ne descend jamais sous le coupon.
- EXÉCUTÉ : OTA à 98 = 6,8629 ; BTA 5,5 % = 5,6550 ; ACTIONS 300 / 8 500 = 3,5294 % ; displayYield OTA à 100 = {pct 6, auPair vrai}.
- Garde : `src/test/yield.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/status.ts`

### K-10 Bons : prix, rendement actuariel, BEAC (hors finance.ts)
- Où : `src/lib/market/yield.ts:108` (tenorDays), `:192` (prixDuBon), `:198` (actuarialFromDiscount), `:220` (rendementBeac), `:421` (auctionYield).
- Utilisé par : courbes, pages d'adjudication desk, niveau de marché.
- Formule : prix = 100 − taux × jours/360 ; rendement composé = (100/prix)^(365/jours) − 1 ; BEAC = d/(1 − d × jours/364).
- EXÉCUTÉ (même bon 6 %, 91 j) : prixDuBon 98,4833 ; linéaire (btaCalc) 6,1770 ; composé 6,3217 ; BEAC 6,0914. Pour 364 j à 6,5 % : 7,0539 / 7,0545 / 6,9519. tenorDays « 13 semaines » = 91, « 6 mois » = 183, « 5 ans » = 1825.
- Garde : `src/test/market-yield.test.ts`.
- Ambigu : trois conventions pour le même bon (Incohérences n°1). La doc client (`src/data/docs/courbe.ts:143`) parle de composé exact/365.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/yield.ts`

### K-11 Rendement à l'échéance, flux restants, taux zéro-coupon
- Où : `src/lib/market/yield.ts:262` (fluxRestants), `:267` (ytm) ; `src/lib/market/zero-coupon.ts:60` (prixImplicite), `:122` (depouiller).
- Formule : flux restants avec règle du coupon détaché (7 jours) ; ytm par dichotomie ; dépouillement itératif des taux zéro depuis les titres, bons non dépouillés.
- EXÉCUTÉ : ytm(98 ; 6 ; 2,5 ans) = 8,2678 % ; fluxRestants(2,5) = 2,5 ; 1,5 ; 0,5 ; fluxRestants(2,01) = 2,01 ; 1,01 ; ytm à 50 ans → indéfini ; prixImplicite(2,5 ans, 6 %, ytm 7 %) = 100,7262 ; depouiller sur 4 points → taux zéro 6,5304 (écart 3 pb) et 7,0561 (écart 6 pb).
- Garde : `src/test/market-yield.test.ts`, `src/test/zero-coupon.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/zero-coupon.ts`

### K-12 Amortissement lu et échéancier de dette
- Où : `src/lib/market/amortissement.ts:96` (lireAmortissement), `:180` (echeancierDe).
- Formule : lit des paliers de capital restant (pas constant, nombre de tranches) ; construit l'échéancier : coupon = solde × taux × pas / 12, capital par tranche.
- EXÉCUTÉ : paliers 10 000 → 8 000 → 6 000 → 4 000 = pas 2 000, 5 tranches, 2 restantes ; échéancier in fine 1 M à 5 % : coupons 50 000 ×3 puis capital à la fin ; constant sur 3 tranches à 6 % : coupons 60 000 ; 40 000 ; 20 000, capital 333 333,33 chacune (non arrondi).
- Garde : `src/test/amortissement.test.ts`.
- Ambigu : deuxième modèle d'amortissement, distinct de K-07.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/amortissement.ts`

### K-13 Flux d'une annonce
- Où : `src/lib/domain/annonce-flux.ts:33`.
- Utilisé par : `src/app/place/deposer/calcul.ts`, Composeur, `src/app/place/[id]/page.tsx`.
- EXÉCUTÉ : OTA in fine, 100 titres à 98, au 2026-12-13 → à régler 1 007 288, valeur 980 000, rendement 6,8535 %, couru 166 j, 272,88 par titre, 27 288 au total ; 3 paiements (coupon 60 000 ; dernier avec capital 1 000 000).
- Garde : `src/test/annonce-flux.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/annonce-flux.ts`

### K-14 Ratios d'actions et valorisation
- Où : `src/lib/finance.ts:351` (margeNettePct), `:387` (rotationDuFlottantPct) ; `src/lib/market/valorisation.ts:74` (serieDeValorisation), `:110` (rotationSurPeriode).
- EXÉCUTÉ : marge 10/100 = 10 ; marge avec résultat > chiffre d'affaires (59,5 / 30,3) = null ; ROE 12,5 ; part des fonds propres 20 ; capitalisation 10 000 000 000 ; PER 10 ; P/B 1,25 ; rendement du dividende 5 % ; rotation 2,5 %. serieDeValorisation : avant le 1er avril 2026 per/pb/rendement nuls ; au 2026-05-02 per 10,4, pb 1,3, rendement 4,8077 %, exercice 2025 ; rotationSurPeriode 1,4423 %.
- Garde : `src/lib/finance.test.ts` (ratios), `src/lib/market/valorisation.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/valorisation.ts`

---

## B. Fonds

### K-15 Souscription nette, rachat net, pourcentage total
- Où : `src/lib/domain/frais-fonds.ts:17` (fraisAjoutes), `:25` (souscriptionNette), `:36` (rachatNet), `:42` (pctTotal), `:64` (fourchetteDePassage).
- Utilisé par : `estimate.ts`, `sheet.ts`, `back.ts`, FicheReading, `src/app/moi/ordres/[id]/page.tsx`.
- Entrées : montant, taux d'entrée ou de sortie du fonds, règle du barème (taux, minimum, plafond, 0 = pas de plafond).
- Sortie : net investi (ou produit du rachat) et frais totaux à payer (une seule ligne « Frais » côté client).
- Formule : net = (montant − frais ajoutés) / (1 + taux d'entrée) ; le minimum et le plafond rendent le calcul non linéaire : itération d'au plus 6 tours.
- Arrondis : voir K-20 (frais du barème arrondis au franc).
- EXÉCUTÉ (barème fictif : taux d'entrée 2 %, sortie 1 %, règle souscription 1 % min 5 000 max 40 000, règle rachat 0,5 %) : souscription 1 000 000 → net 970 873,53, frais 29 126,47 (contrôle : net + frais d'entrée + frais ajoutés 9 709 = 1 000 000) ; 100 000 → net 93 137,25, frais 6 862,75 (minimum) ; rachat 500 000 → produit 492 500, frais 7 500 ; pctTotal 3 et 1,5 ; fourchetteDeFonds {1 ; 3}, fourchetteDePassage {1,5 ; 4,5}. Sans règle : rachat 495 000 / 5 000 ; souscription net 980 392,16.
- Garde : `src/test/frais.test.ts`.
- Ambigu : aucun test direct de rachatNet ; résultat légèrement différent de positionFor (K-25).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/frais-fonds.ts`

### K-16 Annualisation et rendement d'un fonds
- Où : `src/lib/domain/fund-perf.ts:96` (fundYears), `:104` (fundAnnualPct), `:175` (rendementDuFonds).
- Formule : années = jours / 365,25 ; annualisé = (1 + cumul)^(1/années) − 1 ; la période affichée (12 mois, depuis création, variation) dépend de l'ancienneté.
- EXÉCUTÉ : fundYears(2024-12-01 → 2026-12-13) = 2,0315 ; fundAnnualPct (12,5 % cumulé) = 5,9693 % ; performance 1 an 4,2 → mode douze_mois ; moins de 6 mois → variation ; compareLine avec 365 → 5,9650 %.
- Garde : `src/test/variation-mois.test.ts`, `src/test/comparaison.test.ts` ; fundAnnualPct sans test direct.
- Ambigu : 365,25 ici, 365 dans `compare.ts` et `finance.ts` (Incohérences n°8).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/fund-perf.ts`

### K-17 Variation sur mois, fenêtres, trous
- Où : `src/lib/domain/fund-perf.ts:72` (raisonSansFenetre), `:220` (variationSurMois), `:322` (fenetresDe), `:340` (trousDe), `:380` (rythmeObserve).
- EXÉCUTÉ : variation 12 mois = +11,0 % (depuis 2025-12-05) ; fenêtres {3 mois 2,78 ; 6 mois 4,72 ; 1 an 11,0} ; trous = aucun ; raisonSansFenetre(12 mois, création 2026-01-01) = « jeune » ; rythme hebdomadaire.
- Garde : `src/test/variation-mois.test.ts`, `src/test/fenetre-observation.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/fund-perf.ts`

### K-18 Courbe de la valeur liquidative
- Où : `src/lib/domain/fund-curve.ts:68` (fundCurveFrom), `:94` (fundYtdPct), `:109` (echantillonner).
- EXÉCUTÉ : série 100 ; 103 ; 106 ; 108 ; 109 ; 110 ; 111, base début d'année 100 (2025-12-05), fundYtdPct = 11 ; echantillonner 100 points → 10 en gardant premier, dernier, minimum et maximum.
- Garde : `src/test/fund-curve.test.ts`, `src/test/courbes-allegees.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/fund-curve.ts`

### K-19 Rendement annualisé, comparaison à un placement bancaire
- Où : `src/lib/finance.ts:395` (rendementAnnualisePct), `:402` (rendementCumulePct), `:405` (facteurBancaire) ; `src/lib/domain/comparaison.ts:60` (valeurAu), `:81` (mesureSurPoints), `:104` (bonRoule), `:141` (sensibilite), `:196` (compatibilite).
- Formule : annualisé seulement si la durée ≥ 30 jours ; facteur bancaire = 1 + taux × jours / 365 ; bon roulé = réinvestissement successif de bons de 13 semaines.
- EXÉCUTÉ : annualisé 100 → 108 sur 400 j = 7,2752 % ; sur 20 j = null ; cumulé 8 ; facteurBancaire(3 %, 180 j) = 1,0147945 ; mesureSurPoints 100 → 108 sur 401 j : cumul 8, annualisé 7,2564 ; bonRoule 13 semaines du 2026-01-01 au 2026-09-01, banque 2 % : cumulé 3,5016, annualisé 5,3056, 2 placements, 61 jours sans placement ; sensibilite [1,2,3,4] → pire 1, médiane 2,5, meilleure 4 ; compatibilite 90 j contre 400 j → « horizons ».
- Garde : `src/lib/finance.test.ts`, `src/test/comparaison.test.ts` ; facteurBancaire sans test direct.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/comparaison.ts`

---

## C. Frais (ce que le client paie)

### K-20 Barème des frais du client
- Où : `src/lib/domain/frais.ts:101` (departRefuse), `:114` (enVigueur), `:120` (fraisDuClient), `:126` (borner), `:157` (fraisDeLOrdre), `:202` (exigeUnPreavis), `:226` (regleALaDate).
- Utilisé par : `positionFor`, `frais-ordres.ts`, `frais-fonds.ts`, desk › Frais.
- Entrées : montant, règle (taux %, minimum, plafond, date de départ) parmi cinq : fonds.souscription, fonds.rachat, titres.achat, titres.vente, adjudication.souscription.
- Sortie : frais en XAF (une ligne) et source (« bareme », « ligne », « aucune »).
- Formule : frais = round(montant × taux/100), borné par le minimum et le plafond (plafond 0 = aucun) ; le minimum ne s'applique que si la règle est déjà due ; avant la date de départ ou règle fermée : 0 ; montant ≤ 0 : 0. Un taux propre à la ligne d'offre l'emporte sur le barème. Préavis de 30 jours avant toute date de départ (`PREAVIS_JOURS` = 30) ; l'historique des règles est lu par `regleALaDate`.
- EXÉCUTÉ (règle fictive 1 %, min 5 000, max 40 000) : 1 000 000 → 10 000 ; 100 000 → 5 000 ; 10 000 000 → 40 000 ; avant la date de départ 0 ; règle fermée 0 ; montant 0 ou négatif 0. fraisDeLOrdre titres/achat 2 000 000 à 0,5 % (min 1 000) → 10 000, source « bareme » ; avec taux de ligne 1 % → 20 000, source « ligne » ; fonds/achat → « aucune ». Premier départ possible depuis 2026-12-13 : 2027-01-12 ; departRefuse 2026-12-31 refusée, 2027-01-12 acceptée, « abc » → « Date invalide. » ; exigeUnPreavis : hausse oui, baisse non, nouvelle règle oui.
- Garde : `src/test/frais.test.ts`.
- Ambigu : frais du barème arrondis au franc, frais d'un taux de ligne non arrondis (Incohérences n°6).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/frais.ts`

### K-21 Frais d'un ordre dans le récapitulatif et historique
- Où : `src/lib/documents/position.ts:37` (frais()), `:51` (positionFor) ; `src/lib/frais-registre.ts` ; `src/lib/frais-ordres.ts`.
- Formule : positionFor lit le barème par l'instantané posé par `loadRegistry()` ; la commission porte sur le décaissement (couru inclus).
- EXÉCUTÉ : règle titres.achat 0,2 % jusqu'au 2026-05-31, 0,5 % dès le 2026-06-01 ; OTA 1 M à 98 avec règle d'adjudication 0,8 % → frais 8 061, total 1 015 677,44 ; avec taux de ligne 1 % → 10 076,16 (non arrondi), total 1 017 692,60 ; BTA 10 M à 5,5 % → frais 78 888, total 9 939 860,22 ; cession de 300 titres à 0,5 % → principal 3 000 000, frais 15 000, total −2 985 000 ; action au marché, achat 20 × 5 100 → principal 102 000, frais 1 000 (minimum fixe), total 103 000 ; vente 20 × 4 950 → 99 000, 1 000, −98 000.
- Garde : `src/test/frais.test.ts`.
- Ambigu : dépendance à `loadRegistry()` côté serveur.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/documents/position.ts`

### K-22 Droits de garde
- Où : `src/lib/domain/garde.ts:137` (positionGardee), `:180` (trimestreDe), `:212` (joursGardes), `:227` (droitsDeGarde).
- Formule : assiette moyenne pondérée par les jours de détention dans le trimestre ; droit = assiette × taux × jours/365, borné par le plancher ; franchise sous laquelle rien n'est dû ; fonds exemptés ; barème fermé : rien.
- EXÉCUTÉ (barème fictif 20 pb, plancher 2 000, franchise 100 000, trimestre 2026-T3 = 2026-07-01 → 09-30, 92 j) : ligne A 5 M nominal 92 j → 2 520,55 ; ligne B 2 M 31 j → 339,73 ; fonds 0 ; assiette moyenne 5 673 913,04 ; brut = dû = 2 860,27 ; cas 200 000 → brut 100,82, dû 2 000 (plancher appliqué) ; 50 000 → « sous la franchise » ; barème fermé → « barème fermé » ; jours gardés un même jour = 1 ; trimestre précédent de 2026-12-13 = 2026-T3 ; sans valeur de marché, l'assiette est le nominal.
- Garde : `src/test/garde.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/garde.ts`

### K-23 Ancien barème de commission (code mort)
- Où : `src/lib/domain/tarifs.ts:56` (commissionDue).
- EXÉCUTÉ (0,5 %, min 5 000) : 10 M → 50 000 ; 100 000 → 5 000 ; 0 → 0.
- Garde : `src/test/tarifs.test.ts` (seul usage).
- Ambigu : utilisé seulement par des tests ; à retirer ou à confirmer.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/tarifs.ts`

### K-24 Recettes de tiers (confidentiel)
- Où : `src/lib/domain/frais.ts:133` (recetteDeTiers), `:139` (retrocessionDuMois) ; `src/lib/domain/retrocession.ts` ; `src/lib/domain/commissionnement.ts`.
- Existe, voir fichier séparé confidentiel. Aucun taux, aucun exemple, aucune description des valeurs dans ce document.
- Garde : `src/test/retrocession.test.ts`, `src/test/commissionnement.test.ts`, `src/test/desk-only.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/commissionnement.ts`

---

## D. Ordres et arbitrage

### K-25 Position d'un ordre : positionFor (fonds)
- Où : `src/lib/documents/position.ts:51`.
- Formule fonds : parts = floor3(montant net / VL) (3 décimales) ; principal = parts × VL ; total = principal + frais ; rachat : parts × VL moins frais.
- EXÉCUTÉ (VL 12 345,678, souscription 1 000 000) : parts 78,64, principal 970 864,12, frais 29 126,28, total 1 000 000 ; l'estimation (K-26) donne des frais de 29 126,47 (écart 0,19 FCFA, reste non converti en parts environ 9,6 FCFA) ; rachat de 40 parts → principal 493 827,12, frais 7 407,27, total −486 419,85 ; produitDuRachat 486 420.
- Garde : `src/test/frais.test.ts`.
- Ambigu : « frais » ≠ total − principal à cause de l'arrondi des parts (Incohérences n°4).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/documents/position.ts`

### K-26 Estimation avant ordre
- Où : `src/lib/domain/estimate.ts:19` (estimate), `:115` (marketEstimate), `:136` (produitDuRachat), `:142` (redemptionEstimate), `:165` (produitAttendu), `:228` (montantPourUnites), `:230` (surveyTrio), `:249` (equivalence).
- Utilisé par : `src/components/IntentForm.tsx`.
- EXÉCUTÉ : fonds 1 M → 78,64 parts, frais 29 126 ; OTA 1 M → 100 titres, décaissement 1 007 616 (SANS frais du barème) ; surveyTrio OTA {nombre 100, chacun 9 800, total 980 000, montant par unité 10 000} ; trio BTA chacun 986 097,22, montantPourUnites(7) = 6 902 681 (arrondi au-dessus) ; action 1 M à 8 500 → 117 actions, décaissement 994 500, dividende 35 100.
- Garde : `src/test/survey-trio.test.ts`.
- Ambigu : « Total à décaisser » du formulaire (`IntentForm.tsx:326`) = estimate().outlay sans frais du barème hors fonds, alors que positionFor les inclut (Incohérences n°5).
- Certitude : [PARTIEL]
- Preuve : `src/lib/domain/estimate.ts`

### K-27 Plafond signé d'une souscription
- Où : `src/lib/domain/plafond.ts:42` (prixDuPlafond), `:48` (coutAuPrixDuPlafond), `:61` (plafondPropose), `:74` (depasseLePlafond), `:89` (aCouvrirPour).
- Formule : plafond proposé = coût au prix limite arrondi au millier supérieur (Math.ceil) ; dépassement si coût servi > plafond + 1 franc de tolérance.
- EXÉCUTÉ : prix limite 99 → 99 ; coût 1 017 616,44 ; plafond proposé 1 018 000 ; servi à 98 → coût 1 007 616,44, pas de dépassement ; servi à 101 → 1 037 616,44, dépassement ; aCouvrirPour : ferme 1 018 000, souscription 300 000, vente 0.
- Garde : `src/test/plafond.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/plafond.ts`

### K-28 Plafond par ordre du compte
- Où : `src/lib/domain/plafond-du-compte.ts:40` (plafondEffectif), `:57` (depasseLePlafond).
- EXÉCUTÉ : plafondEffectif(5 M, 2 M) → 2 M source « personne » ; (indéfini, 3 M) → 3 M « personne » ; (0, 0) → aucun ; depasseLePlafond 3 M contre 2 M : augmente → vrai, réduit → faux.
- Garde : `src/test/plafond-par-ordre.test.ts`.
- Ambigu : même nom `depasseLePlafond` que K-27 avec un autre sens.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/plafond-du-compte.ts`

### K-29 Arbitrage
- Où : `src/lib/domain/arbitrage.ts:99` (arbitrageImpossible), `:125` (casDArbitrage), `:147` (produitDeLaVente), `:170` (quantiteAchetable), `:204` (FENETRE_MAX_JOURS = 90), `:206` (bornesManquantes), `:236` (plancherFaceAuProduit), `:242` (joursEntre), `:287` (peutPartir).
- Formule : produit de la vente arrondi à l'entier inférieur ; quantité achetable = floor(produit / (prix unitaire + frais)) ; fenêtre au plus 90 jours.
- EXÉCUTÉ : fonds → fonds « simultané », fonds → marché « conditionnel », fonds → OTA « refusé » ; produitDeLaVente(−486 419,85) = 486 419, +10 → 0 ; quantiteAchetable(1 000 000 ; n × 10 250 + 250) = 95 ; sous le prix unitaire → 0 ; bornesManquantes (plancher 0 et date passée → 2 messages ; +120 j → « pas au-delà de 90 jours » ; +30 j → aucun) ; plancherFaceAuProduit 500 000 contre 486 420 « au_dessus », 400 000 « tient », null « sans_objet » ; peutPartir refusé si plancher ou date passée ; joursEntre 2026-12-13 → 2027-03-13 = 90.
- Garde : `src/test/arbitrage.test.ts` (+ `arbitrage-modele`, `arbitrage-tour`, `arbitrage-desk`, `arbitrage-depot`).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/arbitrage.ts`

### K-30 Allocation d'un résultat de séance
- Où : `src/lib/results/service.ts:26` (applyResults), `:50` (ligne de l'allocation) ; `src/lib/positions.ts:36` (servedUnits).
- Formule : unités servies = floor(unités demandées × pourcentage servi / 100).
- EXÉCUTÉ : allocation 37 % de 100 titres → 37 ; servedUnits avec allocationPct 37 → 37.
- Garde : `src/test/tampon-servi.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/results/service.ts`

### K-31 Tranches (répartition en pourcentages)
- Où : `src/lib/domain/repartition.ts:44`.
- Formule : chaque tranche = round(total × pct / 100), le reste va à la dernière.
- EXÉCUTÉ : tranches(100 000 ; 33/33/34 %) = 33 000 ; 33 000 ; 34 000 ; (100 001 ; 1/1/98) = 1 000 ; 1 000 ; 98 001 ; total des parts 90 % → « Le total des parts fait 90 % : il doit faire 100 %. »
- Garde : voir `src/test/` (répartition).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/repartition.ts`

### K-32 Simulation de séance
- Où : `src/lib/domain/simulation-seance.ts:26` (calculer).
- EXÉCUTÉ : obligation 10 M à 98 → 1 000 titres, payé 10 076 164,38, reçu 11 800 000, rendement 6,8629 ; retient 10 000 000 ; bon 10 M à 5,5 → 10 bons, payé 9 860 972,22, reçu 10 000 000, rendement 5,6550.
- Garde : `src/app/offres/[id]/SimulationSeance.tsx` (écran) ; test à confirmer.
- Certitude : [PARTIEL]
- Preuve : `src/lib/domain/simulation-seance.ts`

---

## E. Épargne, prélèvements, provision

### K-33 Solde de provision et restitution
- Où : `src/lib/domain/cash.ts:216` (cashPosition), `:257` (toRestore) ; `src/lib/domain/restitution.ts:25` (reclamable), `:55` (ecartDeDemande).
- Formule : solde = entrées − sorties ; affecté à des ordres ouverts ; réserve pour les ordres couverts ; disponible = solde − affecté − réserve ; politique par défaut OUVERTE (conserve le disponible).
- EXÉCUTÉ : provision 2 M affectée à un ordre ouvert jusqu'au 12-20, provision 500 000 libre, coupon 60 000, souscription 100 000 sortie, ordre couvert 300 000 → solde 2 460 000, affecté 2 000 000, réserve 300 000, disponible 160 000 ; toRestore OUVERTE 0, FERMÉE 160 000, délai de grâce 5 j → 160 000 ; reclamable 160 000 ; ecartDeDemande(272 500 → 180 000) = −92 500.
- Garde : `src/test/cash.test.ts`, `src/test/restitution.test.ts`, `src/test/virement.test.ts`.
- Ambigu : double déduction possible (réserve ET affecté pour le même ordre) [HYPOTHÈSE] ; cashPosition lit le jour en UTC.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/cash.ts`

### K-34 Référence de provision (code de virement)
- Où : `src/lib/domain/cash.ts:312` (REF_PROVISION), `:340`, `:357`, `:371` (referenceDeProvision).
- Formule : corps de 6 lettres issu d'un hachage FNV-1a de l'identifiant, alphabet de 23 caractères, caractère de contrôle (modulo 23, poids 1 à 6).
- EXÉCUTÉ : identifiant fictif « user-demo-1 » → « PREECDKAR » (corps EECDKA, contrôle R) ; forme héritée « PR-EECDKA ».
- Garde : `src/test/cash.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/cash.ts`

### K-35 Versements programmés et réinvestissement
- Où : `src/lib/domain/standing.ts:157` (JOUR_MAX_VERSEMENT = 30), `:166` (dateDuVersement), `:240` (isDue), `:276` (premierVersement), `:281` (nextRun), `:312` (reinvestissementDu) ; `src/lib/domain/preavis.ts:118` (montantAExecuter).
- Formule : le jour choisi se replie sur le dernier jour du mois si absent (30 février → 1er mars dans le code lu) ; échu si la date du jour ≥ date du mois et pas déjà exécuté ce mois ; réinvestissement sous le plancher fixé à la signature = 0.
- EXÉCUTÉ : dateDuVersement(2027, 2, 30) = 2027-03-01 ; (2028, 2, 29) = 2028-02-29 ; (2026, 12, 31) = 2026-12-31 ; isDue jour 30 au 2027-03-01, dernier passage 2027-01-30 → vrai, dernier passage 2027-03-01 → faux ; nextRun après 2027-01-30 en 2027-02-02 → 2027-03-01 ; premierVersement(5, 2026-12-13) = 2027-01-05 ; réinvestissement 80 000 → 80 000, 30 000 (plancher 50 000) → 0 ; montantAExecuter(100 000 ; 70 000 ; 50 000) = 70 000, (100 000 ; 40 000 ; 50 000) = 0 ; standingBlock : minimum récurrent 25 000, jour 31 → « du 1 au 30 ».
- Garde : `src/test/standing.test.ts`, `src/test/preavis.test.ts`, `src/test/un-montant-un-jour.test.ts` ; reinvestissementDu indirect.
- Ambigu : jour max 30 ici, 28 pour les mandats (K-36).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/standing.ts`

### K-36 Prélèvements (mandats)
- Où : `src/lib/domain/prelevement.ts:126` (PREAVIS_JOURS = 5), `:136`, `:147`, `:199` (jourDeTirage), `:251` (echeanceDuJour), `:298` (jourDuPreavis), `:314` (prochaineEcheance), `:348` (sansNouvelle), `:376` (suiteDuRejet), `:391` (refDeLaRemise), `:417` (csvDeLaRemise) ; `src/lib/domain/mandat.ts:133-148` (JOUR_MIN, JOUR_MAX = 28, MOIS_REFUSES_AVANT_ARRET = 2).
- Formule : jour de tirage = jour du mandat − 5, minimum 1 ; deux rejets de suite arrêtent le mandat ; remise CSV : séparateur `;`, BOM, fins de ligne CRLF, montants arrondis au franc.
- EXÉCUTÉ : echeanceDuJour 2026-12-15 (mandat 100 000, jour 15) → 1 à prélever ; jourDeTirage jour 3 → 1, jour 20 → 15 ; prochaineEcheance(15 ; 12-15) = 2026-12-15, (10 ; 12-15) = 2027-01-10, (10 ; 12-31) = 2027-01-10 ; suiteDuRejet provision insuffisante 1 mois « passe » (prochaine 2027-01-15), 2 mois « arrete », compte clos « arrete » ; jourDuPreavis(12-15) = 2026-12-10 ; refDeLaRemise « RP-2612-15 » ; sansNouvelle (remise il y a 11 j) vrai ; csvDeLaRemise : 100000,4 → 100000, 50000,6 → 50001, total 150001.
- Garde : `src/test/prelevement.test.ts` (+ `prelevement-traverse`, `prelevement-mois-saute`).
- Ambigu : `PREAVIS_JOURS` existe aussi dans `frais.ts` avec la valeur 30.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/prelevement.ts`

### K-37 Encaissement des flux annoncés
- Où : `src/lib/domain/encaissement.ts:81` (cleDuFlux), `:102` (natureDuFlux), `:111` (suivre), `:156` (encaisseDepuis), `:167` (bilan).
- EXÉCUTÉ : suivre → [encaissé (58 000 reçus), attendu (13 j de retard), à venir] ; bilan {encaissé 60 000 (montant annoncé, non le reçu), attendu 60 000, à venir 1 060 000, nombre attendus 1, retard max 13} ; cleDuFlux « i1|2026-06-30|60000 » ; natureDuFlux(« Coupon + capital ») = « remboursement ».
- Garde : `src/test/encaissement.test.ts`, `src/test/encaissement-preuve.test.ts`, `src/test/rendement-encaisse.test.ts`.
- Ambigu : le bilan additionne le montant annoncé, pas le montant reçu.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/encaissement.ts`

### K-38 Mobile money
- Où : `src/lib/domain/mobile-money.ts:49` (DELAI_DE_VALIDATION_S), `:102` (normaliserNumero), `:114` (numeroMasque), `:122` (montantValide), `:127` (fraisDuVersement).
- Formule : numéro normalisé en 12 chiffres préfixés 237 ; montant valide = entier positif ; frais du versement = 0 (supportés par la maison) ; délai de validation 120 s (écran seulement).
- EXÉCUTÉ : « +237 6 77 00 00 01 » et « 677000001 » → « 237677000001 » ; « 0033… » et « 577000001 » → refusés ; masque « +237 6 77 •• •• 01 » ; montantValide 0 faux, 1500 vrai, 1500,5 faux, −3 faux ; fraisDuVersement(1 000 000) = 0.
- Garde : `src/test/versement-mobile-money.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/mobile-money.ts`

---

## F. Portefeuille et performance

### K-39 Positions et valorisation
- Où : `src/lib/positions.ts:43` (positionsFrom), `:94` (valuation), `:116` (fluxAVenir).
- EXÉCUTÉ : OTA 100 titres, coût 980 000, sans valeur de marché, 3 flux à venir ; fonds 95 parts, coût 950 000, valeur 997 500.
- Garde : `src/test/ce-qu-on-detient.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/positions.ts`

### K-40 Performance : xirr, ligne, portefeuille
- Où : `src/lib/domain/performance.ts:104` (xirr), `:138` (movedOn), `:152` (linePerformance), `:234` (portfolioPerformance) ; `src/lib/performance-report.ts:42`.
- Formule : xirr = dichotomie 200 itérations, bornes −0,9999 et 10, base 365 ; titre sans prix exclu de la performance (vu comme « non valorisé »).
- EXÉCUTÉ : xirr(−100 000 → +105 000 en 365 j) = 5,0000 % ; flux de même signe → indéfini ; 3 flux → 8,5702 % ; buildPerformance (sans encaissement) : investi 1 000 000, valorisé 997 500, gain −2 500, taux −0,9186 %, 1 non valorisé (OTA primaire sans prix, 980 000 à part).
- Garde : `src/test/performance.test.ts`.
- Ambigu : second solveur de TRI (distinct de K-02).
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/performance.ts`

### K-41 Courbe du portefeuille
- Où : `src/lib/domain/courbe-portefeuille.ts:54`.
- EXÉCUTÉ : points mensuels (06 : 980 000 / 0 … 11 : 1 980 000 / 58 000), la « valeur du jour » est exclue.
- Garde : `src/test/courbe-portefeuille.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/courbe-portefeuille.ts`

### K-42 Échéancier et échéances proches
- Où : `src/lib/domain/echeancier.ts:45` ; `src/lib/domain/echeances.ts:59` (joursAvant), `:61` (urgenceDe), `:109` (echeancesProches).
- Formule : flux regroupés par mois sur une fenêtre ; joursAvant = arrondi au-dessus ; urgence : ≤ 7 urgent, ≤ 14 bientôt, au-delà calme.
- EXÉCUTÉ : 3 mois depuis 2026-12-13 → 2026-12 : 30 000 ; 2027-01 : 15 000 ; 2027-02 : 0 (flux hors fenêtre ignoré) ; joursAvant(2026-12-20T12:00Z contre 2026-12-13T10:00Z) = 8 ; urgenceDe(7/14/15) = urgent / bientôt / calme ; mots : 0 « aujourd'hui », 1 « demain », 5 « dans 5 jours ».
- Garde : `src/test/echeancier.test.ts`, `src/test/echeances.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/domain/echeances.ts`

---

## G. Indices et courbes

### K-43 Fenêtre d'indice et statistiques de séance
- Où : `src/lib/domain/indice-fenetre.ts:18` (poserFenetre), `:32` (indexDeLaDate), `:64` (ampleurVariations) ; `src/lib/market/index-period.ts:135` (statsDeSeance).
- EXÉCUTÉ : poserFenetre(10 ; 5 ; 5) = [5 ; 6] ; (10 ; 9 ; 2) = [8 ; 9] ; indexDeLaDate(« 2026-01-14 ») = 1 ; ampleurVariations → 6, échelon 2 sur la donnée d'essai ; statsDeSeance : écart-type 0,2916, volatilité 3,674, creux −3,689 %.
- Garde : `src/test/indice-fenetre.test.ts`, `src/test/indice-sur-la-periode.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/index-period.ts`

### K-44 Périodes, classement, tendance
- Où : `src/lib/market/periodes.ts:16` (debutDeFenetre), `:84` (lirePeriode) ; `src/lib/market/performe.ts:73` (classerSurFenetre), `:142` (fenetresDesCours) ; `src/lib/finance.ts:424` (tendanceLineaire).
- EXÉCUTÉ : debutDeFenetre(2026-12-11 ; 3) = 2026-09-11, (… ; 12) = 2025-12-11 ; lirePeriode 3 mois → variation 10 %, depuis 2026-09-14 ; classerSurFenetre 1000 → 1100 = +10 % ; tendanceLineaire 7 points → pente 0,5, ordonnée 4,9857, r2 0,9903 ; moins de 6 points → indéfini.
- Garde : `src/lib/market/periodes.test.ts`, `src/test/performe.test.ts`, `src/lib/finance.test.ts`.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/periodes.ts`

### K-45 Courbe Nelson-Siegel
- Où : `src/lib/market/nelson-siegel.ts:174` (ajuster).
- Formule : ajustement de quatre paramètres (b0, b1, b2, lambda) aux taux observés ; au moins 4 durées requises.
- EXÉCUTÉ : 7 points fictifs → b0 7,7526, b1 −2,88, b2 −2,488, lambda 0,5997, erreur quadratique 0,81 pb, taux(4 ans) 6,952, bande(4) 0,0108 ; moins de 4 durées → refus.
- Garde : voir `src/test/` (courbes) ; test direct non confirmé.
- Certitude : [IMPLÉMENTÉ]
- Preuve : `src/lib/market/nelson-siegel.ts`

---

## Calculs hors finance.ts

La règle du projet : `src/lib/finance.ts` est la référence, on ne recalcule pas ailleurs. Écarts relevés :

- `src/lib/market/yield.ts` : prix et rendement des bons, BEAC, ytm, tenorDays (analyse du libellé de durée, 30,4375 jours par mois).
- `src/lib/market/zero-coupon.ts`, `amortissement.ts`, `valorisation.ts`, `index-period.ts`, `nelson-siegel.ts`, `tarification.ts` (`/86_400_000/365`).
- `src/lib/domain/fund-perf.ts`, `fund-curve.ts`, `compare.ts` : annualisation par `Math.pow(…, 1/années)` avec 365,25 ou 365.
- `src/lib/domain/frais.ts`, `frais-fonds.ts`, `garde.ts`, `tarifs.ts` (code mort), `estimate.ts`, `cash.ts`, `performance.ts` (propre xirr).
- `src/lib/documents/position.ts` et `src/lib/positions.ts`.
- Pages et composants : `src/app/desk/a-valider/page.tsx:111` (`/86400000/365`), `src/app/offres/[id]/intent-context.ts:102` (365,25), `src/components/FundCharts.tsx:51-87` et `CompareCharts.tsx:99` (placement de référence `montant × (1 + pct × jours/365)`, puissance de 365/durée), `src/app/info/[key]/LessonWidget.tsx:214` (leçon : `net = montant × (1 − frais/100)`, ignore le barème), `src/lib/results/depouillement.ts:58` (`/365`, arrondi `/7`), `src/data/cote-seed.ts:176-178` (génération de données d'essai), `src/app/place/[id]/fil/[pid]/Fil.tsx:73` (milieu de prix arrondi à 0,05), `src/lib/domain/place-de-marche.ts` (facialDe, ecartAuRepere, pas de prix 0,05, dureeRestante).
- `tenorYears` existe deux fois (`status.ts` : jours/365 ; `market/yield.ts` : analyse du libellé).

## Incohérences repérées

1. Rendement d'un bon : linéaire (`finance.btaCalc`, 6,1770 %), composé (`market/yield.ts`, 6,3217 %) et BEAC (6,0914 %) pour le même bon à 6 %, 91 jours. La fiche d'offre, l'estimation et la position utilisent le linéaire ; la courbe et les adjudications utilisent le composé. Le commentaire de btaCalc dit « actuariel » ; la doc client (`src/data/docs/courbe.ts:143`, `ConventionDuRendement.tsx:56`) parle de composé.
2. Base de temps du TRI : bondCalc (fraction ICMA) contre amortCalc (actual/365) : 6,8629 contre 6,8552 pour la même OTA in fine. Le couru diffère aussi dans la méthode (coupon × jours/365 contre actual/actual de la période).
3. Deux modèles d'obligation amortissable : `finance.amortCalc` (échéances égales après différé) contre `market/amortissement.ts` (coupon = solde × taux × pas / 12).
4. Frais d'un fonds : l'estimation (29 126,47) contre positionFor recalculé sur le principal (29 126,28) ; « frais » ≠ total − principal car les parts sont arrondies à 3 décimales.
5. Règle « une ligne de frais » : `estimate()` omet les frais du barème pour OTA/APE/BTA/ACTIONS/MARCHE, alors que positionFor (récapitulatif, avis) les inclut ; le « Total à décaisser » du formulaire est donc inférieur.
6. Arrondis : frais du barème arrondis au franc (`Math.round`), frais d'un taux de ligne (`commissionPct`) non arrondis.
7. Doublons de noms ou de logique : `depasseLePlafond` (plafond.ts et plafond-du-compte.ts, sens différents) ; `PREAVIS_JOURS` (30 dans frais.ts, 5 dans prelevement.ts) ; `tenorYears` ; « jours entre » (`finance.daysBetween`, `arbitrage.joursEntre`, `prelevement.joursEntre` avec floor, `performe.jours`, `periodes.jours`, encaissement) avec arrondis floor ou round ; `ajouteJours` (comparaison.ts), `jourPlus` (preavis.ts, prelevement.ts), `ajouterMois` (amortissement.ts).
8. Annualisation : 365,25 (`fund-perf.fundYears`) contre 365 (`compare.ts`) : 5,9693 % contre 5,9650 % pour le même fonds. Jour maximal d'un virement : 30 (`standing.ts`) contre 28 (`mandat.ts`, commentaire « 1 à 28 » dans `prelevement.ts`).
9. Fuseaux : `localIso` (local) contre `toISOString` (UTC) dans cash, prélèvements et encaissement ; addBusinessDays en UTC alors que les appelants passent des dates locales ; parseDate à minuit local. Sans effet en production si le serveur est en UTC [HYPOTHÈSE], visible ailleurs.
10. Code mort : `tarifs.commissionDue` et `commissionOuverte` (tests seulement) ; `rendementBeac` et `actuarialFromDiscount` utilisés seulement en interne et par les tests.
11. Divers : cashPosition peut déduire deux fois (affecté et réserve) [HYPOTHÈSE] ; bilan d'encaissement somme le montant annoncé ; tenorText affiche « 1 mois » pour 19 jours ; Place `dureeRestante` arrondit les mois à l'inférieur, tenorText au plus proche.
12. Les offres de fonds copient `commissionPct = entryFeePct` (`src/app/desk/marche/actions.ts:436`, `boc.ts:494`) alors que la branche fonds de positionFor et `frais-ordres.ts` l'ignorent.

## Ce qui n'est pas relevé

- Les tests du dépôt n'ont pas été relancés ; seuls les chemins sont cités. Aucun test direct pour solveIrr, couponDates, rachatNet, fundAnnualPct, facteurBancaire, reinvestissementDu.
- Valeurs de `retrocession.ts` et `commissionnement.ts` (confidentielles, voir K-24).
- `virement.ts` (rapprochement, empreinte de relevé) : listé seulement.
- `market/curve.ts` (courbe et écarts), `niveau-marche.ts`, `auction-stats.ts`, analyse des bulletins (`boc*.ts`), statistique mensuelle, génération de données de `cote-seed.ts`.
- Calculs hors argent : âge KYC, scores d'activité, score de connaissance du profil, `quantitatif.ts`, `souffrance.ts`, `src/lib/place*`.
- Passerelle mobile money (`passerelle.ts`, `versement.ts`) : seules les règles de montant sont relevées.
- Rendu des PDF, fonctions SQL et migrations (non lues), jours fériés (non modélisés), calculs d'affichage de FundCharts et CompareCharts (mentionnés seulement).
