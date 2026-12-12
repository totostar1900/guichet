# Place de marché de gré à gré : dossier pour le juriste et la direction

Document de travail du 28 novembre 2026. Il ne tranche aucun point de conformité ; il rassemble ce que le code fait aujourd'hui et les propositions à valider. La place reste fermée en production (`PLACE_DE_MARCHE` non posé).

## 1. Le contrat d'échange : les cinq blocs que le client lit

Chaque participant lit le contrat sur sa page d'accord, puis le signe avec le code à six chiffres de son compte (le même que celui du verrou et des ordres), dans les 72 heures de l'accord de principe.

1. **Parties et rôle d'arrangeur.** Le client est vendeur ou acheteur ; la contrepartie reste anonyme. Purpose arrange l'échange : elle rapproche les parties, reçoit les fonds, livre les titres.
2. **Objet.** Nombre de titres, facial, prix, valeur.
3. **Frais.** Les frais propres au participant, en une seule ligne ; jamais ceux de l'autre partie, ni leur destination, ni leur décomposition.
4. **Règlement.** Blocage des fonds de l'acheteur et des titres du vendeur, puis échange réglé le même jour.
5. **Dispositions juridiques.** *Espace réservé : « [Texte du juriste : à insérer avant l'ouverture.] »* Aucune clause n'est écrite dans l'application.

À rédiger par le juriste : le bloc 5, les conditions générales de la place de marché, la définition du rôle d'arrangeur, la clause d'exclusivité (proposition au § 3), le traitement d'un accord tombé (72 heures écoulées) et d'un échec de règlement.

## 1 bis. Le formulaire d'annonce (30 novembre 2026)

L'annonceur ne choisit plus une ligne du catalogue : il **décrit le titre** en trois écrans, comme sur le communiqué d'un Trésor.

- **Le titre** : Trésor émetteur (six pays), instrument (OTA ou BTA), taux (facial pour un OTA, précompté pour un BTA, de 0 à 30 %), échéance (future), mode de remboursement (OTA seulement : in fine ou amortissable), valeur nominale, code d'émission ou ISIN (facultatif, 12 signes, préfixe du pays).
- **L'annonce** : je vends ou je cherche, nombre de titres (le facial = nombre × nominal s'écrit en direct), prix en % du nominal (prix maximum à l'achat), découpage permis ou non.
- **Pour la maison seule** : le teneur de compte (nom et numéro de compte). **Obligatoire pour un vendeur** : c'est ce qui permet à la maison de vérifier la détention des titres avant de publier ; facultatif pour un acheteur. Jamais montré aux autres clients, jamais au journal.
- **Reconnaissance du catalogue** : un titre décrit qui correspond à une ligne du catalogue (même ISIN, ou même Trésor, instrument et échéance) a un prix de repère et l'écart permis s'applique ; sinon la modération le signale « sans repère de prix ».
- **Vérification de la détention** : hors catalogue, l'application ne peut pas la calculer. La maison la fait à la modération, auprès du teneur de compte. À décider : faut-il en plus une pièce jointe (relevé) ? Recommandation : non au départ, on l'ajoute si la conformité l'exige.

À faire écrire par le juriste : le bloc 2 du contrat (« Objet ») reprend désormais la description complète du titre ; l'attestation de détention du vendeur ; la responsabilité de l'annonceur quant à l'exactitude de la description.

## 1 bis bis. Dépôt immédiat, coupons et flux (7 décembre 2026, planche « Annonces du secondaire »)

- **Le dépôt est immédiat** : une annonce décrite par son titre est publiée dès qu'on la dépose, sans validation du desk. Le desk la lit après coup (page « En ligne ») et peut la **retirer avec un motif** que l'annonceur lit. **À faire valider par la conformité** : la vérification de la détention et de l'écart au repère se fait désormais après la publication.
- **Mode de remboursement** : un OTA est « in fine » d'office (modifiable) ; le client n'est plus bloqué par un champ vide.
- **Périodicité des coupons** : annuelle par défaut, semestrielle ou trimestrielle au choix, pour un OTA. Les dates de coupon ne se demandent pas : ce sont les anniversaires de l'échéance.
- **Coupon couru** : calculé (jours depuis le dernier coupon, sur la période) et montré à la saisie, à la relecture et au rendement ; il court jusqu'au règlement et est recalculé à cette date. Un bon n'en a pas.
- **Ce que le titre verse** : graphique (barres coupon / capital) et tableau des versements, à la saisie, à la relecture et sur la page de l'annonce. Un amortissable est supposé amorti en parts égales : la page le dit.
- **Rendement à ce prix** : brut, coupon couru compris, dit « un calcul, pas une promesse ». **À relire par la conformité.**

## 1 bis ter. Mes annonces (7 décembre 2026, planche « Mes annonces » : 1B · 2A · 3A · 4A)

- **Deux onglets** sur la Place : « Le marché » (sans mes annonces) et « Mes annonces ». L'onglet porte le nombre de propositions à traiter ; le même nombre alimente « Ce qui m'attend » (une seule lecture, `propositionsATraiter`).
- **À traiter** : les propositions ouvertes, acceptées ou refusées sur place, sans nom. Accepter lance l'accord de principe de 72 heures.
- **Chaque annonce** dit son état (en ligne, sous accord, expirée, retirée), ce qui reste, les propositions et les jours avant l'expiration. Une annonce retirée par la maison montre son **motif** ; retirée ou expirée, elle reste lisible **une semaine**.
- **Négociation par tours (11 décembre 2026).** Répondre à une annonce de dette ouvre un fil : chaque tour porte un prix (pas de 0,05) et une quantité ; l'autre partie accepte, décline ou contre-propose. **Un prix proposé engage son auteur 48 heures** (à confirmer par le juriste : c'est un engagement unilatéral jusqu'à l'échéance), dix tours au plus, une seule négociation ouverte par répondant et par annonce, aucun texte libre. L'annonceur lit les offres classées du meilleur prix au moins bon et choisit ; un lot vendu ferme les autres offres. Les frais ne sont pas connus pendant la négociation : ils sont convenus avec la maison après l'accord de principe, dans la fourchette privée de la direction ; l'écran écrit la ligne « Frais » sans montant. **Parcours de chaque partie** (échanges réglés, abandons) affiché sur l'offre : un abandon est un accord de principe tombé sans que cette partie ait signé alors que l'autre l'avait fait ; **la définition et sa publication sont à valider par la conformité.** Une négociation peut durer plus que l'annonce (10 × 48 h contre 30 jours) : l'annonce reste en ligne tant qu'une négociation y est ouverte (fait le 11 décembre 2026) : passé son terme, elle ne se lit plus que de son annonceur et des répondants en négociation, et personne d'autre ne peut y répondre ; elle expire quand la dernière offre tombe ou se conclut.
- **Mode test : le desk négocie pour son compte propre (12 décembre 2026).** Un membre du desk ou de la direction dépose, répond, négocie, accepte et signe comme un client, pour lui-même. Ouvert en démonstration ; en production seulement avec `PLACE_DESK_COMPTE_PROPRE=on`. Garde-fou : il ne traite jamais, comme desk, une annonce ou un accord dont il est partie (modération, retrait, frais, passages, teneur). **Fonction de test, à retirer** : le bloc « TEST-DESK » de `src/lib/place-donnees.ts` explique comment. **À valider par la conformité avant tout usage réel** : la maison fixe les frais et modère les annonces.
- **Gestes** : **retirer** (confirmation ; les propositions ouvertes sont refusées et leurs auteurs avisés ; impossible sous accord), **renouveler** (trente jours de plus, **sans plafond**), **redéposer / dupliquer** (le formulaire prérempli). Pas de modification en place.
- **Annonce d'achat** : dite en **montant** (facial) et en **maturité**, sans valeur du titre ni nombre de titres ; le découpage est permis d'office.
- **Plus de case « arrangeur »** au dépôt : le rôle d'arrangeur reste écrit dans le contrat d'échange (article 1), signé à l'accord. **À faire relire par la conformité.**

