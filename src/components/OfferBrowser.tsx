"use client";

import { fold } from "@/lib/text";
import { useSearchCommit } from "@/lib/ui/commit-search";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Country, DisplayStatus, Offer } from "@/lib/domain/types";
import { displayStatus, FAMILIES, familyLabel, familySegment, familyShort, headlineYield, KIND_LABEL, type MarketSegment, offerFamily, SEGMENT_LABEL, tenorYears, clientStatusGroup } from "@/lib/domain/status";
import { COUNTRY_CODE, summarize, type OfferSummary } from "@/lib/domain/summary";
import { parseDate } from "@/lib/finance";
import { syntheseDesSeances } from "@/lib/domain/synthese-seances";
import { OfferCard, type CourbeDuTitre } from "./OfferCard";
import { ChoixPeriode } from "./ChoixPeriode";
import { AnimerLaPeriode, signalerUnChangementDePeriode } from "./AnimerLaPeriode";
import { estPeriodeDeLaListe, PERIODE_DE_LA_LISTE_PAR_DEFAUT, PERIODES_DE_LA_LISTE, type PeriodeDeLaListe } from "@/lib/market/periodes";
import type { LueSurPeriode } from "@/lib/market/performe";
import { TitresHead } from "./MarketToggles";
import { CoachMarks } from "./mobile/CoachMarks";
import { visiteDesTitres } from "@/lib/ui/visite-titres";
import { useDensity, useDistinction } from "./Density";
import { Affichage } from "./Affichage";
import { BackToTop } from "./BackToTop";
import { SectionChips } from "./SectionChips";
import { Drapeau } from "./Drapeau";
import { PastillesPays } from "./PastillesPays";
import { PAYS_CEMAC } from "@/lib/market/budget";
import { DureeGauge, dureeRangeLabel, dureeRangeParam, parseDureeRange } from "./DureeRange";
import { AireEpinglee } from "./market/AireEpinglee";
import { NuageTitres } from "./market/NuageTitres";
import { BandeauRepliable } from "./market/BandeauRepliable";
import { fmtPct } from "@/lib/format";
import { estMesure, MESURE_PAR_DEFAUT, type MesureNuage } from "@/lib/domain/nuage";
import { TeteGroupe, type Groupe } from "./market/TeteGroupe";
import { nomsCourts } from "@/lib/domain/nom-court";
import { Dropdown } from "./market/Dropdown";
import { compterFacettes, impossibles, type Comptes } from "@/lib/domain/facettes";
import { fenetreDeCloture, sensDeVariation, TITRE_DE_FACETTE, trancheDeTicket, VALEURS_DE_FACETTE, type CleDeFacette } from "@/lib/domain/facettes-lignes";
import { controlesOfferts, sensNaturel, triEffectif, type ControlesOfferts, type FaitsDeLigne, type SortKey } from "@/lib/domain/controles";
import { cadenceDuSuivi, SECTIONS, SECTION_LABEL, sectionDe, type Lieu, type Section, SECTION_COURT } from "@/lib/domain/sections";
import { usePhone } from "./chart-utils";
import { BlocRepliable, FoldAll, useFold } from "./Fold";
import { SuivisContext } from "@/lib/ui/suivi";
import { issuerKey, issuerZone, type IssuerZone } from "@/data/issuer-registry";
import { LineMenu } from "./mobile/LineMenu";
import { useDeskView, useLineHref } from "./DeskView";
import { Sheet } from "./mobile/Sheet";
import { LineIdentity } from "./LineIdentity";
import { famVars } from "@/lib/registry";
import { Info } from "./Info";
import { parseYieldRange, YieldDropdown, YieldGauge, yieldRangeLabel, yieldRangeParam } from "./YieldRange";
import { LAST_LIST_KEY } from "./mobile/MobileShell";
import { rememberList, useListScroll } from "./ListNav";
import type { TermKey } from "@/lib/glossary";
import styles from "./OfferBrowser.module.css";
import { useDates, useT } from "@/i18n/client";
import type { T } from "@/i18n/core";

/**
 * The Guichet listing: one toolbar of filters, three ways to read the same rows
 * (table, list, cards). Filters, sort and view live in the URL so a filtered
 * view can be shared on WhatsApp and comes back the same.
 */

const SEGMENTS: MarketSegment[] = ["primaire", "secondaire"];
const COUNTRIES = ["RCA", "Congo", "Cameroun", "Gabon", "Tchad", "Guinée éq."];
const STATUSES: [string, string][] = [
  ["selection", "Sélection du desk"],
  ["open", "Ouvertes"],
  ["quoted", "Cotées · souscription"],
  ["upcoming", "À venir"],
  ["closed", "Clôturées"],
];
/**
 * DEUX RANGEMENTS, PAS UNE CASE À COCHER. « Grouper par émetteur » cochée ou
 * non laissait croire qu'il n'y a qu'une façon de ranger et qu'on l'ajoute ;
 * sur les adjudications il y en a deux, et l'une des deux est toujours en
 * vigueur.
 */
const GROUPEMENTS: [string, string][] = [
  /* UN MOT CHACUN : le bouton répète la valeur choisie à côté de son nom, et
     « Grouper · Type de titre » prenait 187 px des 384 d'un téléphone, ce qui
     renvoyait « Tout effacer » à la ligne. « Grouper » dit déjà qu'il s'agit
     d'un rangement ; « Type » suffit à dire lequel. */
  ["type", "Type"],
  ["emetteur", "Émetteur"],
  /* « Aucun » est une valeur, pas l'absence d'une valeur : sans elle, il n'y
     avait aucun moyen d'obtenir la liste à plat, « Effacer » ramenant sur
     « Type », qui est un rangement comme les autres. */
  ["aucun", "Aucun"],
];
const TENORS: [string, string][] = [
  ["lt1", "Moins d'un an"],
  ["1-3", "1 à 3 ans"],
  ["gt3", "Plus de 3 ans"],
  ["eq", "Actions et fonds"],
];
export type { SortKey };
type Dir = "asc" | "desc";
type View = "table" | "list" | "cards";
/**
 * UN SEUL ORDRE POUR LES TROIS VUES, ET UN SEUL ENDROIT QUI LE DIT.
 *
 * Le sélecteur existe à deux endroits : la barre d'outils, qui disparaît sous
 * 760 px, et la feuille de filtres, qui est alors le seul chemin. Les deux
 * listes étaient écrites à la main, et dans l'ordre inverse l'une de l'autre :
 * « Tableau · Liste · Cartes » dans la barre, « Cartes · Liste · Tableau » dans
 * la feuille. Chacune mettait sa vue par défaut en tête, ce qui explique la
 * dérive sans l'excuser.
 *
 * Mesuré le 4 octobre 2026 : un téléphone fait 390 px debout et 844 px couché,
 * donc il TRAVERSE la bascule des 760. On tourne l'appareil, les trois boutons
 * sont dans l'autre sens, et le geste appris choisit une autre vue. La vue
 * active se marque déjà par `aria-pressed` : ni l'une ni l'autre n'avait besoin
 * de mettre sa favorite en tête.
 */
const VIEWS: View[] = ["table", "list", "cards"];
const VIEW_LABEL: Record<View, string> = { table: "Tableau", list: "Liste", cards: "Cartes" };
/* « Date de clôture » et non « clôture la plus proche » : le second nommait
   l'ordre, pas la colonne, et un ordre se renverse — « la plus proche »
   devenait faux dès qu'on inversait la flèche. « Plus récent » est parti : il
   range sur la date d'entrée au référentiel, qui ne dit rien de la ligne. */
/* LES LIBELLÉS QUI NOMMENT LA PÉRIODE (28 novembre 2026) : le filtre, le tri et la colonne de variation disent la période choisie, jamais « 3 mois » quand c'est « 1 an ». Écrits en toutes lettres : le scanner de clefs ne voit que le littéral. */
const FACETTE_DE_VARIATION: Record<PeriodeDeLaListe, string> = { "3m": "Variation sur 3 mois", "6m": "Variation sur 6 mois", "1a": "Variation sur 1 an" };
const TRI_DE_VARIATION: Record<PeriodeDeLaListe, string> = { "3m": "variation sur 3 mois", "6m": "variation sur 6 mois", "1a": "variation sur 1 an" };
const SOUS_LA_VARIATION: Record<PeriodeDeLaListe, string> = { "3m": "sur 3 mois", "6m": "sur 6 mois", "1a": "sur 1 an" };
const SORT_LABEL: Record<SortKey, string> ={ deadline: "Date de clôture", yield: "rendement", coupon: "coupon", tenor: "échéance", minimum: "ticket minimum", title: "nom", issuer: "émetteur", variation: "variation du cours" };
const ORDER: Record<DisplayStatus, number> = { closing: 0, open: 1, upcoming: 2, quoted: 2, on_request: 3, results: 4, closed: 4, live: 5, matured: 6 };

const normStatus = (s: DisplayStatus): string => clientStatusGroup(s);
const parseNum = (s: string) => Number(s.replace(/[^\d,.-]/g, "").replace(",", ".")) || 0;

/* La liste déroulante d'un filtre a déménagé dans « market/Dropdown » : la
   page des fonds voulait la même pour la périodicité des VL, et deux listes
   qui se commandent pareil doivent être le même objet. */

/* ---------- grouping ---------- */
type Row = { o: Offer; s: OfferSummary };
/** Rows in their current order, bucketed by issuer (first appearance keeps the sort). */
/** Groups follow the issuer registry: one head for a borrower's spellings, its zone (a country, or CEMAC) on the flag. */
/**
 * LES SECTIONS, DANS L'ORDRE DU LIEU, Y COMPRIS LES VIDES.
 *
 * Une section sans ligne garde son titre et son zéro : la règle de la maison
 * est que l'absence se voie. « En souscription · aucune émission ouverte » dit
 * quelque chose ; une section escamotée laisse croire qu'elle n'existe pas.
 */
function groupBySection(rows: Row[], lieu: Lieu): { section: Section; rows: Row[] }[] {
  const par = new Map<Section, Row[]>();
  for (const x of SECTIONS[lieu]) par.set(x, []);
  for (const r of rows) par.get(sectionDe(r.o))?.push(r);
  return SECTIONS[lieu].map((section) => ({ section, rows: par.get(section) ?? [] }));
}

function groupByIssuer(rows: Row[]): { issuer: string; zone: IssuerZone; countryName: string; rows: Row[] }[] {
  const out: { issuer: string; zone: IssuerZone; countryName: string; rows: Row[] }[] = [];
  const idx = new Map<string, number>();
  for (const r of rows) {
    const k = issuerKey(r.o);
    if (!idx.has(k)) {
      idx.set(k, out.length);
      const zone = issuerZone(r.o);
      out.push({ issuer: k, zone, countryName: zone === "CEMAC" ? "Institution de la CEMAC" : r.o.countryName, rows: [] });
    }
    out[idx.get(k)!].rows.push(r);
  }
  return out;
}
/**
 * Le titre d'une section, collant pendant le défilement.
 *
 * Il remplace la pastille qu'on aurait mise à gauche de chaque carte, et il
 * fait mieux : une pastille dit le pays, un titre dit à qui on prête. C'est
 * une vraie `<section>` avec son `<h2>`, donc un lecteur d'écran les énumère
 * et saute de l'une à l'autre avec ses propres commandes.
 */
function SectionHead({ section, n }: { section: Section; n: number }) {
  const t = useT();
  return (
    <div className={styles.secHead}>
      {/* LA PHRASE SOUS LE TITRE EST PARTIE. Elle disait la règle
          d'appartenance de la section — « Emprunts des six États de la zone,
          cotés en continu » — et elle la disait à chaque passage, sur un
          écran qu'on parcourt pour comparer des lignes. Le titre suffit à
          celui qui descend ; celui qui veut la règle la trouve au Guide. */}
      <h2 id={`sec-${section}`}>{t(SECTION_LABEL[section])}</h2>
      {n === 0 && <span className={styles.secN}>{t("aucune ligne")}</span>}
    </div>
  );
}

