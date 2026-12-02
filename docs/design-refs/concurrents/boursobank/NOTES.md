# BoursoBank (courtier et banque en ligne, France) — notes de travail du 2 décembre 2026

Source : 14 captures Android de l'application du client (2 décembre 2026, 8 h 46 à 8 h 57), la page publique `bourse/cto-compte-titres-ordinaire` et six pages liées lues par un agent de lecture le même jour.
Ces captures sont des **notes de travail** : jamais publiées, jamais intégrées à l'application. Ne pas y reprendre le nom, le logo, les textes ni l'illustration.

**Deux captures du lot ne sont pas versées**, par la règle « pas de données réelles de clients » : un écran de contrat avec numéro et montants, et une conversation privée. Une pièce réglementaire (note de l'ASBAC à la COSUMAF sur l'article 250 du Règlement Général) est lue pour sa substance, pas archivée ici.

## Les captures, une ligne chacune

| Fichier | Ce qu'il montre | À retenir | À ne pas retenir |
|---|---|---|---|
| `02-offre-apercu-aide-demarrer.jpg` | Écran « Aperçu de l'offre » d'un produit : cinq lignes à pictogramme, un chiffre-clé en titre et une phrase de précision dessous, puis une section « Aide » de questions fermées, puis la note (1) et un bouton « Démarrer » fixe en bas | La structure : **une promesse chiffrée par ligne**, la précision en bleu dessous ; l'aide est une liste de questions, pas un manuel ; **un seul bouton, fixe**, la note légale juste au-dessus de lui | Le rose du bouton ; le pictogramme « 0 » en pastille |
| `03-offre-apercu-chargement-aide-vide.jpg` | Le même écran pendant le chargement : le titre « Aide » est affiché, la liste dessous est vide | Rien (c'est un défaut : un titre sans contenu) | — |
| `04-tout-savoir-haut.jpg` | « Tout savoir sur… » : un titre, une accroche, une image, un texte | Le titre court, puis l'accroche en gras-bleu | L'illustration en 3D |
| `01-boursomarkets-feuille.jpg` | Feuille du bas : l'offre à 0 € de courtage, la liste des partenaires **par classe d'actifs**, la phrase « identifiez en un clin d'œil » | La feuille qui sort du bas, **fermée d'un geste**, avec sa barre de saisie ; la liste « classe → qui l'émet » | Nommer les partenaires comme argument de vente |
| `05-srd-effet-de-levier-feuille.jpg` | Feuille : « Effet de levier », « Règlement différé », « Taxe sur les transactions financières » : **trois mots-clés en gras, une phrase chacun**, un exemple chiffré (1 000 → 5 000), puis « Attention : … démultiplie également les pertes » en gras | **Un terme, une phrase, un exemple chiffré** ; le risque est écrit **à côté** de l'effet, dans la même feuille | Le « Attention » en tête de phrase (voir ETALON § 10 : le geste avant la menace) |
| `06-aide-brochure-tarifaire-feuille.jpg` | Une question de l'aide ouvre une feuille **par-dessus la liste**, qui reste visible derrière | **La réponse à une question ne quitte pas la page** : la liste reste dessous, on referme et on choisit la suivante | — |
| `07-six-risques-feuille.jpg` | Feuille « Il existe 6 types de risques » : marché, levier, crédit, contrepartie, liquidité, change ; chaque risque = **un terme en gras + une définition** ; puis « veillez à ce que votre prise de risque soit en adéquation avec votre projet, votre horizon… » | **Le nombre annoncé d'emblée (« 6 types »)** ; la structure terme en gras + définition ; la phrase finale qui renvoie au projet de l'épargnant | La liste de six, dont deux (levier, change) ne concernent pas nos lignes ; l'ordre : **la liquidité vient en cinquième, chez nous elle doit venir en premier** |
| `08-rto-complexe-non-complexe-feuille.jpg` | Feuille : « réception-transmission d'ordres », puis **instruments complexes** (questionnaire du caractère approprié) et **non complexes** (pas besoin de le vérifier), avec exemples | **Dire d'avance, par famille d'instruments, si la maison vérifie le caractère approprié** ; le lien vers « rapport de meilleure sélection » | Le jargon (RTO, MIFID2, SFDR) sans glose |
| `09-transfert-compte-feuille.jpg` | Feuille : service 100 % en ligne ; « où le trouver : Services › Transfert de comptes › Mobilité bourse » ; **« munissez-vous de l'IBAN »** ; ce qu'on conserve (l'antériorité fiscale) ; lien vers la fiche pédagogique de l'autorité | **Le chemin dans l'application écrit en toutes lettres** ; **la liste de ce qu'il faut avoir sous la main** ; ce que le client conserve | — |
| `10-etat-vide-aucun-compte-bourse.jpg` | Écran « Vous n'avez aucun compte bourse disponible » : pictogramme d'alerte orange, une phrase de cause, **« Ouvrir un Compte Titres »** (bouton plein, en bas) et **« Annuler »** (lien) | **Un état vide qui dit pourquoi et propose LA suite**, bouton principal en bas au pouce, sortie secondaire en lien | Le pictogramme d'alerte orange (un état vide n'est pas un danger) |
| `11-fiche-fonds-haut-prix-frais-graphe.jpg` | Fiche d'un fonds : nom (tronqué), code ISIN, **pastille « 0 »** (sans frais), prix et variation, **carte à trois points de défilement** (frais d'entrée, courants, de gestion, souscription minimale, fréquence des valeurs liquidatives), **graphe avec trois périodes (1M, 1A, 5A)**, puis **ACHETER / VENDRE fixes en bas** | **Les frais en un seul bloc de six chiffres sous le prix**, avant le graphe ; la fréquence de la valeur liquidative écrite ; deux gestes fixes en bas | La pastille « 0 » (c'est la marque d'une offre commerciale) ; « Frais d'entrée », « Frais courants », « Frais de gestion » éclatés : **chez nous le client lit UNE ligne de frais** |
| `12-fiche-fonds-performances-dic.jpg` | Suite de la fiche : « Risque du fonds **3/7** » en barre, tableau « Performances » (1er janvier, 1 mois, 6 mois, 1 an, 3 ans, 5 ans, 10 ans) en vert et rouge, **lien « Consulter le document » du DIC** | **L'échelle de risque 3/7 en barre**, avant les performances ; **la liste des périodes avec le « 1er janvier »** ; le document réglementaire lié à la fiche | Les étoiles (3/5) qui précèdent : une note tierce sans source écrite ; « 10 ans : +0,00 % » pour une donnée absente (**défaut : un zéro inventé**) |
| `13-menu-feuille-defaut-doublons.jpg` | Feuille « Menu » du compte : trois raccourcis (Relevés, Budget, Notifications) puis une longue liste ; **les rangées apparaissent deux fois** pendant le défilement | Trois raccourcis en tête, la liste dessous | Le défaut (rangées dupliquées) |
| `14-ecran-fraude-validation.jpg` | Écran « Protégez-vous contre la fraude » : une alerte, **« Nos conseillers ne vous appelleront jamais pour : »** (trois puces), **« Votre rôle est primordial »**, les protections gratuites, **une case à cocher qui engage** (« j'ai pris connaissance… ») puis « Valider » | **Ce que la maison ne fera jamais** (appeler, demander un mot de passe, demander de déplacer de l'argent) ; un écran de prévention qu'on **valide** | Le texte de la case, qui renvoie à un article des conditions générales |

