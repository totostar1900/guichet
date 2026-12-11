/**
 * LA PLACE DE MARCHÉ DE GRÉ À GRÉ : LE DOMAINE (28 novembre 2026, discussion avec le client ; la conformité valide le rôle d'arrangeur et le contrat-type).
 *
 * CE QUE C'EST. Des clients postent des annonces d'achat ou de vente sur des lignes quelconques (toutes les lignes sont admises, cotées ou non) et reçoivent des propositions. Purpose n'est ni la bourse ni
 * une contrepartie : il est l'ARRANGEUR de la transaction une fois l'accord de principe pris. Chacun accepte ce rôle en postant ou en répondant ; le contrat d'échange le formalise. Les frais se négocient
 * au cas par cas, DANS UNE FOURCHETTE posée par la direction ; hors fourchette, une dérogation de la direction est nécessaire.
 *
 * LES RÈGLES, LES UNES APRÈS LES AUTRES :
 *  - UNE ANNONCE DÉCRITE PAR SON TITRE EST PUBLIÉE TOUT DE SUITE (7 décembre 2026, le client : « le dépôt doit être immédiat, pas besoin de validation par le desk »). Le desk la lit après coup et peut la RETIRER avec un motif (`retirer`). Seule l'annonce d'une ligne du catalogue passe encore par la modération. Elle est anonyme : la vue publique ne porte jamais l'identité de l'annonceur.
 *  - IL N'Y A PAS DE MESSAGERIE : on ne tape aucun texte (11 décembre 2026, le client : « pas de texte libre »). L'interaction est une PROPOSITION : une quantité (partielle permise) et un PRIX ; répondre au prix de l'annonce vaut accord dès qu'il est accepté.
 *  - ON NÉGOCIE PAR TOURS (11 décembre 2026, le client : le prix et la quantité se discutent « comme sur la messagerie », mais sur la Place). Sur une ligne de dette (OTA, BTA), l'autre partie accepte, CONTRE-PROPOSE ou décline. Chaque tour porte un prix (par pas de 0,05), une quantité, et vaut 48 h : il ENGAGE son auteur jusqu'à son échéance. Dix tours au plus ; au dixième, il reste à accepter ou à décliner. Accepter le tour vivant donne l'accord de principe ci-dessous, inchangé.
 *  - PLUSIEURS PROPOSITIONS SUR UN LOT : l'annonceur choisit la meilleure ; en accepter une retient sa quantité, et quand plus rien n'est offert les autres se ferment « vendu ».
 *  - ON PARLE EN FACIAL, COMME LE MARCHÉ : le montant nominal total (titres × nominal) est ce qu'on lit d'abord, avec le nombre de titres à côté. Le marché est habitué aux montants, pas aux quantités.
 *  - LE DÉCOUPAGE EST UN CHOIX DE L'ANNONCEUR. Permis, on peut échanger une partie du facial (un nombre entier de titres). Non permis, tout ou rien : une proposition porte sur la totalité encore offerte.
 *  - UN ACCORD DE PRINCIPE VIT 72 HEURES. Sans les deux signatures du contrat d'échange dans ce délai, il tombe et la quantité qu'il retenait revient à l'annonce.
 *  - LA QUANTITÉ RETENUE PAR UN ACCORD N'EST PLUS OFFERTE : une annonce de 100 titres dont 40 sont sous accord n'en offre que 60. Une annonce est conclue quand plus rien n'est offert ni retenu.
 *  - NUL NE RÉPOND À SA PROPRE ANNONCE.
 *  - LES FRAIS SONT UNE SOMME CONVENUE PAR PARTIE, vérifiée contre la fourchette ; chaque partie ne voit que la sienne.
 *  - LE RÈGLEMENT SUIT UN ORDRE : deux signatures, puis le blocage des fonds de l'acheteur ET des titres du vendeur, puis l'échange, jamais l'un sans l'autre. Guichet coordonne : il ne garantit pas le règlement.
 *
 * AUCUN PRIX DE RÉFÉRENCE N'EST IMPOSÉ ICI : sans bourse, la référence (le dernier prix servi à l'adjudication, ou le prix indicatif du desk) et l'écart permis sont des PARAMÈTRES que la direction pose. Sans
 * paramètre, le prix n'est pas encadré.
 *
 * Module sans dépendance : il se lit du serveur comme du navigateur. Il ne lit rien, n'écrit rien ; les identifiants et les dates lui sont donnés.
 */

export type Sens = "vend" | "achete";
/** Le prix d'une ligne de dette est un pourcentage du nominal ; celui d'une action ou d'une part, une somme en francs par titre. */
export type UnitePrix = "pct" | "fcfa";

export type EtatDeLAnnonce = "en_moderation" | "publiee" | "refusee" | "retiree" | "expiree" | "conclue";
export type EtatDeLaProposition = "ouverte" | "acceptee" | "refusee" | "retiree" | "expiree";
export type EtatDeLAccord = "accord_de_principe" | "signe" | "bloque" | "regle" | "expire" | "annule" | "echec";

/** Les heures que vit un accord de principe sans les deux signatures. */
export const HEURES_D_UN_ACCORD = 72;
/** La durée d'une annonce publiée, en jours. À CONFIRMER avec le client : paramètre, jamais une règle écrite deux fois. */
export const JOURS_D_UNE_ANNONCE = 30;

/**
 * LE TITRE, DÉCRIT PAR L'ANNONCEUR (30 novembre 2026, le client : « l'annonceur remplit un formulaire en désignant manuellement tous les éléments nécessaires, du Trésor émetteur à la maturité du titre »).
 *
 * Les champs sont ceux que les Trésors impriment dans leurs communiqués d'émission : le Trésor émetteur, l'instrument (OTA ou BTA), l'échéance, le taux (facial pour un OTA, précompté pour un BTA), le
 * mode de remboursement (un OTA seulement : un bon se rembourse à l'échéance), la valeur nominale, et le code de l'émission ou ISIN quand on le connaît. Un titre hors du catalogue de Guichet peut ainsi
 * être annoncé ; il reste reconnu du catalogue quand il y figure (même ISIN, ou même Trésor, instrument et échéance), et c'est alors seulement qu'il a un prix de repère.
 */