/** The slug the fold state of an issuer's group is kept under. */
const groupId = (issuer: string) => issuer.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** An issuer's head: flag, name, count; it folds its lines on a tap (the state stays on the device, « Tout replier » folds them all). */
function GroupHead({ g, colSpan }: { g: ReturnType<typeof groupByIssuer>[number]; colSpan?: number }) {
  const { open, toggle } = useFold("titres", groupId(g.issuer));
  const fams = [...new Set(g.rows.map((r) => r.s.kind))];
  const inner = (
    <>
      <span className={`cc ${g.zone === "CEMAC" ? "cemac" : ""}`} title={g.countryName}>
        {g.zone === "CEMAC" ? "CEMAC" : (<><Drapeau pays={g.zone} largeur={19} /> {COUNTRY_CODE[g.zone]}</>)}
      </span>
      <b>{g.issuer}</b>
      <span className={styles.groupMeta}>
        {fams.join(" · ")}
      </span>
      <span className={`${styles.groupChev} ${open ? styles.groupOpen : ""}`} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </>
  );
  const a11y = { role: "button" as const, tabIndex: 0, "aria-expanded": open, onClick: toggle, onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle()) };
  return colSpan ? (
    <tr className={styles.groupRow} {...a11y}>
      <td colSpan={colSpan}>{inner}</td>
    </tr>
  ) : (
    <div className={styles.groupHead} {...a11y}>
      {inner}
    </div>
  );
}

/** A group's rows, only while its head is open. */
function GroupBody({ issuer, children }: { issuer: string; children: React.ReactNode }) {
  const { open } = useFold("titres", groupId(issuer));
  return open ? <>{children}</> : null;
}

/* ---------- table ---------- */
function Th({ k, label, sort, dir, onSort, right, term, className = "" }: { k: SortKey; label: string; sort: SortKey; dir: Dir; onSort: (k: SortKey) => void; right?: boolean; term?: TermKey; className?: string }) {
  const on = sort === k;
  const t = useT();
  return (
    <th className={`${right ? styles.r : ""} ${on ? styles.sorted : ""} ${className}`} aria-sort={on ? (dir === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => onSort(k)}>
        {t(label)}
        <span aria-hidden="true">{on ? (dir === "asc" ? "↑" : "↓") : ""}</span>
      </button>
      {term && <Info term={term} />}
    </th>
  );
}

const StatusPill = ({ s }: { s: OfferSummary }) => {
  const t = useT();
  return <span className={`pill ${s.statusClass}`}>{s.countdown ? `${t("Clôture")} ${s.countdown}` : t(s.status)}</span>;
};

/**
 * LE TABLEAU GROUPE AUSSI PAR TYPE, et c'est ce qui manquait.
 *
 * Il ne connaissait qu'un rangement, celui par émetteur : « Type », qui est
 * le rangement par défaut, y rendait donc une table d'un seul tenant. Les
 * deux valeurs « Type » et « Aucun » donnaient exactement le même écran, et
 * personne ne pouvait voir à quoi servait la liste déroulante.
 *
 * Les sections arrivent toutes faites : le parent les connaît déjà, puisque
 * les cartes et la liste les affichent. Les recalculer ici aurait fait un
 * second découpage à tenir d'accord avec le premier.
 */
function Table({ rows, sort, dir, onSort, grouped, featured, chosen, sections, picks, cols, courbes, periode }: { /** La période de la colonne de variation. */ periode: PeriodeDeLaListe; rows: Row[]; /** Les colonnes que la sélection porte (domain/controles.ts). */ cols: ControlesOfferts["colonnes"]; courbes?: Record<string, CourbeDuTitre>; sort: SortKey; dir: Dir; onSort: (k: SortKey) => void; grouped: boolean; featured?: boolean; chosen?: boolean; /** Les lignes retenues par le desk, rendues dans la liste même (adjudications). */ picks?: Set<string>; sections?: { clef: string; nom: string; rows: Row[] }[] }) {
  const groups = sections
    ? sections.map((x) => ({ issuer: x.nom, zone: "Cameroun" as const, countryName: "", rows: x.rows, section: x.clef }))
    : grouped
      ? groupByIssuer(rows)
      : [{ issuer: "", zone: "Cameroun" as const, countryName: "", rows }];
  const t = useT();
  /* Ligne, Statut et la colonne d'action tiennent toujours ; les autres suivent la sélection. */
  const nbCols = 3 + Object.values(cols).filter(Boolean).length + (cols.tenor ? 1 : 0);
  return (
    <div className={styles.tableWrap} data-chosen={chosen ? "1" : undefined}>
      <table className={styles.table}>
        <thead>
          <tr>
            <Th k="title" label={t("Ligne")} sort={sort} dir={dir} onSort={onSort} />
            <th>{t("Statut")}</th>
            {cols.variation && <Th k="variation" label={t("Variation")} sort={sort} dir={dir} onSort={onSort} right />}
            {cols.deadline && <Th k="deadline" label={t("Clôture")} sort={sort} dir={dir} onSort={onSort} right />}
            {cols.yield && <Th k="yield" label={t("Rendement")} sort={sort} dir={dir} onSort={onSort} right term="rendement_cours" />}
            {cols.tenor && <Th k="tenor" label={t("Échéance")} sort={sort} dir={dir} onSort={onSort} right className={styles.hideMd} />}
            {cols.tenor && <th className={`${styles.r} ${styles.hideMd}`}>{t("Durée")}</th>}
            {cols.minimum && <Th k="minimum" label={t("Ticket minimum")} sort={sort} dir={dir} onSort={onSort} right term="ticket" className={styles.hideSm} />}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {groups.flatMap((g) => [
            /* Un titre de section est une rangée pleine largeur, comme celui
               d'un émetteur : le tableau n'a pas deux façons de nommer un
               groupe. */
            ...(sections ? [
              <tr key={`s-${g.issuer}`} className={styles.secRow}>
                <th colSpan={nbCols} scope="colgroup" id={`sec-${(g as { section?: string }).section ?? g.issuer}`}>
                  {g.issuer}
                </th>
              </tr>,
            ] : grouped ? [<GroupHead key={`g-${g.issuer}`} g={g} colSpan={nbCols} />] : []),
            <GroupBody key={`b-${g.issuer}`} issuer={grouped && !sections ? g.issuer : ""}>
              {g.rows.map(({ o, s }) => (
                <TableRow key={o.id} o={o} s={s} featured={featured || Boolean(picks?.has(o.id))} avertir={Boolean(picks)} cols={cols} variation={courbes?.[o.isin ?? ""]?.variationPct} periode={periode} />
              ))}
            </GroupBody>,
          ])}
        </tbody>
      </table>
    </div>
  );
}

/**
 * LA RAISON DU DESK, SOUS LA LIGNE QU'IL RETIENT. Sur la page des adjudications « À la une » n'est plus un cadre à part (6 novembre 2026, planche « 2A ») : la ligne retenue est la
 * première de la liste, avec sa pastille, sa raison, et la phrase que le cadre portait en tête : une sélection n'est pas un conseil.
 */
function NoteDeSelection({ o, avertir = false }: { o: Offer; avertir?: boolean }) {
  const t = useT();
  /* Sans commentaire, la raison se tait, mais la mise en garde reste : une sélection n'est jamais un conseil. */
  if (!o.featured) return null;
  return (
    <>
      {o.featured.reason && <small className={styles.reason}>{o.featured.reason}</small>}
      {avertir && <small className={styles.avertissement}>{t("Une sélection, pas un conseil : chaque ligne se lit dans sa fiche.")}</small>}
    </>
  );
}

/** « 4 séances à jouer · actuariel de 7,00 % à 7,21 % · prochaine clôture 17 nov. » : une ligne, sans dépli (planche « 3A »). */
function BandeSeances({ rows, nowIso }: { rows: Row[]; nowIso: string }) {
  const t = useT();
  const { fmtDate } = useDates();
  const sy = syntheseDesSeances(rows, nowIso);
  const titre = sy.aJouer === 0 ? t("Aucune séance à jouer") : sy.aJouer === 1 ? t("1 séance à jouer") : t("{n} séances à jouer", { n: String(sy.aJouer) });
  const morceaux: string[] = [];
  if (sy.rendementMin != null && sy.rendementMax != null) {
    morceaux.push(sy.rendementMin === sy.rendementMax ? t("actuariel {a}", { a: fmtPct(sy.rendementMin, 2) }) : t("actuariel de {a} à {b}", { a: fmtPct(sy.rendementMin, 2), b: fmtPct(sy.rendementMax, 2) }));
  }
  if (sy.prochaineCloture) morceaux.push(t("prochaine clôture {d}", { d: fmtDate(sy.prochaineCloture.slice(0, 10), false) }));
  return (
    <div className={styles.bandeSeances} role="status">
      <b>{titre}</b>
      {morceaux.length > 0 && <span>{morceaux.join(" · ")}</span>}
    </div>
  );
}

/**
 * LA SÉANCE CLOSE EN RANGÉE DE 64 PX, TOUTE LA RANGÉE EST UN LIEN (6 novembre 2026, planche « 4A »). Une séance close n'offre plus de geste : le nom, le pays, le coupon et la date
 * de clôture à gauche, son rendement avec son hypothèse à droite. L'échéance, le ticket minimum et l'ISIN sont dans la fiche, à un toucher.
 */
function RangeeDeSeance({ o, s }: { o: Offer; s: OfferSummary }) {
  const t = useT();
  const href = useLineHref();
  const desk = useDeskView();
  const meta = [t(o.countryName), o.couponRate != null ? t("coupon {c}", { c: fmtPct(o.couponRate, 2) }) : null, s.deadlineParts ? t("clôturée le {d}", { d: s.deadlineParts[0] }) : t("clôturée")].filter(Boolean).join(" · ");
  return (
    <div className={styles.rangeeWrap}>
      <Link href={href(o.id)} className={styles.rangee}>
        <span className={styles.rangeeNom}>
          <b>{t(o.title)}</b>
          <small>{meta}</small>
        </span>
        <span className={styles.rangeeVal}>
          <b className={s.gold ? styles.taux : undefined}>{s.hero}</b>
          <small>{t(s.heroUnit ?? s.heroSub)}</small>
        </span>
      </Link>
      {!desk && <LineMenu line={{ id: o.id, title: o.title, isin: o.isin, kind: o.kind, past: s.past, sub: `${s.subtitle} · ${s.hero} ${s.heroUnit ?? ""}`.trim() }} cadence={cadenceDuSuivi(o)} />}
    </div>
  );
}

/** One row of the table, with its « ··· ». */
function TableRow({ o, s, featured, avertir, cols, variation, periode }: { periode: PeriodeDeLaListe; o: Offer; s: OfferSummary; featured?: boolean; avertir?: boolean; cols: ControlesOfferts["colonnes"]; variation?: number }) {
  const t = useT();
  const href = useLineHref();
  const desk = useDeskView();
  return (
        <tr data-flip={o.id} className={`${s.past ? styles.past : ""} ${featured ? styles.pick : ""}`}>
          <td className={styles.line}>
            <LineIdentity o={o} s={s} href={href(o.id)} />
            {featured && <NoteDeSelection o={o} avertir={avertir} />}
          </td>
          <td>
            <StatusPill s={s} />
          </td>
          {cols.variation && (
            <td className={`${styles.r} num`} data-variation>
              {variation == null ? (
                <span className={styles.sans}>{t("non connue")}</span>
              ) : (
                <>
                  <b className={variation > 0.05 ? styles.hausse : variation < -0.05 ? styles.baisse : undefined}>
                    {variation > 0.05 ? "▲ +" : variation < -0.05 ? "▼ −" : ""}
                    {Math.abs(variation).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %
                  </b>
                  <small>{t(SOUS_LA_VARIATION[periode])}</small>
                </>
              )}
            </td>
          )}
          {cols.deadline && (
            <td className={`${styles.r} num`}>
              {s.deadlineParts ? s.deadlineParts[0] : t(s.deadline)}
              {s.deadlineParts && <small>{s.deadlineParts[1]}</small>}
            </td>
          )}
          {cols.yield && (
            <td className={`${styles.r} ${styles.wrapCell}`} title={s.heroSub}>
              <span className={`${styles.hero} ${s.gold ? styles.taux : ""}`}>{s.hero}</span>
              <small>{t(s.heroUnit ?? s.heroSub)}</small>
            </td>
          )}
          {cols.tenor && (
            <td className={`${styles.r} ${styles.hideMd} num`} title={s.maturityNote}>
              {o.maturityOn ? s.maturity : <span className={styles.sans}>{t("sans échéance")}</span>}
              {s.maturityNote && <span className={styles.approx} aria-label={s.maturityNote}>≈</span>}
            </td>
          )}
          {cols.tenor && <td className={`${styles.r} ${styles.hideMd} num`}>{o.maturityOn ? s.tenor : <span className={styles.sans}>—</span>}</td>}
          {cols.minimum && (
            <td className={`${styles.r} ${styles.hideSm} num`}>
              {s.minimum}
              {s.minimum !== "—" && <Info text={s.minimumSub} label={t("Ce ticket représente")} subtle />}
            </td>
          )}
          <td className={styles.r}>
            <span className={styles.rowBtns}>
              <Link className="btn sm ghost" href={href(o.id)}>
                {t(desk ? "Voir la ligne" : "Voir la fiche")}
              </Link>
              {!desk && <LineMenu line={{ id: o.id, title: o.title, isin: o.isin, kind: o.kind, past: s.past, sub: `${s.subtitle} · ${s.hero} ${s.heroUnit ?? ""}`.trim() }} cadence={cadenceDuSuivi(o)} />}
            </span>
          </td>
        </tr>
  );
}

/* ---------- list ---------- */
function List({ rows, grouped, featured, picks }: { rows: Row[]; grouped: boolean; featured?: boolean; picks?: Set<string> }) {
  const groups = grouped ? groupByIssuer(rows) : [{ issuer: "", zone: "Cameroun" as const, countryName: "", rows }];
  return (
    <div className={styles.list}>
      {groups.flatMap((g) => [
        ...(grouped ? [<GroupHead key={`g-${g.issuer}`} g={g} />] : []),
        <GroupBody key={`b-${g.issuer}`} issuer={grouped ? g.issuer : ""}>
          {g.rows.map(({ o, s }) => (
            <ListRow key={o.id} o={o} s={s} featured={featured || Boolean(picks?.has(o.id))} avertir={Boolean(picks)} />
          ))}
        </GroupBody>,
      ])}
    </div>
  );
}

/** One row of the list: the « ··· » sits on the corner of the link (a button cannot live inside it). */
function ListRow({ o, s, featured, avertir }: { o: Offer; s: OfferSummary; featured?: boolean; avertir?: boolean }) {
  const t = useT();
  const href = useLineHref();
  const desk = useDeskView();
  return (
    <div className={styles.rowWrap}>
      <Link href={href(o.id)} className={`${styles.row} ${s.past ? styles.past : ""} ${featured ? styles.pick : ""}`} style={{ borderLeftColor: `var(--fam-${s.family}, ${famVars(s.family)["--fam-c"] ?? "var(--line-2)"})` }}>
        <div className={styles.rowMain}>
          <LineIdentity o={o} s={s} size="lg" />
          {featured && <NoteDeSelection o={o} avertir={avertir} />}
          <div className={styles.rowStatus}>
            <StatusPill s={s} />
          </div>
        </div>
        <dl className={styles.ledger}>
          {s.ledger.map(([k, v, note], i) => (
            <div key={k}>
              <dt>{t(k)}</dt>
              <dd className={i === 0 && s.gold ? styles.taux : undefined}>
                {v}
                {note && <small>{t(note)}</small>}
              </dd>
            </div>
          ))}
        </dl>
        <div className={styles.rowAct}>{t(desk ? "Voir la ligne" : "Voir la fiche")} →</div>
      </Link>
      {!desk && <LineMenu line={{ id: o.id, title: o.title, isin: o.isin, kind: o.kind, past: s.past, sub: `${s.subtitle} · ${s.hero} ${s.heroUnit ?? ""}`.trim() }} cadence={cadenceDuSuivi(o)} className={styles.rowDots} />}
    </div>
  );
}

/* ---------- the filters, the search and the sort in a sheet over the list (the page keeps its place) ---------- */
type Group = { key: string; label: string; items: [string, string][]; selected: Set<string>; single?: boolean };
function FilterSheet({ open, onClose, groups, comptes, onToggle, onClear, gauge, extra, trie = true }: { open: boolean; /** Le nombre de lignes par pastille : une pastille à zéro est grisée, une valeur choisie qui tombe à zéro est barrée et retirable. */ comptes?: Comptes; onClose: () => void; groups: Group[]; onToggle: (key: string, value: string, single?: boolean) => void; onClear: () => void; gauge: React.ReactNode; extra: React.ReactNode; /** Faux quand la feuille ne porte pas le tri : son titre ne doit pas le promettre. */ trie?: boolean }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t(trie ? "Filtrer et trier" : "Filtrer")} centre>
      <div className={styles.sheetBody}>
          {extra}
          {groups.map((g) => {
            /* LES VALEURS SANS LIGNE SE RANGENT EN UNE PHRASE (planche « Investir », 6) : « Sans ligne : RCA, Congo… », au lieu de quatre pastilles pointillées sur six. Une valeur déjà choisie reste une pastille, barrée. */
            const sansLigne = comptes ? g.items.filter(([v]) => (comptes[g.key]?.[v] ?? 0) === 0 && !g.selected.has(v)) : [];
            const montrees = g.items.filter(([v]) => !sansLigne.some(([x]) => x === v));
            return (
            <div key={g.key} className={styles.fg}>
              <span>{t(g.label)}</span>
              <div className={styles.chipRow}>
                {montrees.map(([v, l]) => {
                  const n = comptes?.[g.key]?.[v] ?? 0;
                  const choisie = g.selected.has(v);
                  const vide = comptes != null && n === 0;
                  return (
                    <button key={v} type="button" className={`${styles.chipBtn} ${choisie ? styles.chipOn : ""} ${vide && !choisie ? styles.chipVide : ""} ${vide && choisie ? styles.chipImpossible : ""}`} aria-pressed={choisie} onClick={() => onToggle(g.key, v, g.single)}>
                      {t(l)}
                      {comptes && <small className={styles.chipN}>{n}</small>}
                      {vide && choisie && <span aria-hidden="true"> ×</span>}
                    </button>
                  );
                })}
              </div>
              {sansLigne.length > 0 && <p className={styles.sansLigne}>{t("Sans ligne : {l}", { l: sansLigne.map(([, l]) => t(l)).join(", ") })}</p>}
              {comptes &&
                impossibles(g.selected, comptes[g.key]).map((v) => (
                  <p key={v} className={styles.impossible} role="status">
                    {t("{v} ne donne aucune ligne avec vos autres choix.", { v: t(g.items.find(([x]) => x === v)?.[1] ?? v) })}{" "}
                    <button type="button" className={styles.retirer} onClick={() => onToggle(g.key, v, g.single)}>
                      {t("Retirer ce filtre")}
                    </button>
                  </p>
                ))}
            </div>
            );
          })}
          {/* Le titre ne paraît qu'avec sa jauge : la cote n'en a plus, le
              nuage réglant déjà cette plage, et « Rendement » tout seul
              annonçait une commande absente. */}
          {gauge ? (
            <div className={styles.fg}>
              <span>{t("Rendement")}</span>
              {gauge}
            </div>
          ) : null}
      </div>
      <div className={styles.sheetFoot}>
        <button type="button" className="btn sm ghost" onClick={onClear}>
          {t("Effacer")}
        </button>
        <button type="button" className={`btn primary ${styles.sheetApply}`} onClick={onClose}>
          {t("Appliquer")}
        </button>
      </div>
    </Sheet>
  );
}

