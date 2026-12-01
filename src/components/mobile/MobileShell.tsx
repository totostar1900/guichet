"use client";

import { useT } from "@/i18n/client";
import Link from "next/link";
import { tic } from "@/lib/ui/haptique";
import { BulleDesStatuts } from "@/components/statuts/Statuts";
import { BalayageDesMenus } from "./BalayageDesMenus";
import { Mouvement } from "@/components/mouvement/Mouvement";
import { sensEntre } from "@/lib/nav-ruban";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { estRacine } from "@/lib/nav-profondeur";
import { BarreDuCompte } from "./BarreDuCompte";
import { BarreDuHaut } from "./BarreDuHaut";
import { MarketFab } from "./MarketFab";
import { BoutonPlus } from "./BoutonPlus";
import { reculer } from "./retour";
import { parentDe } from "@/lib/nav-parent";
import { majPile, precedentDe } from "@/lib/nav-pile";
import { retourEtape } from "./retourEtape";
import type { Attente } from "@/lib/domain/services";
import styles from "./MobileShell.module.css";
import { accentDe, familleDe } from "@/lib/famille";
import { isAideSection, isEspaceSection, isInstrumentsSection, isMarcheSection, isPlaceSection, isTraderSection, listForFiche } from "@/lib/nav-section";

/**
 * The phone shell (≤ 760 px): a top bar with a real « back » and the page
 * title, and a bottom tab bar with the four destinations. Desktop keeps the
 * site header; both are rendered, CSS shows one. The back arrow returns to
 * the list the reader came from, same filters, same scroll, using the
 * browser history when it is ours, or the last list URL we remembered.
 */
export const LAST_LIST_KEY = "guichet:lastList";

// LA FLÈCHE DE RETOUR PARAÎT SUR TOUTES LES PAGES, SAUF L'ACCUEIL ET LA CONNEXION (5 novembre 2026). Elle ne paraissait pas sur les sièges du
// dock (Titres, Fonds, Marché, Aide…) et paraissait sur les autres : « la barre du haut n'a pas toujours le retour ». Sur un siège, « reculer »
// revient à la page d'où l'on vient quand elle est de chez nous, et sinon au repli du siège (voir « retour.ts »).
const SANS_FLECHE = ["/connexion"];

/**
 * `feuille` : le siège ouvre sa liste au lieu de sauter sur une page.
 *
 * Trois sièges sur cinq en portent une, et c'est la même règle que la bande de
 * l'écran large : un siège qui est à la fois un lien et un bouton demande au
 * pouce de viser, et le pouce vise mal. L'ancienne racine devient le premier
 * élément de la liste, nommée, plutôt que de disparaître.
 */
type Tab = { href: string; label: string; icon: React.ReactNode; match: (p: string) => boolean; badge?: number};

/** Les trois listes, lues de la même table que la bande de l'écran large. */
/* L'en-tête ne porte plus que le nom du siège : la phrase qui le suivait
   redisait ce que les tuiles montrent, et volait une ligne en tête de feuille. */

const I = {
  /* Un point d'interrogation dans un cercle : on demande, ou l'on cherche. */
  aide: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.3a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.7-.9 1.3v.5" />
      <path d="M12 17h.01" />
    </svg>
  ),
  /* LE MARCHÉ : un bâtiment de Bourse, fronton et colonnes (10 novembre 2026, planche « Les icônes du menu du bas », 1B). Les trois traits qu'il portait dessinaient un menu « hamburger », voisin de celui de l'en-tête. */
  bourse: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9l9-5 9 5" />
      <path d="M3 9h18" />
      <path d="M5.5 9v9M9.5 9v9M14.5 9v9M18.5 9v9" />
      <path d="M3 20h18" />
    </svg>
  ),
  /* LA PLACE DE MARCHÉ : deux flèches qui s'échangent, l'une vers la droite, l'autre vers la gauche (28 novembre 2026). */
  echange: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8h14" />
      <path d="M14.5 4.5L18 8l-3.5 3.5" />
      <path d="M20 16H6" />
      <path d="M9.5 12.5L6 16l3.5 3.5" />
    </svg>
  ),
  /* L'ACCUEIL : une maison simple, sans porte (10 novembre 2026) : un toit et quatre murs. */
  maison: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11l8-7 8 7v9H4z" />
    </svg>
  ),
  // Investir : une courbe qui monte vers une flèche, donc le geste et non l'objet.
  trader: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 17l5-6 4 4 6-9" />
      <path d="M14 6h6v6" />
    </svg>
  ),
  fonds: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 17l5-6 4 4 4-7 5 5" />
      <path d="M3 21h18" />
    </svg>
  ),
  moi: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
    </svg>
  ),
  apprendre: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4z" />
      <path d="M20 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z" />
    </svg>
  ),
  actualites: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2z" />
      <path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h6M7 13h6M7 17h4" />
    </svg>
  ),
  desk: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M8 15h4" />
    </svg>
  ),
};

