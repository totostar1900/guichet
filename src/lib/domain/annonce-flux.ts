import { amortCalc, daysBetween, solveIrr } from "@/lib/finance";
import type { Periodicite, TitreDeclare } from "./place-de-marche";

/**
 * CE QU'UN TITRE ANNONCÉ VERSE, ET CE QUE L'ACHETEUR RÈGLE (7 décembre 2026, planche « Annonces du secondaire », 3A et 4B).
 *
 * UNE SEULE FONCTION POUR TOUTES LES PAGES (saisie, relecture, annonce publique) : elle ne calcule rien elle-même, elle appelle `amortCalc` de `finance.ts`, la référence de la maison, et range ce qu'il rend.
 *
 * ON NE DEMANDE NI LES DATES DE COUPON NI LE DERNIER COUPON : les dates sont les anniversaires de l'échéance, à la périodicité choisie (annuelle par défaut) ; le dernier coupon est la date qui précède le règlement. Seule la périodicité se demande, parce qu'elle varie d'un titre à l'autre.
 *
 * UN OTA IN FINE est un échéancier à un seul remboursement : le capital en une fois, à l'échéance (`graceUntil` = la veille de l'échéance). UN OTA AMORTISSABLE est supposé amorti en parts égales à chaque échéance de coupon : l'annonce ne porte pas le tableau d'amortissement du Trésor, et la page le dit (`supposition`). UN BON n'a ni coupon ni coupon couru : un seul flux, le nominal à l'échéance.
 *
 * LE COUPON COURU COURT JUSQU'AU RÈGLEMENT, pas jusqu'à l'annonce : ici il est calculé « au jour donné » et il est recalculé à la date de règlement de l'accord. Le rendement est celui du prix payé, coupon couru compris ; ce n'est pas une promesse.
 */
export interface FluxDeLAnnonce {
  /** Les versements du titre, du plus proche au plus lointain : coupon et capital séparés, pour tous les titres offerts. */
  versements: { date: string; coupon: number; capital: number }[];
  /** Le coupon couru au jour donné ; absent pour un bon. */
  couru?: { jours: number; parTitre: number; total: number };
  /** Ce que règle l'acheteur : le prix net plus le coupon couru. */
  aRegler: number;
  /** Le prix net en francs (facial × prix). */
  valeur: number;
  /** Rendement actuariel brut à ce prix, en % par an. */
  rendement?: number;
  /** Vrai quand l'amortissement est supposé en parts égales. */
  supposition: boolean;
}

const iso = (d: Date): string => d.toISOString().slice(0, 10);
const veille = (j: string): string => iso(new Date(Date.parse(j) - 86_400_000));

export function fluxDeLAnnonce(titre: TitreDeclare, titres: number, prixPct: number, aujourdhui: string): FluxDeLAnnonce | undefined {
  const jour = aujourdhui.slice(0, 10);
  if (!(titres >= 1) || !(prixPct > 0) || !(titre.nominal > 0) || titre.echeance <= jour) return undefined;
  const facial = titres * titre.nominal;
  const valeur = (facial * prixPct) / 100;
  if (titre.instrument === "BTA") {
    const rendement = solveIrr(valeur, [{ t: daysBetween(jour, titre.echeance) / 365, amount: facial }]);
    return { versements: [{ date: titre.echeance, coupon: 0, capital: facial }], aRegler: valeur, valeur, rendement, supposition: false };
  }
  const periodes: Periodicite = titre.periodicite ?? 1;
  const amorti = titre.remboursement === "amortissable";
  const r = amortCalc({ nominal: titre.nominal, couponRate: titre.taux, settleOn: jour, maturityOn: titre.echeance, periodsPerYear: periodes, ...(amorti ? {} : { graceUntil: veille(titre.echeance) }) }, facial, prixPct);
  const n = r.flows.length;
  const versements = r.flows.map((f, i) => {
    const capital = amorti ? facial / n : i === n - 1 ? facial : 0;
    return { date: iso(f.date), coupon: Math.round(f.amount - capital), capital: Math.round(capital) };
  });
  return {
    versements,
    couru: { jours: r.accruedDays, parTitre: r.accruedPerTitle, total: Math.round(r.accrued) },
    aRegler: Math.round(r.outlay),
    valeur,
    rendement: r.irr,
    supposition: amorti,
  };
}