/* ---------- browser ---------- */
/** Le nombre de lignes qu'une section montre avant « Voir les N lignes ». */
const LIGNES_VISIBLES = 8;

export function OfferBrowser({ offers, nowIso, fundsCount, lieu = "cote", suivis, courbes: courbesLues }: { offers: Offer[]; nowIso: string; fundsCount: number; lieu?: Lieu; /** Les lignes sur lesquelles CE lecteur a armé une alerte, lues au serveur. */ suivis?: string[]; /** Le petit graphe sur trois mois de chaque action, par ISIN. */ courbes?: Record<string, CourbeDuTitre & { periodes?: Partial<Record<PeriodeDeLaListe, LueSurPeriode>> }> }) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const t: T = useT();
  /* LES DATES DU RÉSUMÉ VIENNENT DU CONTEXTE, PAS DU MODULE : ce composant est
     « client », et son graphe ne branche pas la langue du lecteur. Sans cette
     ligne la table sortait « 15 oct. · 17 h 00 » sous un en-tête « Closed »,
     puis « 15 Oct · 17:00 » une fois hydratée, et React la jetait. */
  const dates = useDates();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  /* LA PÉRIODE DE LA LISTE (28 novembre 2026) : 3 mois, 6 mois ou 1 an, dans l'adresse. La courbe, la variation, le filtre « hausse / baisse » et le tri la suivent : une seule lecture, celle de la période. Une action que la période ne couvre pas n'a pas de variation (« non connue »). */
  const periode: PeriodeDeLaListe = estPeriodeDeLaListe(sp.get("periode")) ? (sp.get("periode") as PeriodeDeLaListe) : PERIODE_DE_LA_LISTE_PAR_DEFAUT;
  const courbes = useMemo<Record<string, CourbeDuTitre> | undefined>(() => {
    if (!courbesLues) return undefined;
    return Object.fromEntries(
      Object.entries(courbesLues).flatMap(([isin, c]) => {
        if (!c.periodes) return [[isin, c]];
        const p = c.periodes[periode];
        return p ? [[isin, { serie: p.serie, variationPct: p.variationPct, fenetres: c.fenetres, periode }]] : [];
      }),
    );
  }, [courbesLues, periode]);
  const peutChoisirLaPeriode = Boolean(courbesLues && Object.values(courbesLues).some((c) => c.periodes));
  const periodesServies = Object.fromEntries(PERIODES_DE_LA_LISTE.map((p) => [p.cle, Object.values(courbesLues ?? {}).some((c) => c.periodes?.[p.cle])])) as Record<PeriodeDeLaListe, boolean>;
  const setOf = (k: string) => new Set((sp.get(k) ?? "").split(",").filter(Boolean));

  const kind = setOf("instrument");
  const segment = (sp.get("marche") as MarketSegment | null) ?? undefined;
  const sectionParam = sp.get("section");
  const grouped = sp.get("groupe") === "emetteur";
  const country = setOf("pays");
  const status = setOf("statut");
  const tenor = setOf("duree");
  /* Les quatre facettes ajoutées le 17 novembre 2026 : clôture, ticket minimum, dividende, sens de la variation. */
  const extra: Record<CleDeFacette, Set<string>> = { cloture: setOf("cloture"), ticket: setOf("ticket"), dividende: setOf("dividende"), variation: setOf("variation") };
  const nExtra = extra.cloture.size + extra.ticket.size + extra.dividende.size + extra.variation.size;
  const yr = parseYieldRange(sp.get("rendement"));
  /* Ce que le nuage montre : les deux axes, ou l'un des deux seul. */
  const mesure: MesureNuage = estMesure(sp.get("mesure")) ? (sp.get("mesure") as MesureNuage) : MESURE_PAR_DEFAUT;
  /* LE TRACÉ S'OUVRE FERMÉ. La liste est ce pour quoi on vient ; le tracé
     sert à choisir où regarder, ce qui est une seconde question. */
  const nuageOuvert = sp.get("nuage") === "1";
  /**
   * LES LIGNES ÉPINGLÉES, DANS L'ADRESSE COMME LE RESTE.
   *
   * Un point du tracé fait monter sa ligne juste sous le nuage, au lieu de
   * quitter la page : les deux sont alors sous les yeux en même temps, ce qui
   * est tout l'objet du geste. Plusieurs épingles, parce qu'on ne pointe pas
   * un point pour l'admirer mais pour le comparer à son voisin.
   */
  const epingles = (sp.get("epingle") ?? "").split(",").filter(Boolean);
  /* UNE SEULE ÉPINGLE À LA FOIS. Plusieurs tenaient debout en principe —
     comparer deux lignes est bien la question — mais elles empilaient des
     cartes entre le tracé et la liste, et le tracé qu'on voulait garder sous
     les yeux repartait vers le haut. Un nouveau point remplace donc le
     précédent, et le même point détache. */
  const basculerEpingle = (id: string) => {
    update({ epingle: epingles.includes(id) ? undefined : id, nuage: "1" });
  };
  /**
   * LA PAGE DES ADJUDICATIONS N'EST PAS UNE COTE, ET SA BARRE NE DOIT PAS
   * L'ÊTRE.
   *
   * Huit séances d'emprunt d'État, toutes de la même famille : chercher par
   * nom n'a pas de sens (personne ne connaît « OTA 6,25 % · 8 juil. 2031 » de
   * mémoire), trier non plus (une séance se lit par sa clôture, et c'est
   * déjà l'ordre), grouper par émetteur revient à grouper par pays, qui est
   * un filtre, et choisir entre tableau, liste et cartes n'a pas à se régler
   * devant huit lignes. Ce qui sépare vraiment deux séances, c'est la DURÉE :
   * treize semaines ou cinq ans ne s'achètent pas pour la même raison.
   *
   * La feuille des filtres y perd donc la recherche, le tri, la présentation
   * et les vues, et y gagne la durée en jauge, à côté de celle du rendement.
   */
  const adj = lieu === "adjudications";
  /* La cote et les adjudications rangent leur liste de la même façon : un
     titre figé par bloc, qui est le sommaire. */
  const sommaire = adj || lieu === "cote";
  const armees = useMemo(() => new Set(suivis ?? []), [suivis]);
  /* LA PLAGE DE DURÉE VAUT AUSSI SUR LA COTE DEPUIS LE NUAGE. Elle n'était
     lue qu'aux adjudications, où la jauge la pose ; le nuage de la cote la
     pose à son tour, et une adresse qui porte « ans » doit filtrer là où le
     geste existe, sinon le tracé se resserre et la liste ne bouge pas. */
  const dr = parseDureeRange(adj || lieu === "cote" ? sp.get("ans") : null);
  /* Les durées de TOUTES les lignes du lieu : les barres de la jauge doivent
     montrer la distribution entière, pas celle de ce qui reste après filtre,
     sinon la jauge se vide à mesure qu'on s'en sert. */
  const durees = useMemo(() => offers.map((o) => tenorYears(o)).filter((a) => a > 0), [offers]);
  /**
   * HUIT SÉANCES SE RANGENT DE DEUX FAÇONS : par type et par émetteur.
   *
   * Par TYPE, c'est ce que la page faisait déjà sous le nom de sections —
   * bons, obligations, rachats — et c'est le rangement par défaut, parce
   * qu'un bon à treize semaines et une obligation à cinq ans ne s'achètent
   * pas pour la même raison. Par ÉMETTEUR, c'est le Trésor qui emprunte, et
   * c'est la question de celui qui regarde un pays.
   *
   * Les deux prennent la même forme que sur les fonds : un titre figé qui
   * EST le sommaire. La bande des sections, elle, se retire de cette page :
   * trois pastilles pour trois types n'avaient pas besoin d'une barre à
   * elles, et deux rangements auraient demandé deux barres.
   */
  /* TROIS RANGEMENTS, DONT « AUCUN ». « Effacer » ramenait sur « Type »,
     qui est un rangement : il n'y avait pas moyen d'obtenir une liste à plat.
     Le vide est donc une valeur offerte, et non l'absence d'une valeur. */
  const sansGroupe = sp.get("groupe") === "aucun";
  const parEmetteur = sommaire && grouped;
  const q = sp.get("q") ?? "";
  const desk = useDeskView();
  // The phone reads cards, the desk a table: decided from the media query at hydration, not after a first paint (no compact flash).
  const phone = usePhone();
  /**
   * EN PORTRAIT, LA CARTE ET RIEN D'AUTRE, et le choix des vues disparaît.
   *
   * Un tableau de huit colonnes dans 384 px se lit en le faisant glisser de
   * côté, et une liste d'un trait y perd ses chiffres. Les deux étaient
   * offertes, donc choisies, donc subies. Ce qui reste est ce qui sert : la
   * densité des cartes, et la feuille qui dit ce qu'une carte porte.
   */
  const view: View = phone ? "cards" : ((sp.get("vue") as View) || "table");
  const densite = useDensity();
  const [sheet, setSheet] = useState(false);
  /* La section dont on a demandé toutes les lignes : une seule à la fois, et elle se referme en changeant de section. */
  const [deployee, setDeployee] = useState<string | null>(null);
  // The search's suggestions while typing: distinct lines, issuers and ISINs that contain the letters.
  const [draft, setDraft] = useState("");
  /* LA RECHERCHE PROPOSE AVANT QU'ON TAPE (planche « Investir », 3A) : à la mise au point du champ vide, les trois dernières recherches du lieu, puis ce que la sélection contient. */
  const [champ, setChamp] = useState(false);
  const cleRecents = `guichet:recherches:${lieu}`;
  const recentsBruts = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return localStorage.getItem(cleRecents) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );
  const recents = useMemo(() => recentsBruts.split("\u0001").filter(Boolean).slice(0, 3), [recentsBruts]);
  const retenir = (texte: string) => {
    const v = texte.trim();
    if (v.length < 2) return;
    try {
      localStorage.setItem(cleRecents, [v, ...recents.filter((x) => x !== v)].slice(0, 3).join("\u0001"));
    } catch {
      // storage unavailable
    }
  };
  const suggestions = useMemo(() => {
    const d = fold(draft.trim());
    if (d.length < 2) return [];
    const seen = new Set<string>();
    const out: { kind: string; text: string }[] = [];
    const push = (kind: string, text: string) => {
      const k = kind + text;
      if (!text || seen.has(k) || !fold(text).includes(d) || fold(text) === d) return;
      seen.add(k);
      out.push({ kind, text });
    };
    // Le nom du registre, celui que porte la tête de groupe, et non l’orthographe de
    // la ligne : proposer « BGFI » tel qu’il est écrit sur une ligne puis ne trouver
    // que celle-là, c’est promettre un émetteur et rendre une écriture.
    for (const o of offers) push("Émetteur", issuerKey(o));
    for (const o of offers) push("Ligne", o.title);
    for (const o of offers) push("ISIN", o.isin ?? "");
    return out.slice(0, 8);
  }, [draft, offers]);
  const sep = useDistinction();
  useEffect(() => {
    try {
      sessionStorage.setItem(LAST_LIST_KEY, `${pathname}${sp.toString() ? `?${sp}` : ""}`);
    } catch {
      // storage unavailable
    }
  }, [pathname, sp]);
  // The floating filter button watches the toolbar: it shows once the toolbar is under the header.
  const top = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  // Toucher une suggestion valide la recherche : le clavier se retire et la liste paraît.
  const { input: searchInput, list: searchList, commit: commitSearch } = useSearchCommit<HTMLInputElement, HTMLDivElement>();

  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
  };
  const setFilter = (k: string) => (s: Set<string>) => update({ [k]: [...s].join(",") || undefined });
  /* TOUT EFFACER VEUT DIRE TOUT : les filtres, la recherche, la section
     choisie, l'ordre et son sens. Il ne remettait que les filtres, et qui
     avait trié gardait son ordre après l'avoir touché. */
  const reset = () => update({ cloture: undefined, ticket: undefined, dividende: undefined, variation: undefined, marche: undefined, instrument: undefined, pays: undefined, statut: undefined, duree: undefined, ans: undefined, rendement: undefined, q: undefined, section: undefined, tri: undefined, sens: undefined, mesure: undefined, periode: undefined });
  /**
   * UNE SECTION À LA FOIS, « ACTIONS » D'ABORD (3 novembre 2026).
   *
   * La liste de la cote empilait cinq sections : 12 390 px à 390 px de large, dont 6 281 pour les seuls États, et les
   * actions — ce que l'on cherche le plus — commençaient à 83 % de la page. La cote ouvre donc sur « Actions » ; « Tout »
   * (« ?section=tout ») rend les cinq. Une recherche ou un filtre actif ne force rien : on cherche dans tout.
   */
  const filterCount0 = kind.size + country.size + status.size + tenor.size + nExtra;
  const sectionChoisie: Section | undefined = sectionParam === "tout" ? undefined : ((sectionParam as Section | null) ?? (lieu === "cote" && filterCount0 === 0 && !sp.get("q") && !sp.get("rendement") && !sp.get("ans") && !sp.get("marche") ? ("actions" as Section) : undefined));
  const filterCount = kind.size + country.size + status.size + tenor.size + nExtra + (yr.min != null || yr.max != null ? 1 : 0) + (dr.min != null || dr.max != null ? 1 : 0) + (segment ? 1 : 0);
  /**
   * LES CONTRÔLES SUIVENT LA SÉLECTION (14 novembre 2026). La sélection est la section et l'instrument choisis, et eux seuls : un tri, un filtre
   * ou une colonne n'est offert que si une ligne de la sélection porte la donnée qu'il lit. Une action n'a ni coupon, ni clôture, ni
   * échéance : elle n'en reçoit pas les contrôles. Ce qui est déjà posé dans l'adresse reste offert, pour qu'on puisse le défaire.
   * Voir `domain/controles.ts`.
   */
  const valeursExtra = (o: Offer, s: OfferSummary): Partial<Record<CleDeFacette, string>> => ({
    cloture: fenetreDeCloture(s.deadlineAt ? parseDate(s.deadlineAt).getTime() : undefined, now.getTime()),
    ticket: s.minimum !== "—" ? trancheDeTicket(parseNum(s.minimum)) : undefined,
    dividende: o.kind === "ACTIONS" || o.instrument === "action" ? (o.dividendPerShare ? "avec" : "sans") : undefined,
    variation: sensDeVariation(courbes?.[o.isin ?? ""]?.variationPct),
  });
  const dispo = useMemo(() => {
    const faits: FaitsDeLigne[] = offers
      .filter((o) => (!segment || familySegment(offerFamily(o)) === segment) && (!sectionChoisie || sectionDe(o) === sectionChoisie) && (!kind.size || kind.has(offerFamily(o))))
      .map((o) => {
        const s = summarize(o, now, { dates });
        return { deadline: Boolean(s.deadlineParts), coupon: o.couponRate != null, tenor: tenorYears(o) > 0, yield: s.yieldPct != null, variation: courbes?.[o.isin ?? ""]?.variationPct != null, minimum: s.minimum !== "—", famille: offerFamily(o), pays: o.country, statut: normStatus(s.st), cloture: valeursExtra(o, s).cloture, ticket: valeursExtra(o, s).ticket, dividende: valeursExtra(o, s).dividende, sens: valeursExtra(o, s).variation };
      });
    return controlesOfferts(faits);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, now, segment, sectionChoisie, sp, courbes]);
  /* UNE LIGNE OU AUCUNE : LA BARRE N'A RIEN À COUPER (planche « Investir », 1A). « Filtrer » ouvrait une feuille vide et « Affichage » proposait de trier une ligne : un bandeau dit où l'on est, et
     « Voir tous les titres » élargit. Les deux boutons reparaissent dès la deuxième ligne, et dès qu'un filtre, une recherche ou un tri est posé : on doit pouvoir le défaire. */
  const minimal = dispo.lignes <= 1 && filterCount === 0 && !q && !sp.get("tri") && !sp.get("sens") && !sp.get("groupe");
  const sort: SortKey = triEffectif(sp.get("tri"), dispo);
  const dir: Dir = (sp.get("sens") as Dir) || sensNaturel(sort);
  const onSort = (k: SortKey) => {
    if (sort === k) update({ sens: dir === "asc" ? "desc" : "asc" });
    else update({ tri: k, sens: undefined });
  };
  /* Ce que « Tout effacer » aurait à défaire : il se lit après le compte des
     filtres, qui en fait partie. */
  /* « mesure » n'est pas un filtre, elle ne retire aucune ligne : elle est
     dans « Tout effacer » pour la raison du tri, parce qu'effacer veut dire
     rendre la page telle qu'elle s'ouvre. */
  const aEffacer = filterCount > 0 || Boolean(q) || Boolean(sp.get("tri")) || Boolean(sp.get("sens")) || Boolean(sectionParam) || Boolean(sp.get("mesure")) || Boolean(sp.get("periode"));
  /* UN INSTRUMENT QUE LA PAGE N'A JAMAIS NE S'OFFRE PAS (planche du 7 novembre 2026, 4A) : « Action » ou « IPO » sur les adjudications ne sont pas des pastilles à zéro, elles n'ont pas lieu d'être. Ce qui est choisi reste offert. */
  const famPresentes = new Set(offers.map((o) => offerFamily(o)));
  const famItems = SEGMENTS.filter((sg) => !segment || sg === segment).flatMap((sg) => FAMILIES().filter((f) => familySegment(f) === sg && (famPresentes.has(f) || kind.has(f))).map((f) => [f, familyShort(f)] as [string, string]));
  const groups: Group[] = [
    { key: "instrument", label: t("Instrument"), items: famItems, selected: kind },
    { key: "pays", label: t("Pays"), items: COUNTRIES.map((c) => [c, c] as [string, string]), selected: country },
    { key: "statut", label: t("Statut"), items: STATUSES, selected: status },
    ...(["cloture", "ticket", "dividende", "variation"] as CleDeFacette[]).map((cle) => ({ key: cle, label: cle === "variation" ? FACETTE_DE_VARIATION[periode] : TITRE_DE_FACETTE[cle], items: VALEURS_DE_FACETTE[cle], selected: extra[cle] })),
    /* LES PALIERS DE DURÉE SONT PARTIS DU FILTRE. Le nuage règle la même
       borne, en continu et à la barre : trois paliers à côté d'une barre,
       c'est la même question posée deux fois, et deux réponses possibles. */
  ];
  const toggle = (key: string, value: string, single?: boolean) => {
    if (key === "rendement") return update({ rendement: undefined });
    if (key === "ans") return update({ ans: undefined });
    const cur = setOf(key);
    if (single) {
      if (cur.has(value)) cur.clear();
      else {
        cur.clear();
        cur.add(value);
      }
    } else if (cur.has(value)) cur.delete(value);
    else cur.add(value);
    update({ [key]: [...cur].join(",") || undefined });
  };
  const activeChips = [
    ...groups.flatMap((g) => g.items.filter(([v]) => g.selected.has(v)).map(([v, l]) => ({ key: g.key, value: v, label: t(l), single: g.single }))),
    ...(yr.min != null || yr.max != null ? [{ key: "rendement", value: "*", label: `${t("Rendement")} ${yieldRangeLabel(yr)}`, single: true }] : []),
    ...(dr.min != null || dr.max != null ? [{ key: "ans", value: "*", label: `${t("Durée")} ${dureeRangeLabel(dr)}`, single: true }] : []),
  ];
  /* LE PAYS CHOISI SE LIT SUR SA PASTILLE (5 novembre 2026) : sur les États, une puce « Gabon × » dessous ne disait que ce que la pastille allumée dit déjà. */
  const chipsVisibles = activeChips.filter((c) => !(c.key === "pays" && lieu === "cote" && sectionChoisie === "etats"));
  const setYield = (min?: number, max?: number) => update({ rendement: yieldRangeParam(min, max) });
  const yields = useMemo(() => offers.map((o) => headlineYield(o)).filter((y): y is number => y != null), [offers]);
  /* Le compte de chaque section se fait sur TOUTES les lignes du lieu, pas sur
     celles qui restent après les autres filtres : une pastille qui changerait
     de nombre selon le pays coché ne dirait plus ce que contient la section. */
  const sectionCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const x of SECTIONS[lieu]) c[x] = 0;
    for (const o of offers) {
      const k = sectionDe(o);
      if (k in c) c[k]++;
    }
    return c;
  }, [offers, lieu]);
  /* Les six Trésors, et combien de lignes d'État chacun porte : les pastilles de couleur de la section « États ». */
  const paysDesEtats = useMemo(() => PAYS_CEMAC.map((p) => ({ pays: p, n: offers.filter((o) => sectionDe(o) === "etats" && o.country === p).length })), [offers]);
  /**
   * LE CRIBLE, ÉCRIT UNE FOIS, ET SES DEUX PLAGES EN OPTION.
   *
   * Le nuage doit montrer les lignes que les AUTRES filtres retiennent, sans
   * se filtrer lui-même : s'il ne montrait que sa propre plage, resserrer
   * ferait disparaître le reste de la distribution et on ne saurait plus par
   * rapport à quoi on s'est resserré. Il lui faut donc la même liste, moins
   * les deux bornes qu'il pose. Recopier le crible pour cela, c'était deux
   * vérités sur la même page le jour où l'une des deux change.
   */
  const foinDe = (o: Offer, fam = offerFamily(o)) => fold([o.title, o.isin, o.issuer, issuerKey(o), o.countryName, KIND_LABEL[o.kind], familyLabel(fam), o.fund?.manager ?? ""].join(" "));
  const garde = (o: Offer, ql: string, avecPlages: boolean, sans?: string): boolean => {
    const st = displayStatus(o, now);
    const fam = offerFamily(o);
    if (segment && familySegment(fam) !== segment) return false;
    if (sectionChoisie && sectionDe(o) !== sectionChoisie) return false;
    if (sans !== "instrument" && kind.size && !kind.has(fam)) return false;
    if (sans !== "pays" && country.size && !country.has(o.country)) return false;
    if (sans !== "statut" && status.size) {
      const sel = status.has("selection") && summarize(o, now, { dates }).badges.some((b) => b.key === "selection");
      const rest = new Set([...status].filter((x) => x !== "selection"));
      if (!sel && (rest.size === 0 || !rest.has(normStatus(st)))) return false;
    }
    for (const cle of ["cloture", "ticket", "dividende", "variation"] as CleDeFacette[]) {
      if (sans === cle || !extra[cle].size) continue;
      const v = valeursExtra(o, summarize(o, now, { dates }))[cle];
      if (!v || !extra[cle].has(v)) return false;
    }
    if (tenor.size) {
      const t = tenorYears(o);
      const k = o.kind === "ACTIONS" || o.kind === "FONDS" || (o.kind === "MARCHE" && o.instrument === "action") ? "eq" : t < 1 ? "lt1" : t <= 3 ? "1-3" : "gt3";
      if (!tenor.has(k)) return false;
    }
    if (avecPlages && sans !== "duree" && (dr.min != null || dr.max != null)) {
      const an = tenorYears(o);
      if (!(an > 0) || (dr.min != null && an < dr.min) || (dr.max != null && an > dr.max)) return false;
    }
    if (avecPlages && sans !== "rendement" && (yr.min != null || yr.max != null)) {
      const y = headlineYield(o);
      if (y == null || (yr.min != null && y < yr.min) || (yr.max != null && y > yr.max)) return false;
    }
    if (ql) {
      // les deux écritures : celle de la ligne et celle du registre, qui rassemble les alias
      if (!foinDe(o, fam).includes(ql)) return false;
    }
    return true;
  };

  /* CE QUE LA SÉLECTION CONTIENT, proposé à la mise au point du champ : ses émetteurs, puis ses pays, les plus fournis d'abord. */
  const dansLaSelection = useMemo(() => {
    const lignes = offers.filter((o) => (!segment || familySegment(offerFamily(o)) === segment) && (!sectionChoisie || sectionDe(o) === sectionChoisie));
    const compte = (cle: (o: Offer) => string) => {
      const c = new Map<string, number>();
      for (const o of lignes) c.set(cle(o), (c.get(cle(o)) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
    };
    return [...compte((o) => issuerKey(o)).slice(0, 3).map(([text, n]) => ({ kind: "Émetteur", text, n })), ...compte((o) => o.countryName).slice(0, 2).map(([text, n]) => ({ kind: "Pays", text, n }))];
  }, [offers, segment, sectionChoisie]);
  /* SANS RÉSULTAT, LA RECHERCHE PROPOSE D'ÉLARGIR : combien de lignes répondent hors de la section choisie. */
  const horsSelection = q.trim() && sectionChoisie ? offers.filter((o) => foinDe(o).includes(fold(q.trim()))).length : 0;
  const rows = useMemo(() => {
    const ql = fold(q.trim());
    const out = offers.filter((o) => garde(o, ql, true)).map((o) => ({ o, s: summarize(o, now, { dates }) }));
    const cmp = (a: { o: Offer; s: OfferSummary }, b: { o: Offer; s: OfferSummary }): number => {
      switch (sort) {
        case "deadline": {
          const fa = a.s.badges.some((x) => x.key === "selection") ? 0 : 1;
          const fb = b.s.badges.some((x) => x.key === "selection") ? 0 : 1;
          if (fa !== fb) return fa - fb;
          const d = ORDER[a.s.st] - ORDER[b.s.st];
          if (d) return d;
          return (a.s.deadlineAt ? parseDate(a.s.deadlineAt).getTime() : Infinity) - (b.s.deadlineAt ? parseDate(b.s.deadlineAt).getTime() : Infinity);
        }
        case "yield":
          return (a.s.yieldPct ?? -1) - (b.s.yieldPct ?? -1);
        case "variation":
          /* Les lignes sans variation connue passent après les autres, dans les deux sens : un « 0 » inventé les mêlerait aux vraies. */
          return (courbes?.[a.o.isin ?? ""]?.variationPct ?? -999) - (courbes?.[b.o.isin ?? ""]?.variationPct ?? -999);
        case "coupon":
          return parseNum(a.s.coupon) - parseNum(b.s.coupon);
        case "tenor":
          return (a.o.maturityOn ?? "9999").localeCompare(b.o.maturityOn ?? "9999");
        case "minimum":
          return parseNum(a.s.minimum) - parseNum(b.s.minimum);
        case "title":
          return a.s.title.localeCompare(b.s.title, "fr");
        case "issuer":
          // By issuer (the registry's name, so a borrower's spellings sort together), then by closing within the issuer.
          return issuerKey(a.o).localeCompare(issuerKey(b.o), "fr") || (a.s.deadlineAt ? parseDate(a.s.deadlineAt).getTime() : Infinity) - (b.s.deadlineAt ? parseDate(b.s.deadlineAt).getTime() : Infinity);
        default:
          return parseDate(a.o.opensAt).getTime() - parseDate(b.o.opensAt).getTime();
      }
    };
    out.sort((a, b) => (dir === "asc" ? cmp(a, b) : cmp(b, a)));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, now, sp, sort, dir, courbes]);

  /**
   * LES FILTRES SE RÉPONDENT (7 novembre 2026, planche « Filtres qui se répondent »).
   *
   * Le nombre d'une pastille est celui des lignes qui resteraient si on la choisissait, tous les autres filtres appliqués et sans le sien. Les deux jauges se
   * redessinent pour ce qui reste, l'ensemble des lignes du lieu restant en fond pâle. Le crible est celui de la liste : `garde`, qui sait ignorer un filtre.
   */
  const valeursDeStatut = (o: Offer): string[] => {
    const v = [normStatus(displayStatus(o, now))];
    if (summarize(o, now, { dates }).badges.some((b) => b.key === "selection")) v.push("selection");
    return v;
  };
  const comptes: Comptes = useMemo(() => {
    const ql = fold(q.trim());
    return compterFacettes(
      offers,
      ["instrument", "pays", "statut", "cloture", "ticket", "dividende", "variation"],
      (o, cle) => garde(o, ql, true, cle),
      (o, cle) => {
        if (cle === "instrument") return [offerFamily(o)];
        if (cle === "pays") return [o.country];
        if (cle === "statut") return valeursDeStatut(o);
        const v = valeursExtra(o, summarize(o, now, { dates }))[cle as CleDeFacette];
        return v ? [v] : [];
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, now, sp]);
  const yieldsRestants = useMemo(() => {
    const ql = fold(q.trim());
    return offers.filter((o) => garde(o, ql, true, "rendement")).map((o) => headlineYield(o)).filter((y): y is number => y != null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, now, sp]);
  const dureesRestantes = useMemo(() => {
    const ql = fold(q.trim());
    return offers.filter((o) => garde(o, ql, true, "duree")).map((o) => tenorYears(o)).filter((a) => a > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, now, sp]);

  /**
   * LES POINTS DU NUAGE : les lignes à échéance, sans les deux plages qu'il
   * pose lui-même. Une action n'y figure pas, et ce n'est pas un oubli :
   * sans échéance ni rendement actuariel, elle n'a aucun des deux axes.
   */
  const pointsDuNuage = useMemo(() => {
    const ql = fold(q.trim());
    return offers
      .filter((o) => o.maturityOn && garde(o, ql, false))
      .map((o) => ({ id: o.id, titre: o.title, pays: o.country, ans: tenorYears(o), ytm: headlineYield(o) ?? null, coupon: o.couponRate, cours: o.pricePct ?? o.lastPrice }))
      .filter((p) => p.ans > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offers, now, sp]);

  /* CE QUE LE BANDEAU REPLIÉ MONTRE : les trois chiffres qui décident
     d'ouvrir. Calculés sur les points du tracé, donc après les autres
     filtres et avant les deux plages qu'il règle lui-même. */
  /* Le nuage veut trois points au moins. */
  const nuageUtile = pointsDuNuage.length >= 3;
  /* LE CALENDRIER DES CLÔTURES de la section « Souscription » : les lignes à date de clôture, la plus proche d'abord. */
  const calendrierDesClotures = useMemo(
    () =>
      offers
        .filter((o) => sectionDe(o) === "souscription" && o.deadlineAt)
        .map((o) => ({ id: o.id, titre: o.title, at: o.deadlineAt as string, ms: parseDate(o.deadlineAt as string).getTime() }))
        .sort((a, b) => a.ms - b.ms),
    [offers],
  );
  const prochaineCloture = calendrierDesClotures.find((c) => c.ms >= now.getTime())?.at;
  const resumeNuage = useMemo(() => {
    const ys = pointsDuNuage.map((p) => p.ytm).filter((v): v is number => v != null);
    return {
      n: pointsDuNuage.length,
      bas: ys.length ? Math.min(...ys) : 0,
      haut: ys.length ? Math.max(...ys) : 0,
      decotees: pointsDuNuage.filter((p) => p.cours != null && p.cours < 100).length,
    };
  }, [pointsDuNuage]);

  /**
   * LA LIGNE ÉPINGLÉE RESTE DANS LA LISTE, et ce qui paraît sous le tracé en
   * est une COPIE.
   *
   * Elle en sortait, au motif qu'on ne veut pas croire à un doublon de la
   * cote. L'argument ne tient pas : épingler est un geste de lecture, pas un
   * filtre, et une liste qui perd une ligne quand on la désigne cesse d'être
   * la liste. On cherchait ensuite sa voisine à la place où elle n'était
   * plus, et le compte des lignes affichées baissait d'un sans raison
   * visible. La copie sous le tracé est là pour qu'on garde la ligne sous les
   * yeux en faisant défiler ; l'originale reste à son rang.
   */
  const lignesEpinglees = rows.filter((r) => epingles.includes(r.o.id));

  // « À la une » : the desk's picks, in their own frame under the toolbar, in the same view as the list.
  const today = nowIso.slice(0, 10);
  // « À la une » only while a client can act on the line: a closed line leaves the frame by itself.
  const picks = rows.filter(({ o, s }) => o.featured && o.featured.until >= today && !s.past).slice(0, 3);
  const pickIds = new Set(picks.map(({ o }) => o.id));
  /* Seules les lignes « à la une » sortent d'ici, parce qu'elles ont leur
     propre cadre au-dessus. L'épinglée, elle, garde son rang. */
  /* SUR LES ADJUDICATIONS, « À LA UNE » N'EST PLUS UN CADRE (6 novembre 2026, planche « 2A ») : la ligne retenue reste dans la liste, la première des ouvertes, avec sa pastille, sa raison et la phrase du desk. Les autres listes gardent leur cadre. */
  const cadre = adj ? [] : picks;
  const rest = adj ? rows : rows.filter(({ o }) => !pickIds.has(o.id));
  // The line pages step through this exact order and come back to this exact list.
  const listUrl = `${pathname}${sp.toString() ? `?${sp}` : ""}`;
  const orderKey = [...cadre, ...rest].map(({ o }) => o.id).join(",");
  useEffect(() => {
    rememberList({ url: listUrl, ids: orderKey.split(",").filter(Boolean), label: "Toutes les offres", titles: [...cadre, ...rest].map(({ o }) => o.title), peeks: [...cadre, ...rest].map(({ s }) => ({ stamp: t(s.status), tone: s.statusClass, sub: t(s.subtitle), hero: s.hero, unit: s.heroUnit ? t(s.heroUnit) : undefined, gold: s.gold })) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listUrl, orderKey]);
  useListScroll(listUrl);
  /**
   * LES SECTIONS NE S'APPLIQUENT PAS AU TABLEAU.
   *
   * Le tableau sert à comparer des chiffres colonne par colonne, et on y trie
   * par rendement ou par échéance à travers toute la liste : le couper en cinq
   * blocs empêcherait exactement ce pour quoi on l'ouvre. Les cartes et la
   * liste se lisent de haut en bas, elles se sectionnent.
   *
   * Et quand une pastille est touchée, il ne reste qu'une section : son titre
   * ne se répète pas au-dessus, la pastille le dit déjà.
   */
  /* « AUCUN » DOIT DÉSARMER LES TROIS BRANCHES, et il n'en désarmait que
     deux. Celle-ci rendait les cinq sections — En souscription, États,
     Institutions régionales, Entreprises, Actions — alors que la liste
     déroulante affichait bien « Aucun » : le réglage disait une chose et
     l'écran en montrait une autre. */
  const parSections = !sectionChoisie && view !== "table" && !sansGroupe;
  const renderUn = (list: Row[], featured: boolean, deja = false) =>
    view === "list" ? (
      <List rows={list} grouped={grouped && !featured && !deja} featured={featured} picks={adj ? pickIds : undefined} />
    ) : (
      <div className={`${styles.cards} ${featured ? styles.pickCards : ""}`} data-sep={sep}>
        {/* « deja » : le bloc qui nous appelle a déjà posé son titre. Sans
            lui, la page des adjudications groupée par émetteur montrait deux
            titres par groupe à vingt pixels l'un de l'autre — « Cameroun ·
            2 lignes » en figé, « CM État du Cameroun · 2 lignes » juste
            dessous. */}
        {(grouped && !featured && !deja ? groupByIssuer(list) : [{ issuer: "", zone: "Cameroun" as const, countryName: "", rows: list }]).flatMap((g) => [
          ...(grouped && !featured && !deja ? [<GroupHead key={`g-${g.issuer}`} g={g} />] : []),
          <GroupBody key={`b-${g.issuer}`} issuer={grouped && !featured && !deja ? g.issuer : ""}>
            {g.rows.map(({ o, s }) => {
              /* Une séance close est une rangée de 64 px (planche « 4A ») ; une ligne retenue par le desk garde sa carte, sa raison dessous. */
              if (adj && s.past) return <RangeeDeSeance key={o.id} o={o} s={s} />;
              const pick = featured || (adj && pickIds.has(o.id));
              return (
                <div key={o.id} className={pick ? styles.pickCard : undefined}>
                  <OfferCard o={o} s={s} suivi={armees.has(o.id)} courbe={o.isin ? courbes?.[o.isin] : undefined} extension={adj} />
                  {pick && <NoteDeSelection o={o} avertir={adj} />}
                </div>
              );
            })}
          </GroupBody>,
        ])}
      </div>
    );

  /**
   * Les blocs d'une liste à sommaire : par émetteur, ou par type.
   *
   * UNE SECTION VIDE RESTE, avec son zéro. C'est la règle de la maison et
   * elle vaut surtout ici : « En souscription 0 » dit qu'aucune émission
   * n'est ouverte, ce qu'une section absente ne dit pas. Un émetteur vide,
   * lui, n'existe pas : on ne le nomme que parce qu'il a des lignes.
   */
  /**
   * « EN SOUSCRIPTION » SE RANGE PAR STATUT (planche « Investir », 5A, 17 novembre 2026) : les émissions ouvertes d'abord, celles qui viennent ensuite, les clôturées en dernier et repliées. Une émission
   * clôturée ne se lit plus sous le titre « En souscription ». Le bloc des ouvertes paraît toujours, pour dire qu'il n'y en a aucune au lieu de se taire.
   */
  const parStatutDeSouscription = (list: Row[]): { clef: string; entier: string; rows: Row[] }[] => {
    const ouvertes = list.filter(({ s }) => ["open", "quoted"].includes(normStatus(s.st)));
    const avenir = list.filter(({ s }) => normStatus(s.st) === "upcoming");
    const closes = list.filter(({ s }) => normStatus(s.st) === "closed");
    return [
      { clef: "souscription-ouvertes", entier: t("En souscription · ouvertes · {n}", { n: String(ouvertes.length) }), rows: ouvertes },
      ...(avenir.length > 0 ? [{ clef: "souscription-avenir", entier: t("En souscription · à venir · {n}", { n: String(avenir.length) }), rows: avenir }] : []),
      ...(closes.length > 0 ? [{ clef: "souscription-closes", entier: t("Souscriptions clôturées récemment · {n}", { n: String(closes.length) }), rows: closes }] : []),
    ];
  };
  const blocsDuSommaire = (list: Row[]): { clef: string; entier: string; rows: Row[]; pays?: Country }[] => {
    if (lieu === "cote" && sectionChoisie === "souscription") return parStatutDeSouscription(list);
    if (parEmetteur) return groupByIssuer(list).map((g) => ({ clef: groupId(g.issuer), entier: g.issuer, rows: g.rows, pays: g.zone === "CEMAC" ? undefined : g.zone }));
    /* LES ADJUDICATIONS SE RANGENT PAR ÉTAT, non par type (6 novembre 2026, planche « 1A ») : ce qui se joue d'abord (la ligne retenue par le desk en tête), les séances closes ensuite, repliées. Les pastilles du haut filtrent déjà par type. */
    if (adj && !sansGroupe) {
      const ouvertes = list.filter(({ s }) => !s.past);
      const premieres = [...ouvertes.filter(({ o }) => pickIds.has(o.id)), ...ouvertes.filter(({ o }) => !pickIds.has(o.id))];
      const closes = list.filter(({ s }) => s.past);
      /* LES SÉANCES CLOSES ONT QUITTÉ CETTE PAGE (9 novembre 2026) : elles vivent aux Résultats (Marché). Le bloc ne reparaît que si une liste en porte encore (le desk). */
      return [{ clef: "ouvertes", entier: t("Ouvertes et à venir · {n}", { n: String(premieres.length) }), rows: premieres }, ...(closes.length > 0 ? [{ clef: "closes", entier: t("Séances closes · {n}", { n: String(closes.length) }), rows: closes }] : [])];
    }
    return groupBySection(list, lieu).flatMap((g) => (lieu === "cote" && g.section === "souscription" && g.rows.length > 0 ? parStatutDeSouscription(g.rows) : [{ clef: g.section, entier: t(SECTION_LABEL[g.section]), rows: g.rows }]));
  };

  /* PLIER / DÉPLIER TOUT, QUAND LA LISTE EST GROUPÉE (5 novembre 2026) : un chevron à côté d'« Affichage ». Il agit sur les blocs de la liste (par type ou par émetteur) ou, dans une section, sur les groupes d'émetteur. */
  const souscriptionChoisie = lieu === "cote" && sectionChoisie === "souscription";
  const blocsEnVue = sommaire && !sansGroupe && (!sectionChoisie || souscriptionChoisie || (adj && !parEmetteur)) && view !== "table";
  const repli = blocsEnVue ? { group: "blocs", ids: blocsDuSommaire(rest).map((b) => `sec-${b.clef}`) } : grouped && view !== "table" ? { group: "titres", ids: groupByIssuer(rest).map((g) => groupId(g.issuer)) } : null;

  const rendreListe = (list: Row[], featured: boolean) =>
    view === "table" ? (
      <Table
        rows={list}
        sort={sort}
        dir={dir}
        onSort={onSort}
        grouped={grouped && !featured}
        featured={featured}
        chosen={Boolean(sp.get("vue"))}
        cols={dispo.colonnes}
        courbes={courbes}
        periode={periode}
        picks={adj ? pickIds : undefined}
        sections={!featured && !sansGroupe && !grouped && (!sectionChoisie || souscriptionChoisie || adj) ? blocsDuSommaire(list).map((b) => ({ clef: b.clef, nom: b.entier, rows: b.rows })) : undefined}
      />
    ) : sommaire && !featured && !sansGroupe && (!sectionChoisie || souscriptionChoisie || (adj && !parEmetteur)) ? (
      (() => {
        const blocs = blocsDuSommaire(list);
        /* LES NOMS COURTS NE VALENT QUE POUR LES ÉMETTEURS. « Trésor public
           de la République centrafricaine » ne tient pas dans un titre de
           téléphone, et les six Trésors ne diffèrent que par leur pays.
           Les noms de SECTION, eux, sont déjà courts et déjà choisis : les
           dégraisser les abîme. Vu à l'écran le 5 octobre 2026 sur la cote
           en anglais, « Open for subscription » devenait « Open for » —
           deux mots, dont le second est une préposition que la liste des
           mots-outils française ne connaît pas. */
        const brefs = parEmetteur ? nomsCourts(blocs.map((b) => b.entier)) : new Map<string, string>();
        const titres: Groupe[] = blocs.map((b) => ({ clef: b.clef, nom: brefs.get(b.entier) ?? b.entier, entier: b.entier, pays: b.pays }));
        return (
          <>
            {blocs.map((b, i) => (
              <section key={b.clef} className={styles.bloc} aria-labelledby={`sec-${b.clef}`}>
                <BlocRepliable id={`sec-${b.clef}`} ouvertParDefaut={!((adj && b.clef === "closes") || b.clef === "souscription-closes") || Boolean(q) || filterCount > 0} tete={(ouvert, bascule) => <TeteGroupe id={`sec-${b.clef}`} nom={titres[i].nom} entier={b.entier} pays={b.pays} groupes={adj ? [] : titres} collant={!adj} ouvert={ouvert} onBascule={bascule} />}>
                  {b.rows.length > 0 && renderUn(b.rows, false, true)}
                </BlocRepliable>
              </section>
            ))}
          </>
        );
      })()
    ) : parSections && !featured ? (
      <>
        {groupBySection(list, lieu).map((g) => (
          <section key={g.section} className={styles.bloc} aria-labelledby={`sec-${g.section}`}>
            <SectionHead section={g.section} n={g.rows.length} />
            {g.rows.length > 0 && renderUn(g.rows, false)}
          </section>
        ))}
      </>
    ) : (
      renderUn(list, featured)
    );

  /**
   * HUIT LIGNES, PUIS « VOIR LES N LIGNES » (3 novembre 2026).
   *
   * Les États en portent quarante-huit : même seuls sur la page, ils en feraient 6 000 px. La section ne montre que
   * ses huit premières lignes, et « Voir les N lignes » rend les autres — comme « Tout voir » de l'Accueil. Une
   * recherche ou un filtre actif n'abrège rien : on cherche dans tout.
   */
  const abrege = lieu === "cote" && Boolean(sectionChoisie) && !q && filterCount === 0 && deployee !== sectionChoisie;
  const render = (list: Row[], featured: boolean) => {
    const tronque = abrege && !featured && list.length > LIGNES_VISIBLES;
    return (
      <>
        {rendreListe(tronque ? list.slice(0, LIGNES_VISIBLES) : list, featured)}
        {tronque && (
          <button type="button" className={styles.voirTout} onClick={() => setDeployee(sectionChoisie ?? null)}>
            <span>{t("Voir toutes les lignes")}</span>
            <span aria-hidden="true">→</span>
          </button>
        )}
      </>
    );
  };

  return (
    <SuivisContext.Provider value={armees}>
    <div className={styles.wrap} ref={wrapRef}>
      {/* L'en-tête nomme la cote et renvoie aux fonds : il n'a rien à dire sur
          une page d'adjudications, qui a son propre titre et son calendrier. */}
      {lieu === "cote" && <TitresHead fundsCount={fundsCount} />}
      {/* LA BANDE DES SECTIONS SORT DE « top », ET C EST CE QUI LA REND
          COLLANTE. Un element collant ne depasse pas la boite de son parent :
          dans « top », qui est un bloc court en haut de page, elle se
          decollait au bout de quarante pixels et partait avec lui. Mesure :
          elle se retrouvait a -1223 apres un defilement de 1400. Son parent
          est donc « wrap », aussi haut que la liste. */}
      {/* LA BANDE DES SECTIONS NE PARAÎT PLUS SUR LES ADJUDICATIONS : le
          titre de chaque bloc y est le sommaire, comme sur les fonds, et deux
          rangements au choix auraient demandé deux barres. */}
      <SectionChips
        sections={lieu === "cote" ? ["actions", "etats", "regionales", "entreprises", "souscription"] : SECTIONS[lieu]}
        counts={sectionCounts}
        selected={sectionChoisie}
        filtrant
        liens={
          lieu === "adjudications" && !desk
            ? [
                { cle: "resultats", icone: "resultats", nom: t("Résultats"), href: "/marche/adjudications" },
              ]
            : []
        }
        onChange={(k) => update({ section: k ?? (lieu === "cote" ? "tout" : undefined), instrument: undefined, pays: lieu === "cote" ? undefined : country.size ? [...country].join(",") : undefined })}
      />
      {lieu === "cote" && sectionChoisie === "etats" && <PastillesPays pays={paysDesEtats} selected={country} onChange={(p) => update({ pays: p })} />}
      <div className={styles.top} ref={top}>
        <div className={styles.toolbar} data-coach="titres-filtres">
          <label className={styles.search}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder={lieu === "cote" && sectionChoisie ? t("Recherche dans {s}", { s: t(SECTION_COURT[sectionChoisie]) }) : t("Recherche")}
              aria-label={t("Rechercher")}
              defaultValue={q}
              ref={searchInput}
              autoComplete="off"
              onChange={(e) => {
                setDraft(e.target.value);
                update({ q: e.target.value || undefined });
              }}
              onFocus={(e) => {
                setDraft(e.target.value);
                setChamp(true);
              }}
              onBlur={() => window.setTimeout(() => {
                setDraft("");
                setChamp(false);
              }, 150)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setDraft("");
                // Entrée vaut choisir : on a fini de taper, on veut voir.
                if (e.key === "Enter") {
                  retenir(e.currentTarget.value);
                  commitSearch(() => setDraft(""));
                }
              }}
            />
            {/* LA CROIX EST À NOUS (21 novembre 2026, le client : « faciliter la suppression de la recherche ; la croix laissait la liste déroulante visible »). Celle du navigateur vide le champ mais laisse le champ actif, donc la liste des récents s'ouvre dessous. Cette croix vide le champ, retire le filtre, ferme la liste et quitte le champ, d'un seul toucher de 44 px. */}
            {(Boolean(q) || draft !== "") && (
              <button
                type="button"
                className={styles.effacer}
                aria-label={t("Effacer la recherche")}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const champDeSaisie = searchInput.current;
                  if (champDeSaisie) champDeSaisie.value = "";
                  setDraft("");
                  setChamp(false);
                  update({ q: undefined });
                  champDeSaisie?.blur();
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            )}
            {/* what the typed letters match: lines, issuers, ISINs; a tap fills the field and filters the list */}
            {suggestions.length > 0 && (
              <ul className={styles.suggest} role="listbox">
                {suggestions.map((sug) => (
                  <li key={sug.kind + sug.text}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        const input = (e.currentTarget.closest("label") as HTMLLabelElement).querySelector("input");
                        if (input) input.value = sug.text;
                        retenir(sug.text);
                        commitSearch(() => {
                          setDraft("");
                          update({ q: sug.text });
                        });
                      }}
                    >
                      <em>{t(sug.kind)}</em>
                      <b>{sug.text}</b>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {champ && draft === "" && !q && (recents.length > 0 || dansLaSelection.length > 0) && (
              <ul className={styles.suggest} role="listbox">
                {recents.length > 0 && <li className={styles.suggestTitre}>{t("Récents")}</li>}
                {recents.map((texte) => (
                  <li key={`r-${texte}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        const input = (e.currentTarget.closest("label") as HTMLLabelElement).querySelector("input");
                        if (input) input.value = texte;
                        commitSearch(() => {
                          setDraft("");
                          update({ q: texte });
                        });
                      }}
                    >
                      <b>{texte}</b>
                    </button>
                  </li>
                ))}
                {dansLaSelection.length > 0 && <li className={styles.suggestTitre}>{lieu === "cote" && sectionChoisie ? t("Dans {s}", { s: t(SECTION_COURT[sectionChoisie]) }) : t("Dans cette liste")}</li>}
                {dansLaSelection.map((sug) => (
                  <li key={`s-${sug.kind}-${sug.text}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        const input = (e.currentTarget.closest("label") as HTMLLabelElement).querySelector("input");
                        if (input) input.value = sug.text;
                        retenir(sug.text);
                        commitSearch(() => {
                          setDraft("");
                          update({ q: sug.text });
                        });
                      }}
                    >
                      <em>{t(sug.kind)}</em>
                      <b>{sug.text}</b>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </label>
          {!minimal && <button type="button" className={styles.sheetBtn} data-actif={filterCount > 0 ? "oui" : undefined} onClick={() => setSheet(true)} aria-haspopup="dialog">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
            {t("Filtrer")}{filterCount > 0 ? ` · ${filterCount}` : ""}
          </button>}
          {/* L'AFFICHAGE — TRI, REGROUPEMENT, VUE, DENSITÉ, TOUT EFFACER — EST DERRIÈRE UN SEUL BOUTON (4 novembre 2026, choix C de
              la planche) : la même barre sur Titres, Fonds et Adjudications. Ces quatre commandes se règlent une fois ; elles tenaient
              autant de place que celles qu'on touche à chaque visite. Les adjudications ont la recherche depuis le 4 novembre 2026 ; leur tri reste celui de la page (clôture). */}
          {!minimal && (
          <Affichage
              tri={!adj ? { quoi: t("Trier par"), valeur: sort, options: dispo.tris.map((k) => [k, t(k === "variation" ? TRI_DE_VARIATION[periode] : SORT_LABEL[k])] as [string, string]), onChange: (v) => update({ tri: v, sens: undefined }), sens: dir, onSens: () => update({ sens: dir === "asc" ? "desc" : "asc" }) } : undefined}
              groupe={sommaire ? { quoi: t("Grouper par"), valeur: sansGroupe ? "aucun" : grouped ? "emetteur" : "type", options: GROUPEMENTS.map(([k, l]) => [k, t(l)] as [string, string]), onChange: (v) => update({ groupe: v === "type" ? undefined : v }) } : undefined}
              vue={!phone ? { quoi: t("Vue"), valeur: view, options: VIEWS.map((v) => [v, t(VIEW_LABEL[v])] as [string, string]), onChange: (v) => update({ vue: v }) } : undefined}
              densite={view === "cards" && !desk}
              onReset={reset}
              aEffacer={aEffacer}
            />
          )}
          {/* LA PÉRIODE, SUR LA MÊME LIGNE (28 novembre 2026) : une seule commande pour la courbe, la variation, le filtre et le tri. Une période que la cote ne couvre pas reste, éteinte, avec sa raison. */}
          {!minimal && peutChoisirLaPeriode && (
            <>
            <ChoixPeriode
              valeur={periode}
              options={PERIODES_DE_LA_LISTE.map((p) => ({ valeur: p.cle, libelle: t(p.libelle), indisponible: periodesServies[p.cle] ? undefined : t("historique insuffisant") }))}
              onChange={(v) => {
                const p = PERIODES_DE_LA_LISTE.find((x) => x.cle === v);
                signalerUnChangementDePeriode(p ? t(p.libelle) : v);
                update({ periode: v === PERIODE_DE_LA_LISTE_PAR_DEFAUT ? undefined : v });
              }}
            />
            <AnimerLaPeriode />
            </>
          )}
          {repli && repli.ids.length > 1 && <FoldAll group={repli.group} ids={repli.ids} />}
          <div className={styles.filters}>
          {(dispo.filtres.instrument || kind.size > 0) && <Dropdown
            label={t("Instrument")}
            items={SEGMENTS.filter((sg) => !segment || sg === segment).flatMap((sg) => [[`#${sg}`, SEGMENT_LABEL[sg]] as [string, string], ...FAMILIES().filter((f) => familySegment(f) === sg).map((f) => [f, familyLabel(f)] as [string, string])])}
            selected={kind}
            comptes={comptes.instrument}
            onChange={setFilter("instrument")}
          />}
          {(dispo.filtres.pays || country.size > 0) && <Dropdown label={t("Pays")} items={COUNTRIES.map((c) => [c, c])} selected={country} comptes={comptes.pays} onChange={setFilter("pays")} />}
          {(dispo.filtres.statut || status.size > 0) && <Dropdown label={t("Statut")} items={STATUSES} selected={status} comptes={comptes.statut} onChange={setFilter("statut")} />}
          {(dispo.filtres.duree || tenor.size > 0) && <Dropdown label={t("Durée")} items={TENORS} selected={tenor} onChange={setFilter("duree")} />}
          {(dispo.filtres.rendement || yr.min != null || yr.max != null) && <YieldDropdown values={yieldsRestants} ensemble={yields} min={yr.min} max={yr.max} onChange={setYield} />}
          {(["cloture", "ticket", "dividende", "variation"] as CleDeFacette[]).map((cle) => (dispo.filtres[cle] || extra[cle].size > 0) && <Dropdown key={cle} label={t(cle === "variation" ? FACETTE_DE_VARIATION[periode] : TITRE_DE_FACETTE[cle])} items={VALEURS_DE_FACETTE[cle]} selected={extra[cle]} comptes={comptes[cle]} onChange={setFilter(cle)} />)}
          {(filterCount > 0 || q) && (
            <button type="button" className={styles.clear} onClick={reset}>
              {t("Effacer")}
            </button>
          )}
          </div>
        </div>
        {minimal && (
          <div className={styles.bandeauUneLigne} role="status">
            <span>{dispo.lignes === 1 ? t("1 ligne dans {s} : rien à filtrer.", { s: sectionChoisie ? t(SECTION_COURT[sectionChoisie]) : t("cette liste") }) : t("Aucune ligne dans {s}.", { s: sectionChoisie ? t(SECTION_COURT[sectionChoisie]) : t("cette liste") })}</span>
            {lieu === "cote" && sectionChoisie && <button type="button" onClick={() => update({ section: "tout" })}>{t("Voir tous les titres")} →</button>}
          </div>
        )}
        {chipsVisibles.length > 0 && (
          <div className={styles.activeRow}>
            {chipsVisibles.map((c) => (
              <button key={c.key + c.value} type="button" className={`${styles.chipBtn} ${styles.chipOn}`} onClick={() => toggle(c.key, c.value, c.single)} aria-label={`${t("Retirer le filtre")} ${c.label}`}>
                {c.label} <span aria-hidden="true">×</span>
              </button>
            ))}
            {/* Le « Tout effacer » de cette rangée est parti : celui de la
                ligne des commandes est toujours là, à portée, et deux
                boutons du même nom à deux centimètres se disputaient le
                même geste. */}
          </div>
        )}
      </div>
      <FilterSheet
        trie={false}
        open={sheet}
        onClose={() => setSheet(false)}
        groups={groups.filter((g) => dispo.filtres[g.key as keyof typeof dispo.filtres] || g.selected.size > 0)}
        comptes={comptes}
        onToggle={toggle}
        onClear={reset}
        /* LA JAUGE DU RENDEMENT A QUITTÉ LA FEUILLE SUR LA COTE : le nuage
           règle déjà cette plage, et la même borne commandée à deux endroits
           est une borne dont on ne sait plus lequel la tient. Elle reste aux
           adjudications, qui n'ont pas de nuage. */
        gauge={adj && (dispo.filtres.rendement || yr.min != null || yr.max != null) ? <YieldGauge values={yieldsRestants} ensemble={yields} min={yr.min} max={yr.max} onChange={setYield} /> : null}
        extra={
          adj && (dispo.filtres.duree || dr.min != null || dr.max != null) ? (
            /* LA DURÉE EN JAUGE, et rien d'autre. Ce qui a été retiré de
               cette feuille pour la page des adjudications, et pourquoi :
               la RECHERCHE, parce qu'on ne connaît pas une séance par son
               nom ; le TRI, parce qu'une séance se lit par sa clôture et
               que c'est déjà l'ordre ; le GROUPEMENT par émetteur, parce
               qu'il recoupe le pays, qui est un filtre juste au-dessus ; les
               VUES, parce qu'on ne règle pas trois présentations devant huit
               lignes. */
            <div className={styles.fg}>
              <span>{t("Durée")}</span>
              <DureeGauge values={dureesRestantes} ensemble={durees} min={dr.min} max={dr.max} onChange={(min, max) => update({ ans: dureeRangeParam(min, max) })} />
            </div>
          ) : (
            /* LA FEUILLE NE PORTE PLUS QUE DES FILTRES, et c'est ce que son
               titre promet. Elle recopiait la recherche, le groupement, le
               tri et les vues, tous déjà posés sur la barre au-dessus de la
               liste : quatre commandes en double, dont deux ne s'accordaient
               pas toujours avec leur jumelle. Une feuille qui s'appelle
               « Filtrer » filtre. */
            null
          )
        }
      />
      {/* LES DEUX BOUTONS DU COIN, montés ensemble et sur le même signal :
          les filtres à gauche, le retour en haut à droite. Ils vivaient à
          deux endroits et répondaient à deux questions, donc ils
          paraissaient l'un après l'autre. */}
      {/* LE BOUTON FLOTTANT EST PARTI : il couvrait une rangée de la liste
          en bas d'écran, là où le pouce lit, et la feuille des filtres se
          rouvre par sa propre commande en haut. */}
      <BackToTop watch={top} />

      <div className={styles.meta}>
        <Link className={styles.compareLink} href="/comparer">
          {t("Comparer deux lignes")}
        </Link>
        {/* Le rangement est monté sur la ligne du filtre, avec le
            resserrement : trois commandes d'une même famille sur une seule
            ligne. La case à cocher ne survit que là où il n'y a pas de
            sommaire, c'est-à-dire nulle part aujourd'hui — elle attend un
            troisième lieu. */}
        {!sommaire && (
          <label className={styles.groupToggle}>
            <input type="checkbox" checked={grouped} onChange={(e) => update({ groupe: e.target.checked ? "emetteur" : undefined })} />
            {t("Grouper par émetteur")}
          </label>
        )}
      </div>

      {/* LE NUAGE NE PARAÎT QUE SUR LA COTE. Aux adjudications, huit séances
          de la même famille se lisent dans leurs deux jauges, qui posent déjà
          les mêmes bornes ; ailleurs il n'y a pas d'échéance à porter en
          abscisse. Il se tient entre les commandes et la liste parce qu'il
          est les deux : il montre, et il resserre. */}
      {/* LE NUAGE « RENDEMENT ET DURÉE » NE S'APPLIQUE PAS AUX ACTIONS (3 novembre 2026). Il place chaque ligne par son rendement
          à l'échéance et sa durée : une action n'a ni l'un ni l'autre — son « rendement » est un dividende, et elle n'a pas
          d'échéance. Sur la section « Actions », il disait « 0 lignes » : il est donc caché, et il revient avec les autres sections. */}
      {/* UNE BARRE N'EST OFFERTE QUE SI ELLE DESSINE QUELQUE CHOSE (planche « Investir », 4A, 17 novembre 2026). Le nuage veut au moins trois points : avec un ou deux, il déployait un cadre presque
          vide sous « de 6,9 % à 6,9 % ». Sous ce seuil, une ligne de chiffres dit la fourchette ; sur « Souscription », le tracé utile est le calendrier des clôtures. */}
      {lieu === "cote" && sectionChoisie !== "actions" && sectionChoisie !== "souscription" && nuageUtile && (
        <BandeauRepliable
          titre={t("Rendement et durée")}
          ouvert={nuageOuvert}
          surOuvrir={(v) => update({ nuage: v ? "1" : undefined })}
          resume={
            <>
              {/* UNE SEULE CLEF POUR LA FOURCHETTE. « de » et « à »
                  traduits séparément donnaient « of 4,6 % at 11,1 % » :
                  deux mots-outils n'ont pas de sens hors de leur phrase. */}
              {resumeNuage.n > 0 && <span>{t("de {bas} à {haut}", { bas: fmtPct(resumeNuage.bas, 1), haut: fmtPct(resumeNuage.haut, 1) })}</span>}
              {dr.min != null || dr.max != null || yr.min != null || yr.max != null ? <span className={styles.resumePose}>{t("plage posée")}</span> : null}
            </>
          }
        >
        <NuageTitres
          points={pointsDuNuage}
          mesure={mesure}
          surMesure={(m) => update({ mesure: m === MESURE_PAR_DEFAUT ? undefined : m })}
          duree={dr}
          rendement={yr}
          epingles={epingles}
          surEpingle={basculerEpingle}
          surZone={(z) =>
            update({
              ...(z.duree ? { ans: dureeRangeParam(z.duree.min, z.duree.max) } : {}),
              ...(z.rendement ? { rendement: yieldRangeParam(z.rendement.min, z.rendement.max) } : {}),
            })
          }
        />
        </BandeauRepliable>
      )}
      {lieu === "cote" && sectionChoisie !== "actions" && sectionChoisie !== "souscription" && !nuageUtile && resumeNuage.n > 0 && (
        <p className={styles.resumeSeul}>{resumeNuage.bas === resumeNuage.haut ? t("Rendement : {v}", { v: fmtPct(resumeNuage.bas, 1) }) : t("Rendement : de {bas} à {haut}", { bas: fmtPct(resumeNuage.bas, 1), haut: fmtPct(resumeNuage.haut, 1) })}</p>
      )}
      {lieu === "cote" && sectionChoisie === "souscription" && calendrierDesClotures.length >= 2 && (
        <BandeauRepliable
          titre={t("Calendrier des clôtures")}
          ouvert={nuageOuvert}
          surOuvrir={(v) => update({ nuage: v ? "1" : undefined })}
          resume={<span>{prochaineCloture ? t("prochaine : {d}", { d: dates.fmtDate(prochaineCloture, false) }) : t("{n} clôturées", { n: String(calendrierDesClotures.length) })}</span>}
        >
          <ul className={styles.calendrier}>
            {calendrierDesClotures.map((c) => (
              <li key={c.id}>
                <span>{dates.fmtDate(c.at, false)}</span>
                <b>{t(c.titre)}</b>
              </li>
            ))}
          </ul>
        </BandeauRepliable>
      )}

      {/* LES LIGNES ÉPINGLÉES, JUSTE SOUS LE TRACÉ. Elles quittent la liste
          et viennent se poser là, pour qu'un point désigné se lise sans
          perdre le nuage de vue. La croix les renvoie à leur place. */}
      {lieu === "cote" && lignesEpinglees.length > 0 && (
        <section className={styles.epingles} aria-label={t("Lignes épinglées")}>
          <div className={styles.epinglesTete}>
            <span>{t("Lignes épinglées")}</span>
            <button type="button" className={styles.detacherTout} onClick={() => update({ epingle: undefined })}>
              {t("Tout détacher")}
            </button>
          </div>
          {/* LA CARTE S'AMÈNE SOUS LES YEUX, ET SON REMPLACEMENT SE VOIT.
              Elle se pose au-dessus de la liste, donc souvent au-dessus du
              point qu'on vient de toucher : qui avait descendu la page pour
              atteindre le tracé ne voyait rien arriver, et repointait le même
              point en croyant avoir manqué sa cible. */}
          <AireEpinglee cle={lignesEpinglees.map(({ o }) => o.id).join(",")}>
            {lignesEpinglees.map(({ o, s: som }) => (
              <div key={o.id} className={styles.epingle}>
                <OfferCard o={o} s={som} suivi={armees.has(o.id)} courbe={o.isin ? courbes?.[o.isin] : undefined} />
                <button type="button" className={styles.detacher} onClick={() => basculerEpingle(o.id)} aria-label={`${t("Détacher")} ${t(o.title)}`} title={t("Détacher")}>
                  ×
                </button>
              </div>
            ))}
          </AireEpinglee>
        </section>
      )}

      {adj && rows.length > 0 && <BandeSeances rows={rows} nowIso={nowIso} />}

      {cadre.length > 0 && (
        <section className={styles.featured} aria-label={t("À la une")}>
          <div className={styles.featuredHead}>
            <span className="eyebrow">{t("À la une · sélection du desk")}</span>
            <small>{t("Une sélection, pas un conseil : chaque ligne se lit dans sa fiche.")}</small>
          </div>
          {render(cadre, true)}
        </section>
      )}

      {rows.length === 0 && (
        <div className="empty">
          {q.trim() && sectionChoisie ? t("« {q} » : aucune ligne dans {s}.", { q: q.trim(), s: t(SECTION_COURT[sectionChoisie]) }) : t("Aucune ligne ne correspond à ces filtres.")}
          {horsSelection > 0 && (
            <>
              {" "}
              <button type="button" className={styles.elargir} onClick={() => update({ section: "tout" })}>
                {horsSelection === 1 ? t("Chercher dans tous les titres (1 ligne)") : t("Chercher dans tous les titres ({n} lignes)", { n: String(horsSelection) })} →
              </button>
            </>
          )}
        </div>
      )}
      {/* ce que la recherche vient de rendre : c’est cela qu’on ramène sous les yeux quand le clavier se retire */}
      <div ref={searchList} className={styles.debutDeListe}>{rest.length > 0 && render(rest, false)}</div>
      {!desk && <CoachMarks
        id="titres"
        stops={visiteDesTitres({ vue: view === "cards" ? (densite === "compact" ? "compactes" : "detaillees") : view === "list" ? "liste" : "tableau", page: lieu === "adjudications" ? "adjudications" : "cote", t })}
      />}
    </div>
    </SuivisContext.Provider>
  );
}
