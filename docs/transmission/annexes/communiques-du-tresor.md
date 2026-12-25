# Les communiqués d'annonce du Trésor : OTA et BTA, ce qu'ils contiennent, d'où ils viennent, le temps dont on dispose

> **Annexe du dossier de transmission, écrite le 26 décembre 2026** à partir de **cinq communiqués** remis par le propriétaire (PDF). Elle décrit ce que ces pièces contiennent, ce qui les rend difficiles à traiter et le temps dont la plateforme dispose. **Les PDF sont versés au dépôt** (`communiques/`) sur décision du propriétaire du 26 décembre 2026 ; les droits de réutilisation **vis-à-vis des Trésors** restent à établir (PO-13), ce qui limite l'usage à ce dossier **confidentiel** et interdit de les republier sur la plateforme sans cet établissement. Le processus de publication sur la plateforme est dans `procedure-adjudication-sgi.md` (phase 1).
>
> **Marques.** **[OBSERVÉ]** : lu dans l'une des cinq pièces. **[DÉCIDÉ]** : dit par le propriétaire. **[INTERPRÉTÉ]** : lecture de l'auteur. **[HYPOTHÈSE]**, **[INCONNU]**, **[PROPOSÉ]** : comme ailleurs dans le dossier.

Retour à l'[index](../README.md).

## 1. Les deux titres

Il s'agit d'**obligations du Trésor assimilables (OTA)** et de **bons du Trésor assimilables (BTA)**, émis par les Trésors des pays de la zone, par séance, au nom de l'État.

| | **OTA** | **BTA** |
|---|---|---|
| Nom | obligation du Trésor assimilable | bon du Trésor assimilable |
| Durée lue dans les pièces | 2 ans, 3 ans, 5 ans [OBSERVÉ] | 26 semaines, 52 semaines [OBSERVÉ] |
| Valeur nominale unitaire | **10 000 FCFA** [OBSERVÉ] | **1 000 000 FCFA** [OBSERVÉ] |
| Intérêt | **coupon fixe**, en % du nominal, **payé annuellement** (6,50 %, 7 %, 8 % dans les pièces) | **précompté** : payé d'avance, déduit du prix ; **le taux n'est pas annoncé**, il sort de l'adjudication |
| Remboursement | in fine | in fine |
| Forme | titres dématérialisés | titres dématérialisés |
| Code d'émission (exemple) | `CG2B00000105 OTA 5 ans 6,50% - 22 DEC 2027` | `CG1200002232 BTA 26 - 01 JUIL 2027` |

- **« Assimilable »** veut dire que le Trésor peut émettre **en plusieurs fois** des titres d'une **même ligne** (même code, même échéance, mêmes conditions) : des titres d'une séance suivante se fondent dans la ligne existante.
- **L'abondement** [DÉCIDÉ, propriétaire] : le Trésor **réémet une ligne existante** pour la compléter auprès du public, lorsque le niveau d'investissement initial était insuffisant.
- **Conséquence de calcul** : dans un abondement, la durée de la désignation (« 5 ans ») est **la durée d'origine** de la ligne ; ce qui compte pour l'investisseur est la **durée restante**, qui se lit à l'**échéance** et à la **date de valeur**. Le coupon est celui de la ligne, non celui du jour.
- Les deux premières lettres du code d'émission sont celles du pays (`CG` Congo, `CF` RCA, `GQ` Guinée équatoriale) ; le prototype les lit déjà (`PAYS_PAR_CODE`, `src/lib/intake/annonce.ts`) [OBSERVÉ dans le code].

## 2. Les cinq pièces lues