export const TRESORS = [
  { pays: "Cameroun", court: "Cameroun", isin: "CM" },
  { pays: "Congo", court: "Congo", isin: "CG" },
  { pays: "Gabon", court: "Gabon", isin: "GA" },
  { pays: "Guinée équatoriale", court: "Guinée éq.", isin: "GQ" },
  { pays: "République centrafricaine", court: "Centrafrique", isin: "CF" },
  { pays: "Tchad", court: "Tchad", isin: "TD" },
] as const;
export type Tresor = (typeof TRESORS)[number]["pays"];
export type InstrumentDuTresor = "OTA" | "BTA";
export type Remboursement = "in_fine" | "amortissable";
/** Combien de coupons par an : annuel, semestriel, trimestriel. Un OTA seulement ; sans choix, annuel (7 décembre 2026 : « ça peut varier »). */
export type Periodicite = 1 | 2 | 4;
export const LIBELLE_DE_LA_PERIODICITE: Record<Periodicite, string> = { 1: "annuel", 2: "semestriel", 4: "trimestriel" };
export const LIBELLE_DU_REMBOURSEMENT: Record<Remboursement, string> = { in_fine: "in fine", amortissable: "amortissable" };

export interface TitreDeclare {
  tresor: Tresor;
  instrument: InstrumentDuTresor;
  /** AAAA-MM-JJ. */
  echeance: string;
  /** En % par an : le taux facial d'un OTA, le taux d'intérêt précompté d'un BTA. */
  taux: number;
  /** Un OTA seulement. */
  remboursement?: Remboursement;
  /** Un OTA seulement : le nombre de coupons par an. Absent = annuel. Les dates de coupon se déduisent de l'échéance : on ne les demande jamais. */
  periodicite?: Periodicite;
  /** La valeur nominale d'un titre en francs. */
  nominal: number;
  isin?: string;
}

const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const ISIN = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;

/** « 14 févr. 2031 » : une date AAAA-MM-JJ, écrite comme la maison l'écrit. */
export const dateEnClair = (iso: string): string => {
  const [a, m, j] = iso.split("-").map(Number);
  return `${j} ${MOIS_COURTS[(m ?? 1) - 1] ?? ""} ${a}`;
};

/** Un taux comme on l'écrit : « 6,25 », « 5,4 », « 7 ». */
export const tauxEnClair = (t: number): string => String(Math.round(t * 1000) / 1000).replace(".", ",");

/** Le nom d'un titre déclaré : « OTA Cameroun 6,25 % · échéance 14 févr. 2031 ». Qui cherche un titre parle de sa maturité (7 décembre 2026, le client). */
export const libelleDuTitre = (t: TitreDeclare, mot: "échéance" | "maturité" = "échéance"): string => `${t.instrument} ${TRESORS.find((x) => x.pays === t.tresor)?.court ?? t.tresor} ${tauxEnClair(t.taux)} % · ${mot} ${dateEnClair(t.echeance)}`;

/** Le temps qui reste avant l'échéance, en années et en mois entiers ; absent si la date est passée ou mal écrite. */
export function dureeRestante(echeance: string, aujourdhui: string): { ans: number; mois: number } | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(echeance) || !/^\d{4}-\d{2}-\d{2}/.test(aujourdhui)) return undefined;
  const [a1, m1, j1] = aujourdhui.slice(0, 10).split("-").map(Number);
  const [a2, m2, j2] = echeance.split("-").map(Number);
  let mois = (a2 - a1) * 12 + (m2 - m1) - (j2 < j1 ? 1 : 0);
  if (mois < 0 || echeance <= aujourdhui.slice(0, 10)) return undefined;
  const ans = Math.floor(mois / 12);
  mois -= ans * 12;
  return { ans, mois };
}

/** Les défauts d'un champ, dits à l'endroit du champ : le formulaire et le serveur lisent les mêmes. */
export const erreurDEcheance = (echeance: string, aujourdhui: string): string | undefined =>
  !/^\d{4}-\d{2}-\d{2}$/.test(echeance) || Number.isNaN(Date.parse(echeance)) ? "L'échéance s'écrit jour, mois, année." : echeance <= aujourdhui.slice(0, 10) ? "Cette date est passée." : undefined;
export const erreurDeTaux = (taux: number): string | undefined => (!Number.isFinite(taux) || taux < 0 || taux > 30 ? "Un taux va de 0 à 30 %." : undefined);
export function erreurDIsin(isin: string, tresor: Tresor | ""): string | undefined {
  const v = isin.trim().toUpperCase();
  if (!v) return undefined;
  if (!ISIN.test(v)) return "Un ISIN compte 12 signes et commence par le pays (CM, CG, GA, GQ, CF, TD).";
  const pays = TRESORS.find((x) => x.pays === tresor);
  return pays && !v.startsWith(pays.isin) ? `Un ISIN du Trésor ${pays.court} commence par ${pays.isin}.` : undefined;
}

