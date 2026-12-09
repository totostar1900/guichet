import { l, type DocPage } from "./types";

/** How Guichet works : the story in ten short chapters, for everyone. */
export const FONCTIONNEMENT: DocPage = {
  slug: "fonctionnement",
  title: l("Comment fonctionne Guichet", "How Guichet works"),
  summary: l("Ce que voit le client, ce que fait le desk, la vie d'une ligne et d'un dossier, les canaux, ce qui est automatique et ce qui ne l'est jamais.", "What the client sees, what the desk does, the life of a line and of a file, the channels, what is automatic and what never is."),
  visibility: "desk",
  audience: ["desk", "admin"],
  order: 1,
  checkedOn: "2026-12-09",
  owner: "Georges",
  chapters: [
    {
      id: "une-page",
      title: l("En une page", "In one page"),
      blocks: [
        { type: "lead", text: l("Guichet s'entoure de partenaires pour servir au mieux ses clients, dont Purpose Capital : un client y voit toutes les occasions de placement de la zone CEMAC, comprend chaque chiffre, dit ce qu'il veut faire et suit ce que le desk en fait. L'application ne débite rien sans l'accord du client et ne conseille jamais : elle informe, enregistre une intention, et c'est un conseiller qui rappelle, confirme et transmet l'ordre.", "Guichet surrounds itself with partners to serve its clients best, including Purpose Capital: a client sees every investment opportunity in the CEMAC zone, understands each figure, says what they want to do and follows what the desk does with it. The app debits nothing without the client's agreement and never advises: it informs, records an intention, and an adviser calls back, confirms and transmits the order.") },
        {
          type: "table",
          head: [l("Qui", "Who"), l("Ce qu'il fait", "What they do"), l("Où", "Where")],
          rows: [
            [l("Le client (particulier, entreprise, groupement, institution)", "The client (individual, company, group, institution)"), l("Consulte, compare, ouvre un compte, déclare une intention, suit ses ordres et ses documents.", "Browses, compares, opens an account, declares an intention, follows orders and documents."), l("Le site public et son compte, sur téléphone ou ordinateur ; WhatsApp.", "The public site and their account, on phone or desktop; WhatsApp.")],
            [l("Le desk (opérateurs)", "The desk (operators)"), l("Publie les lignes, traite les intentions, appelle les clients, transmet les ordres au SVT, saisit les résultats, produit les documents, répond aux messages, publie les actualités.", "Publishes lines, handles intentions, calls clients, transmits orders to the primary dealer, enters results, produces documents, answers messages, publishes news."), l("/desk, réservé, avec second facteur.", "/desk, restricted, with a second factor.")],
            [l("Le responsable", "The manager"), l("Tout ce que fait un opérateur, plus les approbations hors fenêtre déléguée, l'équipe, le référentiel, le journal, le reporting.", "Everything an operator does, plus approvals outside the delegated window, the team, reference data, the audit log, reporting."), l("/desk › La maison", "/desk › The firm")],
          ],
        },
        { type: "p", text: l("Ce que Guichet fait : informer avec des chiffres vérifiés, enregistrer des intentions, tracer chaque étape, produire les documents réglementaires, parler aux clients sur leurs canaux. Ce qu'il ne fait pas : exécuter un ordre lui-même, toucher à l'argent, donner un conseil, publier un chiffre que personne n'a validé.", "What Guichet does: inform with checked figures, record intentions, trace every step, produce the regulatory documents, talk to clients on their channels. What it does not do: execute an order itself, touch money, give advice, publish a figure nobody validated.") },
      ],
    },
    {
      id: "client",
      title: l("Ce que voit le client", "What the client sees"),
      blocks: [
        { type: "lead", text: l("Le site est en français et en anglais (bouton FR · EN), sur téléphone comme sur ordinateur. Depuis le 1er octobre 2026, la bande porte des SIÈGES et non plus une liste de sections ; ils sont CINQ depuis le 23 octobre : Portefeuille, Instruments, Trade, Marché, Aide. Un siège est un axe qu'on habite. Le cinquième est né de ce qui n'en avait pas : le guide, les questions courantes, les risques et le conseiller vivaient au bas d'une autre page ou derrière l'initiale du compte.", "The site is in French and English (FR · EN button), on phone and desktop. Since 1 October 2026 the bar carries SEATS rather than a list of sections; there are FIVE since 23 October: Portfolio, Instruments, Trade, Market, Help. A seat is an axis one inhabits. The fifth was born of what had none: the guide, the common questions, the risks and the adviser lived at the bottom of another page or behind the account initial.") },
        {
          type: "table",
          head: [l("Siège", "Seat"), l("Ce qu'on y trouve", "What is there")],
          rows: [
            [
              l("Portefeuille", "Portfolio"),
              l("L'espace d'un client qui a un compte : son tableau de bord, l'analyse de ce qu'il détient, le réinvestissement de ses coupons, ses documents. C'est son accueil une fois connecté.", "The space of a client with an account: their dashboard, the analysis of what they hold, the reinvestment of their coupons, their documents. It is their home once signed in."),
            ],
            [
              l("Instruments", "Instruments"),
              l("Ce qui s'achète : les titres (emprunts des Trésors, introductions, rachats, marché secondaire de la BVMAC), les fonds avec leur dernière valeur liquidative, et les adjudications annoncées. C'est l'accueil d'un visiteur. Sur téléphone, le siège s'appelle « Investir » et ouvre ces trois familles d'un toucher.", "What can be bought: securities (Treasury issues, IPOs, buybacks, BVMAC secondary market), funds with their latest net asset value, and the announced auctions. It is a visitor's home. On a phone the seat is called \"Invest\" and opens these three families in one tap."),
            ],
            [
              l("Trade", "Trade"),
              /* « TENIR ET PROUVER CE QU'IL DÉTIENT » EST PARTI le 31 octobre
                 2026 : la conservation a cessé d'être un service de Trade. On
                 ne la déclenche pas — elle commence avec la première ligne,
                 et sa fiche l'avouait, « rien à activer ». Ce que la maison
                 doit au client sur la garde de ses titres se lit sur ses
                 droits de garde, dans Portefeuille. Trade ne garde que les
                 gestes qu'on pose. */
              l("Les services que le client déclenche lui-même : déclarer une intention, programmer une épargne, mettre en place un prélèvement, demander ses espèces. Le mot est le même en français et en anglais, et il dit le geste plutôt que la permission.", "The services the client triggers themselves: declaring an intention, scheduling savings, setting up a direct debit, requesting their cash. The word is the same in both languages, and it names the gesture rather than the permission."),
            ],
            [
              l("Aide", "Help"),
              l("Demander, et trouver soi-même : nous contacter, le guide et ses deux parcours, les questions courantes, les risques et limites, les mentions. « Aide » plutôt qu'« Apprendre » ou « Contact » : c'est le mot le plus court qui couvre les deux gestes.", "Asking, and finding out for yourself: reaching us, the guide and its two courses, the common questions, the risks and limits, the legal terms. \"Help\" rather than \"Learn\" or \"Contact\": it is the shortest word that covers both gestures."),
            ],
            [
              l("Marché", "Market"),
              l("Ce qui se lit : l'indice BVMAC, les sociétés cotées, les notes de marché, le comparateur, les actualités. Marché se lit, Instruments s'achète, Trade fait : les trois mots règlent la question de savoir où va quoi.", "What is read: the BVMAC index, the listed companies, the market notes, the comparator, the news. Market is read, Instruments is bought, Trade does: those three words settle where everything goes."),
            ],
          ],
        },
        {
          type: "p",
          text: l(
            "Le Guide, les questions courantes et la page des risques ont d'abord quitté la bande pour le menu du compte, puis le menu du compte a disparu : elles vivent au siège « Aide », avec « Nous contacter » et les mentions. Sur un grand écran, ce sont les mêmes lignes, dans le groupe « Aide » de la colonne de gauche — une seule table les décrit, et les deux surfaces la lisent.",
            "The Guide, the common questions and the risks page first left the bar for the account menu, then the account menu went away: they live under the \"Help\" seat, with \"Reach us\" and the legal terms. On a large screen these are the same lines, in the left column's \"Help\" group — one table describes them, and both surfaces read it.",
          ),
        },
        { type: "p", text: l("Sur chaque fiche de ligne, le client trouve quatre volets : Essentiel (le chiffre qui compte, où en est la ligne, ce que dit le bulletin), Chiffres (l'estimation pour son montant, l'historique), Documents, Émetteur (qui emprunte, d'après les fiches BVMAC et ses propres documents, avec ses autres lignes). La fiche d'une séance du Trésor (OTA, BTA, rachat) a quatre volets : Chiffres y est fusionné dans l'Essentiel, où l'estimation se fait pour le montant que le client saisit (10 000 000 FCFA au départ), avec l'échéancier ; elle garde Calendrier, Documents et Émetteur, et le résultat de la séance n'y figure plus. La fiche d'une action et celle d'un fonds n'ont que trois volets : Essentiel (les chiffres y sont regroupés), Documents, puis Émetteur pour une action ou Société de gestion pour un fonds (sa société, son siège et son agrément quand le desk les a saisis, son dépositaire, les autres fonds de cette société, puis les autres sociétés de gestion). Les bulletins de la cote ne sont pas des documents : l'onglet Documents d'un fonds n'existe que s'il a une autre pièce. La page d'une société cotée (Marché › Les sociétés cotées) a quatre volets sur téléphone : Marché (le cours, les séances, la cotation), Comptes (chiffre d'affaires, marge, bilan, dividende, chiffres certifiés, lecture des chiffres), Ratios (les ratios commentés, la capitalisation et leurs courbes) et Société (actionnariat, ses lignes à Guichet, actualités, documents) ; sur grand écran tout se lit en deux colonnes. Le cours y est la dernière clôture publiée, datée, comme sur la fiche de l'action ; le dernier échange est écrit à part dans les séances. Les risques se lisent dans le Guide, éclairage « Les quatre risques », en pied de page quel que soit le volet ; le bouton « i » explique chaque terme en une phrase. Sur téléphone, l'intention se déclare sur sa propre page, ouverte par la barre du bas ; sur grand écran, dans la colonne de droite.", "On every line page the client finds four panes: Essentials (the figure that matters, where the line stands, what the bulletin says), Figures (the estimate for their amount, the history), Documents, Issuer (who borrows, from the BVMAC fiches and its own documents, with its other lines). The page of a Treasury session (OTA, BTA, buy-back) has four panes: Figures is merged into Essentials, where the estimate is made for the amount the client enters (10,000,000 FCFA to start with), with the schedule; it keeps Calendar, Documents and Issuer, and the result of the session no longer appears there. The page of a share and that of a fund have only three panes: Essentials (the figures are gathered there), Documents, then Issuer for a share or Management company for a fund (its company, its head office and approval once the desk has entered them, its custodian, the other funds of this company, then the other management companies). The bulletins of the list are not documents: a fund's Documents tab exists only when it has another piece. The page of a listed company (Market › Listed companies) has four panes on a phone: Market (the price, the sessions, the listing), Accounts (revenue, margin, balance sheet, dividend, certified figures, reading of the figures), Ratios (the commented ratios, the market capitalisation and their curves) and Company (shareholders, its lines at Guichet, news, documents); on a large screen everything reads in two columns. The price there is the last published close, dated, as on the share's own page; the last trade is written apart in the sessions. Risks are read in the Guide, insight \"The four risks\", at the foot of the page whichever pane is open; the \"i\" button explains each term in one sentence. On a phone, the intention is declared on its own page, opened by the bottom bar; on a large screen, in the right column.") },
        { type: "p", text: l("Le « ⋮ » en haut à droite n'appartient plus qu'au desk : la visite guidée, le Guide sur la page courante, la Documentation, « Ce que voit le client », la langue, Se déconnecter. Il a disparu du côté client le 5 octobre 2026, et du côté visiteur le 12 : il cachait précisément ce qu'on cherche, et ses entrées sont ressorties nommées — le siège « Aide », « Nous contacter », et le compte derrière l'initiale. Dans le coin du téléphone, trois cibles depuis le 31 octobre 2026 : l'horloge (les lignes qui ferment bientôt, avec le nombre de celles qui ferment sous sept jours), l'étoile (les favoris : les lignes suivies et les pages rangées) et les trois barres, qui ouvrent un tiroir à droite où la cloche de ce qui attend, la recherche et le compte ont déménagé. Le « ··· » or d'une ligne ne concerne que la ligne.", "The \"⋮\" at the top right now belongs to the desk alone: the guided tour, the Guide on the current page, the Documentation, \"What the client sees\", the language, Sign out. It left the client side on 5 October 2026 and the visitor side on the 12th: it hid exactly what people look for, and its entries came back out named — the \"Help\" seat, \"Reach us\", and the account behind the initial. Since 31 October 2026 the phone corner has three targets: the clock (the lines closing soon, with the number of those closing within seven days), the star (favourites: followed lines and filed pages) and the three bars, which open a drawer on the right where the bell of what is waiting, the search and the account have moved. A line's gold \"···\" concerns the line only.") },
        { type: "p", text: l("Le profil financier (Mon compte › Mon profil) : dix-sept questions, un profil prudent / équilibré / dynamique, quatre mesures (horizon, tolérance, connaissance, capacité), gardés sur le profil du client (colonne financial_profile). La fiche d'une ligne porte « dans votre horizon » ou « au-delà de votre horizon » ; une intention hors profil est confirmée par le client (case à cocher) et arrive au desk avec la mention « Hors profil, confirmé par le client ». C'est l'adéquation que demande la COSUMAF ; jamais un conseil, jamais une ligne cachée.", "The financial profile (Your account › My profile): seventeen questions, a cautious / balanced / dynamic profile, four measures (horizon, tolerance, knowledge, capacity), kept on the client's profile (financial_profile column). A line's page carries \"within your horizon\" or \"beyond your horizon\"; an intention outside the profile is confirmed by the client (a box to tick) and reaches the desk with the mention \"Outside the profile, confirmed by the client\". It is the suitability COSUMAF asks for; never advice, never a hidden line.") },
        { type: "p", text: l("La connexion se fait par un code reçu par e-mail : pas de mot de passe. Chaque compte a un code de connexion à six chiffres, le même sur tous ses appareils, modifiable sur sa propre page de « Paramètres » (le code actuel est demandé). L'écran de code est minimal (« Bonjour » et le prénom, six ronds, le clavier) avec « Code oublié ? » (code reçu par e-mail, puis nouveau code) ; pendant le chargement, le G de la marque se trace. Il n'y a PAS de connexion par empreinte ni par Face ID dans le navigateur : il accorde une clé d'accès aussi au code d'écran du téléphone, que connaissent les proches, et n'offre aucun réglage pour n'accepter que la biométrie ; elle reviendra avec une application native. Chaque appareil retiré est annoncé au client sur ses deux canaux et inscrit au journal. Sur téléphone, la barre du bas donne les cinq sièges ; en haut, les trois barres ouvrent le menu, où la recherche cherche dans l'aide et le glossaire et où le compte, devenu cinq pages le 24 octobre 2026, a sa ligne. Créer un compte (Se connecter › Créer votre compte, ou « Créer mon compte » de la vitrine) se fait en un parcours qui se reprend là où il s'est arrêté : l'adresse e-mail et son code, le numéro de téléphone et son code, l'écran « Avant d'entrer » (les mentions, en trois lignes, avec une case), un code à six chiffres pour cet appareil. Il n'y a ni mot de passe ni connexion par Google : le nom et l'adresse viennent de la personne, pas d'un profil tiers. Les pièces d'identité ne sont pas demandées à la création : le desk les réclame après l'envoi du dossier. Guichet se verrouille tout seul : au retour dans l'application après plus de 5 minutes d'absence, ou après 5 minutes sans y toucher (10 minutes quand un code vient de partir, le temps d'aller le chercher). On le rouvre avec le CODE DU COMPTE : six chiffres, les mêmes sur tous les appareils, que tout compte possède (Guichet le demande à qui n'en a pas). Cinq codes faux suppriment le code (le client est prévenu sur ses deux canaux, et « Code oublié ? » en fait choisir un nouveau). Ces délais sont ceux de la maison, ils ne se règlent pas ; le verrou protège contre l'œil qui passe, pas contre qui sait manipuler le navigateur, et ce qui protège l'argent reste le code reçu pour signer un ordre.", "Sign-in is a code received by e-mail: no password. Every account has a six-digit sign-in code, the same on all its devices, changeable on its own Settings page (the current code is asked). The code screen is minimal (\"Hello\" and the first name, six dots, the keypad) with \"Forgot your code?\" (code received by e-mail, then a new code); while loading, the brand's G draws itself. There is NO fingerprint or Face ID sign-in in the browser: it also grants a passkey to the phone's screen code, which those close to you know, and offers no setting to accept biometrics only; it will return with a native app. Every device removed is announced to the client on both channels and written to the journal. On a phone, the bottom bar gives the five seats; at the top, the three bars open the menu, where the search looks through the help and the glossary and the account, which became five pages on 24 October 2026, has its line. Creating an account (Sign in › Create your account, or \"Create my account\" on the front page) is one journey that resumes where it stopped: the e-mail address and its code, the phone number and its code, the \"Before you go in\" screen (the legal notice in three lines, with one box), a six-digit code for this device. There is no password and no sign-in with Google: the name and the address come from the person, not from a third-party profile. Identity documents are not asked for at creation: the desk requests them after the file is sent. Guichet locks by itself: on return to the app after more than 5 minutes away, or after 5 minutes without touching it (10 minutes when a code has just been sent, so you can fetch it). You reopen it with the ACCOUNT CODE: six digits, the same on every device, which every account has (Guichet asks for one if it has none). Five wrong codes delete the code (the client is told on both channels, and \"Forgot your code?\" has them choose a new one). These delays are the house's, they cannot be changed; the lock protects against a passing eye, not against someone who knows how to handle the browser, and what protects the money remains the code received to sign an order.") },
      ],
    },
    {
      id: "desk",
      title: l("Ce que fait le desk", "What the desk does"),
      blocks: [
        { type: "lead", text: l("Le desk est l'arrière-boutique : quarante-trois pages en six groupes, un compteur sur chaque onglet qui attend une action, un guide intégré avec visite guidée. L'objectif d'une journée tient en une phrase : zéro intention non traitée à la clôture.", "The desk is the back office: forty-three pages in six groups, a counter on each tab that awaits an action, a built-in guide with a tour. A day's goal fits in one sentence: zero untreated intention at closing.") },
        {
          type: "table",
          head: [l("Groupe", "Group"), l("Pages", "Pages"), l("À quoi ça sert", "What for")],
          rows: [
            [l("La journée", "The day"), l("Carnet, À valider, Approbations, Messages", "Book, To validate, Approvals, Messages"), l("Le quotidien : intentions reçues et leur état, communiqués à transformer en lignes publiées, ce qui attend un second regard, la boîte de réception.", "The daily round: intentions received and their state, notices to turn into published lines, what awaits a second pair of eyes, the inbox.")],
            [l("Les clients", "The clients"), l("Dossiers, Vue quantitative, Répertoire, Allocations et règlement, Encaissements, Virements reçus, Prélèvements, Rapprochement, Droits de garde, Documents", "Files, Quantitative view, Directory, Allotments and settlement, Collections, Transfers received, Direct debits, Reconciliation, Custody fees, Documents"), l("Tout ce qui touche une personne : son dossier, sa tenue, son argent qui entre et qui sort, ses documents.", "Everything that touches a person: their file, their conduct, their money in and out, their documents.")],
            [l("Le marché", "The market"), l("Cotes & VL, Bulletins, Adjudications, Résultats, Dette des États, BEAC, Courbe des taux, Indice", "Prices & NAVs, Bulletins, Auctions, Results, Sovereign debt, BEAC, Yield curve, Index"), l("Ce que le marché publie, lu et contrôlé : le bulletin du soir, les séances de la BEAC, les résultats, la courbe, l'indice.", "What the market publishes, read and checked: the evening bulletin, the BEAC sessions, the results, the curve, the index.")],
            [l("Publier", "Publish"), l("Notes, Actualités", "Notes, News"), l("Ce que la maison écrit : les notes de marché, les actualités relayées.", "What the firm writes: the market notes, the relayed news.")],
            [l("Vue client", "Client view"), l("Titres, Fonds, Sociétés, Comparer", "Securities, Funds, Companies, Compare"), l("Les écrans du client, en lecture seule : voir ce qu'il voit sans quitter le desk.", "The client's screens, read-only: seeing what they see without leaving the desk.")],
            [l("La maison", "The firm"), l("Référentiel, Modèles, Barème, Registre, Délai de souffrance, Rappels des procédures, Équipe, Journal, Reporting, Santé, Dépôt, Robot, Documentation, Notes du lecteur, Guide", "Reference data, Models, Scale, Register, Grace period, Procedure reminders, Team, Audit log, Reporting, Health, Deposit, Bot, Documentation, Reader's notes, Guide"), l("Ce qui fait tourner la maison : les données de référence et leurs écrans voisins, les rôles, la piste d'audit, le reporting, la santé, cette documentation.", "What keeps the firm running: reference data and its neighbouring screens, roles, the audit trail, reporting, health, this documentation.")],
          ],
        },
        { type: "p", text: l("La journée type :", "A typical day:") },
        {
          type: "steps",
          items: [
            l("7 h : le point du matin arrive par e-mail (clôtures du jour, intentions de la nuit, santé).", "7 am: the morning digest arrives by e-mail (today's closings, overnight intentions, health)."),
            l("Matinée : trier les liens reçus, appeler les clients des intentions « reçues », confirmer, préparer le bordereau SVT avant l'heure limite.", "Morning: sort received links, call the clients of \"received\" intentions, confirm, prepare the SVT slip before the deadline."),
            l("Après-midi : saisir les résultats, envoyer les avis, compléter les dossiers KYC, répondre aux messages.", "Afternoon: enter results, send notices, complete KYC files, answer messages."),
            l("18 h 30 : le bulletin BVMAC est ingéré seul ; à vérifier sur Santé le lendemain.", "6:30 pm: the BVMAC bulletin is ingested by itself; check Health the next morning."),
          ],
        },
        { type: "p", text: l("Deux rôles. L'opérateur fait tout le quotidien dans une fenêtre déléguée (prix dans les bornes) ; le responsable approuve ce qui en sort, gère l'équipe et le référentiel. Tout changement de niveau et toute approbation sont journalisés : quatre yeux, sans goulot.", "Two roles. The operator does all the daily work within a delegated window (prices within bounds); the manager approves what falls outside it and manages the team and reference data. Every role change and approval is logged: four eyes, no bottleneck.") },
        { type: "link", href: "/desk/guide", label: l("Guide des pages du desk, champ par champ", "Desk pages guide, field by field"), hint: l("avec la visite guidée", "with the guided tour") },
      ],
    },
    {
      id: "vie-ligne",
      title: l("La vie d'une ligne", "The life of a line"),
      blocks: [
        { type: "lead", text: l("Une ligne naît d'un communiqué, vit une fenêtre de souscription, puis continue jusqu'à son échéance. À chaque étape, l'application dit qui agit et garde une version.", "A line is born from a notice, lives through a subscription window, then continues to maturity. At every step the app says who acts and keeps a version.") },
        {
          type: "flow",
          steps: [l("Communiqué reçu", "Notice received"), l("À valider : extraction + contrôles", "To validate: extraction + checks"), l("Publiée sur Guichet", "Published"), l("Intentions des clients", "Client intentions"), l("Bordereau au SVT", "Slip to the primary dealer"), l("Résultats saisis", "Results entered"), l("Règlement", "Settlement"), l("Vie du titre : coupons, cotation, rachat", "Life of the security: coupons, prices, buyback")],
        },
        {
          type: "table",
          head: [l("Étape", "Step"), l("Qui", "Who"), l("Ce qui se passe", "What happens")],
          rows: [
            [l("Communiqué reçu", "Notice received"), l("Trésor, BVMAC, émetteur → desk", "Treasury, BVMAC, issuer → desk"), l("PDF ou photo transmis par courrier à l'adresse de réception, arrivé par WhatsApp d'un téléphone de l'équipe, ou déposé à la main.", "PDF or photo forwarded by mail to the receiving address, arrived by WhatsApp from a staff phone, or uploaded by hand.")],
            [l("À valider", "To validate"), l("Robot puis opérateur", "Robot then operator"), l("Le texte est extrait automatiquement (dates, coupon, nominal, heure limite) ; l'opérateur vérifie la liste de contrôle, fixe le prix et publie sur le Guichet : la publication ne part ni par WhatsApp ni par e-mail. Une ligne se crée aussi depuis un classeur Excel (« Charger un classeur Excel », modèle téléchargé au Desk, listes du jour) : le nom du pays, l'émetteur du Trésor, le titre de la fiche, le nominal d'usage et le dernier coupon se déduisent, et rien n'est écrit avant l'aperçu.", "The text is extracted automatically (dates, coupon, par, deadline); the operator checks the list, sets the price and publishes on the Guichet: publication goes out neither by WhatsApp nor by e-mail. A line can also be created from an Excel workbook (“Load an Excel workbook”, template downloaded from the Desk, today's lists): the country name, the Treasury issuer, the line title, the usual par value and the last coupon are deduced, and nothing is written before the preview.")],
            [l("Publiée", "Published"), l("Opérateur (responsable si hors fenêtre)", "Operator (manager if outside the window)"), l("Version 1 de la ligne ; clients notifiés par WhatsApp, e-mail, notification. Chaque modification crée une version suivante, restaurable.", "Version 1 of the line; clients notified by WhatsApp, e-mail, push. Every change creates a next, restorable version.")],
            [l("Intentions", "Intentions"), l("Clients", "Clients"), l("Appétit, prise ferme, cession, information ou rappel, avec montant et coordonnées (chapitre suivant).", "Interest, firm order, sale, information or call-back, with amount and contact details (next chapter).")],
            [l("Bordereau au SVT", "Slip to the primary dealer"), l("Opérateur", "Operator"), l("Les intentions confirmées sont regroupées dans un bordereau de soumission (PDF) transmis à la banque agréée avant l'heure limite.", "Confirmed intentions are grouped in a submission slip (PDF) sent to the approved bank before the deadline.")],
            [l("Résultats", "Results"), l("Opérateur", "Operator"), l("Prix servi, pourcentage servi par client ; avis d'allocation ou de non-allocation générés et envoyés.", "Price served, allocation per client; allocation or non-allocation notices generated and sent.")],
            [l("Règlement", "Settlement"), l("Client + desk", "Client + desk"), l("Appel de fonds (PDF avec les coordonnées de règlement), confirmation du règlement-livraison ; la position apparaît au tableau de bord.", "Call for funds (PDF with settlement details), settlement-delivery confirmed; the position appears on the dashboard.")],
            [l("Vie du titre", "Life of the security"), l("Automatique + desk", "Automatic + desk"), l("Avis de coupon J-3 et J, cours du bulletin BVMAC chaque soir, rachat par l'émetteur, relevé de position.", "Coupon notices D-3 and D, nightly BVMAC prices, buyback by the issuer, position statement.")],
          ],
        },
        { type: "p", text: l("Les types de lignes : OTA (obligation du Trésor, coupon annuel), BTA (bon du Trésor à intérêts précomptés), APE (emprunt obligataire ouvert au public), action (introduction en bourse), rachat (l'émetteur reprend ses titres), marché (obligations et actions déjà cotées), fonds (parts d'OPCVM). Le desk peut créer d'autres types dans le référentiel sans toucher au code.", "Line types: OTA (Treasury bond, annual coupon), BTA (discounted Treasury bill), APE (public bond issue), share (IPO), buyback (the issuer takes back its securities), market (bonds and shares already listed), fund (fund units). The desk can create other types in the reference data without touching the code.") },
      ],
    },
    {
      id: "intention",
      title: l("Une intention n'est pas un ordre", "An intention is not an order"),
      blocks: [
        { type: "lead", text: l("Le client dit ce qu'il veut ; rien n'est engagé tant qu'un conseiller n'a pas confirmé avec lui. Chaque intention porte une référence, un état, et laisse des documents.", "The client says what they want; nothing is committed until an adviser has confirmed with them. Every intention carries a reference, a state, and leaves documents.") },
        {
          type: "table",
          head: [l("Type", "Type"), l("Sens", "Meaning"), l("Référence", "Reference")],
          rows: [
            [l("Appétit", "Interest"), l("« Je serais intéressé pour environ tel montant » ; sans engagement, rappel du conseiller.", "\"I would be interested for roughly this amount\"; no commitment, adviser calls back."), l("AP-", "AP-")],
            [l("Prise ferme", "Firm order"), l("« Je souscris ce montant » ; signée tout de suite avec le code du compte, le bulletin d'ordre signé part sur WhatsApp et par e-mail.", "\"I subscribe this amount\"; signed right away with the account code, the signed order form is sent on WhatsApp and by e-mail."), l("PF-", "PF-")],
            [l("Cession", "Sale"), l("Sur un rachat ou le marché : « je vends tant de titres ».", "On a buyback or the market: \"I sell this many securities\"."), l("CS-", "CS-")],
            [l("Achat / Vente", "Buy / Sell"), l("Marché secondaire, avec ou sans prix limite.", "Secondary market, with or without a limit price."), l("OA- / OV-", "OA- / OV-")],
            [l("Souscription / Rachat de fonds", "Fund subscription / redemption"), l("Parts d'OPCVM à la prochaine valeur liquidative.", "Fund units at the next NAV."), l("SO- / RA-", "SO- / RA-")],
            [l("Information / Rappel", "Information / Call-back"), l("Une question, ou « rappelez-moi ».", "A question, or \"call me back\"."), l("IN- / RP-", "IN- / RP-")],
          ],
        },
        { type: "flow", steps: [l("Reçue", "Received"), l("Confirmée (appel du conseiller)", "Confirmed (adviser's call)"), l("Transmise (bordereau SVT)", "Transmitted (SVT slip)"), l("Servie / non servie (résultats)", "Served / not served (results)"), l("Réglée", "Settled")] },
        { type: "note", kind: "rule", text: l("Une intention part avec ses deux canaux prouvés. L'e-mail est prouvé par la connexion ; le numéro WhatsApp par un code à six chiffres envoyé dessus et saisi dans le formulaire, une seule fois par numéro (dix minutes, cinq essais). Un invité donne son e-mail sur la fiche : le code le connecte et crée son espace. Un nouveau numéro ou une nouvelle adresse perd sa preuve. La fiche de l'intention montre ces marques au desk.", "An intention leaves with both its channels proven. The e-mail is proven by the sign-in; the WhatsApp number by a six-digit code sent to it and typed in the form, once per number (ten minutes, five tries). A guest gives their e-mail on the line's page: the code signs them in and creates their space. A new number or a new address loses its proof. The intention's page shows these marks to the desk.") },
        { type: "p", text: l("Avant d'accepter une intention, l'application vérifie ce qu'elle peut : montant au-dessus du minimum et multiple du nominal, ligne encore ouverte, titres détenus pour une cession, compte-titres à ouvrir. Chaque contrôle a un bouton « i » qui donne la règle et sa raison, la même que voit le client.", "Before accepting an intention the app checks what it can: amount above the minimum and a multiple of par, line still open, securities held for a sale, custody account to open. Every check has an \"i\" button giving the rule and its reason, the same the client sees.") },
        { type: "p", text: l("Documents produits, dans l'ordre : accusé de réception, bulletin d'ordre et appel de fonds à la confirmation, bordereau de soumission à la transmission, avis de résultat, avis de coupon et relevé pendant la vie du titre. Tous sont dans Documents côté desk et dans Portefeuille › Mes documents côté client.", "Documents produced, in order: acknowledgement, order form and call for funds at confirmation, submission slip at transmission, result notice, coupon notices and statements during the life of the security. All are under Documents on the desk side and in Portfolio › My documents on the client side.") },
        { type: "diagram", kind: "documents", caption: l("La chaîne documentaire d'un ordre, du premier accusé au relevé.", "The document chain of an order, from the first acknowledgement to the statement.") },
      ],
    },
    {
      id: "dossier",
      title: l("La vie d'un dossier client", "The life of a client file"),
      blocks: [
        { type: "lead", text: l("Ouvrir un compte prend cinq minutes sur téléphone ; rien ne bloque à la soumission. Le desk complète et décide ensuite, avec une liste de contrôle par type de client.", "Opening an account takes five minutes on a phone; nothing blocks at submission. The desk completes and decides afterwards, with a checklist per client type.") },
        { type: "flow", steps: [l("Brouillon (le client remplit)", "Draft (the client fills in)"), l("Soumis", "Submitted"), l("En revue (compléments demandés)", "Under review (more asked)"), l("Approuvé + compte-titres ouvert", "Approved + custody account opened"), l("Revue périodique", "Periodic review")] },
        {
          type: "table",
          head: [l("Type de client", "Client type"), l("Pièces attendues", "Documents expected")],
          rows: [
            [l("Personne physique", "Individual"), l("Pièce d'identité recto-verso, selfie, justificatif de domicile, RIB, attestation NIU ; questionnaire investisseur ; consentements.", "ID front and back, selfie, proof of address, bank details, tax identifier; investor questionnaire; consents.")],
            [l("Entreprise, institution", "Company, institution"), l("Extrait RCCM, statuts, pouvoirs des signataires, bénéficiaires effectifs, RIB.", "Trade register extract, articles, signatories' powers, beneficial owners, bank details.")],
            [l("Groupement", "Group"), l("Récépissé ou acte constitutif, PV désignant les mandataires et la règle de décision, liste des membres, matrice des signataires ; au-delà de 25 M FCFA, association déclarée.", "Receipt or founding deed, minutes appointing proxies and the decision rule, list of members, signatory matrix; above 25 M FCFA, a registered association.")],
          ],
        },
        { type: "p", text: l("Ce qui bloque quoi : un client peut déclarer une intention avec un dossier soumis ; l'approbation du dossier (et l'attestation sanctions / PPE) est exigée avant qu'un ordre soit transmis ; le compte-titres nominatif chez le SVT est ouvert à l'approbation.", "What blocks what: a client may declare an intention with a submitted file; the file's approval (and the sanctions / PEP attestation) is required before an order is transmitted; the nominative custody account at the primary dealer is opened at approval.") },
        { type: "note", kind: "rule", text: l("Seule l'approbation exige l'attestation manuelle sanctions / PPE par un membre du desk, même avec le pré-contrôle automatique.", "Only approval requires the manual sanctions / PEP attestation by a desk member, even with the automatic pre-screen.") },
      ],
    },
    {
      id: "canaux",
      title: l("Les canaux", "The channels"),
      blocks: [
        { type: "lead", text: l("WhatsApp est le canal principal des clients ; l'e-mail double chaque envoi ; la notification du navigateur prévient ceux qui l'ont acceptée. Tout ce qui entre est gardé dans une boîte de réception.", "WhatsApp is the clients' main channel; e-mail doubles every send; the browser notification alerts those who accepted it. Everything that comes in is kept in an inbox.") },
        {
          type: "table",
          head: [l("Canal", "Channel"), l("Sortant", "Outbound"), l("Entrant", "Inbound")],
          rows: [
            [l("WhatsApp (numéro de la société)", "WhatsApp (the company's number)"), l("Modèles approuvés pour les offres et mises à jour, documents PDF, réponses libres dans les 24 h.", "Approved templates for offers and updates, PDF documents, free-form replies within 24 h."), l("Questions des clients → robot ou conseiller ; photos et PDF d'un téléphone de l'équipe → À valider ; liens de l'équipe → Actualités ; STOP / START gèrent l'accord.", "Client questions → robot or adviser; photos and PDFs from a staff phone → To validate; staff links → News; STOP / START manage consent.")],
            [l("E-mail", "E-mail"), l("Codes de connexion, avis, documents, point du matin, résumé des actualités.", "Sign-in codes, notices, documents, morning digest, news digest."), l("L'adresse de réception porte les communiqués et les liens que l'équipe lui transmet. La conversation avec un client, elle, vit dans l'application.", "The receiving address carries the notices and links the team forwards to it. A conversation with a client lives in the application instead.")],
            [l("Notification (web push)", "Browser notification"), l("Lignes suivies, opportunités.", "Followed lines, opportunities."), l("—", "—")],
          ],
        },
        { type: "p", text: l("Depuis Messages, « Répondre avec la ligne » joint la fiche à la réponse ; sur WhatsApp, le lien est signé pour ce numéro pendant trente jours : le client qui l'ouvre depuis son téléphone a son numéro reconnu, et son intention ne lui demande plus que le code e-mail. C'est l'entrée sans compte d'un client qui a d'abord écrit sur WhatsApp.", "From Messages, \"Answer with the line\" attaches the line's page to the reply; on WhatsApp the link is signed for that number for thirty days: the client who opens it from their phone has their number recognised, and their intention only asks for the e-mail code. It is the account-less way in for a client who wrote on WhatsApp first.") },
        { type: "p", text: l("Le robot WhatsApp répond aux questions simples à partir des lignes publiées, du glossaire et des intentions du client. Il ne conseille jamais, ne promet jamais une allocation, ne parle jamais d'un autre client ; une prise ferme, une cession ou une réclamation passent toujours par un conseiller, qu'il prévient.", "The WhatsApp robot answers simple questions from the published lines, the glossary and the client's own intentions. It never advises, never promises an allocation, never speaks about another client; a firm order, a sale or a complaint always go to an adviser, whom it alerts.") },
      ],
    },
    {
      id: "automatique",
      title: l("Automatique ou humain", "Automatic or human"),
      blocks: [
        { type: "lead", text: l("L'application fait seule ce qui est répétitif et vérifiable ; une personne décide tout ce qui engage un client ou un chiffre publié.", "The app does alone what is repetitive and checkable; a person decides everything that commits a client or a published figure.") },
        {
          type: "table",
          head: [l("Tourne seul", "Runs alone"), l("Quand", "When"), l("Demande toujours une personne", "Always needs a person")],
          rows: [
            [l("Ingestion du bulletin BVMAC (cours, VL)", "BVMAC bulletin ingestion (prices, NAVs)"), l("18 h 30, lundi–vendredi", "6:30 pm, Monday–Friday"), l("Fixer le prix d'une ligne, la publier", "Setting a line's price, publishing it")],
            [l("Avis de coupon J-3 et J", "Coupon notices D-3 and D"), l("7 h", "7 am"), l("Confirmer une intention avec le client", "Confirming an intention with the client")],
            [l("Point du matin au desk, suivi des lignes suivies", "Morning digest, followed-line alerts"), l("7 h 15, 6 h 30", "7:15 am, 6:30 am"), l("Transmettre un ordre, saisir un résultat", "Transmitting an order, entering a result")],
            [l("Collecte des documents des sociétés cotées", "Listed companies' documents collection"), l("Lundi 6 h", "Monday 6 am"), l("Approuver un dossier client, attester sanctions / PPE", "Approving a client file, attesting sanctions / PEP")],
            [l("Veille des actualités, vérification des liens", "News watch, link check"), l("4 h", "4 am"), l("Publier une actualité et ses deux lignes", "Publishing a news item and its two lines")],
            [l("Résumé des actualités aux clients", "News digest to clients"), l("Vendredi 16 h", "Friday 4 pm"), l("Répondre à une réclamation", "Answering a complaint")],
            [l("Extraction d'un communiqué, réponse du robot", "Notice extraction, robot's reply"), l("À la réception", "On receipt"), l("Changer un rôle, approuver hors fenêtre", "Changing a role, approving outside the window")],
          ],
        },
        { type: "p", text: l("La page Santé du desk dit chaque matin si tout a tourné : dernier bulletin, ingestions à vérifier, VL en retard, messages sans réponse, liens morts, lignes sans prix.", "The desk's Health page says every morning whether everything ran: last bulletin, ingestions to check, late NAVs, unanswered messages, dead links, lines without a price.") },
      ],
    },
    {
      id: "jamais",
      title: l("Ce que Guichet ne fait jamais", "What Guichet never does"),
      blocks: [
        {
          type: "list",
          items: [
            l("Il n'exécute pas d'ordre et ne touche pas à l'argent : le règlement se fait par virement au SVT, sur appel de fonds.", "It executes no order and touches no money: settlement is a transfer to the primary dealer, on a call for funds."),
            l("Il ne conseille pas : chaque chiffre est expliqué, jamais recommandé ; les mots « achetez », « garanti », « à ne pas manquer » sont refusés à la publication.", "It does not advise: every figure is explained, never recommended; the words \"buy\", \"guaranteed\", \"not to be missed\" are refused at publication."),
            l("Il affiche les frais que vous couvrez, sous le seul mot « Frais » : dans « Ce que vous payez » et sur votre ordre, sans dire qui les perçoit ; le conseiller les confirme à la confirmation.", "It shows the fees you cover, under the single word \"Fees\": in \"What you pay\" and on your order, without saying who receives them; the adviser confirms them at confirmation."),
            l("Il ne publie pas un chiffre non validé : tout communiqué passe par À valider et sa liste de contrôle.", "It publishes no unvalidated figure: every notice goes through To validate and its checklist."),
            l("Il n'efface rien : lignes retirées, versions, intentions, dossiers et décisions restent dans le journal, chaînés et horodatés.", "It deletes nothing: withdrawn lines, versions, intentions, files and decisions stay in the log, chained and time-stamped."),
            l("Il ne reproduit pas les articles : les actualités renvoient à l'original.", "It reproduces no article: news items link to the original."),
          ],
        },
      ],
    },
    {
      id: "mots",
      title: l("Les mots à connaître", "Words to know"),
      blocks: [
        {
          type: "table",
          head: [l("Mot", "Word"), l("En clair", "Plainly")],
          rows: [
            [l("Ligne", "Line"), l("Une occasion de placement identifiée par un ISIN : un emprunt, une action, un fonds.", "An investment opportunity identified by an ISIN: a bond issue, a share, a fund.")],
            [l("Intention", "Intention"), l("Ce que le client dit vouloir faire ; devient un ordre quand un conseiller la confirme.", "What the client says they want to do; becomes an order when an adviser confirms it.")],
            [l("SVT", "Primary dealer"), l("La banque agréée qui dépose nos ordres à l'adjudication du Trésor.", "The approved bank that files our orders at the Treasury auction.")],
            [l("Adjudication", "Auction"), l("La vente des titres du Trésor aux offres les mieux-disantes ; un ordre peut être servi en partie ou pas du tout.", "The sale of Treasury securities to the best bids; an order may be served in part or not at all.")],
            [l("Rendement actuariel", "Yield to maturity"), l("Ce que rapporte réellement un titre acheté à ce prix et gardé jusqu'au bout, coupon couru compris.", "What a security really earns, bought at this price and held to the end, accrued interest included.")],
            [l("Valeur liquidative (VL)", "Net asset value (NAV)"), l("Le prix d'une part de fonds ; on souscrit à la prochaine, pas à celle affichée.", "The price of a fund unit; you subscribe at the next one, not the one shown.")],
            [l("KYC", "KYC"), l("Le dossier d'ouverture de compte : identité, origine des fonds, profil, consentements.", "The account-opening file: identity, source of funds, profile, consents.")],
            [l("Fenêtre déléguée", "Delegated window"), l("Ce qu'un opérateur peut publier seul ; au-delà, un responsable approuve.", "What an operator may publish alone; beyond it, a manager approves.")],
            [l("Référentiel", "Reference data"), l("Les données que le desk maintient sans code : types de produits, échéanciers, glossaire, sociétés.", "Data the desk maintains without code: product types, schedules, glossary, companies.")],
            [l("Journal", "Audit log"), l("La piste d'audit : qui a fait quoi, avant / après, chaînée.", "The audit trail: who did what, before / after, chained.")],
            [l("Santé", "Health"), l("La page qui dit si les tâches automatiques ont tourné.", "The page that says whether the automatic tasks ran.")],
            [l("Bordereau", "Slip"), l("Le PDF de soumission groupée envoyé au SVT, avec une annexe par client.", "The grouped submission PDF sent to the primary dealer, with an annex per client.")],
          ],
        },
      ],
    },
  ],
};
