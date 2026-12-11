import { l, type DocPage } from "./types";

/** Une phrase écrite en français seulement : l'anglais attend la validation du français (planche du 7 décembre 2026, « d oui »). */
const fr = (s: string) => l(s, s);

/**
 * The client help page : the only page rendered outside the desk (/info/aide).
 * Written for clients alone: answers, never procedures; no internal names.
 * A test refuses any internal detail in a public page.
 */
export const AIDE: DocPage = {
  slug: "aide",
  title: l("Aide : vos questions, nos réponses", "Help: your questions, our answers"),
  summary: l("Comment Guichet fonctionne pour vous : se connecter, lire une ligne, déclarer une intention, suivre vos ordres, recevoir vos documents, nous joindre.", "How Guichet works for you: signing in, reading a line, declaring an intention, following your orders, receiving your documents, reaching us."),
  visibility: "public",
  audience: ["client"],
  order: 0,
  /* Relue le 29 octobre 2026 : les huit chapitres ont reçu leur ligne de
     promesse, qui se lit sous leur titre. */
  checkedOn: "2026-12-11",
  owner: "Desk",
  chapters: [
    /* ─── LES SIX CHAPITRES « PAR PEUR » (7 décembre 2026, planche « Q&A pour rassurer », 1C) ───
       Rangés par ce que le client redoute, pas par écran de l'application. Une réponse tient en quelques phrases,
       dit le geste avant la menace, et garde « risque de perte en capital » en toutes lettres (ETALON § 10).
       FRANÇAIS D'ABORD (le client : « d oui ») : `fr()` écrit la phrase sans anglais ; l'anglais s'écrit une fois le français validé
       par la direction et la conformité, et `aide-rassurer.test.ts` compte ce qui reste à traduire. */
    {
      id: "est-ce-sur",
      title: fr("Est-ce sûr ?"),
      promesse: fr("qui nous sommes, où va votre argent, comment vérifier par vous-même"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [fr("Qui est derrière Guichet ?"), fr("Guichet s'entoure de partenaires pour servir au mieux ses clients, dont Purpose Capital S.A., société de bourse agréée par la COSUMAF, la Commission de Surveillance du Marché Financier de l'Afrique Centrale. L'agrément et les coordonnées de Purpose Capital sont écrits au pied de la page d'accueil. Les agréments des sociétés sont listés sur le site de la COSUMAF.")],
            [fr("Comment savoir que ce n'est pas une arnaque ?"), fr("Deux vérifications, que vous pouvez faire vous-même avant tout versement.\nLa société est-elle agréée ? Les agréments des sociétés sont listés sur le site de la COSUMAF ; vous pouvez aussi nous demander le numéro d'agrément et le contrôler auprès d'elle.\nVos titres sont-ils inscrits à votre nom ? Ici, oui.\nEn cas de doute, ne payez rien et écrivez-nous : nous vérifions avec vous.")],
            [fr("Où va mon argent, et qui peut y toucher ?"), fr("Votre compte espèces est ouvert à votre nom, et les titres que vous achetez sont inscrits à votre nom. Rien n'est débité sans votre accord : vous confirmez vos ordres, et un prélèvement n'a lieu que si vous avez signé un mandat. Chaque mouvement porte sa date de valeur.")],
            [fr("Que ne me demandera-t-on jamais ?"), fr("Jamais votre code de connexion, ni un virement vers un compte personnel, ni de décider dans l'urgence. Si quelqu'un vous les demande en notre nom, arrêtez-vous : ce n'est pas nous. Un conseiller peut vous rappeler pour confirmer un ordre que vous avez déclaré, sans jamais vous demander de code.")],
            [fr("Comment vérifier l'agrément ?"), fr("Le numéro d'agrément figure au pied de la page d'accueil. Les agréments des sociétés sont listés sur le site de la COSUMAF : c'est elle, et non nous, qui peut le confirmer.")],
          ],
        },
      ],
    },
    {
      id: "est-ce-risque",
      title: fr("Est-ce risqué ?"),
      promesse: fr("revendre, patienter, répartir : ce que vous pouvez faire, et ce qui peut arriver"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [fr("Quels sont les principaux risques ?"), fr("Chaque ligne dit ses risques sous « À garder en tête », et le texte complet est dans « Risques et limites ». Les principaux, en mots simples :\n\nLiquidité : une ligne peut ne pas trouver d'acheteur au moment où vous souhaitez sortir, ou seulement à un prix éloigné du dernier cours publié. Prévoyez un délai pour revendre.\n\nMarché : le prix d'un titre varie, à la hausse comme à la baisse ; revendu avant l'échéance, il peut valoir moins que ce que vous avez payé.\n\nTaux : quand les taux de la zone montent, le prix d'une ligne déjà émise baisse ; plus la ligne est longue, plus l'effet est marqué.\n\nCrédit (ou émetteur) : le remboursement dépend de la capacité de l'émetteur à payer ; un Trésor de la zone en porte un, une entreprise cotée en porte un plus grand.\n\nRèglement et calendrier : un coupon peut arriver après sa date d'échéance.\n\nFiscalité : le traitement dépend de votre situation et de votre pays de résidence, et peut changer ; les rendements affichés sont indiqués avant fiscalité.\n\nDans tous les cas, il existe un risque de perte en capital.")],
            [fr("Puis-je perdre de l'argent ?"), fr("En bref : il existe un risque de perte en capital.\nCe que vous pouvez faire : répartir entre plusieurs lignes, ne placer que ce dont vous n'avez pas besoin à court terme, choisir une durée qui vous convient.\nCe qui peut arriver : la valeur d'un titre peut baisser, et un émetteur peut ne pas tenir ses engagements. Les performances passées ne préjugent pas des performances futures.")],
            [fr("Que veut dire « risque de perte en capital » ?"), fr("Que la valeur de ce que vous placez peut baisser, et que vous pouvez récupérer moins que votre mise. Personne ne s'engage à vous rendre la somme placée. Pour une obligation, l'émetteur s'engage à rembourser à l'échéance, à condition qu'il tienne ses engagements. Pour une action, aucun remboursement n'est prévu : vous détenez une part dont la valeur varie.")],
            [fr("Et si je veux récupérer mon argent ?"), fr("Vous revendez vos titres, ou vous attendez l'échéance pour une obligation. Le prix de revente est celui du marché ce jour-là.\nC'est le risque de liquidité : sur la bourse régionale, une ligne peut ne pas trouver d'acheteur au moment où vous souhaitez sortir, ou seulement à un prix éloigné du dernier cours publié. Prévoyez donc un délai, et ne placez que ce dont vous n'avez pas besoin à court terme.\nSur la Place de marché, vous pouvez proposer vos titres à un autre client : un accord n'est ni garanti ni immédiat. Gardez de côté une épargne de précaution, en dehors de vos placements.")],
            [fr("Comment limiter le risque quand on débute ?"), fr("Commencez petit, avec un montant dont vous pouvez vous passer. Répartissez entre plusieurs sociétés ou plusieurs échéances. Lisez la ligne avant d'agir : chaque chiffre y est expliqué. Prenez le temps : rien ne vous presse, et personne ne devrait vous presser.")],
            [fr("Que se passe-t-il si un émetteur ne paie pas ?"), fr("C'est le risque d'émetteur (ou risque de crédit) : il varie d'un émetteur à l'autre. Pour le réduire, répartissez vos placements entre plusieurs émetteurs.\nSi un émetteur ne tient pas ses engagements, un paiement peut arriver en retard ou en partie, et une part de la somme placée peut ne pas être récupérée.\nCe risque existe pour chaque émetteur, à des degrés divers.")],
          ],
        },
      ],
    },
    {
      id: "comment-ca-marche",
      title: fr("Comment ça marche ?"),
      promesse: fr("la bourse, les deux marchés, la Place : les mécanismes en mots simples"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [fr("Qu'est-ce que la bourse ?"), fr("Un lieu, ici la bourse régionale de l'Afrique centrale, où se rencontrent ceux qui ont de l'épargne et ceux qui cherchent à financer un projet : un État, une société. L'épargnant prête ou prend une part ; l'émetteur reçoit de quoi financer ses projets.")],
            [fr("Marché primaire, marché secondaire : quelle différence ?"), fr("Le marché primaire, c'est l'émission : l'État ou la société vend ses titres pour la première fois, et vous déclarez une intention. Une intention n'est pas une garantie d'allocation. Le marché secondaire, c'est la revente : des titres déjà émis changent de mains entre épargnants, à un prix qui varie. La Place de marché de Guichet est le secondaire entre clients.")],
            [fr("Obligation, action, fonds : quelle différence ?"), fr("Une obligation est un prêt : vous prêtez, l'émetteur verse des intérêts, le coupon, et rembourse à l'échéance. Une action est une part du capital d'une société : sa valeur varie, et elle peut verser un dividende. Un fonds regroupe l'épargne de plusieurs personnes dans plusieurs lignes, gérées par des professionnels agréés.")],
            [fr("Pourquoi le prix d'un titre change-t-il ?"), fr("Parce que le prix naît de l'offre et de la demande : si plus de personnes veulent acheter que vendre, il monte ; dans le cas inverse, il baisse. Il bouge aussi avec les taux et avec les nouvelles de l'émetteur. Sur un marché où peu de lignes s'échangent, un prix peut rester inchangé simplement parce qu'il n'y a pas eu d'échange.")],
            [fr("Que veut dire « coupon couru » ?"), fr("C'est l'intérêt déjà couru depuis le dernier paiement d'une obligation, jusqu'au jour où l'on achète. Celui qui vend le reçoit du nouvel acheteur, qui touchera ensuite le coupon entier. Il est compris dans le rendement affiché, qui est un calcul et non une promesse.")],
          ],
        },
      ],
    },
    {
      id: "la-monnaie",
      title: fr("Et la monnaie ?"),
      promesse: fr("franc CFA, taux, inflation : ce que cela change pour votre épargne"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [fr("Le franc CFA et la bourse régionale : quel lien ?"), fr("Les titres de la zone sont libellés en francs CFA, la monnaie de la zone CEMAC : vous placez et vous êtes payé dans cette monnaie.")],
            [fr("Pourquoi un taux monte-t-il, et que change-t-il pour moi ?"), fr("Le taux est le prix de l'argent prêté. Quand les taux montent, les nouvelles obligations rapportent davantage, et les anciennes, qui rapportent moins, se revendent un peu moins cher. Si vous gardez une obligation jusqu'à l'échéance, ce mouvement de prix ne change pas ce que son émetteur s'est engagé à vous payer.")],
            [fr("Qu'est-ce que l'inflation pour mon épargne ?"), fr("C'est la hausse générale des prix : avec la même somme, on achète un peu moins chaque année. Un placement dont le rendement reste inférieur à l'inflation perd de son pouvoir d'achat, même si le nombre de francs augmente.")],
            [fr("Que veut dire « rendement brut » ?"), fr("C'est ce que rapporte un placement avant déduction des frais et de l'impôt éventuel. Un rendement est un calcul, pas une promesse : il suppose que l'émetteur paie, et que l'on garde le titre jusqu'à l'échéance.")],
            [fr("Pourquoi les États empruntent-ils ?"), fr("Pour financer leurs dépenses, comme des routes, des écoles ou des hôpitaux, ou pour rembourser d'anciennes dettes. Ils émettent des bons et des obligations que des épargnants de la zone peuvent acheter ; en échange, ils versent des intérêts.")],
            [fr("Qu'est-ce qu'un bon du Trésor ?"), fr("Un prêt de courte durée que vous consentez à un État. Il est remboursé à l'échéance avec l'intérêt convenu, et sa durée est connue d'avance. Il existe un risque de perte en capital : tout dépend de l'émetteur.")],
          ],
        },
      ],
    },
    {
      id: "combien-ca-coute",
      title: fr("Combien ça coûte ?"),
      promesse: fr("une seule ligne, « Frais », lue avant d'agir"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [fr("Que vais-je payer, au total ?"), fr("Avant chaque ordre, l'estimation et le récapitulatif affichent une seule ligne : « Frais », le total à payer. Vous la lisez avant de confirmer ; elle figure ensuite sur l'avis. Sur la Place de marché, vous lisez la même ligne dans le contrat, avant de signer : elle est convenue avec vous et vous ne signez rien sans l'avoir vue.")],
            [fr("Y a-t-il des frais cachés ?"), fr("Les frais que vous couvrez sont tous dans cette ligne, au même montant sur l'estimation, le récapitulatif, l'avis et l'annexe. Quand le barème change, le changement ne prend effet qu'après un préavis de 30 jours.")],
            [fr("Puis-je être débité sans l'avoir accepté ?"), fr("Non. Rien n'est débité sans votre accord. Pour un ordre, vous confirmez vous-même, après avoir lu le total. Pour une épargne programmée, vous avez signé un mandat de prélèvement : chaque prélèvement vous est annoncé cinq jours avant, et vous pouvez révoquer votre autorisation à tout moment, sans motif.")],
            [fr("Où lire mes frais avant d'agir ?"), fr("Sur l'estimation, puis sur le récapitulatif qui précède la confirmation. Après l'opération, vous les retrouvez sur l'avis et sur l'annexe, avec la même ligne.")],
          ],
        },
      ],
    },
    {
      id: "si-ca-se-passe-mal",
      title: fr("Et si ça se passe mal ?"),
      promesse: fr("se faire entendre, réclamer, être accompagné"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [fr("Comment réclamer ?"), fr("Écrivez-nous depuis « Nous contacter », sur WhatsApp ou par e-mail, avec la référence concernée, ou par les coordonnées écrites au pied de la page d'accueil ; un responsable vous répond. La page « Réclamations » décrit la marche à suivre.")],
            [fr("Je ne comprends pas un mot : que faire ?"), fr("Touchez le petit « i » à côté du terme, ou ouvrez le glossaire : chaque mot y est défini une fois. Si une explication manque, dites-le-nous et nous l'ajoutons.")],
            [fr("Je me suis déjà fait arnaquer : par où commencer ?"), fr("À votre rythme. Regardez avant d'agir : rien ne vous oblige à investir. Posez vos questions à votre conseiller avant tout ordre. Vous seul donnez les ordres, et rien n'est débité sans votre accord.")],
          ],
        },
      ],
    },
    {
      id: "guichet",
      title: l("Ce que Guichet fait pour vous", "What Guichet does for you"),
      promesse: l("ce qu’est Guichet, et ce qu’il ne fait pas à votre place", "what Guichet is, and what it does not do in your place"),
      blocks: [
        { type: "lead", text: l("Guichet s'entoure de partenaires pour servir au mieux ses clients, dont Purpose Capital, société de bourse agréée par la COSUMAF. Vous y voyez les placements de la zone CEMAC avec leurs chiffres expliqués, vous nous dites ce que vous souhaitez faire, et un conseiller vous rappelle avant tout engagement.", "Guichet surrounds itself with partners to serve its clients as well as possible, including Purpose Capital, a brokerage firm licensed by the COSUMAF. You see the CEMAC zone's investments with their figures explained, you tell us what you wish to do, and an adviser calls you back before any commitment.") },
        {
          type: "list",
          items: [
            l("Rien n'est débité sans votre accord : un règlement se fait par virement, uniquement sur le compte indiqué dans l'appel de fonds que vous recevez, ou par un prélèvement que vous avez vous-même autorisé (mandat signé, annoncé cinq jours avant, révocable à tout moment).", "Nothing is debited without your agreement: settlement is a transfer, only to the account shown in the call for funds you receive, or a direct debit you have yourself authorised (signed mandate, announced five days ahead, revocable at any time)."),
            l("Guichet explique chaque chiffre et vous laisse décider ; le conseil, c'est votre conseiller qui vous le donne en vous rappelant. Les risques de chaque ligne sont écrits sous « À garder en tête ».", "Guichet explains every figure and lets you decide; the advice comes from your adviser, who calls you back. Each line's risks are written under \"Keep in mind\"."),
            l("Les rendements affichés sont bruts, avant frais et fiscalité ; les frais que vous couvrez sont dans « Ce que vous payez », rappelés sur votre ordre, et votre conseiller vous les confirme.", "Yields shown are gross, before fees and tax; the fees you cover are in \"What you pay\", repeated on your order, and your adviser confirms them to you."),
          ],
        },
      ],
    },
    {
      id: "connexion",
      title: l("Se connecter", "Signing in"),
      promesse: l("le code reçu par e-mail, le code Guichet, un code oublié", "the code received by e-mail, the Guichet code, a forgotten code"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Où est mon mot de passe ?", "Where is my password?"), l("Il n'y en a pas. Vous recevez un code à six chiffres par e-mail ; il vaut dix minutes, le dernier reçu est toujours le bon. Et sur un appareil que vous avez ajouté, un doigt (Face ID, empreinte, code du téléphone) ou quatre chiffres suffisent : le code e-mail reste toujours possible dessous.", "There is none. You receive a six-digit code by e-mail; it is valid ten minutes, the latest received is always the right one. And on a device you have added, a finger (Face ID, fingerprint, the phone's code) or four digits are enough: the e-mail code always remains possible below.")],
            [l("Puis-je ouvrir Guichet avec mon empreinte ?", "Can I open Guichet with my fingerprint?"), l("Pas pour l'instant. Dans un navigateur, l'empreinte passe par le téléphone, qui accepte aussi le code d'écran, connu de vos proches : il aurait ouvert votre compte. Guichet s'ouvre donc avec votre code à six chiffres, et lui seul, sur tous vos appareils (« Paramètres », ligne « Code de connexion », pour le modifier). L'empreinte reviendra avec une application Guichet, qui peut n'accepter que la biométrie. Cinq codes faux suppriment le code ; « Code oublié ? » vous envoie un code par e-mail, puis vous en choisissez un nouveau.", "Not for now. In a browser the fingerprint goes through the phone, which also accepts the screen code, known to those close to you: it would have opened your account. Guichet therefore opens with your six-digit code, and only that, on all your devices (\"Settings\", the \"Sign-in code\" line, to change it). The fingerprint will return with a Guichet app, which can accept biometrics only. Five wrong codes delete the code; \"Forgot your code?\" sends you a code by e-mail, then you choose a new one.")],
            [l("J'ai tapé cinq fois un mauvais code à six chiffres", "I typed a wrong six-digit code five times"), l("L'appareil est oublié, par prudence. Connectez-vous par le code e-mail, puis ajoutez-le à nouveau depuis Sécurité.", "The device is forgotten, out of caution. Sign in with the e-mail code, then add it again from Security.")],
            [l("Je n'ai pas reçu le code", "I did not get the code"), l("Vérifiez le dossier indésirable, puis demandez un nouveau code. Si rien n'arrive en quelques minutes, écrivez-nous sur WhatsApp : nous vérifions l'adresse enregistrée.", "Check the junk folder, then ask for a new code. If nothing comes within a few minutes, write to us on WhatsApp: we check the registered address.")],
            [l("J'ai changé d'adresse e-mail ou de numéro", "I changed my e-mail address or number"), l("Un nouveau numéro se prouve à nouveau : dans Sécurité ou à la prochaine intention, un code arrive sur WhatsApp, une seule fois. Une nouvelle adresse : connectez-vous avec elle, par son code ; dites-le-nous et le desk rattache vos intentions.", "A new number is proven again: in Security or with the next intention, a code arrives on WhatsApp, once. A new address: sign in with it, by its code; tell us and the desk carries your intentions over.")],
            [l("Puis-je utiliser Guichet sur mon téléphone ?", "Can I use Guichet on my phone?"), l("Oui, dans le navigateur, sans rien installer. La barre du bas donne six sièges : Accueil, Activité, Investir, Place, Marché, Aide. « Investir » ouvre d'un toucher Titres, Fonds et Adjudications ; « Place » réunit les annonces de gré à gré sur des titres non cotés ; le bouton rond « + », en bas à droite, rassemble les gestes nouveaux (verser, épargner, souscrire, déposer une annonce, écrire au conseiller) ; « Activité » garde votre argent, votre dossier et la page des services. En haut à droite : l'horloge liste les lignes qui ferment bientôt, la loupe ouvre la page de recherche (lignes, sociétés, aide, glossaire), l'étoile vos favoris dès que vous en avez un, et les trois barres ouvrent le menu, avec ce qui vous attend et votre compte.", "Yes, in the browser, nothing to install. The bottom bar gives six seats: Home, Activity, Invest, Exchange, Market, Help. \"Invest\" opens Securities, Funds and Auctions in one tap; \"Exchange\" gathers the over-the-counter listings on unlisted securities; the round \"+\" button, bottom right, gathers the new actions (pay in, save, subscribe, post a listing, write to the adviser); \"Activity\" keeps your money, your file and the services page. At the top right: the clock lists the lines closing soon, the magnifier opens the search page (lines, companies, help, glossary), the star your favourites as soon as you have one, and the three bars open the menu, with what is waiting for you and your account.")],
            [l("Où sont l'aide, le contact et les réglages ?", "Where are help, contact and settings?"), l("L'aide et le contact sont au siège « Aide » : nous contacter, le guide, ces questions courantes, les risques et limites, les mentions. Sur un grand écran, ce sont les mêmes lignes, dans la colonne de gauche. Les réglages sont dans votre compte, qu'ouvre le menu (les trois barres, en haut à droite) : « Paramètres » (une ligne du menu, sous « Mon compte ») porte Face ID et le code de connexion, les alertes, les informations, les relevés et le canal par lequel on vous joint d'abord ; la langue et les couleurs sont dans le menu même. Le « ··· » d'une ligne, lui, ne parle que de cette ligne.", "Help and contact are under the \"Help\" seat: reaching us, the guide, these common questions, risks and limits, the legal terms. On a large screen these are the same lines, in the left column. Settings are in your account, opened from the menu (the three bars, top right): \"Settings\" (a line of the menu, under \"Your account\") carries Face ID and the sign-in code, the alerts, the information, the statements and the channel we reach you on first; the language and the colours are in the menu itself. A line's \"···\" speaks only of that line.")],
            [l("Quels gestes sur le téléphone ?", "Which gestures on the phone?"), l("Sur une fiche, glissez vers la gauche ou la droite pour passer à la ligne suivante ou précédente de votre liste ; les flèches « Précédente » et « Suivante » font pareil. Sur une liste, tirez une carte vers la gauche : trois actions apparaissent dessous — « Déclarer » (un long tirage déclare d'un coup), « Contacter », et « Suivre » sur une ligne cotée ou « Alerte » sur une séance d'adjudication, qui rappelle chaque jour jusqu'à la clôture ; en vue compacte, touchez le chevron sous les « ··· » : la carte s'étend vers le bas et montre la carte détaillée de la ligne, puis trois boutons alignés : l'action de la ligne, « Favori » et « Voir la fiche ». Touchez le chevron de nouveau pour la replier ; toucher la carte elle-même ouvre la fiche. Les deux icônes à droite du tri choisissent des cartes détaillées ou compactes. Le « ··· » d'une ligne ouvre ses actions : voir la fiche, suivre, comparer, partager le lien, copier l'ISIN, et la fiche PDF quand elle existe. Sur la page des fonds, le bouton « Revenir aux filtres » en bas ramène les filtres sans remonter. Une feuille se ferme en la tirant vers le bas ou en touchant à côté.", "On a line's page, swipe left or right to move to the next or previous line of your list; the \"Previous\" and \"Next\" arrows do the same. On a list, pull a card to the left: three actions appear under it — \"Declare\" (a long pull declares at once), \"Contact\", and \"Follow\" on a listed line or \"Alert\" on an auction session, which reminds you every day until it closes; in compact view, tap the chevron under the \"···\": the card extends downward and shows the line's detailed card, then three aligned buttons: the line's action, \"Favorite\" and \"View details\". Tap the chevron again to fold it; tapping the card itself opens the line's page. The two icons beside the sort choose detailed or compact cards. The \"···\" of a line opens its actions: view details, follow, compare, share the link, copy the ISIN, and the PDF sheet where there is one. On the funds page, the \"Back to the filters\" button at the bottom brings the filters back without scrolling up. A sheet closes when pulled down or when you tap beside it.")],
          ],
        },
      ],
    },
    {
      id: "compte",
      title: l("Ouvrir un compte", "Opening an account"),
      promesse: l("les pièces à préparer, le délai, où en est le dossier", "the papers to prepare, the delay, where the file stands"),
      blocks: [
        { type: "flow", steps: [l("Vous remplissez le dossier (cinq minutes)", "You fill in the file (five minutes)"), l("Vous le soumettez", "You submit it"), l("Nous le complétons avec vous si besoin", "We complete it with you if needed"), l("Approuvé : votre compte-titres est ouvert", "Approved: your custody account is opened")] },
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Quelles pièces préparer ?", "Which documents to prepare?"), l("Elles ne sont pas demandées avant l'envoi du dossier : le conseiller les réclame ensuite, et vous les prenez en photo sur la page du dossier. Personne physique : pièce d'identité, selfie, justificatif de domicile, RIB, attestation NIU. Entreprise : extrait RCCM, statuts, pouvoirs des signataires, bénéficiaires effectifs, RIB. Groupement : récépissé ou acte constitutif, PV des mandataires, liste des membres, matrice des signataires.", "They are not asked for before you send the file: the adviser requests them afterwards, and you photograph them on the file page. Individual: ID, selfie, proof of address, bank details, tax identifier. Company: trade register extract, articles, signatories' powers, beneficial owners, bank details. Group: receipt or founding deed, proxies' minutes, list of members, signatory matrix.")],
            [l("Puis-je déclarer une intention avant que mon dossier soit approuvé ?", "Can I declare an intention before my file is approved?"), l("Oui, dès qu'il est soumis. L'approbation est nécessaire avant que votre ordre soit transmis.", "Yes, as soon as it is submitted. Approval is needed before your order is transmitted.")],
            [l("Où en est mon dossier ?", "Where does my file stand?"), l("Dans votre compte, sous « Mes pièces » : brouillon, soumis, en revue (nous vous avons demandé un complément) ou approuvé.", "In your account, under \"My documents\": draft, submitted, under review (we asked you for more) or approved.")],
          ],
        },
      ],
    },
    {
      id: "lignes",
      title: l("Lire une ligne", "Reading a line"),
      promesse: l("le rendement, le prix servi, le cours du jour", "the yield, the allotted price, the day’s quote"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Pourquoi le rendement n'est-il pas le coupon ?", "Why is the yield not the coupon?"), l("Le coupon est fixé à l'émission ; le rendement dépend du prix que vous payez. Sous 100 % du nominal, vous gagnez plus que le coupon. Le simulateur du guide le montre en changeant le prix.", "The coupon is set at issue; the yield depends on the price you pay. Below 100% of par you earn more than the coupon. The simulator in the guide shows it as you change the price.")],
            [l("Que veut dire « si servi à 93 % » ?", "What does \"if served at 93%\" mean?"), l("À une adjudication du Trésor, nous présentons vos ordres au prix que nous publions ; le Trésor sert les meilleures offres, en partie ou pas du tout. Le rendement affiché suppose que vous êtes servi à ce prix.", "At a Treasury auction we present your orders at the price we publish; the Treasury serves the best bids, in part or not at all. The yield shown assumes you are served at that price.")],
            [l("Le cours d'une société a baissé d'un coup", "A company's price dropped suddenly"), l("Regardez les actualités et la fiche : souvent c'est le dividende qui sort du cours, ou une cotation suspendue en attente d'un communiqué.", "Look at the news and the page: often it is the dividend leaving the price, or a quotation suspended pending a notice.")],
            [l("Un fonds s'achète à quel prix ?", "At what price is a fund bought?"), l("À la prochaine valeur liquidative, pas à celle affichée. La fiche dit si elle est calculée chaque jour ou chaque semaine.", "At the next net asset value, not the one shown. The page says whether it is computed daily or weekly.")],
            [l("Comment ne voir que le marché primaire, ou que le secondaire ?", "How do I see only the primary market, or only the secondary?"), l("En haut de Titres, deux interrupteurs : Marché primaire et Marché secondaire, tous deux allumés. Éteignez-en un pour ne garder que l'autre ; éteindre le dernier rallume les deux. Les fonds ont leur propre page, « Fonds ».", "At the top of Securities, two switches: Primary market and Secondary market, both on. Switch one off to keep only the other; switching the last one off turns both back on. Funds have their own page, \"Funds\".")],
            [l("Par où commencer si je ne connais rien au marché ?", "Where do I start if I know nothing about the market?"), l("Commencez par le « i » de la barre du haut sur Titres, Fonds et Adjudications (et sur chaque fiche) : comment lire une carte de cette page, ce que l'on peut gagner, quand on récupère son argent, ce qu'il faut surveiller, puis une porte vers « Comprendre l'investissement » (Aide, ou le bandeau « Nouveau sur Investir ? » de l'Accueil) : ce que l'on peut acheter, comment lire une carte et une fiche, comment se passe un ordre. Le bouton « En clair » d'une carte dépliée, l'onglet « En clair » d'une fiche : une fenêtre qui lit la ligne : sa phrase, puis chacun de ses chiffres avec sa valeur. Ce que l'on peut gagner, quand on récupère son argent et ce qu'il faut surveiller se lisent dans le « i » des pages Titres, Fonds et Adjudications (un lien de la fenêtre y mène). Le Guide propose ensuite deux parcours. « Lire une ligne en trente secondes » : huit éclairages de deux à trois minutes pour comprendre une fiche. « Comprendre le marché CEMAC » : six sections repliables, le marché et ses acteurs, les instruments, les risques, passer un ordre, fiscalité et frais, taux et monnaie, chacune avec un schéma ou un bloc à manipuler, une question, et les mots du glossaire. Le parcours retient où vous en êtes.", "Start with the \"i\" in the top bar on Securities, Funds and Auctions (and on each line's page): how to read this page's card, what you can earn, when you get your money back, what to keep an eye on, then a door to \"Understanding investing\" (Help, or the \"New to investing?\" banner on Home): what you can buy, how to read a card and a line's page, how an order works. The \"In plain words\" button on an unfolded card and the \"In plain words\" tab on a line's page open a window that reads the line: its sentence, then each of its figures with its value. What you can earn, when you get your money back and what to keep an eye on are read in the \"i\" of the Securities, Funds and Auctions pages (a link in the window leads there). The Guide then offers two courses. \"Reading a line in thirty seconds\": eight insights of two to three minutes to understand a line's page. \"Understanding the CEMAC market\": six folding sections, the market and its actors, the instruments, the risks, placing an order, tax and fees, rates and money, each with a diagram or a block to play with, a question, and the glossary words. The course remembers where you are.")],
            [l("Comment retrouver un mot du glossaire ?", "How do I find a glossary word?"), l("En bas du Guide, « Les mots de Guichet » a sa propre recherche, un tri A → Z ou par catégorie, et un regroupement par catégorie (titres de dette, actions et sociétés, fonds, vos ordres, les états d'une ligne). La recherche du haut de page trouve aussi chaque mot, et chaque bulle « i » de l'application y renvoie.", "At the bottom of the Guide, \"Guichet's words\" has its own search, an A → Z or by-category sort, and a grouping by category (debt securities, shares and companies, funds, your orders, the states of a line). The search at the top of the page also finds every word, and every \"i\" bubble in the app points to it.")],
            [l("Que montrent les graphiques ?", "What do the charts show?"), l("Cinq lectures des mêmes VL publiées : la VL elle-même ; le rendement annualisé (à chaque date, ce que les 3, 6 ou 12 mois précédents ont rapporté, ramené à l'année, à côté du dernier bon du Trésor) ; 1 000 000 FCFA placés (ce que serait devenu ce montant) ; les variations (une barre par VL, verte ou rouge) ; le repli (de combien la VL était sous son plus haut). Choisissez la période, survolez la courbe pour lire chaque point. Tout est brut, avant frais, et passé : rien n'y prédit l'avenir.\n\nPour comparer sur une même période, oui : l'onglet « Sur une période passée » du comparateur. Vous choisissez une plage de dates, limitée à ce que les deux lignes ont en commun. Un fonds se lit sur la variation de sa valeur liquidative ; une action, sur son cours, dividendes non compris ; un bon du Trésor est supposé tenu jusqu'à l'échéance puis réinvesti à la séance suivante, au taux moyen pondéré, le temps sans placement étant valorisé au taux bancaire de référence de la maison ou au vôtre. Un OTA n'est pas mesuré sur une période : on suppose qu'il n'y a pas de sortie anticipée, son rendement est son rendement actuariel à l'échéance. C'est ce qui s'est passé, pas ce qui va se passer.\n\nDans le comparateur : le rendement des deux lignes sur une même règle, avec ce sur quoi chaque chiffre repose (une promesse si l'émetteur paie, un passé, un dividende au cours). Deux fonds : le même million placé dans chacun, leur rendement annualisé et leur repli sur la période commune. Deux titres de dette : le calendrier des flux : ce que vous payez, ce qui revient et quand. Un fonds face à un titre : le passé de l'un, la promesse de l'autre, sur la même durée.", "Five readings of the same published NAVs: the NAV itself; the annualised return (at each date, what the previous 3, 6 or 12 months earned, per year, next to the latest Treasury bill); 1 000 000 FCFA invested (what that amount would have become); the changes (one bar per NAV, green or red); the drawdown (how far the NAV was below its high). Choose the period, hover the curve to read each point. Everything is gross, before fees, and past: nothing there predicts the future.\n\nTo compare over the same period, yes: the “Over a past period” tab of the comparer. You choose a date range, limited to what both lines have in common. A fund is read on the change in its net asset value; a share on its price, dividends not included; a Treasury bill is assumed held to maturity and then reinvested at the next auction, at the weighted average rate, with time without placement valued at the house's reference bank rate or at yours. An OTA is not measured over a period: no early exit is assumed, so its return is its actuarial yield at maturity. This is what happened, not what will happen.\n\nIn the comparer: both lines' return on one ruler, with what each figure rests on (a promise if the issuer pays, a past, a dividend at the price). Two funds: the same million invested in each, their annualised return and drawdown over the common period. Two debt securities: the cash-flow calendar : what you pay, what comes back and when. A fund against a security: the past of one, the promise of the other, over the same length of time.")],
            /* LA NOTE UNIQUE SUR LA PROVENANCE DES CHIFFRES.
               Décision du 28 octobre 2026 : la maison cesse de justifier dans
               chaque écran d'où vient sa donnée — le nom du publicateur et le
               numéro du bulletin encombraient une fiche, une carte, deux
               tableaux et la page de l'indice. Elle le dit ICI, une fois, à
               l'endroit où l'on vient poser la question ; la recherche y mène.
               CE QUI RESTE SUR CHAQUE ÉCRAN EST LA DATE DU CHIFFRE : ce n'est
               pas une provenance, c'est sa fraîcheur, et sans elle le lecteur
               ne sait plus de quand date le cours qu'il regarde. */
            [l("D'où viennent les chiffres de Guichet ?", "Where do Guichet's figures come from?"), l("Des publications officielles du marché. Les cours de clôture des actions et des obligations cotées, l'indice et les valeurs liquidatives des fonds viennent de la cote de la BVMAC, son Bulletin Officiel de la Cote, publié à l'issue de chaque séance ; les valeurs liquidatives, ce sont les sociétés de gestion agréées par la COSUMAF qui les lui communiquent. Les adjudications de la BEAC et les avis des Trésors donnent les bons et obligations du Trésor, et les émetteurs publient leurs propres documents. Nous lisons ces publications à chaque parution et reprenons leurs chiffres tels qu'ils sont imprimés, sans les retoucher ; ce qu'une source ne dit pas reste absent plutôt que d'être estimé. Le cours que vous voyez est donc celui de la dernière séance publiée, pas celui de l'instant ; une ligne qui ne s'est pas échangée garde son dernier prix, la bourse republiant le précédent. Chaque chiffre porte sa date — et son âge quand il est ancien —, qui est ce qu'il faut regarder avant de décider, et un cours saisi à la main par le desk est signalé comme tel sur la fiche. Pour l'origine précise d'un chiffre en particulier, demandez-la au desk : elle est conservée et vous sera donnée.", "From the market's official publications. The closing prices of listed shares and bonds, the index and the net asset values of the funds come from the BVMAC's official list, its Official Quotation Bulletin, published at the end of each session; the net asset values are sent to it by the management companies approved by the COSUMAF. BEAC auctions and the Treasuries' notices give the Treasury bills and bonds, and issuers publish their own documents. We read these publications at each issue and reproduce their figures as printed, without retouching; what a source does not say stays absent rather than being estimated. The price you see is therefore that of the last published session, not of the moment; a line that has not traded keeps its last price, the exchange republishing the previous one. Every figure carries its date — and its age when it is old — which is what to look at before deciding, and a price keyed in by the desk is flagged as such on the page. For the precise origin of one particular figure, ask the desk: it is kept and will be given to you.")],
            [l("Que signifie le bouton « i » ?", "What does the \"i\" button mean?"), l("À côté d'un terme : une explication d'une phrase, et un lien vers l'éclairage de deux à trois minutes qui va avec. Dans la barre du haut de Titres, Fonds, Adjudications, d'une fiche et de la Place : une feuille de formation sur ce que vous regardez. Il bouge doucement tant que vous ne l'avez pas ouvert, puis se tait.", "Next to a term: a one-sentence explanation, and a link to the two-to-three-minute insight that goes with it. In the top bar of Securities, Funds, Auctions, a line's page and the Exchange: a learning sheet about what you are looking at. It moves gently until you have opened it, then goes quiet.")],
          ],
        },
      ],
    },
    {
      id: "intentions",
      title: l("Déclarer une intention, suivre un ordre", "Declaring an intention, following an order"),
      promesse: l("le code WhatsApp, le profil, le suivi d’un ordre", "the WhatsApp code, the profile, following an order"),
      blocks: [
        { type: "lead", text: l("Une intention n'est pas un ordre : vous dites ce que vous voulez, un conseiller vous rappelle, confirme avec vous, puis transmet. Rien n'est engagé sans votre confirmation.", "An intention is not an order: you say what you want, an adviser calls you back, confirms with you, then transmits. Nothing is committed without your confirmation.") },
        { type: "flow", steps: [l("Signée avec votre code", "Signed with your code"), l("Transmise", "Transmitted"), l("Servie ou non servie", "Served or not served"), l("Réglée", "Settled")] },
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Pourquoi un code WhatsApp avant d'envoyer ?", "Why a WhatsApp code before sending?"), l("Une intention part quand vos deux canaux sont prouvés : l'e-mail par votre connexion, le numéro WhatsApp par un code à six chiffres reçu dessus, une seule fois. Ainsi l'accusé de réception, le rappel du conseiller et votre exemplaire signé arrivent bien à vous.", "An intention leaves once both your channels are proven: the e-mail by your sign-in, the WhatsApp number by a six-digit code received on it, once. That way the acknowledgement, the adviser's call-back and your signed copy do reach you.")],
            [l("Puis-je commencer sans compte ?", "Can I start without an account?"), l("Oui. Sur la fiche, donnez votre e-mail : le code reçu vous connecte et crée votre espace au passage. Ou écrivez-nous sur WhatsApp : le desk répond avec la ligne et un lien qui reconnaît votre numéro ; ouvert depuis votre téléphone, il ne vous demande plus que le code e-mail.", "Yes. On the line's page, give your e-mail: the code received signs you in and creates your space on the way. Or write to us on WhatsApp: the desk answers with the line and a link that recognises your number; opened from your phone, it only asks for the e-mail code.")],
            [l("À quoi sert mon profil financier ?", "What is my financial profile for?"), l("Dix-sept questions, quelques minutes, dans Mon compte › Profil d'investisseur : votre horizon, ce que vous cherchez, ce que vous supportez de perdre, ce que vous connaissez (quatre questions vérifient ce que vous dites connaître), la part de votre épargne, votre réserve, vos revenus et vos charges. Il en sort un profil (prudent, équilibré, dynamique) et quatre mesures. Sur chaque fiche, un mot vous dit si la ligne est dans votre horizon ; une intention hors profil vous demande de le confirmer, et le conseiller le sait. Ce n'est jamais un conseil, et aucune ligne ne vous est cachée.", "Seventeen questions, a few minutes, in Your account › Investor profile: your horizon, what you look for, what you can bear to lose, what you know (four questions check what you say you know), the share of your savings, your reserve, your income and your outgoings. Out of it comes a profile (cautious, balanced, dynamic) and four measures. On every line's page a word tells you whether the line is within your horizon; an intention outside your profile asks you to confirm it, and the adviser knows. It is never advice, and no line is hidden from you.")],
            [l("Quelle différence entre appétit et prise ferme ?", "What is the difference between interest and a firm order?"), l("L'appétit dit « je serais intéressé pour environ tel montant », sans engagement. La prise ferme dit « je souscris ce montant » : vous la signez tout de suite avec votre code, et le bulletin d'ordre signé vous est envoyé sur WhatsApp et par e-mail.", "Interest says \"I would be interested for roughly this amount\", without commitment. A firm order says \"I subscribe this amount\": you sign it right away with your code, and the signed order form is sent to you on WhatsApp and by e-mail.")],
            [l("Je me suis trompé de montant", "I entered the wrong amount"), l("Écrivez-nous tout de suite : tant que l'ordre n'est pas transmis, nous le corrigeons avec vous.", "Write to us right away: as long as the order is not transmitted, we correct it with you.")],
            [l("Où suivre mes ordres ?", "Where do I follow my orders?"), l("Le tableau de bord montre chaque intention avec sa référence (par exemple PF-0914-017), son état et ses documents.", "The dashboard shows each intention with its reference (for example PF-0914-017), its state and its documents.")],
            [l("Comment vendre mes titres ?", "How do I sell my securities?"), l("Depuis la fiche du rachat (quand l'émetteur reprend ses titres) ou de la ligne cotée : déposez une cession, un conseiller vous rappelle.", "From the buyback page (when the issuer takes back its securities) or the listed line's page: file a sale, an adviser calls you back.")],
          ],
        },
      ],
    },
    {
      id: "reglement",
      title: l("Régler, recevoir ses documents", "Settling, receiving your documents"),
      promesse: l("où envoyer l’argent, quels papiers arrivent", "where to send the money, which papers arrive"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Où envoyer l'argent ?", "Where do I send the money?"), l("Uniquement sur le compte indiqué dans votre appel de fonds, avec la référence de l'ordre. Pour une épargne programmée, le règlement se fait par le prélèvement que vous avez autorisé. Nous ne vous demanderons jamais un virement vers un autre compte : si cela arrive, ne payez pas et appelez-nous.", "Only to the account shown in your call for funds, with the order's reference. For a scheduled savings plan, settlement is by the direct debit you have authorised. We will never ask you for a transfer to another account: if that happens, do not pay and call us.")],
            [l("Quels documents vais-je recevoir ?", "Which documents will I receive?"), l("Un accusé de réception, le bulletin d'ordre signé à la signature, l'appel de fonds, l'avis de résultat, puis les avis de coupon et relevés de position pendant la vie du titre. Tous sont dans Accueil › Mes documents et vous sont envoyés sur WhatsApp ou par e-mail.", "An acknowledgement, the signed order form at signature, the call for funds, the result notice, then coupon notices and position statements during the life of the security. All are in Home › My documents and are sent to you on WhatsApp or by e-mail.")],
            [l("Je n'ai pas reçu un document", "I did not get a document"), l("Il est toujours dans Accueil › Mes documents ; demandez-nous de le renvoyer sur l'autre canal.", "It is always in Home › My documents; ask us to resend it on the other channel.")],
          ],
        },
      ],
    },
    {
      id: "place",
      title: l("La Place de marché", "The Exchange"),
      promesse: l("vendre ou acheter entre clients, de gré à gré, avec Purpose pour arranger l'échange", "sell or buy between clients, over the counter, with Purpose arranging the exchange"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Qu'est-ce que la Place ?", "What is the Exchange?"), l("Un lieu où des clients déposent une annonce pour vendre ou acheter des titres non cotés du Trésor, et reçoivent des propositions de prix. Purpose arrange l'échange : elle rapproche les deux parties, et les suit jusqu'au règlement.", "A place where clients post a listing to sell or buy unlisted Treasury securities, and receive price offers. Purpose arranges the exchange: it brings the two parties together and follows them through to settlement.")],
            [l("Comment gérer mes annonces ?", "How do I manage my listings?"), l("Dans « Place », l'onglet « Mes annonces » montre chaque annonce avec son état, ce qui reste et le nombre de propositions. Les propositions à traiter sont en tête : acceptez ou refusez sur place, sans nom. Vous pouvez retirer une annonce, la renouveler pour trente jours autant de fois que vous voulez, ou la redéposer pour en changer le prix. Une annonce expirée ou retirée reste lisible une semaine, avec le motif quand c'est la maison qui l'a retirée. Une annonce reste en ligne tant qu'une négociation y est ouverte, même passé ses trente jours.", "In \"Exchange\", the \"My listings\" tab shows each listing with its status, what is left and the number of proposals. Proposals to handle come first: accept or decline on the spot, without a name. You can withdraw a listing, renew it for thirty days as often as you like, or post it again to change its price. An expired or withdrawn listing stays readable for a week, with the reason when the house withdrew it. A listing stays online as long as a negotiation on it is open, even past its thirty days.")],
            [l("Qui peut y participer ?", "Who can take part?"), l("Tout client connecté. Si le siège « Place » n'apparaît pas dans votre barre, écrivez-nous : nous regardons votre compte.", "Any signed-in client. If the \"Exchange\" seat does not appear in your bar, write to us: we will look at your account.")],
            [l("Comment déposer une annonce ?", "How do I post a listing?"), l("Dans « Place », touchez « Déposer une annonce » : sur un seul écran, vous tapez le montant ou le nombre de titres (l'autre se calcule avec la valeur d'un titre), le prix, puis vous décrivez le titre comme sur le communiqué du Trésor (le Trésor émetteur, OTA ou BTA, l'échéance, le taux), et vous dites si l'on peut vous en prendre une partie. Une barre en bas rappelle le facial et la valeur de l'échange ; « Relire mon annonce » ouvre une page dédiée où vous confirmez. Une annonce n'engage personne. Elle est publiée dès que vous la déposez, sans votre nom ; la maison la lit ensuite et peut la retirer, avec un motif que vous lisez. L'écran calcule pour vous le coupon couru, le prix à régler par l'acheteur et ce que le titre verse, à chaque échéance.", "In \"Exchange\", tap \"Post a listing\": on a single screen you type the amount or the number of securities (the other is worked out from the value of one security) and the price, then describe the security as on the Treasury's notice (issuing Treasury, OTA or BTA, maturity, rate), and say whether a part of it can be taken. A bar at the bottom keeps the face value and the value of the exchange in view; \"Review my listing\" opens a dedicated page where you confirm. A listing commits no one. It is published as soon as you post it, without your name; the house reads it afterwards and may withdraw it, with a reason you read. The screen works out the accrued coupon, the price the buyer pays and what the security pays at each due date.")],
            [l("Mon nom est-il visible ?", "Is my name visible?"), l("Non. Les annonces et les propositions sont anonymes : personne ne voit qui vous êtes, et vous ne voyez pas qui répond. Il n'y a pas de messagerie : on répond par un prix.", "No. Listings and offers are anonymous: nobody sees who you are, and you do not see who answers. There is no messaging: one answers with a price.")],
            [l("Comment répondre à une annonce ?", "How do I answer a listing?"), l("Deux gestes : « Accepter le prix » ou « Proposer un autre prix ». Un autre prix ouvre une négociation : chacun répond à son tour par un prix et une quantité, jusqu'à ce que l'un accepte ou décline. L'annonceur voit les offres reçues, sans nom, classées du meilleur prix au moins bon, et en accepte une.", "Two gestures: \"Accept the price\" or \"Propose another price\". Another price opens a negotiation: each party replies in turn with a price and a quantity, until one accepts or declines. The poster sees the offers received, without names, ranked from best price down, and accepts one.")],
            [l("Comment se déroule une négociation ?", "How does a negotiation work?"), l("Par tours, sans message écrit : à chaque tour, on propose un prix (par pas de 0,05) et une quantité, ou on accepte, ou on décline. Un prix proposé vous engage 48 heures ; passé ce délai sans réponse, il tombe. Il y a dix tours au plus. Les offres sont anonymes (Acheteur A, Acheteur B…) et chacune affiche le parcours de son auteur : échanges réglés et abandons. Quand un lot est vendu, les autres offres sur ce lot se ferment. Les frais sont convenus avec la maison après l'accord de principe.", "By turns, with no written messages: at each turn you offer a price (in steps of 0.05) and a quantity, or accept, or decline. A price you offer binds you for 48 hours; after that, with no reply, it lapses. There are ten turns at most. Offers are anonymous (Buyer A, Buyer B…) and each shows its author's record: exchanges settled and abandonments. When a lot is sold, the other offers on it close. Fees are agreed with the house after the agreement in principle.")],
            [l("Puis-je en prendre une partie ?", "Can I take a part?"), l("Si le vendeur ou l'acheteur a permis le découpage, oui, à partir d'un montant minimum fixé par la maison (ou pour solder ce qui reste). Sinon, la proposition porte sur la totalité. Le montant, ou facial, s'affiche en premier, avec le nombre de titres.", "If the seller or buyer allowed splitting, yes, from a minimum amount set by the house (or to clear what remains). Otherwise the offer covers the whole. The amount, or face value, is shown first, with the number of securities.")],
            [l("Que se passe-t-il quand une proposition est acceptée ?", "What happens when an offer is accepted?"), l("Un accord de principe est conclu, valable 72 heures. La maison vous appelle pour convenir de vos frais ; vous lisez ensuite le contrat d'échange et vous le signez avec votre code à six chiffres. Passé 72 heures sans signature des deux parties, l'accord tombe et la quantité revient à l'annonce.", "An agreement in principle is reached, valid for 72 hours. The house calls you to agree your fees; you then read the exchange contract and sign it with your six-digit code. After 72 hours without both parties' signatures, the agreement lapses and the quantity returns to the listing.")],
            [l("Que dois-je savoir avant de vendre ou d'acheter ?", "What should I know before selling or buying?"), l("Peu de titres non cotés s'échangent : prévoyez un délai, une annonce peut ne recevoir aucune proposition, et aucun prix n'est garanti. Il existe un risque de perte en capital. Le texte complet est dans « Risques et limites ».", "Few unlisted securities trade: allow for a delay, a listing may receive no offer, and no price is guaranteed. There is a risk of capital loss. The full text is in \"Risks and limits\".")],
            [l("Comment les titres et l'argent changent-ils de main ?", "How do securities and money change hands?"), l("Vos titres restent inscrits chez votre teneur de compte. Le paiement des fonds et la livraison des titres sont initiés par chacune des parties ; l'échange est réglé quand la livraison est confirmée.", "Your securities stay registered with your account keeper. Each party initiates its own payment of funds and delivery of securities; the exchange is settled when delivery is confirmed.")],
          ],
        },
      ],
    },
    {
      id: "contact",
      title: l("Nous joindre, être prévenu", "Reaching us, being told"),
      promesse: l("WhatsApp, e-mail, et ce que deviennent vos données", "WhatsApp, e-mail, and what becomes of your data"),
      blocks: [
        {
          type: "table",
          head: [l("Question", "Question"), l("Réponse", "Answer")],
          rows: [
            [l("Comment poser une question ?", "How do I ask a question?"), l("Le bouton « Information » de chaque fiche ouvre la conversation WhatsApp avec Purpose Capital ; vous pouvez aussi nous appeler ou nous écrire. Un robot répond aux questions simples sur les lignes publiées ; un conseiller prend le relais dès que la question le demande. Votre conseiller répond en français ou en anglais, avec des mots simples ; le message est déjà écrit dans « Nous contacter » : il suffit de l'envoyer.", "The \"Information\" button on each page opens the WhatsApp conversation with Purpose Capital; you can also call or write to us. A robot answers simple questions on published lines; an adviser takes over as soon as the question requires it. Your adviser answers in French or in English, in plain words; the message is already written in \"Contact us\": you only have to send it.")],
            [l("Quels messages vais-je recevoir ?", "Which messages will I receive?"), l("Les nouvelles lignes, les mises à jour des lignes que vous suivez, vos avis et documents, et le vendredi un résumé des actualités. Répondez STOP sur WhatsApp pour arrêter, START pour reprendre ; les réglages sont dans « Paramètres », une ligne du menu.", "New lines, updates on the lines you follow, your notices and documents, and on Friday a news digest. Reply STOP on WhatsApp to stop, START to resume; settings are in \"Settings\", a line of the menu.")],
            [l("Que faites-vous de mes données ?", "What do you do with my data?"), l("Elles servent à ouvrir et tenir votre compte, à exécuter vos ordres et à répondre aux obligations réglementaires. Elles ne sont ni vendues ni partagées hors de ce cadre ; les documents réglementaires sont conservés la durée légale.", "They are used to open and keep your account, execute your orders and meet regulatory obligations. They are neither sold nor shared beyond that; regulatory documents are kept for the legal period.")],
          ],
        },
      ],
    },
  ],
};