/** Le titre décrit est-il bien formé ? Le premier défaut est dit, à l'endroit du champ. */
export function validerLeTitre(t: TitreDeclare, aujourdhui: string): Resultat<{ titre: TitreDeclare }> {
  const pays = TRESORS.find((x) => x.pays === t.tresor);
  if (!pays) return non("Choisissez le Trésor émetteur.");
  if (t.instrument !== "OTA" && t.instrument !== "BTA") return non("Choisissez l'instrument : OTA ou BTA.");
  const eEch = erreurDEcheance(t.echeance, aujourdhui);
  if (eEch) return non(eEch);
  const eTaux = erreurDeTaux(t.taux);
  if (eTaux) return non(eTaux);
  if (!Number.isFinite(t.nominal) || t.nominal <= 0 || !Number.isInteger(t.nominal)) return non("La valeur nominale d'un titre est un nombre entier de francs, supérieur à zéro.");
  if (t.instrument === "OTA" && t.remboursement !== "in_fine" && t.remboursement !== "amortissable") return non("Choisissez le remboursement : in fine ou amortissable.");
  if (t.instrument === "BTA" && t.remboursement) return non("Un bon du Trésor se rembourse à l'échéance : pas de mode de remboursement.");
  if (t.periodicite != null && t.periodicite !== 1 && t.periodicite !== 2 && t.periodicite !== 4) return non("Choisissez la périodicité des coupons : annuelle, semestrielle ou trimestrielle.");
  if (t.instrument === "BTA" && t.periodicite != null) return non("Un bon du Trésor ne verse pas de coupon : pas de périodicité.");
  const eIsin = erreurDIsin(t.isin ?? "", t.tresor);
  if (eIsin) return non(eIsin);
  const isin = t.isin?.trim().toUpperCase();
  return { ok: true, titre: { ...t, isin: isin || undefined } };
}

const sansAccent = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Le Trésor que désigne un nom de pays du catalogue (« République centrafricaine », « Guinée équatoriale »…), ou rien. */
export const tresorDuPays = (nom: string | undefined): Tresor | undefined => (nom ? TRESORS.find((x) => sansAccent(nom).startsWith(sansAccent(x.pays).slice(0, 5)))?.pays : undefined);

/** Une ligne du catalogue réduite à ce qui sert de repère : le titre qu'elle décrit et le prix de référence (le dernier prix servi, ou le prix du desk). */
export interface Repere {
  isin?: string;
  tresor: Tresor;
  instrument: InstrumentDuTresor;
  echeance: string;
  repere: number;
}

/** Le prix de repère d'un titre décrit, quand le catalogue le porte : même ISIN, ou même Trésor, même instrument et même échéance. */
export function repereDuTitre(t: TitreDeclare, reperes: readonly Repere[]): number | undefined {
  const r = reperes.find((x) => (t.isin && x.isin && t.isin.toUpperCase() === x.isin.toUpperCase()) || (x.tresor === t.tresor && x.instrument === t.instrument && x.echeance === t.echeance));
  return r?.repere;
}

/** Ce titre déclaré est-il cette ligne du catalogue ? Même ISIN, ou même Trésor, même instrument et même échéance. */
export function memeTitre(t: TitreDeclare, o: { isin?: string; countryName?: string; kind?: string; maturityOn?: string }): boolean {
  if (t.isin && o.isin && t.isin.toUpperCase() === o.isin.toUpperCase()) return true;
  if (!o.countryName || o.kind !== t.instrument || o.maturityOn !== t.echeance) return false;
  return sansAccent(o.countryName).startsWith(sansAccent(t.tresor).slice(0, 5));
}

export interface Annonce {
  id: string;
  sens: Sens;
  /** Une ligne du catalogue de Guichet, ou rien quand l'annonceur a décrit son titre lui-même. */
  offerId?: string;
  /** Le titre décrit par l'annonceur. */
  titre?: TitreDeclare;
  /** Le teneur de compte de l'annonceur (nom et numéro) : pour la maison seule, jamais montré. */
  teneur?: string;
  /** Le porteur qui annonce : interne, jamais montré. */
  porteur: string;
  quantite: number;
  /** Le nominal d'un titre en francs : le facial est quantité × nominal. */
  nominal: number;
  /** L'annonceur permet-il d'échanger une partie du facial ? Non : tout ou rien. */
  decoupage: boolean;
  prix: number;
  unite: UnitePrix;
  etat: EtatDeLAnnonce;
  deposeeLe: string;
  expireLe?: string;
  moderation?: { par: string; le: string; motif?: string };
  /** Le retrait : par l'annonceur lui-même, ou par la maison avec un motif que l'annonceur lit. Il reste lisible de lui une semaine. */
  retrait?: { par: "annonceur" | "maison"; le: string; motif?: string };
}

/** Qui parle dans une négociation : l'annonceur (qui a déposé) ou le répondant (qui a répondu). */
export type Partie = "annonceur" | "repondant";
/** Un tour : ce qu'une partie propose, jusqu'à quand elle s'y tient. */
export interface Tour {
  n: number;
  auteur: Partie;
  quantite: number;
  prix: number;
  le: string;
  /** Au-delà, le tour n'engage plus et la négociation tombe. Absent d'une proposition d'avant la négociation. */
  valableJusquau?: string;
}

export interface Proposition {
  id: string;
  annonceId: string;
  /** Le porteur qui répond : interne, jamais montré à l'autre. */
  porteur: string;
  /** Le tour vivant : la quantité et le prix qui attendent une réponse. Ils suivent le dernier tour. */
  quantite: number;
  prix: number;
  etat: EtatDeLaProposition;
  /** L'heure du dernier tour. */
  le: string;
  /** La négociation, tour après tour. Absente d'une proposition d'avant la négociation (un seul tour, sans échéance) et d'une ligne qui n'est pas de la dette. */
  tours?: Tour[];
  /** Pourquoi une offre a été fermée sans que son auteur l'ait voulu : « vendue » quand le lot est pris. */
  cloture?: "vendue";
}

export interface FraisConvenus {
  /** En francs. */
  montant: number;
  /** Le desk qui l'a convenu avec la partie. */
  par: string;
  le: string;
  motif: string;
  /** Posée par la direction quand le montant sort de la fourchette. */
  derogation?: { par: string; le: string; motif: string };
}

