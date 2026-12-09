/**
 * What a client accepts before using the Guichet: who we are, what the Guichet
 * is and is not, the risks, the channels and the data. Accepted once per
 * version; a new version (a changed text, a new date below) asks again at the
 * next sign-in. The same text is public, section by section, on /info/mentions, /info/conditions, /info/donnees, /info/reclamations and /info/risques.
 */
export const LEGAL_VERSION = "2026-11-20";

/**
 * LA VERSION DE LA CONVENTION, ET POURQUOI ELLE MANQUAIT.
 *
 * Le texte des conditions légales portait sa version depuis le début ; la
 * convention, non. On savait donc QUAND un client l'avait acceptée, jamais
 * QUOI. Tant que le texte ne bougeait pas, personne ne voyait le trou. Le
 * 9 octobre 2026, l'article 2 reçoit le mandat d'ouverture, l'article 3 la
 * provision et les soixante-douze heures, l'article 4 est renversé : les
 * clients qui avaient signé la veille n'avaient mandaté personne, et rien
 * dans la base ne permettait de les distinguer.
 *
 * ELLE SE LÈVE À LA MAIN, et c'est voulu. Une version qui suivrait la date
 * du dernier mot corrigé redemanderait une signature pour une virgule, et on
 * apprendrait à signer sans lire. On la lève quand le texte change ce à quoi
 * le client s'engage : un mandat, un délai, une règle d'argent.
 *
 * L'exemplaire signé reste la preuve : chaque acceptation produit le PDF du
 * texte en vigueur ce jour-là, rangé dans les documents du client.
 *
 * UNE DATE NE SÉPARE PAS DEUX TEXTES DU MÊME JOUR, d'où la lettre. Le
 * 9 octobre au soir, l'article 3 perd la phrase qui disait au client que son
 * solde ne porte pas intérêt : la maison reste muette là-dessus, et aucun
 * intérêt n'est dû sans stipulation. Les exemplaires signés le matin portent
 * encore la phrase. Laisser la même version sur les deux textes aurait fait
 * mentir le repère au premier litige, pour une suppression d'une ligne.
 *
 * LE 10 OCTOBRE, DEUX TEXTES PORTENT POURTANT LA MÊME DATE, et c'est permis
 * par le même raisonnement, pas malgré lui. L'article 8 reçoit la clause
 * d'enregistrement le matin, l'article 9 ferme la procuration le soir. La
 * règle n'est pas « un texte, une version » : elle est qu'aucun exemplaire
 * signé ne doit porter une version qui désigne un autre texte. Vérifié en
 * base avant de l'écrire : personne n'avait encore accepté le texte du
 * matin, donc aucun exemplaire du 10 octobre n'existe. Le jour où il en
 * existera un, il faudra la lettre.
 */
export const CONVENTION_VERSION = "2026-11-20";

/**
 * CE QUI A CHANGÉ, DIT AU SIGNATAIRE QUI DOIT REPRENDRE.
 *
 * Une reprise redemandait une signature sans dire sur quoi : « la convention
 * a changé », dix articles, et au client de trouver. La page de la convention
 * s'ouvre donc sur la différence, et marque la COLONNE concernée de la
 * balance : on ne refait pas lire dix articles pour une phrase.
 *
 * Elle se lève à la main avec CONVENTION_VERSION, et dit la même chose
 * qu'elle : si le texte change ce à quoi le client s'engage, la phrase ici
 * nomme l'engagement. « cote » désigne le côté de la balance : ce que le
 * client donne, ou ce que la maison doit.
 */
export const CONVENTION_CHANGE: { version: string; quoi: string; cote: "donne" | "devons" } = {
  version: CONVENTION_VERSION,
  quoi: "L'article 4 dit comment se signe un ordre : par un code à usage unique, envoyé sur l'un de vos deux canaux. La clef d'accès et le code de l'appareil, que le texte citait, ne signent plus rien.",
  cote: "donne",
};

export interface LegalSection {
  id: string;
  title: { fr: string; en: string };
  body: { fr: string[]; en: string[] };
}