## Défauts observés chez la référence (à ne pas reproduire)

1. **Des clés de traduction affichées en clair** dans la barre du bas de la fiche d'un fonds (`navigation.na…` à la place de deux libellés).
2. **Un contenu rendu deux fois** pendant le défilement (tableau des performances, menu).
3. **Un titre « Aide » avec une liste vide** pendant le chargement.
4. **Une adresse de développement** (`local.web-fr-front-20.….dev`) dans le texte de l'écran de prévention de la fraude : un écran qui dit « vérifiez que vous êtes sur le site officiel » et cite l'adresse d'un environnement de test.
5. **« +0,00 % » pour dix ans** quand la donnée n'existe pas.
6. **Des chiffres qui se contredisent d'une page à l'autre** (lecture des pages publiques, le 2 décembre) : « plus de 3 500 » et « plus de 3 600 » actions ; « plus de 800 » et « plus de 450 » ETF ; « 4 tarifs » et « 3 tarifs » ; « une dizaine » et « une vingtaine » de services gratuits.

## Page publique « Compte Titres Ordinaire » (structure lue)

Accroche, offre commerciale et bouton « Devenir client » ; « les + du produit » en quatre puces ; « qu'est-ce qu'un compte titres ? » ; **bloc « On doit vous le dire »** (perte en capital et fiscalité) **placé avant les tarifs et les classes d'actifs** ; trois onglets « Les frais / L'offre / L'accessibilité » ; neuf cartes de classes d'actifs ; services gratuits ; transfert depuis un autre établissement ; **étapes numérotées (1 à 4) avec liste des pièces à préparer** ; récompenses et avis ; **FAQ de quatre questions** ; pied avec raison sociale.