export interface Accord {
  id: string;
  annonceId: string;
  propositionId: string;
  offerId?: string;
  titre?: TitreDeclare;
  vendeur: string;
  acheteur: string;
  quantite: number;
  /** Le nominal d'un titre, repris de l'annonce. */
  nominal: number;
  prix: number;
  unite: UnitePrix;
  etat: EtatDeLAccord;
  creeLe: string;
  expireLe: string;
  frais: { vendeur?: FraisConvenus; acheteur?: FraisConvenus };
  signatures: { vendeur?: string; acheteur?: string };
  bloque: { fonds?: string; titres?: string };
  /**
   * LES RÉFÉRENCES DU RÈGLEMENT (28 novembre 2026, le client : « option B, avec séquestre si la conformité l'exige »). Les titres restent chez le teneur de compte de chaque partie ; la maison transmet les
   * instructions de livraison contre paiement. Chaque passage garde donc la pièce qui le prouve : le numéro de l'instruction de livraison (titres), la référence du virement au séquestre (fonds, quand
   * le séquestre est exigé), la confirmation de livraison du teneur (règlement).
   */
  references?: { fonds?: string; titres?: string; livraison?: string };
  /** Le teneur de compte de chaque partie (nom et numéro de compte), noté par le desk. Chaque partie ne lit que le sien. */
  teneurs?: { vendeur?: string; acheteur?: string };
  regleLe?: string;
}

export type Resultat<T> = ({ ok: true } & T) | { ok: false; erreur: string };
const non = (erreur: string): { ok: false; erreur: string } => ({ ok: false, erreur });

const plusDeJours = (iso: string, jours: number): string => new Date(Date.parse(iso) + jours * 86_400_000).toISOString();
const plusDHeures = (iso: string, h: number): string => new Date(Date.parse(iso) + h * 3_600_000).toISOString();

/** Dépose une annonce : elle attend le desk. */
/** Le facial : le montant nominal de `quantite` titres. C'est lui que le marché lit. */
export const facialDe = (quantite: number, nominal: number): number => Math.round(quantite * nominal);

export function creerUneAnnonce(a: { id: string; sens: Sens; offerId?: string; titre?: TitreDeclare; teneur?: string; porteur: string; quantite: number; nominal: number; decoupage: boolean; prix: number; unite: UnitePrix; le: string }): Resultat<{ annonce: Annonce }> {
  if (!a.offerId && !a.titre) return non("Décrivez le titre : le Trésor, l'instrument, l'échéance, le taux et la valeur nominale.");
  let titre: TitreDeclare | undefined;
  if (a.titre) {
    const v = validerLeTitre(a.titre, a.le);
    if (!v.ok) return non(v.erreur);
    titre = v.titre;
    a = { ...a, nominal: titre.nominal };
    /* AUCUN NUMÉRO DE COMPTE À LA PUBLICATION (30 novembre 2026, le client : « le paiement des fonds et la livraison sont initiés par les parties respectives ») : la maison ne vérifie plus la détention auprès d'un teneur à ce stade. */
  }
  if (!Number.isFinite(a.quantite) || a.quantite < 1 || !Number.isInteger(a.quantite)) return non("La quantité est un nombre entier de titres, au moins un.");
  if (!Number.isFinite(a.nominal) || a.nominal <= 0) return non("Le nominal d'un titre doit être positif.");
  if (!Number.isFinite(a.prix) || a.prix <= 0) return non("Le prix doit être positif.");
  return { ok: true, annonce: { id: a.id, sens: a.sens, ...(a.offerId ? { offerId: a.offerId } : {}), ...(titre ? { titre } : {}), ...(a.teneur?.trim() ? { teneur: a.teneur.trim() } : {}), porteur: a.porteur, quantite: a.quantite, nominal: a.nominal, decoupage: a.decoupage, prix: a.prix, unite: a.unite, etat: "en_moderation", deposeeLe: a.le } };
}

/** Le desk publie : l'annonce vit `JOURS_D_UNE_ANNONCE` jours. */
export function publier(a: Annonce, par: string, le: string): Resultat<{ annonce: Annonce }> {
  if (a.etat !== "en_moderation") return non("Seule une annonce en attente de modération peut être publiée.");
  return { ok: true, annonce: { ...a, etat: "publiee", expireLe: plusDeJours(le, JOURS_D_UNE_ANNONCE), moderation: { par, le } } };
}

/** Le desk retire une annonce publiée : un motif est obligatoire, l'annonceur le lit. Les accords déjà pris ne sont pas touchés. */
export function retirer(a: Annonce, par: string, le: string, motif: string): Resultat<{ annonce: Annonce }> {
  if (a.etat !== "publiee") return non("Seule une annonce publiée peut être retirée.");
  if (motif.trim().length < 3) return non("Un motif est obligatoire pour retirer une annonce.");
  return { ok: true, annonce: { ...a, etat: "retiree", moderation: { par, le, motif: motif.trim() }, retrait: { par: "maison", le, motif: motif.trim() } } };
}

/** Combien de jours son annonceur lit encore une annonce retirée ou expirée (7 décembre 2026, le client : « oui, une semaine »). */
export const JOURS_DE_LECTURE_APRES_LA_FIN = 7;

/** L'annonceur retire son annonce : possible tant qu'aucun accord ne vit sur elle ; les propositions ouvertes tombent avec elle. */
export function retirerParLAnnonceur(a: Annonce, accords: Accord[], le: string): Resultat<{ annonce: Annonce }> {
  if (a.etat !== "publiee") return non("Seule une annonce en ligne peut être retirée.");
  if (accords.some((x) => x.annonceId === a.id && (x.etat === "accord_de_principe" || x.etat === "signe" || x.etat === "bloque"))) return non("Un accord est en cours sur cette annonce : elle ne peut pas être retirée avant qu'il soit réglé ou tombé.");
  return { ok: true, annonce: { ...a, etat: "retiree", retrait: { par: "annonceur", le } } };
}

