import { fluxDeLAnnonce } from "@/lib/domain/annonce-flux";
import {
  dureeRestante,
  erreurDEcheance,
  erreurDIsin,
  erreurDeTaux,
  facialDe,
  repereDuTitre,
  validerLeTitre,
  type InstrumentDuTresor,
  type Periodicite,
  type Remboursement,
  type Repere,
  type Sens,
  type TitreDeclare,
  type Tresor,
} from "@/lib/domain/place-de-marche";

/**
 * LE CALCUL D'UNE ANNONCE, UNE SEULE FOIS (30 novembre 2026, planche « Cinq retouches », 1A) : l'écran de saisie et la page « Relire et confirmer » lisent le même brouillon et en tirent les mêmes montants.
 *
 * LE CLIENT ENTRE LE MONTANT OU LE NOMBRE DE TITRES, l'autre se calcule par la valeur nominale d'un titre : `source` dit lequel il a tapé en dernier. Un montant qui n'est pas un multiple du nominal est
 * refusé avec sa raison, jamais arrondi en silence.
 */
export interface Brouillon {
  sens: Sens;
  tresor: Tresor | "";
  instrument: InstrumentDuTresor | "";
  taux: string;
  date: string;
  remb: Remboursement | "";
  /** Coupons par an, un OTA seulement : annuel tant qu'on n'a pas choisi autre chose. */
  periodicite: Periodicite;
  nominal: string;
  isin: string;
  /** Le nombre de titres tel que tapé. */
  nb: string;
  /** Le montant (facial) tel que tapé. */
  mt: string;
  /** Lequel des deux le client a tapé en dernier. */
  source: "titres" | "montant";
  prix: string;
  decoupage: boolean;
}

export const BROUILLON_VIDE: Brouillon = { sens: "vend", tresor: "", instrument: "", taux: "", date: "", remb: "", periodicite: 1, nominal: "", isin: "", nb: "", mt: "", source: "montant", prix: "", decoupage: false };

export const nombre = (v: string): number => Number(v.replace(/[^\d.,]/g, "").replace(",", "."));
/** « 14022031 » devient « 14/02/2031 » au fil de la frappe. */
export const masquerLaDate = (v: string): string => {
  const c = v.replace(/\D/g, "").slice(0, 8);
  return c.length > 4 ? `${c.slice(0, 2)}/${c.slice(2, 4)}/${c.slice(4)}` : c.length > 2 ? `${c.slice(0, 2)}/${c.slice(2)}` : c;
};
export const enIso = (v: string): string => (v.length === 10 ? `${v.slice(6)}-${v.slice(3, 5)}-${v.slice(0, 2)}` : "");
export const enJourMoisAnnee = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/** Ce qui reste à renseigner pour relire l'annonce : une clef par chose, dite par l'écran. */
export type Manque = "montant" | "prix" | "titre";

/**
 * L'ANNONCE D'ACHAT SE DIT EN MONTANT (7 décembre 2026, le client : « des montants facial sans la valeur du titre ni le nombre de titres », « les conditions en moins »). Qui cherche un titre dit combien de facial il veut :
 * la valeur d'un titre prend celle du Trésor (10 000 FCFA, partout au catalogue), le nombre s'en déduit, et le découpage est permis (à partir du facial minimum de la maison).
 */
export const NOMINAL_PAR_DEFAUT = 10_000;

export function calculer(b0: Brouillon, reperes: Repere[], aujourdhui: string) {
  const achat = b0.sens === "achete";
  const b: Brouillon = achat ? { ...b0, source: "montant", nominal: b0.nominal || String(NOMINAL_PAR_DEFAUT), decoupage: true } : b0;
  const iso = enIso(b.date);
  const titre: TitreDeclare | null =
    b.tresor && b.instrument
      ? { tresor: b.tresor, instrument: b.instrument, echeance: iso, taux: nombre(b.taux), nominal: nombre(b.nominal), ...(b.instrument === "OTA" ? { remboursement: b.remb || ("in_fine" as const), periodicite: b.periodicite } : {}), ...(b.isin.trim() ? { isin: b.isin } : {}) }
      : null;
  const valide = titre ? validerLeTitre(titre, aujourdhui) : { ok: false as const, erreur: "" };
  const eTaux = b.taux !== "" ? erreurDeTaux(nombre(b.taux)) : undefined;
  const eDate = b.date.length === 10 ? erreurDEcheance(iso, aujourdhui) : undefined;
  const eIsin = erreurDIsin(b.isin, b.tresor);
  const duree = b.date.length === 10 && !eDate ? dureeRestante(iso, aujourdhui) : undefined;

  /* Le montant et le nombre de titres : l'un se tape, l'autre se déduit du nominal. */
  const nominal = nombre(b.nominal);
  const montantTape = nombre(b.mt);
  const titresTapes = Math.floor(nombre(b.nb));
  const multiple = b.source === "montant" && nominal > 0 && montantTape > 0 ? montantTape / nominal : undefined;
  const eMultiple = multiple != null && !Number.isInteger(multiple) ? { nominal } : undefined;
  const nbTitres = b.source === "titres" ? (titresTapes >= 1 ? titresTapes : 0) : multiple != null && Number.isInteger(multiple) ? multiple : 0;
  const facial = nominal > 0 && nbTitres >= 1 ? facialDe(nbTitres, nominal) : 0;

  /* UN BON A UN PRIX EN MARCHÉ SECONDAIRE (30 novembre 2026, le client : « un BTA peut avoir un prix en marché secondaire »). Il se cote en taux à l'émission, mais s'échange entre clients à un prix, comme un OTA. */
  const prixNum = nombre(b.prix);
  const valeur = facial > 0 && prixNum > 0 ? (facial * prixNum) / 100 : 0;
  const repere = valide.ok ? repereDuTitre(valide.titre, reperes) : undefined;
  const ecart = repere && prixNum > 0 ? ((prixNum - repere) / repere) * 100 : undefined;

  /* CE QUE LE TITRE VERSE, LE COUPON COURU ET LE RENDEMENT : une seule fonction (`annonce-flux.ts`), la même à la saisie, à la relecture et sur l'annonce. */
  const flux = valide.ok && nbTitres >= 1 && prixNum > 0 ? fluxDeLAnnonce(valide.titre, nbTitres, prixNum, aujourdhui) : undefined;

  const manque: Manque[] = [];
  if (facial <= 0) manque.push("montant");
  if (!(prixNum > 0)) manque.push("prix");
  if (!valide.ok) manque.push("titre");
  /* Ce qui empêche le titre d'être complet, dit par le domaine : la barre du bas le répète, pour qu'on sache quoi toucher. */
  const detail = titre && !valide.ok ? valide.erreur : "";
  return { achat, decoupage: b.decoupage, titre, valide, detail, eTaux, eDate, eIsin, duree, nominal, nbTitres, facial, eMultiple, prixNum, valeur, repere, ecart, flux, manque, pret: manque.length === 0 };
}