Principes à retenir : le bloc de risque **avant** les tarifs ; la liste des pièces **avant** l'inscription ; un seul chemin d'entrée répété en haut, au milieu et en bas.
À ne pas retenir : l'offre à montant offert, les récompenses et notes de tiers sans source écrite, la répétition d'un même bouton cinq fois.

## Écart mesuré contre Guichet (captures 390 px, session de démonstration, 2 décembre 2026)

Vu : `/fonds` (liste), `/aide`, `/ouvrir-un-compte` (compte actif), `/` (Accueil), `/titres` (Actions). **Non vu** : la fiche d'un fonds (aucun lien dans la liste à cet état ; URL directe à capturer), l'annexe « Frais », le parcours d'un ordre, l'écran de prévention de la fraude (il n'existe pas).

| Principe observé chez la référence | Guichet aujourd'hui | Écart | Pièce |
|---|---|---|---|
| Frais d'un fonds en un bloc sous le prix, avant le graphe | La carte de liste ne porte aucune ligne de frais (la fiche : non vue) | à vérifier sur la fiche ; **une seule ligne « Frais »**, jamais éclatée | `FicheFonds.tsx`, `frais-fonds.ts` |
| Échelle de risque du fonds en barre (3/7), avant les performances | Aucune échelle sur la carte ni (vu) sur la liste | absente ; la donnée n'existe peut-être pas dans `types.ts` | à confirmer |
| « Depuis le 1er janvier » en tête des performances | Présent (« Depuis le 1er janv. — année incomplète ») | atteint ; l'absence est **dite** (« VL lues sur moins de 12 mois »), pas un zéro inventé | `FundCard` |
| Valeur lisible d'un coup d'œil | La VL « 10 820 » se casse en deux lignes (« 10 82 » / « 0 ») dans la quatrième colonne de la carte | **défaut mesuré** : la colonne est trop étroite à 390 px | `FundCard.module.css` |
| Aide = liste de questions fermées, réponse en feuille sur la liste | Six tuiles-rubriques (Questions courantes, Éclairages, Comprendre…) : une rubrique ouvre une page | la réponse **quitte** la page ; la plus utile (« comment passer un ordre ? ») est à deux niveaux | `/aide` |
| Écran « Ce que nous ne ferons jamais » validé | n'existe pas | absent ; pertinent pour l'e-mail, le téléphone et WhatsApp déjà utilisés par Guichet | nouveau |
| Liste des pièces à avoir sous la main avant l'inscription | La page d'un compte actif affiche encore « Type de client » avec les pièces par type | la liste existe ; **à montrer avant** l'inscription, pas sur un compte actif | `/ouvrir-un-compte` |
| État vide : cause + LA suite + sortie | « 1 ligne dans Actions : rien à filtrer » + « Voir tous les titres » | atteint | `/titres` |

## Décisions du 2 décembre 2026 (« ok pour les recommandations »)

Faits : 1A (cinq questions en feuilles sur `/aide`), 2A (feuille « Ce que Guichet ne fera jamais », validée une fois par appareil, relisible depuis l'Aide), 3A (« Trois points à garder en tête, le premier d'abord » avant la liste de la feuille « En bref »), correctif de la VL (colonne de la carte d'un fonds).

**4 : déjà satisfait.** L'étape « Type de client » liste les pièces par type avant le premier champ, et l'en-tête dit que les pièces se prennent en photo après l'envoi. Rien à changer ; sur un compte actif, la même section reste affichée en lecture du dossier (voulu : « la page redevient la lecture complète du dossier »).

**5A : non codé, à faire relire.** Les textes actuels ne distinguent aucune famille d'instruments pour le caractère approprié : le profil d'investisseur est le même partout (une intention hors profil demande confirmation). Écrire « tel instrument est complexe, tel autre non » affirmerait une règle de la maison que le code ne porte pas. À décider par la direction / un juriste, avec la lecture de la note de l'ASBAC (article 250), avant toute ligne.
Les trois phrases de 2A sont aussi à faire relire : « un conseiller peut vous rappeler pour confirmer un ordre déclaré, il ne demande jamais un code ».