/** L'annonceur renouvelle : trente jours de plus à compter d'aujourd'hui, sans plafond. Une annonce expirée de moins d'une semaine se renouvelle aussi. */
export function renouveler(a: Annonce, le: string): Resultat<{ annonce: Annonce }> {
  if (a.etat !== "publiee" && a.etat !== "expiree") return non("Seule une annonce en ligne ou expirée peut être renouvelée.");
  if (a.etat === "expiree" && !lisibleParSonAnnonceur(a, le)) return non("Cette annonce a expiré depuis plus d'une semaine : déposez-la de nouveau.");
  return { ok: true, annonce: { ...a, etat: "publiee", expireLe: plusDeJours(le, JOURS_D_UNE_ANNONCE) } };
}

/** Ce que son annonceur lit : ses annonces en ligne, et, une semaine, celles qui ont expiré ou que la maison ou lui ont retirées. */
export function lisibleParSonAnnonceur(a: Annonce, maintenant: string): boolean {
  const fin = a.etat === "retiree" ? (a.retrait?.le ?? a.moderation?.le) : a.etat === "expiree" ? a.expireLe : undefined;
  if (a.etat === "publiee") return true;
  if (!fin) return false;
  return Date.parse(maintenant) - Date.parse(fin) <= JOURS_DE_LECTURE_APRES_LA_FIN * 86_400_000;
}

/** Le desk refuse : un motif est obligatoire, l'annonceur le lit. */
export function refuser(a: Annonce, par: string, le: string, motif: string): Resultat<{ annonce: Annonce }> {
  if (a.etat !== "en_moderation") return non("Seule une annonce en attente de modération peut être refusée.");
  if (motif.trim().length < 3) return non("Un motif est obligatoire pour refuser une annonce.");
  return { ok: true, annonce: { ...a, etat: "refusee", moderation: { par, le, motif: motif.trim() } } };
}

/** La quantité encore offerte : celle de l'annonce moins ce que retiennent les accords vivants et ce que les accords réglés ont pris. */
export function quantiteOfferte(a: Annonce, accords: Accord[]): number {
  const prise = accords.filter((x) => x.annonceId === a.id && x.etat !== "expire" && x.etat !== "annule" && x.etat !== "echec").reduce((s, x) => s + x.quantite, 0);
  return Math.max(0, a.quantite - prise);
}

/** Ce que tout le monde peut lire d'une annonce : jamais le porteur. Le facial d'abord, le nombre de titres à côté. */
export interface AnnoncePublique {
  id: string;
  sens: Sens;
  offerId?: string;
  /** Le titre décrit par l'annonceur, quand il l'a décrit. Jamais son teneur de compte. */
  titre?: TitreDeclare;
  /** Le facial total de l'annonce, et ce qui en reste offert. */
  facial: number;
  facialOffert: number;
  /** Le nombre de titres, total et encore offert. */
  titres: number;
  titresOfferts: number;
  /** Le découpage est-il permis ? Non : tout ou rien. */
  decoupage: boolean;
  prix: number;
  unite: UnitePrix;
  deposeeLe: string;
  expireLe?: string;
}
export const vuePublique = (a: Annonce, accords: Accord[]): AnnoncePublique => {
  const offerts = quantiteOfferte(a, accords);
  return { id: a.id, sens: a.sens, offerId: a.offerId, titre: a.titre, facial: facialDe(a.quantite, a.nominal), facialOffert: facialDe(offerts, a.nominal), titres: a.quantite, titresOfferts: offerts, decoupage: a.decoupage, prix: a.prix, unite: a.unite, deposeeLe: a.deposeeLe, expireLe: a.expireLe };
};

/** Le prix s'écarte-t-il du repère de plus que le permis ? Sans repère ou sans écart posé, il n'est pas encadré. */
export function ecartAuRepere(prix: number, repere: number | undefined): number | undefined {
  return repere && repere > 0 ? ((prix - repere) / repere) * 100 : undefined;
}
export function prixDansLEcart(prix: number, repere: number | undefined, ecartMaxPct: number | undefined): boolean {
  if (ecartMaxPct == null) return true;
  const e = ecartAuRepere(prix, repere);
  return e == null || Math.abs(e) <= ecartMaxPct;
}

/** Le prix d'une ligne de dette avance par pas de 0,05 % du nominal. */
export const PAS_DE_PRIX = 0.05;
/** Dix tours au plus, quarante-huit heures chacun (11 décembre 2026, le client). */
export const TOURS_MAX = 10;
export const HEURES_D_UN_TOUR = 48;

export const prixAuPas = (prix: number): boolean => Number.isFinite(prix) && Math.abs(prix / PAS_DE_PRIX - Math.round(prix / PAS_DE_PRIX)) < 1e-6;
/** Seule une ligne de dette (OTA, BTA : un prix en % du nominal) se négocie par tours ; une action se répond au prix. */
export const estNegociable = (a: Pick<Annonce, "unite">): boolean => a.unite === "pct";

/** Les tours d'une proposition. Une proposition d'avant la négociation n'en a qu'un : celui du répondant, sans échéance. */
export const toursDe = (p: Proposition): Tour[] => (p.tours && p.tours.length > 0 ? p.tours : [{ n: 1, auteur: "repondant", quantite: p.quantite, prix: p.prix, le: p.le }]);
export const tourVivant = (p: Proposition): Tour => {
  const t = toursDe(p);
  return t[t.length - 1];
};
/** À qui de répondre : à l'autre partie que l'auteur du tour vivant. */
export const auTourDe = (p: Proposition): Partie => (tourVivant(p).auteur === "repondant" ? "annonceur" : "repondant");
/** Le tour vivant n'engage plus son auteur : la négociation est tombée. */
export const tourEchu = (p: Proposition, maintenant: string): boolean => {
  const v = tourVivant(p).valableJusquau;
  return Boolean(v) && Date.parse(maintenant) > Date.parse(v as string);
};
/** Quelle partie est ce porteur dans cette négociation ? Aucune pour un tiers. */
export const partieDe = (a: Pick<Annonce, "porteur">, p: Pick<Proposition, "porteur">, porteur: string): Partie | undefined => (porteur === a.porteur ? "annonceur" : porteur === p.porteur ? "repondant" : undefined);