function fallbackFor(path: string): string {
  if (path.startsWith("/offres")) {
    try {
      const last = sessionStorage.getItem(LAST_LIST_KEY);
      if (last) return last;
    } catch {
      // storage unavailable
    }
    return listForFiche(path);
  }
  if (path.startsWith("/fonds")) return "/fonds";
  if (path.startsWith("/societes") || path.startsWith("/emetteurs")) return "/societes";
  if (path.startsWith("/desk")) return "/desk";
  if (path.startsWith("/actualites")) return "/actualites";
  if (path.startsWith("/moi") || path.startsWith("/ouvrir-un-compte")) return "/moi";
  if (path.startsWith("/info") || path.startsWith("/comparer")) return "/info";
  return "/";
}

/**
 * LA PASTILLE VOYAGE D'UNE ICÔNE À L'AUTRE (1er décembre 2026, planche « Balayage en boucle et pastille qui glisse », 2A : « on veut le voir glisser d'une icône à l'autre, de la première à la quatrième, visuellement, comme un highlight qui se balade »).
 * Avant : un fond derrière l'icône active, qui s'éteignait ici et reparaissait là. Maintenant : UN seul élément, posé sous les sièges, qui se déplace du siège quitté au siège atteint, en passant sous les icônes intermédiaires (0,3 s, au plus 0,45 s : la durée croît un peu
 * avec la distance). D'Aide à Accueil, par la boucle, elle traverse toute la barre en sens inverse. Sous « réduire les animations », elle saute sans trajet. Sa couleur est celle de l'icône active (donc l'accent de la famille). La vue « nouvelle » de la barre est l'image vivante
 * de l'élément (voir « globals.css ») : le trajet se voit pendant la transition de page.
 */