| # | Pays, pièce | N° d'ordre, date portée | Procédure | Lignes | Heure limite | Résultats | Règlement et valeur | SVT cités |
|---|---|---|---|---|---|---|---|---|
| 1 | **Congo**, BTA 26 semaines | `00656/MFBPP/DGT/DGAT/DOBM/SOMD`, cachet du **24 déc. 2026** | adjudication, séance du **mardi 29 déc.** | **1** : échéance 1ᵉʳ juil. 2027, 15 000 M FCFA | jour de la séance, **heure non écrite** | 29 déc., avant 15 h | **jeudi 31 déc.**, avant 15 h | 24 établissements |
| 2 | **Congo**, BTA 52 semaines | `00657/…`, cachet du **24 déc. 2026** | idem, **même séance** | **1** : échéance 30 déc. 2027, 15 000 M FCFA | idem | idem | idem | 24 |
| 3 | **Congo**, OTA 5 ans, **abondement** | `00653/…`, cachet du **18 déc. 2026** | adjudication **par abondement**, séance du **mardi 22 déc.** | **1** : OTA 6,50 %, échéance 22 déc. 2027, 15 000 M FCFA | jour de la séance, heure non écrite | 22 déc., avant 15 h | **jeudi 24 déc.**, avant 15 h | 24 |
| 4 | **RCA**, OTA | `0852/MCFB/DIR CAB/DGTCP/DDPE/SNREETP-26`, **Bangui, 11 déc. 2026** | **adjudication, abondement et rachat de lignes**, séance du **lundi 14 déc.** | **3 lignes à abonder** (OTA 3 ans 6,50 %, éch. 18 févr. 2029, 10 000 M ; OTA 3 ans 6,75 %, éch. 20 nov. 2028, 5 000 M ; OTA 5 ans 7 %, éch. 20 nov. 2029, 5 000 M) **et 2 lignes à racheter** (BTA 26 sem., éch. 27 janv. 2027, 5 000 M ; OTA 6,50 % 4 ans, éch. 22 févr. 2027, 5 000 M) | **lundi 14 déc., avant 12 h** | 14 déc., avant 15 h | « mercredi 16 **août** 2026 » [sic, voir § 7] | 10 |
| 5 | **Guinée équatoriale**, OTA | « Fait à Malabo, le **23 déc. 2026** » | **syndication domestique** (et non adjudication), échéance de la souscription le **mardi 29 déc.** | **2** : OTA 2 ans 7 %, éch. 31 déc. 2028 ; OTA 3 ans 8 %, éch. 31 déc. 2029 ; 39,106 Mds FCFA chacune | **mardi 29 déc., avant 10 h** | 29 déc. | **jeudi 31 déc.** | 2 (le **consortium**) |

Signataires : le directeur général du Trésor « pour le ministre » (Congo), le directeur de cabinet du ministre (RCA), la vice-ministre chargée du Trésor (Guinée équatoriale). Chaque pièce porte un **cachet** et une **signature manuscrite**.

*L'échantillon couvre **trois** pays sur six. Aucune pièce du Cameroun, du Gabon ni du Tchad n'a été lue.*

### Les pièces elles-mêmes

Les cinq PDF sont **versés au dépôt** (`annexes/communiques/`) **sur décision du propriétaire du 26 décembre 2026** [DÉCIDÉ]. Dans le dossier HTML, **un clic sur une image télécharge le PDF**. Ce sont des **scans** : rien n'y est sélectionnable.

![1. Congo, BTA 26 semaines, séance du 29 décembre 2026 (n° 00656)](communiques/congo-bta-26-semaines-2026-12-29-1.jpg)

![2. Congo, BTA 52 semaines, séance du 29 décembre 2026 (n° 00657)](communiques/congo-bta-52-semaines-2026-12-29-1.jpg)

![3. Congo, OTA 5 ans, abondement, séance du 22 décembre 2026 (n° 00653)](communiques/congo-ota-5-ans-abondement-2026-12-22-1.jpg)