/** Les défauts d'une quantité et d'un prix, communs à la première proposition et à chaque contre-proposition. Le premier est dit. */
function defautDuTour(a: Annonce, accords: Accord[], t: { quantite: number; prix: number }, repere?: number, ecartMaxPct?: number, facialMinimum = 0): string | undefined {
  if (!Number.isInteger(t.quantite) || t.quantite < 1) return "La quantité est un nombre entier de titres, au moins un.";
  const restant = quantiteOfferte(a, accords);
  if (t.quantite > restant) return `Il ne reste que ${restant} titre(s) à offrir (facial ${facialDe(restant, a.nominal)} FCFA).`;
  if (!a.decoupage && t.quantite !== restant) return `Le découpage n'est pas permis : la proposition porte sur la totalité encore offerte, ${restant} titre(s), facial ${facialDe(restant, a.nominal)} FCFA.`;
  if (facialMinimum > 0 && facialDe(t.quantite, a.nominal) < facialMinimum && t.quantite !== restant) return `Un échange porte sur ${facialMinimum} FCFA de facial au moins, sauf pour solder ce qui reste de l'annonce.`;
  if (!Number.isFinite(t.prix) || t.prix <= 0) return "Le prix doit être positif.";
  if (estNegociable(a) && !prixAuPas(t.prix)) return "Le prix avance par pas de 0,05 %.";
  if (!prixDansLEcart(t.prix, repere, ecartMaxPct)) return "Ce prix s'écarte trop du repère du marché.";
  return undefined;
}

/** Quelqu'un répond à une annonce publiée : une quantité (partielle permise) et un prix. Sur une ligne de dette, c'est le premier tour d'une négociation : il engage son auteur 48 h. */
export function proposer(a: Annonce, accords: Accord[], p: { id: string; porteur: string; quantite: number; prix: number; le: string }, repere?: number, ecartMaxPct?: number, facialMinimum = 0): Resultat<{ proposition: Proposition }> {
  if (a.etat !== "publiee") return non("Cette annonce n'est pas ouverte aux réponses.");
  if (a.expireLe && Date.parse(p.le) > Date.parse(a.expireLe)) return non("Cette annonce a expiré.");
  if (p.porteur === a.porteur) return non("Vous ne pouvez pas répondre à votre propre annonce.");
  const defaut = defautDuTour(a, accords, p, repere, ecartMaxPct, facialMinimum);
  if (defaut) return non(defaut);
  const tours: Tour[] | undefined = estNegociable(a) ? [{ n: 1, auteur: "repondant", quantite: p.quantite, prix: p.prix, le: p.le, valableJusquau: plusDHeures(p.le, HEURES_D_UN_TOUR) }] : undefined;
  return { ok: true, proposition: { id: p.id, annonceId: a.id, porteur: p.porteur, quantite: p.quantite, prix: p.prix, etat: "ouverte", le: p.le, ...(tours ? { tours } : {}) } };
}

/** Une partie contre-propose : un autre prix, une autre quantité. Le tour précédent est remplacé ; le nouveau engage son auteur 48 h. */
export function contreProposer(a: Annonce, accords: Accord[], p: Proposition, par: Partie, c: { quantite: number; prix: number; le: string }, repere?: number, ecartMaxPct?: number, facialMinimum = 0): Resultat<{ proposition: Proposition }> {
  if (!estNegociable(a)) return non("Cette annonce ne se négocie pas : on y répond au prix.");
  if (a.etat !== "publiee") return non("Cette annonce n'est plus ouverte.");
  if (p.annonceId !== a.id || p.etat !== "ouverte") return non("Cette négociation n'est plus ouverte.");
  if (tourEchu(p, c.le)) return non("Le dernier tour a expiré : la négociation est close.");
  if (auTourDe(p) !== par) return non("Ce n'est pas votre tour : l'autre partie doit répondre.");
  const tours = toursDe(p);
  if (tours.length >= TOURS_MAX) return non(`Dix tours ont eu lieu : il reste à accepter ou à décliner.`);
  const defaut = defautDuTour(a, accords, c, repere, ecartMaxPct, facialMinimum);
  if (defaut) return non(defaut);
  const tour: Tour = { n: tours.length + 1, auteur: par, quantite: c.quantite, prix: c.prix, le: c.le, valableJusquau: plusDHeures(c.le, HEURES_D_UN_TOUR) };
  return { ok: true, proposition: { ...p, quantite: c.quantite, prix: c.prix, le: c.le, tours: [...tours, tour] } };
}

/** Une partie décline : la négociation s'arrête, sans reprise. Seule la partie à qui le tour est adressé, ou l'auteur qui se retire, le peut : ici, l'une ou l'autre. */
export function decliner(p: Proposition): Resultat<{ proposition: Proposition }> {
  if (p.etat !== "ouverte") return non("Cette négociation n'est plus ouverte.");
  return { ok: true, proposition: { ...p, etat: "refusee" } };
}

/** Les négociations dont le dernier tour a échu tombent. Dérivé, comme l'expiration des accords : la lecture le rend, sans écrire. */
export function expirerLesPropositions(ps: Proposition[], maintenant: string): Proposition[] {
  return ps.map((p) => (p.etat === "ouverte" && tourEchu(p, maintenant) ? { ...p, etat: "expiree" as const } : p));
}

