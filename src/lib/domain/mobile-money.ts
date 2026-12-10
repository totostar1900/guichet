/**
 * LE VERSEMENT PAR MOBILE MONEY : UN PAIEMENT QUI SE FINIT SUR LE TÉLÉPHONE DU CLIENT.
 *
 * Décidé le 10 décembre 2026 (planche « Verser par mobile money », 1A 2A 3A 4A, textes validés) :
 *
 *   · périmètre : le Cameroun seul, Orange Money et MTN MoMo ; les cinq autres pays attendent
 *     qu'un agrégateur confirme ses opérateurs (Airtel Money, Moov Money…) ;
 *   · la maison porte les frais (code marchand) : le client lit « Frais : 0 FCFA », une seule ligne ;
 *   · aucun plafond de Guichet, aucune obligation que le numéro soit au nom du client ;
 *   · les fonds encaissés vont sur le compte de cantonnement ;
 *   · aucune intervention du desk : l'avis de l'opérateur crédite la provision tout seul.
 *
 * TROIS RÈGLES GOUVERNENT CE FICHIER.
 *
 *   1. UN VERSEMENT NE CRÉDITE QU'UNE FOIS. L'avis d'un opérateur arrive deux fois, parfois dans
 *      le désordre : l'état passe de « en attente » à « réglé » par une écriture conditionnelle, et
 *      c'est elle qui décide, jamais un contrôle d'écran. Un versement réglé dont le crédit a échoué
 *      se répare au passage suivant au lieu de créditer deux fois.
 *
 *   2. UN DÉLAI D'ATTENTE N'EST PAS UN REFUS. Le décompte de l'écran est une courtoisie : l'opérateur
 *      peut encore répondre après deux minutes. Seul l'opérateur dit « refusé » ou « expiré » ;
 *      un versement resté en attente est lu comme tel, et son avis tardif crédite quand même.
 *
 *   3. LE CLIENT LIT UNE LIGNE DE FRAIS. Qu'elle soit à zéro parce que la maison les porte ne change
 *      pas la règle : jamais qui les perçoit, jamais leur décomposition.
 */

/** Les opérateurs qu'on ouvre. Un pays se lit dans `PAYS_OUVERTS`. */
export type OperateurMM = "orange" | "mtn";

export const OPERATEURS: Record<OperateurMM, { nom: string }> = {
  orange: { nom: "Orange Money" },
  mtn: { nom: "MTN MoMo" },
};

/**
 * Les pays ouverts au versement, et les opérateurs qu'on y propose. UN SEUL ENDROIT : ouvrir le Gabon
 * ou le Tchad, c'est ajouter une ligne ici (avec l'opérateur dans `OPERATEURS`) une fois qu'un
 * agrégateur a confirmé qu'il le sert.
 */
export const PAYS_OUVERTS: Record<string, { nom: string; indicatif: string; operateurs: OperateurMM[] }> = {
  CM: { nom: "Cameroun", indicatif: "237", operateurs: ["orange", "mtn"] },
};

/** Le pays par défaut d'un client dont le compte ne dit rien : le seul ouvert. */
export const PAYS_PAR_DEFAUT = "CM";

/** Le temps qu'on laisse au client pour valider sur son téléphone, côté écran seulement (règle 2). */
export const DELAI_DE_VALIDATION_S = 120;

export type EtatDuVersementMM =
  | "en_attente" // la demande est partie, le client n'a pas encore tapé son code
  | "regle" // l'opérateur a débité : la provision est créditée
  | "refuse" // l'opérateur a refusé (fonds insuffisants, code faux, plafond de l'opérateur…)
  | "expire"; // l'opérateur dit que la demande n'a plus cours

export const EST_FINAL = (e: EtatDuVersementMM) => e !== "en_attente";

/** Un versement, tel qu'il se garde. */
export interface VersementMM {
  id: string;
  userId: string;
  pays: string;
  operator: OperateurMM;
  /** Le numéro débité, chiffres seuls avec l'indicatif : « 237677000000 ». */
  msisdn: string;
  /** Toujours positif, en FCFA entiers. */
  amount: number;
  /** Ce que le client paie en plus : 0 tant que la maison porte les frais. */
  fee: number;
  state: EtatDuVersementMM;
  /** La clef posée à la création : un double clic ou un rejeu retombe sur la même ligne. */
  idempotencyKey: string;
  /** La référence de l'agrégateur, quand il en a donné une. Unique. */
  providerRef?: string;
  /** Pourquoi l'opérateur a refusé, dans ses mots. */
  reason?: string;
  /** Le mouvement de la provision que ce règlement a produit. */
  cashEntry?: string;
  /** Quand un appelant a pris la charge de créditer : un seul à la fois, voir `reclamerLeCreditMM`. */
  creditReclameLe?: string;
  createdAt: string;
  settledAt?: string;
}

export type NouveauVersementMM = Pick<VersementMM, "userId" | "pays" | "operator" | "msisdn" | "amount" | "fee" | "idempotencyKey">;

/** Ce qu'un opérateur dit d'une demande, une fois traduit par la passerelle. */
export interface AvisMM {
  /** Notre référence (l'id du versement) ou celle de l'agrégateur : l'une des deux, au moins. */
  versementId?: string;
  providerRef?: string;
  etat: Exclude<EtatDuVersementMM, "en_attente">;
  reason?: string;
}

/**
 * Un numéro de portable, saisi comme le client l'écrit : « 6 77 00 00 00 », « 677000000 »,
 * « +237 677 00 00 00 ». On rend les chiffres avec l'indicatif, ou rien si ce n'est pas un numéro du
 * pays. Au Cameroun, un portable a neuf chiffres et commence par 6.
 */
export function normaliserNumero(saisi: string, pays: string = PAYS_PAR_DEFAUT): string | undefined {
  const p = PAYS_OUVERTS[pays];
  if (!p) return undefined;
  let d = saisi.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith(p.indicatif) && d.length === p.indicatif.length + 9) d = d.slice(p.indicatif.length);
  if (!/^6\d{8}$/.test(d)) return undefined;
  return p.indicatif + d;
}

/** « 237677000000 » → « +237 6 77 ** ** 00 » : ce qu'on montre, jamais le numéro en clair. */
export function numeroMasque(msisdn: string): string {
  const p = Object.values(PAYS_OUVERTS).find((x) => msisdn.startsWith(x.indicatif));
  const loc = p ? msisdn.slice(p.indicatif.length) : msisdn;
  if (loc.length !== 9) return "••••" + msisdn.slice(-2);
  return `+${p?.indicatif ?? ""} ${loc[0]} ${loc.slice(1, 3)} •• •• ${loc.slice(7)}`;
}

/** Le montant d'un versement : un nombre entier de francs, au moins un. Aucun plafond de Guichet. */
export function montantValide(n: number): boolean {
  return Number.isInteger(n) && n > 0 && n <= Number.MAX_SAFE_INTEGER;
}

/** Les frais que paie le client. La maison les porte (code marchand) : zéro, et c'est la seule ligne qu'il lit. */
export const fraisDuVersement = (_amount: number): number => 0;

/** Le libellé du mouvement de provision, tel que le client le relit dans « Mes mouvements ». */
export const libelleDuCredit = (v: Pick<VersementMM, "operator">): string => `Versement par ${OPERATEURS[v.operator].nom}`;

/** La pièce du mouvement : de quoi retrouver le paiement chez l'agrégateur. */
export const pieceDuCredit = (v: Pick<VersementMM, "id" | "providerRef">): string => `mobile money ${v.providerRef ?? "sans référence"} · versement ${v.id}`;