function PastilleDeLaBarre({ cle }: { cle: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const precedent = useRef<number | null>(null);
  const anim = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const nav = el?.parentElement;
    if (!el || !nav) return;
    const poser = (animer: boolean) => {
      const actif = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      const icone = actif?.querySelector<HTMLElement>("[data-icone-du-siege]");
      if (!actif || !icone) {
        el.style.opacity = "0";
        precedent.current = null;
        return;
      }
      const n = nav.getBoundingClientRect();
      const r = icone.getBoundingClientRect();
      const x = Math.round(r.left - n.left + r.width / 2 - el.offsetWidth / 2);
      el.style.top = `${Math.round(r.top - n.top + r.height / 2 - el.offsetHeight / 2)}px`;
      el.style.setProperty("--pastille", getComputedStyle(actif).color);
      const avant = precedent.current;
      precedent.current = x;
      anim.current?.cancel();
      el.style.opacity = "1";
      if (!animer || avant == null || avant === x || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.style.transform = `translateX(${x}px)`;
        return;
      }
      const sieges = Math.abs(x - avant) / Math.max(1, r.width + 24);
      const ms = Math.min(450, Math.round(260 + sieges * 45));
      el.style.transform = `translateX(${x}px)`;
      anim.current = el.animate([{ transform: `translateX(${avant}px)` }, { transform: `translateX(${x}px)` }], { duration: ms, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    };
    poser(true);
    const surTaille = () => poser(false);
    window.addEventListener("resize", surTaille);
    return () => {
      window.removeEventListener("resize", surTaille);
      anim.current?.cancel();
    };
  }, [cle]);
  return <span ref={ref} className={styles.pastille} aria-hidden="true" />;
}

export function MobileShell({ signedIn, name, desk, deskHost = false, attentes = [], echeances = 0, favoris = false, place = false, titres = false, menu }: { signedIn: boolean; name?: string; desk: boolean; /** the desk's own host: no client tab bar */ deskHost?: boolean; /** Ce qui attend le client, pour la pastille de la barre : voir BarreProps. */ attentes?: Attente[]; /** Les lignes qui ferment sous sept jours : le nombre de l'horloge. */ echeances?: number; /** Le client a un favori : l'étoile paraît. */ favoris?: boolean; /** La place de marché est ouverte à ce client : sa sixième icône paraît dans la barre du bas. */ place?: boolean; /** Le client peut investir : le « + » propose souscrire, acheter, répondre à une adjudication. */ titres?: boolean; menu?: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  /* LES RACINES N'ONT PAS DE FLÈCHE ET GARDENT LES DEUX BARRES (10 novembre 2026, option A) : sept entrées (nav-profondeur). Dans une page, la barre du bas glisse hors de l'écran, la flèche apparaît, et la barre du haut porte les boutons de la page. */
  const racine = estRacine(path);
  const isRoot = racine || SANS_FLECHE.includes(path);
  /* La profondeur est posée sur <html> avant la première image du nouvel écran : les feuilles de style (dock, variable de hauteur) la lisent dans « data-profondeur ». */
  useLayoutEffect(() => {
    document.documentElement.dataset.profondeur = racine ? "racine" : "page";
  }, [racine]);
  /* La famille de la page (l'accent bleu du Marché), posée de la même façon et suivie à chaque navigation. */
  useLayoutEffect(() => {
    const f = familleDe(path);
    if (f) {
      document.documentElement.dataset.famille = f;
      document.documentElement.dataset.accent = accentDe(f);
    } else {
      delete document.documentElement.dataset.famille;
      delete document.documentElement.dataset.accent;
    }
  }, [path]);

  /**
   * LA BARRE DIT OÙ L'ON EST, ET NE DIT JAMAIS LE NOM DE LA PAGE.
   *
   * Elle cédait le nom au `h1` tant qu'il était à l'écran et le reprenait dès
   * qu'il passait dessous : tantôt un titre, tantôt rien. Décidé le 31 octobre
   * 2026, sur maquette : elle porte le LIEU — le siège, et la rubrique quand il
   * y en a une — à toute hauteur de défilement, de la même façon sur toutes les
   * pages. Le titre reste dans la page, une seule fois. Le nom lu dans
   * l'onglet ne sert plus qu'à ranger une page en favori (« BarreDuHaut »).
   */
  // Did this tab see another of our pages before this one? Then the browser history is ours.
  useEffect(() => {
    try {
      /* LA PILE DES PAGES VUES (audit « Mon argent », 10 novembre 2026) : voir « nav-pile ». « cameFrom » est la page d'avant dans cette pile, et elle recule avec l'historique. */
      const pile: string[] = JSON.parse(sessionStorage.getItem("guichet:pile") ?? "[]");
      const remplace = sessionStorage.getItem("guichet:remplace") === "1";
      sessionStorage.removeItem("guichet:remplace");
      const suite = majPile(pile, path, remplace);
      sessionStorage.setItem("guichet:pile", JSON.stringify(suite));
      const avant = precedentDe(suite);
      if (avant) sessionStorage.setItem("guichet:cameFrom", avant);
      else sessionStorage.removeItem("guichet:cameFrom");
      sessionStorage.setItem("guichet:here", path);
    } catch {
      // storage unavailable
    }
  }, [path]);

  /* Le repli d'un siège est parfois lui-même (« /fonds » → « /fonds ») : reculer n'irait nulle part, on retombe alors sur l'accueil. */
  const back = () => {
    /* LES PAGES DE L'ACTIVITÉ REMONTENT D'UN CRAN DE L'ARBRE (10 novembre 2026) : voir « nav-parent ». */
    let venuDe: string | null = null;
    try {
      venuDe = sessionStorage.getItem("guichet:cameFrom");
    } catch {
      // storage unavailable
    }
    /* Une page à étapes (« ?etape=2 ») : la flèche revient à l'étape d'avant, dans l'historique. */
    if (new URLSearchParams(window.location.search).get("etape")) {
      router.back();
      return;
    }
    const parent = parentDe(path, venuDe);
    if (parent) {
      retourEtape(router, parent);
      return;
    }
    const repli = fallbackFor(path);
    reculer(router, repli === path ? "/" : repli);
  };

  const t = useT();
  /**
   * Quatre destinations, et c'est la même règle que la bande de l'écran large.
   *
   * Le dock en portait cinq, rangés par instrument. Un client se connecte pour
   * voir ce qu'il a et pour traiter : la racine porte le premier, Trade le
   * second, Marché ce qui se lit, Aide ce qui se demande. Titres, Fonds et
   * Adjudications tiennent sous Trade, en onglets de section, et gardent
   * chacun leur page.
   *
   * QUATRE PLUTÔT QUE CINQ, parce que le cinquième nommait deux fois le même
   * sujet. Un dock à quatre laisse aussi respirer les libellés : à 390 px,
   * cinq sièges donnent 78 px chacun, et « Instruments » n'y tenait qu'en
   * coupant.
   */
  const tabs: Tab[] = [
    /* ACCUEIL, ET NON PLUS PORTEFEUILLE. Le siège menait à « /portefeuille »,
       un sommaire dont la première rubrique était la racine : un palier pour
       arriver là d'où l'on venait. Le dock mène maintenant à la racine, qui
       porte ce qui attend, la provision, les lignes et les chemins. Le mot
       change avec la destination : « Accueil » dit une page d'arrivée,
       « Portefeuille » disait un contenu — et le contenu n'est plus tout ce
       qu'elle porte. */
    { href: "/", label: t("Accueil"), icon: I.maison, match: isEspaceSection },
    /* TRADE A ABSORBÉ INSTRUMENTS. Les deux sièges répondaient au même sujet
       par deux axes : l'intention et l'objet. Les cinq services de « Placer »
       menaient déjà aux trois familles, donc le second siège nommait une
       seconde fois ce que le premier menait. Un siège de moins, et la
       quatrième place du dock libérée. */
    { href: "/activite", label: t("Activité"), icon: I.moi, match: isTraderSection },
    /* « INVESTIR » EST L'ENTRÉE DES LIGNES EN UN TOUCHER (10 novembre 2026) : Titres, Fonds et Adjudications. Trade garde sa page et ses services, et ne s'allume plus sur les listes ni sur les fiches. Le siège ouvre « /titres », dont les trois tuiles du haut mènent aux deux autres familles. */
    { href: "/titres", label: t("Investir"), icon: I.trader, match: isInstrumentsSection },
    /* LA PLACE EST AVANT LE MARCHÉ (1er décembre 2026, le client : « échanger l'emplacement des pages Marché et Place »). Avant : LA SIXIÈME ENTRÉE, À PLAT (28 novembre 2026, le client : « le marché secondaire aura son menu à plat, une sixième icône dans le menu de bas »). Elle ne paraît que si la place est ouverte à ce client : l'interrupteur `PLACE_DE_MARCHE` et un dossier qui peut investir. */
    ...(place ? [{ href: "/place", label: t("Place"), icon: I.echange, match: isPlaceSection }] : []),
    { href: "/marche", label: t("Marché"), icon: I.bourse, match: isMarcheSection },
    /* LE CINQUIÈME SIÈGE : DEMANDER, ET TROUVER SOI-MÊME. Quatre onglets
       menaient à ce qu'on possède, ce qu'on achète, ce qu'on fait et ce
       qu'on lit du marché ; aucun à la maison elle-même. Le conseiller et
       le guide vivaient au bas de « Trade », où l'on ne tombait dessus
       qu'en descendant une page venue pour autre chose.
       « Aide » plutôt qu'« Apprendre » ou « Contact » : le siège couvre
       deux gestes de nature différente — poser une question à quelqu'un, et
       chercher la réponse tout seul — et c'est le mot le plus court qui les
       couvre tous les deux. C'est déjà le nom du groupe au rail de l'écran
       large, et deux surfaces qui nomment la même chose doivent la nommer
       pareil. */
    { href: "/aide", label: t("Aide"), icon: I.aide, match: isAideSection },
    /* « À DÉCIDER » A QUITTÉ LE DOCK le 2 octobre 2026. Un onglet qui porte ce
       nom demande d'aller voir s'il y a quelque chose, et il est vide neuf jours
       sur dix : un onglet vide neuf jours sur dix est un onglet qu'on cesse
       d'ouvrir. La bande en tête du portefeuille le dit sans qu'on y aille, et
       le nombre se lit au passage. Le siège libéré revient à Instruments. */
  ];

  return (
    <>
      {/* LES DEUX BARRES NE GLISSENT PAS pendant une transition de page : il
          faut un point fixe pour comprendre que c'est le CONTENU qui a bougé
          et non l'écran entier. Le nom les désigne, la feuille globale leur
          retire l'animation. */}
      <div className={styles.top} style={{ viewTransitionName: "barre-haut" }}>
        {/* LA MARQUE A QUITTÉ LA BARRE, le 24 octobre 2026.
            Elle tenait le tiers gauche de tous les sièges du dock, sur
            l'écran le plus étroit de la maison, pour dire une chose que le
            client sait déjà : chez qui il est. Il vient d'ouvrir son
            application ; il ne cherche pas le nom de sa société de bourse, il
            cherche où il en est.
            ELLE MENAIT À « / » DEPUIS « / ». Sur la racine, c'est-à-dire
            partout où elle paraissait en premier, le lien ramenait à la page
            qu'on regardait.
            ET ELLE ÉTAIT ÉCRITE EN DUR. « PURPOSE CAPITAL » en littéral, à
            côté d'un « config.ts » qui se présente comme « the one place to
            change names ». Le pied de page, lui, lit COMPANY : les deux
            auraient fini par ne plus dire la même chose.
            La maison se nomme toujours — au pied de chaque page, en tête de
            la colonne des grands écrans, et sur l'écran de connexion. Elle ne
            se nomme plus là où la place manque.
            CE QUI PREND SA PLACE N'EST RIEN, et c'est le but : la barre porte
            le nom de la PAGE, et le cède au `h1` tant qu'il est à l'écran.
            Sur la racine, où il n'y a pas de parent, la flèche de retour ne
            paraît pas : un siège du dock n'a nulle part où remonter. */}
        <button type="button" className={`${styles.back} ${isRoot ? styles.backCache : ""}`} onClick={back} aria-label={t("Retour")} tabIndex={isRoot ? -1 : 0} aria-hidden={isRoot}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        {/* PLUS DE FIL D'ARIANE NI DE NOM DE PAGE DANS LA BARRE (10 novembre 2026) : le retour, puis les boutons ; la colonne du milieu reste vide et pousse les boutons à droite. */}
        {/* LA PASTILLE DES STATUTS EST ICI, À GAUCHE DE LA BARRE (18 novembre 2026) : sur une racine, à la place que la flèche de retour laisse libre. Elle se tait pour un visiteur, pour le desk et sans ligne retenue. */}
        <div className={styles.lieu}>{!deskHost && signedIn && racine && <BulleDesStatuts />}</div>
        <div className={styles.right}>
          {/* LA LANGUE N'EST PAS ICI. Elle y est passée une matinée, le temps de
              constater que la barre tient un titre de 116 px et trois objets à
              sa droite. Elle vit en tête de la feuille « Bonjour », à côté du
              nom, et dans le « ⋮ » pour qui n'est pas entré. */}
          {desk && (
            <Link href="/desk" className={`${styles.deskLink} ${path.startsWith("/desk") ? styles.deskOn : ""}`}>
              {t("Desk")}
            </Link>
          )}
          {/* LE VISITEUR N'A PLUS SA PORTE DANS CETTE BARRE : les deux portes
              vivent en bas, dans la bande de la vitrine (PorteVitrine), à la
              place que ce dock laisse libre à qui n'est pas entré. Garder ce
              lien, c'était afficher « Se connecter » deux fois sur le même
              écran, et reprendre au titre la largeur que la barre n'a pas. */}
          {/* UN CLIENT A L'HORLOGE, L'ÉTOILE ET LE MENU ; le desk garde la barre
              du compte et son lien « Desk ». Voir BarreDuHaut. */}
          {signedIn && !desk && <BarreDuHaut attentes={attentes} echeances={echeances} favoris={favoris} />}
          {signedIn && desk && <BarreDuCompte name={name ?? "?"} desk={desk} attentes={attentes} />}
          {menu}
        </div>
      </div>

      {/* LES PAGES VOISINES DU MARCHÉ, SOUS UN BOUTON ET NON EN BANDEAU.
          Le bandeau de pastilles occupait la première bande de l'écran, celle
          où l'on cherche le titre de la page qu'on vient d'ouvrir, et n'en
          montrait que deux à la fois sur sept. Voir « MarketFab ». */}
      {!deskHost && <MarketFab />}
      {/* LE « + » : un rond flottant sur les racines, pour un client connecté (30 novembre 2026). */}
      {!deskHost && signedIn && !desk && racine && <BoutonPlus attentes={attentes} place={place} titres={titres} />}
      {/* LES PAGES OUVERTES PAR « PLUS » portent le même menu en bouton flottant (9 novembre 2026) : on passe de l'une à l'autre sans repasser par l'Accueil. */}

      {/* Le dock ne parait qu a qui est entre. Tout ce qu il porte demande une
          connexion : le montrer a un visiteur serait lui offrir quatre portes
          fermees sous le pouce. Devant la porte, la page se suffit, avec son
          menu « ⋮ » et ses propres appels a l action. */}
      {!deskHost && signedIn && (
      <nav className={styles.tabs} aria-label="Navigation principale" inert={!racine} style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)`, viewTransitionName: "barre-bas" }}>
        <PastilleDeLaBarre cle={`${path}|${tabs.length}`} />
        {tabs.map((tab) => {
          const face = (
            <>
              <span className={styles.icon} data-icone-du-siege>
                {tab.icon}
                {tab.badge ? <em>{tab.badge}</em> : null}
              </span>
              {t(tab.label)}
            </>
          );
          /* LES CINQ SIÈGES SONT DES LIENS, et plus aucun n'ouvre de tiroir.
             Trois d'entre eux ouvraient une feuille de tuiles par le bas ;
             ils mènent à leur sommaire, qui a l'adresse, le retour système
             et la place d'une phrase entière. */
          return (
            <Link key={tab.href} href={tab.href} data-dock={tab.href} replace transitionTypes={tab.match(path) ? undefined : sensEntre(path, tab.href)} onClick={() => tic()} aria-current={tab.match(path) ? "page" : undefined}>
              {face}
            </Link>
          );
        })}
      </nav>
      )}
      {!deskHost && signedIn && racine && <BalayageDesMenus avecPlace={place} />}
      {!deskHost && <Mouvement />}

      {/* LE TIROIR DE TUILES A VÉCU, le 23 octobre 2026. Les trois sièges
          ouvraient une feuille par le bas : une grille de trois mots posée
          par-dessus la page qu'on regardait. Elle coûtait déjà deux gestes —
          toucher le siège, choisir — sans rien offrir en échange : pas
          d'adresse à partager, pas de retour système, et une phrase amputée à
          trois mots parce qu'une tuile n'a pas la place.
          Chacun a son sommaire : « /portefeuille », « /instruments », et
          « /marche », qui était déjà la porte de son monde. */}
    </>
  );
}