/** Un accord vient d'être pris sur une annonce : quand plus rien n'est offert, les autres offres ouvertes se ferment « vendu ». */
export function fermerLesOffresDuLotVendu(a: Annonce, accordsApres: Accord[], ps: Proposition[], sauf: string): Proposition[] {
  if (quantiteOfferte(a, accordsApres) > 0) return [];
  return ps.filter((p) => p.annonceId === a.id && p.id !== sauf && p.etat === "ouverte").map((p) => ({ ...p, etat: "expiree" as const, cloture: "vendue" as const }));
}

/** Ce que l'on sait de la tenue d'un porteur : ce qu'il a réglé, ce qu'il a laissé tomber. Jamais son nom. */
export interface Fiabilite {
  regles: number;
  abandons: number;
}
/**
 * UN ABANDON est un accord de principe tombé sans la signature de ce porteur alors que l'autre partie avait signé. Un accord que personne n'a signé n'est l'abandon de personne ; un échec de règlement n'est pas
 * compté (la cause n'est pas connue de la maison). À valider avec la conformité et le contrat-type.
 */
export function fiabiliteDe(porteur: string, accords: Accord[]): Fiabilite {
  let regles = 0;
  let abandons = 0;
  for (const x of accords) {
    const partie = x.vendeur === porteur ? "vendeur" : x.acheteur === porteur ? "acheteur" : undefined;
    if (!partie) continue;
    if (x.etat === "regle") regles++;
    else if (x.etat === "expire" && !x.signatures[partie] && x.signatures[partie === "vendeur" ? "acheteur" : "vendeur"]) abandons++;
  }
  return { regles, abandons };
}

/**
 * L'annonceur, ou le répondant à qui le tour est adressé, accepte : l'accord de principe naît, pour 72 heures. La quantité qu'il retient n'est plus offerte.
 * Une annonce de vente donne le vendeur à l'annonceur ; une annonce d'achat, l'acheteur. Le tour accepté doit être vivant : un tour échu n'engage plus personne.
 */
export function accepter(a: Annonce, accords: Accord[], p: Proposition, id: string, le: string, par: Partie = "annonceur"): Resultat<{ accord: Accord; proposition: Proposition }> {
  if (a.etat !== "publiee") return non("Cette annonce n'est plus ouverte.");
  if (p.annonceId !== a.id || p.etat !== "ouverte") return non("Cette proposition n'est plus ouverte.");
  if (auTourDe(p) !== par) return non("Ce n'est pas à vous de répondre à ce tour.");
  if (tourEchu(p, le)) return non("Ce tour a expiré : il n'engage plus son auteur.");
  if (p.quantite > quantiteOfferte(a, accords)) return non("La quantité proposée n'est plus offerte.");
  const accord: Accord = {
    id,
    annonceId: a.id,
    propositionId: p.id,
    offerId: a.offerId,
    titre: a.titre,
    vendeur: a.sens === "vend" ? a.porteur : p.porteur,
    acheteur: a.sens === "vend" ? p.porteur : a.porteur,
    quantite: p.quantite,
    nominal: a.nominal,
    prix: p.prix,
    unite: a.unite,
    etat: "accord_de_principe",
    creeLe: le,
    expireLe: plusDHeures(le, HEURES_D_UN_ACCORD),
    frais: {},
    signatures: {},
    bloque: {},
  };
  return { ok: true, accord, proposition: { ...p, etat: "acceptee" } };
}

/** La valeur d'un accord en francs : le facial × le prix % pour une dette, quantité × prix pour une action. */
export function valeurDeLAccord(x: Pick<Accord, "quantite" | "nominal" | "prix" | "unite">): number {
  return Math.round(x.unite === "pct" ? (x.quantite * x.nominal * x.prix) / 100 : x.quantite * x.prix);
}

/** Le facial d'un accord : ce qui s'échange, en montant nominal. */
export const facialDeLAccord = (x: Pick<Accord, "quantite" | "nominal">): number => facialDe(x.quantite, x.nominal);

/** La fourchette de frais posée par la direction : un pourcentage de la valeur, avec un plancher et un plafond en francs. */
export interface FourchetteDeFrais {
  pctMin: number;
  pctMax: number;
  plancher: number;
  plafond: number;
}

/** La somme que la fourchette permet : entre le plus bas et le plus haut, planchers et plafonds compris. */
export function fraisPermis(valeur: number, f: FourchetteDeFrais): { min: number; max: number } {
  const min = Math.min(Math.max(Math.round((valeur * f.pctMin) / 100), f.plancher), f.plafond);
  const max = Math.min(Math.max(Math.round((valeur * f.pctMax) / 100), f.plancher), f.plafond);
  return { min, max: Math.max(min, max) };
}

/** Le desk convient de frais avec une partie : dans la fourchette, il suffit de son motif ; hors fourchette, la dérogation de la direction est nécessaire. */
export function convenirDesFrais(x: Accord, partie: "vendeur" | "acheteur", f: FraisConvenus, valeur: number, fourchette: FourchetteDeFrais): Resultat<{ accord: Accord }> {
  if (x.etat !== "accord_de_principe") return non("Les frais se conviennent avant la signature du contrat.");
  if (!Number.isFinite(f.montant) || f.montant < 0) return non("Les frais sont une somme positive ou nulle.");
  if (f.motif.trim().length < 3) return non("Un motif est obligatoire : il dit pourquoi cette somme a été convenue.");
  const { min, max } = fraisPermis(valeur, fourchette);
  const dedans = f.montant >= min && f.montant <= max;
  if (!dedans && !f.derogation) return non(`Ces frais sortent de la fourchette (${min} à ${max} FCFA) : la direction doit valider une dérogation.`);
  if (f.derogation && f.derogation.motif.trim().length < 3) return non("La dérogation de la direction demande son motif.");
  return { ok: true, accord: { ...x, frais: { ...x.frais, [partie]: f } } };
}