export const LEGAL: LegalSection[] = [
  {
    id: "qui",
    title: { fr: "Qui vous parle", en: "Who is speaking to you" },
    body: {
      fr: [
        "Purpose Capital S.A. est une société de bourse agréée par la COSUMAF (agrément n° COSUMAF-SDB-01/2026), dont le siège est rue Joseph Essono Balla, Elig-Essono, Yaoundé, Cameroun. Guichet s'entoure de partenaires pour vous servir au mieux, dont Purpose Capital, qui reçoit vos ordres et les porte sur le marché : il présente les titres publics, les opérations de marché, les lignes cotées à la BVMAC et les fonds (OPCVM) accessibles par son intermédiaire.",
        /* LES COORDONNÉES ET L'AVERTISSEMENT VIENNENT DU PIED DE PAGE, qui les
           répétait au bas de chaque écran d'un client connecté — cent treize
           pixels lus une fois, puis jamais. Leur place est ici, où on vient
           les chercher, et le pied ne les porte plus que devant la porte, pour
           un visiteur qui ne connaît pas encore la maison. */
        "Nous joindre : rue Joseph Essono Balla, Elig-Essono, Yaoundé, Cameroun · +237 6 87 67 67 67 · info@purposecapital.africa. Un conseiller de Purpose Capital reste joignable sur WhatsApp, par téléphone et par e-mail pour chaque intention que vous déclarez.",
        "Communication à caractère promotionnel. Rendements actuariels bruts, convention Exact/Exact, hors commission et hors fiscalité, sous réserve du prix effectivement servi à l'adjudication. Une intention d'investissement n'est ni un ordre ni une garantie d'allocation. Risque de perte en capital.",
      ],
      en: [
        "Purpose Capital S.A. is a brokerage firm licensed by COSUMAF (licence no. COSUMAF-SDB-01/2026), with its registered office at rue Joseph Essono Balla, Elig-Essono, Yaoundé, Cameroon. Guichet surrounds itself with partners to serve you best, including Purpose Capital, which receives your orders and carries them to the market: it presents public securities, market operations, lines listed on the BVMAC and funds (UCITS) accessible through it.",
        "Reaching us: rue Joseph Essono Balla, Elig-Essono, Yaoundé, Cameroon · +237 6 87 67 67 67 · info@purposecapital.africa. A Purpose Capital adviser remains reachable on WhatsApp, by phone and by e-mail for every intention you declare.",
        "Promotional communication. Gross yields to maturity, Actual/Actual convention, before commission and tax, subject to the price actually served at the auction. An investment intention is neither an order nor a guarantee of allocation. Risk of capital loss.",
      ],
    },
  },
  {
    id: "conseil",
    title: { fr: "Des chiffres expliqués, une décision qui reste la vôtre", en: "Figures explained, a decision that stays yours" },
    body: {
      fr: [
        "Le Guichet est une communication à caractère promotionnel. Il décrit des instruments et calcule des chiffres, en clair, pour que vous décidiez en connaissance de cause. Une ligne « à la une » ou une sélection du desk est un choix éditorial ; le conseil adapté à votre situation, c'est votre conseiller qui vous le donne, en vous rappelant.",
        "Les rendements affichés sont actuariels, annuels, bruts, en convention Exact/Exact, hors commission et hors fiscalité, sous réserve du prix effectivement servi. Ils décrivent une promesse de l'émetteur ou un passé ; aucun ne prédit l'avenir.",
        "Une intention d'investissement n'est ni un ordre ni une garantie d'allocation. Rien n'est engagé tant qu'un conseiller n'a pas confirmé avec vous et que vous n'avez pas signé le bulletin correspondant.",
      ],
      en: [
        "The Guichet is a promotional communication. It describes instruments and computes figures, in plain words, so that you decide knowingly. A featured line or a desk selection is an editorial choice; the advice suited to your situation comes from your adviser, who calls you back.",
        "Yields shown are actuarial, annual, gross, on the Actual/Actual convention, before commission and tax, subject to the price actually served. They describe an issuer's promise or a past; none predicts the future.",
        "An investment intention is neither an order nor a guarantee of allocation. Nothing is committed until an adviser has confirmed with you and you have signed the corresponding order form.",
      ],
    },
  },
  {
    id: "risques",
    title: { fr: "Les risques que vous portez", en: "The risks you bear" },
    body: {
      fr: [
        "Risque de perte en capital : un émetteur peut ne pas payer, un cours peut baisser, une valeur liquidative peut reculer. Risque de liquidité : revendre avant l'échéance peut être lent ou coûteux. Risque de taux : le prix d'une obligation baisse quand les taux montent. Risque d'allocation : à une adjudication, votre ordre peut n'être servi qu'en partie, ou pas du tout.",
        "Un fonds comporte un risque de perte en capital et ne garantit pas sa performance ; leurs frais réduisent le rendement. La fiscalité applicable dépend de votre situation et de votre pays de résidence.",
      ],
      en: [
        "Capital loss risk: an issuer may fail to pay, a price may fall, a net asset value may drop. Liquidity risk: selling before maturity may be slow or costly. Rate risk: a bond's price falls when rates rise. Allocation risk: at an auction, your order may be served in part, or not at all.",
        "A fund carries a risk of capital loss and does not guarantee its performance; their fees reduce the return. The applicable tax depends on your situation and your country of residence.",
      ],
    },
  },
  {
    id: "canaux",
    title: { fr: "Vos canaux et vos données", en: "Your channels and your data" },
    body: {
      fr: [
        "Votre e-mail et votre numéro WhatsApp servent à vous joindre pour vos intentions : accusés de réception, rappels d'un conseiller, bulletins et appels de fonds, avis d'opéré. En prouvant un numéro par son code, vous acceptez d'être contacté sur WhatsApp pour ces opérations ; STOP y met fin à tout moment.",
        "Vos données d'identification et vos ordres sont conservés le temps qu'exigent la réglementation des marchés et la lutte contre le blanchiment. Elles ne sont ni vendues ni cédées. Vous pouvez demander leur consultation ou leur rectification à info@purposecapital.africa.",
        "Le code à six chiffres de votre compte, et celui de chaque navigateur que vous enregistrez, ne servent qu'à vous reconnaître. Guichet n'en garde pas le texte, seulement un condensé chiffré irréversible. Cinq codes faux le suppriment, et chaque appareil ajouté ou retiré vous est annoncé sur vos deux canaux.",
      ],
      en: [
        "Your e-mail and your WhatsApp number are used to reach you about your intentions: acknowledgements, an adviser's call-backs, order forms and calls for funds, execution notices. By proving a number with its code you agree to be contacted on WhatsApp for these operations; STOP ends it at any time.",
        "Your identification data and your orders are kept for as long as market regulation and anti-money-laundering rules require. They are neither sold nor transferred. You may ask to consult or correct them at info@purposecapital.africa.",
        "The six-digit code of your account, and that of each browser you register, serve only to recognise you. Guichet does not keep the code itself, only an irreversible encrypted digest. Five wrong codes delete it, and every device added or removed is announced to you on both channels.",
      ],
    },
  },
  {
    id: "reclamation",
    title: { fr: "En cas de désaccord", en: "In case of disagreement" },
    body: {
      fr: [
        "Une réclamation s'adresse d'abord à Purpose Capital (WhatsApp, téléphone, e-mail) ; elle reçoit une réponse écrite. À défaut d'accord, la COSUMAF, autorité de surveillance du marché financier de l'Afrique centrale, peut être saisie.",
        "Le présent texte peut évoluer ; sa date figure en tête. Une nouvelle version vous est présentée à votre connexion suivante.",
      ],
      en: [
        "A complaint goes first to Purpose Capital (WhatsApp, phone, e-mail); it receives a written answer. Failing agreement, COSUMAF, the supervisory authority of the Central African financial market, may be seised.",
        "This text may change; its date appears at the top. A new version is shown to you at your next sign-in.",
      ],
    },
  },
];