![4. RCA, communiqué d'annonce n° 0852, page 1 sur 2 (séance du 14 décembre 2026)](communiques/rca-communique-0852-2026-12-14-1.jpg)

![4. RCA, communiqué d'annonce n° 0852, page 2 sur 2](communiques/rca-communique-0852-2026-12-14-2.jpg)

![5. Guinée équatoriale, émission par syndication domestique, séance du 29 décembre 2026](communiques/guinee-equatoriale-syndication-2026-12-29-1.jpg)

## 3. Anatomie d'un communiqué : ce qu'on y lit

| Rubrique | Exemple lu | OTA | BTA | Champ du prototype (`OfferDraft`, `src/lib/domain/types.ts`) |
|---|---|---|---|---|
| Autorité émettrice | « Direction générale du Trésor », ministère des Finances | oui | oui | `issuer`, `countryName`, `country` |
| **N° d'ordre** | `00656/MFBPP/…` | oui | oui | `sourceRef` |
| Date du document | cachet « 24 DEC 2026 » ; « Fait à Malabo, le 23 » | oui | oui | aucun champ dédié relevé |
| **Procédure** | adjudication ; par abondement ; rachat ; syndication domestique | oui | oui | `operation` (`nouvelle_ligne`, `abondement`), `kind` (`RACHAT`) ; la syndication n'a pas de valeur propre |
| Désignation | « Bons du trésor à 26 semaines » | oui | oui | `title` |
| **Code d'émission** | `CG1200002232 BTA 26 - 01 JUIL 2027` | oui | oui | `isin` |
| Échéance | 1ᵉʳ juillet 2027 | oui | oui | `maturityOn` |
| Remboursement, forme | in fine ; dématérialisés | oui | oui | implicites |
| **Volume** | 15 000 millions ; « 10 000 000 000 de FCFA soit 1 000 000 titres » ; « 39,106 milliards » | oui | oui | `sizeLabel` |
| **Valeur nominale unitaire** | 10 000 ou 1 000 000 | oui | oui | `nominal` |
| **Rendement** | « 6,50 % du nominal (intérêts payés annuellement) » | **coupon** | « intérêts précomptés », **aucun taux** | `couponRate` (OTA) ; `precountRate` (BTA, fixé par le desk après coup) |
| **Date limite de souscription** | « Mardi 29 décembre 2026 » ; « avant 10 h 00 » ; « avant 12 h 00 » | oui | oui | `deadlineAt` (heure absente : 12 h 00 par convention, signalée « à vérifier ») |
| **Lieu de souscription** | « auprès des banques et établissements financiers agréés comme SVT » ; « auprès des membres du Consortium » | oui | oui | **aucun** : le prototype prend le SVT dans une table par pays (`SVT_BY_COUNTRY`, `src/lib/config.ts`) |
| Annonce des résultats | « avant 15 h 00 » | oui | oui | `resultsAt` |
| Date de règlement, date de valeur | « jeudi 31 décembre 2026 avant 15 h 00 » (deux lignes) | oui | oui | `settleOn` (une seule date : règlement et valeur coïncident dans les cinq pièces) |
| **Liste des SVT** | 24 banques, adresses ; 10 avec téléphones ; 2 | oui | oui | **aucun** |
| **Lignes à racheter** | instrument, maturité, code, échéance, volume | RCA | RCA | **aucun** |
| Signataire, cachet | | oui | oui | `official` (la pièce est-elle officielle) |

**Deux écarts avec le prototype** : (1) la **liste des SVT change à chaque communiqué** (24, 10 ou 2 établissements) et la banque qu'une société utilise doit **y figurer** ; (2) un brouillon d'offre ne porte **qu'un code d'émission**, alors qu'un communiqué peut porter **plusieurs lignes** (voir § 4). Ce que fait le lecteur du prototype sur ces cinq pièces **n'a pas été essayé** pour ce dossier [INCONNU].

## 4. Les variantes qu'il faut prévoir

| Variante | Exemple | Ce que cela change |
|---|---|---|
| **Une ligne** | Congo BTA 26 ; Congo BTA 52 ; Congo OTA | le cas simple |
| **Deux communiqués, une séance** | Congo, BTA 26 et BTA 52, **deux numéros** pour la même date | l'investisseur doit voir **une séance**, deux lignes ; ne pas confondre communiqué et séance |
| **Plusieurs lignes dans un communiqué** | RCA (3 + 2) ; Guinée équatoriale (2) | un communiqué = **un document**, des **lignes**, chacune avec son code, son échéance, son volume, son coupon |
| **Abondement** | Congo OTA ; RCA | la ligne **existe déjà** : coupon de la ligne, **durée restante** à calculer, **coupon couru** à examiner (dans l'exemple congolais, la valeur du 24 déc. suit de deux jours la date anniversaire du 22 déc. [INTERPRÉTÉ]) |
| **Rachat de ligne** | RCA (« ligne à racheter ») | le Trésor **achète** des titres à leurs détenteurs, qui peuvent **céder** les leurs : un client **vendeur**, non acheteur ; le prototype a un type `RACHAT` |
| **Syndication domestique** | Guinée équatoriale | **pas une adjudication** : souscription auprès d'un **consortium** de deux banques, à un **taux annoncé** (7 %, 8 %) [INTERPRÉTÉ] ; la logique « taux servi, allocation » ne s'y applique pas telle quelle ; **seules les banques du consortium** peuvent recevoir l'ordre |

**Trois objets distincts** à ne pas confondre dans le modèle de la plateforme :

1. **Le communiqué** : un document officiel, avec son numéro, sa date, son PDF, son auteur.
2. **La ligne** : un instrument, avec **un code d'émission** ; un communiqué en porte une ou plusieurs.
3. **L'annonce d'une société** : son offre (taux ferme, conditions) **sur une ligne**.

Le communiqué et la ligne sont **des faits publics, les mêmes pour tous**. L'annonce est **commerciale, propre à chaque société**.

## 5. Le temps dont on dispose

| Pièce | Date portée | Séance | Jours entre les deux | Jours ouvrés restants avant la séance* | Heure limite |
|---|---|---|---|---|---|
| Congo BTA 26 et 52 | jeu. 24 déc. | mar. 29 déc. | 5 | **2** (28 et 29 ; le 25 est férié, le 26-27 est un week-end) | non écrite |
| Congo OTA | ven. 18 déc. | mar. 22 déc. | 4 | **2** (21 et 22) | non écrite |
| RCA | ven. 11 déc. | lun. 14 déc. | 3 | **la demi-journée du 14** (limite 12 h) | **12 h 00** |
| Guinée équatoriale | mer. 23 déc. | mar. 29 déc. | 6 | **moins de 3** (24, 28, matinée du 29 ; le 25 est férié) | **10 h 00** |

\* [HYPOTHÈSE] : jours fériés locaux à vérifier ; la **date portée** par la pièce n'est pas la date à laquelle le marché la **reçoit** [INCONNU].

**Règlement et valeur : séance + 2 jours calendaires** (mardi vers jeudi, lundi vers mercredi), **avant 15 h**, dans les quatre cas ; les résultats tombent **le jour de la séance avant 15 h**.

Ce que cela impose [INTERPRÉTÉ] :

- **Publier le jour même** : un communiqué qui attend 24 heures peut avoir perdu la moitié de sa durée utile.
- **Aucun aller-retour long** entre la lecture et la publication : d'où la validation **par la société qui dépose**, sans attendre le desk.
- La **clôture de la plateforme** et celle de la **société** tombent **avant** l'heure limite du communiqué (10 h ou 12 h dans deux cas) : en pratique **la veille ou tôt le jour de la séance**.
- Un **week-end** ou un **jour férié** entre le communiqué et la séance réduit encore le temps.
- **Entre la séance et la valeur, deux jours** : allocation, avis, règlement, remise des titres.
- Dans deux pièces sur cinq **l'heure limite n'est pas écrite** : une convention (12 h 00) est appliquée et **signalée**, comme dans le prototype.

## 6. D'où viennent les communiqués, et pourquoi c'est difficile

- **Les émetteurs** sont les **Trésors nationaux**, un par pays : Cameroun, Congo, Gabon, Guinée équatoriale, RCA, Tchad.
- **Aucune entité ne les centralise** [DÉCIDÉ, propriétaire] : ils sont **éparpillés**. Les canaux relevés **dans le prototype** : la page « Annonces et communiqués » de la BEAC (lue par `parseBeacRows`), les courriels, WhatsApp, des PDF et des photos arrivés dans la boîte d'entrée (`../existant/donnees.md`) ; les banques SVT relaient à leurs clients ; **les canaux propres à chaque Trésor : [INCONNU]**.
- **Le format** : les cinq PDF sont des **scans sans couche de texte** (`pdftotext` n'en tire rien) [OBSERVÉ] : cachets, signatures manuscrites, tampons de date, mises en page différentes d'un pays à l'autre (une lettre dactylographiée pour la Guinée équatoriale, un scan avec coordonnées téléphoniques pour la RCA). **Il faut lire l'image**, pas extraire du texte : c'est ce que fait déjà le prototype (un modèle de lecture, `readEmissionNotice`).
- **Les droits** : le propriétaire a décidé de verser les cinq PDF à ce dossier confidentiel (26 décembre 2026). **Leur réutilisation publique n'est pas établie** (PO-13) : une société qui dépose un communiqué sur la plateforme le fait sous sa responsabilité, et l'affichage du PDF aux clients est subordonné à cet établissement.
- **La décision du propriétaire** : la plateforme **ouvre ses portes aux acteurs du marché**, qui y **postent leurs communiqués**, de préférence en PDF, ou à la main. Voir `procedure-adjudication-sgi.md`, phase 1.

## 7. Anomalies relevées dans ces cinq pièces

Elles justifient qu'un humain **relise contre le PDF** avant publication, et qu'un contrôle automatique tire le signal.

| Pièce | Constat | Lecture | Contrôle qui l'aurait vu |
|---|---|---|---|
| RCA | règlement et valeur : « **mercredi 16 août 2026** », « 2026 » écrit deux fois, pour une séance du 14 décembre | probablement le **16 décembre** [HYPOTHÈSE] : le 16 août 2026 est un **dimanche** | jour de la semaine incohérent ; date de valeur **avant** la séance |
| RCA, ligne 3 | désignation « à **5 ans** », code `OTA-4 ANS-20 novembre 2029` | l'une des deux mentions est fausse [À VÉRIFIER] | désignation et code incohérents |
| Congo, OTA | « OTA **5 ans** » mais échéance **22 déc. 2027** (un an) | **pas une erreur** : abondement d'une ligne de cinq ans à un an de l'échéance | durée **calculée** de l'échéance, non reprise de la désignation |
| Congo, BTA | heure limite de souscription **non écrite** | convention 12 h 00, signalée | champ « heure absente » |
| Congo, GE | codes aux dates **abrégées** de façon irrégulière (`01 JUIL`, `30 DECE`, `31DECE`) | ne pas analyser la date **dans** le code | comparer à l'échéance seulement de manière souple |

## 8. Ce que cela impose à la plateforme

1. **Trois objets** : communiqué, ligne, annonce de société (§ 4).
2. **Un communiqué à plusieurs lignes**, avec abondement, rachat et **syndication** : à prévoir dans le modèle de données, ce que le brouillon actuel (une ligne, un code) ne fait pas (PO-50).
3. **La liste des SVT du communiqué** comme donnée de première classe : la société doit **choisir un SVT de cette liste**.
4. **La durée restante et le coupon couru** calculés de l'**échéance** et de la **date de valeur**, non de la désignation.
5. **Des contrôles de cohérence** (jours de la semaine, ordre des dates, nominal selon l'instrument, volume en titres, durée d'un BTA = échéance moins valeur) : liste en phase 1 de la procédure.
6. **Le PDF archivé** avec son empreinte, et **la retranscription affichée à côté**.
7. **La rapidité** : lecture, relecture et publication dans l'heure (§ 5).