/** Le contrat peut être signé quand chaque partie a ses frais convenus. */
export const peutEtreSigne = (x: Accord): boolean => x.etat === "accord_de_principe" && Boolean(x.frais.vendeur && x.frais.acheteur);

/** Une partie signe le contrat d'échange. Avec les deux signatures, l'accord est signé. */
export function signer(x: Accord, partie: "vendeur" | "acheteur", le: string): Resultat<{ accord: Accord }> {
  if (x.etat !== "accord_de_principe") return non("Ce contrat ne peut plus être signé.");
  if (Date.parse(le) > Date.parse(x.expireLe)) return non("Les 72 heures sont écoulées : l'accord est tombé.");
  if (!peutEtreSigne(x)) return non("Les frais de chaque partie doivent être convenus avant la signature.");
  if (x.signatures[partie]) return non("Cette partie a déjà signé.");
  const signatures = { ...x.signatures, [partie]: le };
  const deux = Boolean(signatures.vendeur && signatures.acheteur);
  return { ok: true, accord: { ...x, signatures, etat: deux ? "signe" : "accord_de_principe" } };
}

/** Les accords de principe dont les 72 heures sont écoulées tombent : la quantité qu'ils retenaient revient à l'annonce. */
export function expirerLesAccords(accords: Accord[], maintenant: string): Accord[] {
  return accords.map((x) => (x.etat === "accord_de_principe" && Date.parse(maintenant) > Date.parse(x.expireLe) ? { ...x, etat: "expire" as const } : x));
}

/**
 * Les annonces dont la durée est écoulée, ou dont tout est pris, changent d'état. Une annonce publiée dont un accord vit encore n'est pas conclue.
 * **Une annonce reste en ligne tant qu'une négociation y est ouverte** (11 décembre 2026, le client) : dix tours de 48 h peuvent dépasser les trente jours ; elle expire quand la dernière offre tombe ou se conclut.
 */
export function mettreAJourLesAnnonces(annonces: Annonce[], accords: Accord[], maintenant: string, propositions: Proposition[] = []): Annonce[] {
  return annonces.map((a) => {
    if (a.etat !== "publiee") return a;
    const vivants = accords.filter((x) => x.annonceId === a.id && (x.etat === "accord_de_principe" || x.etat === "signe" || x.etat === "bloque"));
    const reglees = accords.filter((x) => x.annonceId === a.id && x.etat === "regle").reduce((s, x) => s + x.quantite, 0);
    if (quantiteOfferte(a, accords) === 0 && vivants.length === 0 && reglees > 0) return { ...a, etat: "conclue" as const };
    const enNegociation = propositions.some((p) => p.annonceId === a.id && p.etat === "ouverte" && !tourEchu(p, maintenant));
    if (a.expireLe && Date.parse(maintenant) > Date.parse(a.expireLe) && vivants.length === 0 && !enNegociation) return { ...a, etat: "expiree" as const };
    return a;
  });
}

/** Le blocage : les fonds de l'acheteur ET les titres du vendeur, chacun à son tour, jamais le règlement avant les deux. */
export function bloquer(x: Accord, quoi: "fonds" | "titres", le: string, reference = "", sequestre = false): Resultat<{ accord: Accord }> {
  if (x.etat !== "signe") return non("Rien n'est bloqué avant que les deux signatures soient posées.");
  const ref = reference.trim();
  if (quoi === "titres" && ref.length < 3) return non("Le numéro de l'instruction de livraison est obligatoire : il prouve que les titres sont bloqués chez le teneur de compte du vendeur.");
  if (quoi === "fonds" && sequestre && ref.length < 3) return non("La référence du virement au séquestre est obligatoire : les fonds de l'acheteur passent par le compte de séquestre de la maison.");
  const bloque = { ...x.bloque, [quoi]: le };
  const references = { ...(x.references ?? {}), ...(ref ? { [quoi]: ref } : {}) };
  return { ok: true, accord: { ...x, bloque, references, etat: bloque.fonds && bloque.titres ? "bloque" : "signe" } };
}

/** L'échange : seulement quand les fonds ET les titres sont bloqués. */
export function regler(x: Accord, le: string, confirmation = ""): Resultat<{ accord: Accord }> {
  if (x.etat !== "bloque" || !x.bloque.fonds || !x.bloque.titres) return non("Le règlement attend que les fonds de l'acheteur et les titres du vendeur soient bloqués.");
  if (confirmation.trim().length < 3) return non("La confirmation de livraison du teneur de compte est obligatoire : sans elle, l'échange n'est pas réglé.");
  return { ok: true, accord: { ...x, etat: "regle", regleLe: le, references: { ...(x.references ?? {}), livraison: confirmation.trim() } } };
}

/** Un échec de règlement : tout se débloque, l'accord est clos, la quantité n'est pas rendue à l'annonce sans décision du desk. */
export function echouer(x: Accord): Resultat<{ accord: Accord }> {
  if (x.etat !== "signe" && x.etat !== "bloque") return non("Seul un accord signé peut échouer au règlement.");
  return { ok: true, accord: { ...x, etat: "echec", bloque: {} } };
}

/** Annule un accord de principe : un désaccord avant signature, ou un retrait. */
export function annuler(x: Accord): Resultat<{ accord: Accord }> {
  if (x.etat !== "accord_de_principe") return non("Seul un accord de principe peut être annulé : après la signature, c'est un contrat.");
  return { ok: true, accord: { ...x, etat: "annule" } };
}

/** Les frais d'une partie, et seulement les siens : l'autre partie ne les lit jamais. */
export function fraisDeLaPartie(x: Accord, partie: "vendeur" | "acheteur"): number | undefined {
  return x.frais[partie]?.montant;
}