## 1 quater. Accès (7 décembre 2026)

La Place est ouverte à **tout client connecté** (règle `peutAllerSurLaPlace`), dossier approuvé ou non ; le desk n'y entre pas. Avant : dossier approuvé, convention à jour et sous-compte rendu. **À faire valider par la conformité** : un client sans dossier approuvé peut lire, déposer et répondre ; l'échange passe toujours par l'accord de principe et le contrat signé avec le code du compte. L'interrupteur `PLACE_DE_MARCHE=on` reste la porte générale.

## 1 ter. Le bouton « + »

Un rond flottant en bas à droite des huit racines, pour un client connecté. Il ouvre la feuille « Que voulez-vous faire ? » : d'abord ce qui attend déjà le client (un accord ou un ordre à signer), puis les gestes de création : verser, épargner, nouveau prélèvement, souscrire ou acheter, répondre à une adjudication, déposer une annonce, écrire au conseiller. Aucun libellé d'urgence. À examiner par la conformité : un bouton « Souscrire ou acheter » toujours à portée du pouce peut se lire comme une incitation.

## 2. Teneur de compte des titres non cotés : propositions

Aujourd'hui le règlement est un **constat saisi par le desk** : l'application ne déplace aucun titre. Trois façons de le rendre réel, à faire valider par la conformité :

- **A. Registre interne.** Purpose tient le registre des titres non cotés de ses clients et inscrit le transfert le jour du règlement. Simple pour le client ; engage la responsabilité de la maison comme teneur de registre.
- **B. Teneur de compte tiers.** Les titres restent chez le teneur de compte habituel de chaque partie ; la maison transmet les instructions de livraison contre paiement. Aucun registre à tenir ; dépend des délais de chaque teneur.
- **C. Mixte.** Les fonds passent par un compte de séquestre de la maison ; les titres sont livrés par attestation de transfert signée, que le client fait inscrire chez son teneur. Intermédiaire, mais le transfert des titres reste à la charge du client.

**Décision du client, le 28 novembre 2026 : option B, avec séquestre des fonds si la conformité l'exige.**

Ce que fait l'application, depuis cette décision :
- Les titres restent chez le teneur de compte de chaque partie ; la maison transmet les instructions de livraison contre paiement.
- Le desk note le teneur de compte de chaque partie (nom et numéro de compte) ; chaque partie ne lit que le sien, dans son contrat.
- Chaque passage garde sa pièce : le **numéro de l'instruction de livraison** pour bloquer les titres, la **confirmation de livraison du teneur** pour régler l'échange (sans elle, l'échange n'est pas réglé), et, **si le séquestre est exigé**, la **référence du virement au séquestre** pour les fonds.
- Le séquestre est un réglage de la direction (`/desk/place/accords`, « Séquestre des fonds de l'acheteur »), éteint par défaut. Il suffit de l'allumer si la conformité l'exige : rien d'autre à changer dans le code.

Reste à confirmer par la conformité : le séquestre est-il exigé, et un échange de gré à gré entre clients doit-il être déclaré au dépositaire central.

## 3. Clause d'exclusivité : proposition

*Texte de travail, à relire et à réécrire par le juriste.*

> **Exclusivité.** Pendant une durée de **[douze] mois** à compter de la mise en relation par la Plateforme, chaque Partie s'interdit de conclure, directement ou indirectement, avec la contrepartie qui lui a été présentée ou avec toute personne agissant pour son compte, une opération portant sur les mêmes titres autrement que par l'intermédiaire de la Plateforme. La Plateforme ne communique pas l'identité de la contrepartie. En cas de manquement, la Partie défaillante est redevable envers Purpose Capital d'une indemnité égale aux frais qui auraient été dus sur l'opération, sans préjudice de tout autre recours.

Points à décider avec le juriste : la durée ; l'indemnité (égale aux frais, ou forfaitaire) ; la preuve d'un contournement, puisque les parties ne se connaissent pas. L'anonymat est la première protection : le contournement suppose que l'une des parties devine l'autre.

## 4. Réglages posés par défaut (modifiables par la direction sur `/desk/place/accords`)

| Réglage | Valeur par défaut | Effet |
|---|---|---|
| Écart permis au repère | 10 % | Une proposition au-delà de l'écart est refusée ; une annonce hors écart est signalée au desk à la modération. Repère : prix de l'adjudication ou du desk pour la dette, dernier cours pour une action ; sans repère connu, la ligne n'est pas encadrée. |
| Facial minimum d'un échange | 1 000 000 FCFA | Une proposition sous le minimum est refusée, sauf pour solder ce qui reste de l'annonce. |
| Fourchette de frais | non posée | Tant que la direction n'a rien posé, tout montant convenu demande sa dérogation. À fixer : pourcentage bas et haut, plancher, plafond. |
| Durée d'une annonce | 30 jours | Valeur du code. |

## 5. Avis au client

Par WhatsApp et par e-mail, sans identité ni frais, au mieux (un avis qui échoue ne bloque pas le geste) : proposition reçue, accord de principe, signature de l'autre partie, signature des deux, échange réglé, échec, annulation. **Pas encore fait** : le rappel avant la fin des 72 heures (il demande une tâche planifiée).

## 6. Avant l'ouverture

1. ~~Appliquer la migration `0137_place_de_marche.sql`~~ : fait le 28 novembre 2026 (elle réserve à la direction les frais, les réglages, les références du règlement et les accès des gestionnaires).
2. Textes du juriste insérés, dont le bloc 4 du contrat (règlement, réécrit pour l'option B) ; réponse de la conformité sur le séquestre.
3. Fourchette de frais posée ; réglages relus.
4. `PLACE_DE_MARCHE=on` ; page d'aide réécrite à six sièges et datée.
