import "server-only";
import { randomUUID } from "node:crypto";
import { audit } from "@/lib/audit";
import { backendName, repo } from "@/lib/data";
import { positionsFrom } from "@/lib/positions";
import { fluxDeLAnnonce } from "@/lib/domain/annonce-flux";
import {
  accepter,
  annuler,
  auTourDe,
  contreProposer,
  decliner,
  expirerLesPropositions,
  fermerLesOffresDuLotVendu,
  fiabiliteDe,
  HEURES_D_UN_TOUR,
  partieDe,
  tourVivant,
  toursDe,
  TOURS_MAX,
  estNegociable,
  type Fiabilite,
  type Partie,
  libelleDuTitre,
  memeTitre,
  tresorDuPays,
  type Repere,
  type TitreDeclare,
  ecartAuRepere,
  prixDansLEcart,
  bloquer,
  convenirDesFrais,
  echouer,
  fraisDeLaPartie,
  fraisPermis,
  regler,
  signer,
  valeurDeLAccord,
  type FourchetteDeFrais,
  creerUneAnnonce,
  expirerLesAccords,
  facialDe,
  mettreAJourLesAnnonces,
  proposer,
  publier,
  quantiteOfferte,
  refuser,
  retirer,
  retirerParLAnnonceur,
  renouveler,
  lisibleParSonAnnonceur,
  vuePublique,
  type Accord,
  type Annonce,
  type AnnoncePublique,
  type Proposition,
  type Sens,
  type UnitePrix,
} from "@/lib/domain/place-de-marche";
import type { Offer } from "@/lib/domain/types";
import type { Attente } from "@/lib/domain/services";
import { isResponsable, peutTitres, type Session } from "@/lib/auth/types";

/**
 * LA PLACE DE MARCHÉ : LE STOCKAGE ET LES GESTES (28 novembre 2026). Le domaine (`place-de-marche.ts`) dit les règles ; ce fichier les applique à ce que le dépôt garde.
 *
 * LE STOCKAGE EST LA TABLE RÉSERVÉE DU DESK (`desk_prive`, trois kinds), SANS MIGRATION : le serveur seul la lit, aucune page n'y lit un identifiant de porteur pour l'afficher. Une migration dédiée
 * viendra avec l'ouverture au public ; elle ajoutera ces kinds à la liste réservée à la direction.
 *
 * ELLE N'EST OUVERTE QUE PAR UN INTERRUPTEUR : `PLACE_DE_MARCHE=on`, ou le mode démonstration (aucun backend). En production, sans l'interrupteur, aucune page ne répond.
 */
export const KIND_ANNONCE = "place_annonce";
export const KIND_PROPOSITION = "place_proposition";
export const KIND_ACCORD = "place_accord";

export const placeOuverte = (): boolean => process.env.PLACE_DE_MARCHE === "on" || backendName() === "memory";

/** Qui peut passer des ordres sur des titres : un client au dossier approuvé, à la convention à jour et au sous-compte rendu ; en démonstration, tout client. Ce n'est plus la règle d'accès à la Place (voir `peutAllerSurLaPlace`). */
export const peutParticiper = (s: Session): boolean => peutTitres(s) || backendName() === "memory";

/*
 * ┌─ TEST : LE DESK NÉGOCIE POUR SON COMPTE PROPRE (12 décembre 2026, le client : « pour les besoins de test, permettre au desk de trader comme un client pour compte propre ; pouvoir le retirer par la suite ») ─┐
 * Un membre du desk dépose, répond, négocie, accepte et signe comme un client, pour lui-même. Ouvert en démonstration (dépôt en mémoire) ; en production seulement si `PLACE_DESK_COMPTE_PROPRE=on`.
 * **Garde-fou** : il ne traite jamais, comme desk, une annonce ou un accord dont il est partie (`partieAuDesk`). **À faire valider par la conformité** avant tout usage réel : la maison fixe les frais et modère les annonces.
 * **Pour retirer la fonction** : supprimer ce bloc, remettre `peutAllerSurLaPlace` à `s.role === "client"`, ôter les appels à `partieAuDesk` (chercher « TEST-DESK »), et le fichier `src/test/place-desk-compte-propre.test.ts`.
 * └──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
 */
export const deskPourCompteProprePermis = (s: Session | null | undefined): boolean =>
  !!s && (s.role === "desk" || s.role === "responsable") && (process.env.PLACE_DESK_COMPTE_PROPRE === "on" || backendName() === "memory");

/** TEST-DESK : un membre du desk ne traite pas, comme desk, ce dont il est partie. */
const partieAuDesk = (s: Session, ...parties: (string | undefined)[]): Gest | undefined =>
  parties.includes(s.userId) ? { ok: false, erreur: "Vous êtes partie à cette opération : un autre membre du desk doit la traiter." } : undefined;

/**
 * QUI ENTRE SUR LA PLACE : TOUT CLIENT CONNECTÉ (7 décembre 2026, le client : « rendre l'accès au marché secondaire disponible à tous »). Avant : dossier approuvé, convention à jour et sous-compte rendu (`peutTitres`). Le desk n'y entre pas.
 * **À faire valider par la conformité** : un client dont le dossier n'est pas approuvé peut désormais lire les annonces, en déposer et répondre. L'échange lui-même passe toujours par un accord de principe et un contrat signé avec le code du compte.
 */
export const peutAllerSurLaPlace = (s: Session | null | undefined): boolean => !!s && (s.role === "client" || deskPourCompteProprePermis(s));

/**
 * LE DESK LIT LA PLACE EN APERÇU (9 décembre 2026, le client : « laisser le desk voir la place en aperçu »). Il voit ce que voit un client, en lecture seule : ni dépôt, ni proposition, ni accord, ni signature (ces gestes restent à `peutAllerSurLaPlace`).
 * **À faire valider par la conformité** : un compte de la maison lit les annonces publiées, sans jamais voir un nom.
 */
export const peutVoirLaPlace = (s: Session | null | undefined): boolean => peutAllerSurLaPlace(s) || (!!s && (s.role === "desk" || s.role === "responsable"));

const lire = async <T,>(kind: string): Promise<T[]> => (await repo().listPrive(kind)).map((r) => r.data as T);
const ecrire = (kind: string, id: string, data: unknown, par: string) => repo().upsertPrive(kind, id, data, par);

export const annonces = (): Promise<Annonce[]> => lire<Annonce>(KIND_ANNONCE);
export const propositions = async (maintenant = new Date().toISOString()): Promise<Proposition[]> => expirerLesPropositions(await lire<Proposition>(KIND_PROPOSITION), maintenant);
export const accords = async (maintenant = new Date().toISOString()): Promise<Accord[]> => expirerLesAccords(await lire<Accord>(KIND_ACCORD), maintenant);

/** Les lignes que la place admet : toutes, cotées ou non, sauf les parts de fonds (elles ont leur valeur liquidative) et ce qui n'a pas de nominal. */
export const ligneAdmise = (o: Offer): boolean => o.kind !== "FONDS" && o.nominal > 0 && !o.hidden;

/** Le nom d'une annonce ou d'un accord : le titre que l'annonceur a décrit, sinon la ligne du catalogue qu'elle désigne. */
const nomDe = (x: { titre?: TitreDeclare; offerId?: string; sens?: Sens }, offres: Offer[]): string => (x.titre ? libelleDuTitre(x.titre, x.sens === "achete" ? "maturité" : "échéance") : (offres.find((o) => o.id === x.offerId)?.title ?? x.offerId ?? ""));

/** La ligne du catalogue qu'une annonce désigne, ou que son titre décrit reconnaît : c'est elle qui donne le prix de repère. */
export const ligneDeLAnnonce = (x: { titre?: TitreDeclare; offerId?: string }, offres: Offer[]): Offer | undefined =>
  x.offerId ? offres.find((o) => o.id === x.offerId) : x.titre ? offres.find((o) => memeTitre(x.titre!, o)) : undefined;

/** L'unité du prix : un pourcentage du nominal pour la dette, une somme en francs par titre pour une action. */
export const unitePourLaLigne = (o: Offer): UnitePrix => (o.kind === "MARCHE" && o.instrument === "action") || o.kind === "ACTIONS" ? "fcfa" : "pct";

/** Les titres qu'un client détient d'une ligne : la somme de ses positions. */
export async function titresDetenus(userId: string): Promise<Map<string, number>> {
  const [intents, offres] = await Promise.all([repo().listIntents(), repo().listOffers()]);
  const out = new Map<string, number>();
  for (const p of positionsFrom(intents.filter((i) => i.clientId === userId), offres)) out.set(p.offer.id, (out.get(p.offer.id) ?? 0) + p.units);
  return out;
}

export interface AnnonceEnVue extends AnnoncePublique {
  /** Le nom de l'annonce : « OTA Cameroun 6,25 % · échéance 14 févr. 2031 ». Le titre décrit, lui, est `titre`. */
  nom: string;
  /** Vrai quand c'est l'annonce du lecteur : l'identité ne sort jamais, ce drapeau seul le dit. */
  mienne: boolean;
}

/** Les annonces publiées et vivantes, anonymes, les plus récentes d'abord. */
export async function annoncesPubliees(userId: string): Promise<AnnonceEnVue[]> {
  const maintenant = new Date().toISOString();
  const [liste, acc, offres, props] = await Promise.all([annonces(), accords(maintenant), repo().listOffers(), propositions(maintenant)]);
  return mettreAJourLesAnnonces(liste, acc, maintenant, props)
    .filter((a) => a.etat === "publiee")
    // une annonce gardée en ligne par une négociation, passé son terme, ne se lit plus que de ses deux parties : personne d'autre ne peut y répondre
    .filter((a) => !a.expireLe || Date.parse(a.expireLe) >= Date.parse(maintenant) || a.porteur === userId || props.some((p) => p.annonceId === a.id && p.porteur === userId && p.etat === "ouverte"))
    .sort((a, b) => b.deposeeLe.localeCompare(a.deposeeLe))
    .map((a) => ({ ...vuePublique(a, acc), nom: nomDe(a, offres), mienne: a.porteur === userId }));
}

export type Gest = { ok: true; id: string } | { ok: false; erreur: string };

/** Un client dépose une annonce, en facial : le nombre de titres s'en déduit et doit être entier. Une vente exige les titres. */
export async function deposerUneAnnonce(s: Session, d: { sens: Sens; offerId: string; facial: number; decoupage: boolean; prix: number }): Promise<Gest> {
  const o = (await repo().listOffers()).find((x) => x.id === d.offerId);
  if (!o || !ligneAdmise(o)) return { ok: false, erreur: "Cette ligne n'est pas admise sur la place." };
  const titres = d.facial / o.nominal;
  if (!Number.isInteger(titres) || titres < 1) return { ok: false, erreur: `Le facial doit être un multiple du nominal d'un titre (${o.nominal} FCFA).` };
  if (d.sens === "vend") {
    const detenus = (await titresDetenus(s.userId)).get(o.id) ?? 0;
    if (titres > detenus) return { ok: false, erreur: `Vous détenez ${detenus} titre(s) de cette ligne (facial ${facialDe(detenus, o.nominal)} FCFA).` };
  }
  const id = randomUUID();
  const c = creerUneAnnonce({ id, sens: d.sens, offerId: o.id, porteur: s.userId, quantite: titres, nominal: o.nominal, decoupage: d.decoupage, prix: d.prix, unite: unitePourLaLigne(o), le: new Date().toISOString() });
  if (!c.ok) return { ok: false, erreur: c.erreur };
  await ecrire(KIND_ANNONCE, id, c.annonce, s.email ?? s.name);
  await audit("place.annonce_deposee", KIND_ANNONCE, id, { after: { sens: d.sens, offerId: o.id, titres, decoupage: d.decoupage } });
  return { ok: true, id };
}

/** Le desk publie ou refuse. */
export async function modererUneAnnonce(s: Session, id: string, decision: "publier" | "refuser", motif?: string): Promise<Gest> {
  const a = (await annonces()).find((x) => x.id === id);
  if (!a) return { ok: false, erreur: "Annonce introuvable." };
  const conflit = partieAuDesk(s, a.porteur); // TEST-DESK
  if (conflit) return conflit;
  const maintenant = new Date().toISOString();
  const r = decision === "publier" ? publier(a, s.email ?? s.name, maintenant) : refuser(a, s.email ?? s.name, maintenant, motif ?? "");
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_ANNONCE, id, r.annonce, s.email ?? s.name);
  await audit(decision === "publier" ? "place.annonce_publiee" : "place.annonce_refusee", KIND_ANNONCE, id, { after: { etat: r.annonce.etat }, reason: motif });
  return { ok: true, id };
}

/** Un client répond à une annonce : un facial (une partie si le découpage est permis) et un prix. */
export async function repondre(s: Session, annonceId: string, d: { facial?: number; prix: number }): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const [liste, acc, props] = await Promise.all([annonces(), accords(maintenant), propositions(maintenant)]);
  const a = liste.find((x) => x.id === annonceId);
  if (!a) return { ok: false, erreur: "Annonce introuvable." };
  if (props.some((p) => p.annonceId === annonceId && p.porteur === s.userId && p.etat === "ouverte")) return { ok: false, erreur: "Vous avez déjà une négociation en cours sur cette annonce : ouvrez-la pour y répondre." };
  const restant = quantiteOfferte(a, acc);
  const titres = a.decoupage ? (d.facial ?? 0) / a.nominal : restant;
  if (!Number.isInteger(titres)) return { ok: false, erreur: `Le facial doit être un multiple du nominal d'un titre (${a.nominal} FCFA).` };
  const id = randomUUID();
  const [offre, reglages] = await Promise.all([repo().listOffers().then((l) => ligneDeLAnnonce(a, l)), parametres()]);
  const r = proposer(a, acc, { id, porteur: s.userId, quantite: titres, prix: d.prix, le: maintenant }, offre ? repereDeLaLigne(offre, a.unite) : undefined, reglages.ecartMaxPct, reglages.facialMinimum);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_PROPOSITION, id, r.proposition, s.email ?? s.name);
  await audit("place.proposition", KIND_PROPOSITION, id, { after: { annonceId, titres, prix: d.prix } });
  await aviser(a.porteur, "une proposition", "Vous avez reçu une proposition de prix sur l'une de vos annonces de la Place. Ouvrez Guichet › Place pour la lire.");
  return { ok: true, id };
}

/** Le facial d'une quantité de titres demandée : un multiple du nominal, ou la totalité encore offerte quand le découpage n'est pas permis. */
function titresDemandes(a: Annonce, restant: number, facial?: number): number | { erreur: string } {
  const titres = a.decoupage ? (facial ?? 0) / a.nominal : restant;
  return Number.isInteger(titres) ? titres : { erreur: `Le facial doit être un multiple du nominal d'un titre (${a.nominal} FCFA).` };
}

/** Une partie contre-propose : un autre prix, une autre quantité. Le tour engage son auteur 48 h ; l'autre partie est avisée, sans prix ni nom. */
export async function contreProposerUnTour(s: Session, annonceId: string, propositionId: string, d: { facial?: number; prix: number }): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const [liste, props, acc] = await Promise.all([annonces(), propositions(maintenant), accords(maintenant)]);
  const a = liste.find((x) => x.id === annonceId);
  const p = props.find((x) => x.id === propositionId);
  const par = a && p ? partieDe(a, p, s.userId) : undefined;
  if (!a || !p || !par) return { ok: false, erreur: "Négociation introuvable." };
  const titres = titresDemandes(a, quantiteOfferte(a, acc), d.facial);
  if (typeof titres !== "number") return { ok: false, erreur: titres.erreur };
  const [offre, reglages] = await Promise.all([repo().listOffers().then((l) => ligneDeLAnnonce(a, l)), parametres()]);
  const r = contreProposer(a, acc, p, par, { quantite: titres, prix: d.prix, le: maintenant }, offre ? repereDeLaLigne(offre, a.unite) : undefined, reglages.ecartMaxPct, reglages.facialMinimum);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_PROPOSITION, p.id, r.proposition, s.email ?? s.name);
  await audit("place.contre_proposition", KIND_PROPOSITION, p.id, { before: { quantite: p.quantite, prix: p.prix }, after: { annonceId, tour: toursDe(r.proposition).length, par, titres, prix: d.prix } });
  await aviser(par === "annonceur" ? p.porteur : a.porteur, "une contre-proposition", `Une contre-proposition vous attend sur la Place : vous avez ${HEURES_D_UN_TOUR} heures pour y répondre. Ouvrez Guichet › Place pour la lire.`);
  return { ok: true, id: p.id };
}

/** Ce qu'une offre porte, vu du lecteur : jamais le nom de l'autre partie, seulement sa tenue. */
export interface PropositionEnVue {
  id: string;
  facial: number;
  titres: number;
  prix: number;
  etat: Proposition["etat"];
  le: string;
  /** « Acheteur A » : une lettre propre à cette annonce, dans l'ordre d'arrivée des offres, pour l'annonceur qui en compare plusieurs ; le répondant lit « Vendeur » ou « Acheteur », sans lettre. */
  etiquette: string;
  /** À qui de répondre : à moi, ou à l'autre partie. */
  auTourDe: "moi" | "autre";
  tour: number;
  tourMax: number;
  /** Le tour vivant tient encore jusqu'à cette heure (ISO). */
  valableJusquau?: string;
  heures?: number;
  /** Le rendement à ce prix, quand le titre est décrit. */
  rendement?: number;
  /** Ce que la partie qui lit recevrait ou règlerait, coupon couru compris. */
  aRegler?: number;
  fiabilite: Fiabilite;
  /** L'offre porte sur plus que ce qui reste offert : elle doit se réduire. */
  trop: boolean;
  cloture?: "vendue";
  negociable: boolean;
}

const heuresJusqua = (iso: string | undefined, maintenant: string): number | undefined => (iso ? Math.max(0, Math.ceil((Date.parse(iso) - Date.parse(maintenant)) / 3_600_000)) : undefined);

/** Les offres d'une annonce, dans l'ordre d'arrivée : leur étiquette (« A », « B »…) est celle que lit l'annonceur, et ne change plus. */
function ordreDArrivee(ps: Proposition[], annonceId: string): string[] {
  return ps
    .filter((p) => p.annonceId === annonceId)
    .sort((x, y) => toursDe(x)[0].le.localeCompare(toursDe(y)[0].le) || x.id.localeCompare(y.id))
    .map((p) => p.id);
}
const lettre = (i: number): string => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1));

function offreEnVue(a: Annonce, p: Proposition, moi: Partie, rang: number, acc: Accord[], maintenant: string): PropositionEnVue {
  const v = tourVivant(p);
  const autre = moi === "annonceur" ? p.porteur : a.porteur;
  const flux = a.titre && estNegociable(a) ? fluxDeLAnnonce(a.titre, p.quantite, p.prix, maintenant) : undefined;
  const jeVends = (moi === "annonceur") === (a.sens === "vend");
  const autreEstAcheteur = jeVends;
  return {
    id: p.id,
    titres: p.quantite,
    facial: facialDe(p.quantite, a.nominal),
    prix: p.prix,
    etat: p.etat,
    le: p.le,
    etiquette: `${autreEstAcheteur ? "Acheteur" : "Vendeur"}${moi === "annonceur" ? ` ${lettre(rang)}` : ""}`,
    auTourDe: auTourDe(p) === moi ? "moi" : "autre",
    tour: toursDe(p).length,
    tourMax: TOURS_MAX,
    ...(v.valableJusquau ? { valableJusquau: v.valableJusquau } : {}),
    ...(heuresJusqua(v.valableJusquau, maintenant) != null ? { heures: heuresJusqua(v.valableJusquau, maintenant) } : {}),
    ...(flux?.rendement != null ? { rendement: flux.rendement } : {}),
    ...(flux ? { aRegler: flux.aRegler } : {}),
    fiabilite: fiabiliteDe(autre, acc),
    trop: p.etat === "ouverte" && p.quantite > quantiteOfferte(a, acc),
    ...(p.cloture ? { cloture: p.cloture } : {}),
    negociable: estNegociable(a),
  };
}

/**
 * Les offres reçues sur une annonce, pour son annonceur seul, sans nom : les ouvertes d'abord, la meilleure en tête (le prix le plus haut pour qui vend, le plus bas pour qui cherche), puis le plus gros
 * facial. Les autres (acceptées, déclinées, tombées) suivent, les plus récentes d'abord.
 */
export async function propositionsRecues(s: Session, annonceId: string): Promise<{ annonce: Annonce; liste: PropositionEnVue[] } | null> {
  const maintenant = new Date().toISOString();
  const [liste, props, acc] = await Promise.all([annonces(), propositions(maintenant), accords(maintenant)]);
  const a = liste.find((x) => x.id === annonceId);
  if (!a || a.porteur !== s.userId) return null;
  const ordre = ordreDArrivee(props, annonceId);
  const vues = props.filter((p) => p.annonceId === annonceId).map((p) => offreEnVue(a, p, "annonceur", ordre.indexOf(p.id), acc, maintenant));
  const meilleur = (x: PropositionEnVue, y: PropositionEnVue): number => (a.sens === "vend" ? y.prix - x.prix : x.prix - y.prix) || y.facial - x.facial;
  const ouvertes = vues.filter((v) => v.etat === "ouverte").sort(meilleur);
  const closes = vues.filter((v) => v.etat !== "ouverte").sort((x, y) => y.le.localeCompare(x.le));
  return { annonce: a, liste: [...ouvertes, ...closes] };
}

/** Le fil d'une négociation, lu par l'une des deux parties : les tours, à qui de répondre, ce qu'il reste de temps, la tenue de l'autre. */
export interface FilEnVue {
  annonceId: string;
  propositionId: string;
  nom: string;
  sens: Sens;
  monRole: Partie;
  /** Je vends ? Alors je « reçois » ; sinon je « règle ». */
  jeVends: boolean;
  etat: Proposition["etat"];
  cloture?: "vendue";
  etiquette: string;
  decoupage: boolean;
  nominal: number;
  titresOfferts: number;
  prixAnnonce: number;
  tours: { n: number; auteur: "moi" | "autre"; prix: number; titres: number; facial: number; rendement?: number; le: string; valableJusquau?: string }[];
  vivant: PropositionEnVue;
  /** Je peux répondre : c'est mon tour, le tour tient encore, l'annonce est ouverte. */
  peutRepondre: boolean;
  /** Je peux contre-proposer : en plus, il reste des tours. */
  peutContreProposer: boolean;
}

export async function leFil(s: Session, annonceId: string, propositionId: string): Promise<FilEnVue | null> {
  const maintenant = new Date().toISOString();
  const [liste, props, acc, offres] = await Promise.all([annonces(), propositions(maintenant), accords(maintenant), repo().listOffers()]);
  const a = liste.find((x) => x.id === annonceId);
  const p = props.find((x) => x.id === propositionId);
  const moi = a && p && p.annonceId === a.id ? partieDe(a, p, s.userId) : undefined;
  if (!a || !p || !moi) return null;
  const vivant = offreEnVue(a, p, moi, ordreDArrivee(props, annonceId).indexOf(p.id), acc, maintenant);
  const flux = (t: { quantite: number; prix: number }) => (a.titre && estNegociable(a) ? fluxDeLAnnonce(a.titre, t.quantite, t.prix, maintenant)?.rendement : undefined);
  const peutRepondre = p.etat === "ouverte" && a.etat === "publiee" && vivant.auTourDe === "moi";
  return {
    annonceId,
    propositionId,
    nom: nomDe(a, offres),
    sens: a.sens,
    monRole: moi,
    jeVends: (moi === "annonceur") === (a.sens === "vend"),
    etat: p.etat,
    ...(p.cloture ? { cloture: p.cloture } : {}),
    etiquette: vivant.etiquette,
    decoupage: a.decoupage,
    nominal: a.nominal,
    titresOfferts: quantiteOfferte(a, acc),
    prixAnnonce: a.prix,
    tours: [{ n: 0, auteur: (moi === "annonceur" ? "moi" : "autre") as "moi" | "autre", prix: a.prix, titres: a.quantite, facial: facialDe(a.quantite, a.nominal), rendement: flux({ quantite: a.quantite, prix: a.prix }), le: a.deposeeLe }, ...toursDe(p).map((t) => ({ n: t.n, auteur: (t.auteur === moi ? "moi" : "autre") as "moi" | "autre", prix: t.prix, titres: t.quantite, facial: facialDe(t.quantite, a.nominal), rendement: flux(t), le: t.le, ...(t.valableJusquau ? { valableJusquau: t.valableJusquau } : {}) }))],
    vivant,
    peutRepondre,
    peutContreProposer: peutRepondre && estNegociable(a) && toursDe(p).length < TOURS_MAX,
  };
}

/** La négociation ouverte d'un répondant sur une annonce, s'il en a une : de quoi rouvrir son fil au lieu d'en commencer une seconde. */
export async function maNegociation(userId: string, annonceId: string): Promise<{ id: string; auTourDe: "moi" | "autre"; prix: number; heures?: number } | null> {
  const maintenant = new Date().toISOString();
  const p = (await propositions(maintenant)).find((x) => x.annonceId === annonceId && x.porteur === userId && x.etat === "ouverte");
  return p ? { id: p.id, auTourDe: auTourDe(p) === "repondant" ? "moi" : "autre", prix: p.prix, ...(heuresJusqua(tourVivant(p).valableJusquau, maintenant) != null ? { heures: heuresJusqua(tourVivant(p).valableJusquau, maintenant) } : {}) } : null;
}

/** Accepter le tour vivant : l'annonceur accepte une proposition, ou le répondant accepte la contre-proposition qui lui est adressée. L'accord de principe naît, pour 72 heures. */
export async function accepterUneProposition(s: Session, annonceId: string, propositionId: string): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const [liste, props, acc] = await Promise.all([annonces(), propositions(maintenant), accords(maintenant)]);
  const a = liste.find((x) => x.id === annonceId);
  const p = props.find((x) => x.id === propositionId);
  const par = a && p ? partieDe(a, p, s.userId) : undefined;
  if (!a || !p || !par) return { ok: false, erreur: "Proposition introuvable." };
  const id = randomUUID();
  const r = accepter(a, acc, p, id, maintenant, par);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  const auteur = s.email ?? s.name;
  await ecrire(KIND_ACCORD, id, r.accord, auteur);
  await ecrire(KIND_PROPOSITION, p.id, r.proposition, auteur);
  await audit("place.accord_de_principe", KIND_ACCORD, id, { after: { annonceId, titres: r.accord.quantite, prix: r.accord.prix, tours: toursDe(p).length, par } });
  for (const u of [r.accord.vendeur, r.accord.acheteur]) await aviser(u, "accord de principe", "Un accord de principe est conclu sur la Place. Vous avez 72 heures pour signer le contrat d'échange : ouvrez Guichet › Place › Mes accords.");
  for (const f of fermerLesOffresDuLotVendu(a, [...acc, r.accord], props, p.id)) {
    await ecrire(KIND_PROPOSITION, f.id, f, auteur);
    await audit("place.offre_fermee_vendue", KIND_PROPOSITION, f.id, { after: { etat: f.etat, cloture: f.cloture } });
    await aviser(f.porteur, "offre fermée", "Le lot sur lequel vous aviez fait une offre est vendu : votre offre est fermée. Ouvrez Guichet › Place pour voir les autres annonces.");
  }
  return { ok: true, id };
}

/** Décliner : l'annonceur refuse une proposition, ou le répondant décline la contre-proposition qui lui est adressée. La négociation s'arrête ; l'autre partie en est avisée. */
export async function refuserUneProposition(s: Session, annonceId: string, propositionId: string): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const [liste, props] = await Promise.all([annonces(), propositions(maintenant)]);
  const a = liste.find((x) => x.id === annonceId);
  const p = props.find((x) => x.id === propositionId);
  const par = a && p ? partieDe(a, p, s.userId) : undefined;
  if (!a || !p || !par) return { ok: false, erreur: "Proposition introuvable." };
  const d = decliner(p);
  if (!d.ok) return { ok: false, erreur: d.erreur };
  await ecrire(KIND_PROPOSITION, p.id, d.proposition, s.email ?? s.name);
  await audit("place.proposition_refusee", KIND_PROPOSITION, p.id, { after: { etat: "refusee", par, tours: toursDe(p).length } });
  await aviser(par === "annonceur" ? p.porteur : a.porteur, "négociation close", "L'autre partie a décliné votre dernière proposition sur la Place. Ouvrez Guichet › Place pour voir les autres annonces.");
  return { ok: true, id: p.id };
}

/** Le desk retire une annonce publiée, avec un motif que l'annonceur lit. */
export async function retirerUneAnnonce(s: Session, id: string, motif: string): Promise<Gest> {
  const a = (await annonces()).find((x) => x.id === id);
  if (!a) return { ok: false, erreur: "Annonce introuvable." };
  const conflit = partieAuDesk(s, a.porteur); // TEST-DESK
  if (conflit) return conflit;
  const r = retirer(a, s.email ?? s.name, new Date().toISOString(), motif);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_ANNONCE, id, r.annonce, s.email ?? s.name);
  await audit("place.annonce_retiree", KIND_ANNONCE, id, { after: { etat: r.annonce.etat }, reason: motif });
  return { ok: true, id };
}

/** Une annonce, telle que son annonceur la lit : l'état, ce qui reste, ce qui l'attend. Jamais le nom de l'autre partie. */
export interface AnnonceDeMoi extends AnnoncePublique {
  nom: string;
  etat: "publiee" | "sous_accord" | "expiree" | "retiree";
  /** Les propositions ouvertes, à traiter. */
  ouvertes: number;
  /** Les jours avant l'expiration (annonce en ligne). */
  joursRestants?: number;
  /** L'accord de principe qui court : l'identifiant de sa page et les heures qui restent. */
  accord?: { id: string; heures: number };
  /** Qui a retiré, et le motif quand c'est la maison : l'annonceur le lit. */
  retrait?: { par: "annonceur" | "maison"; motif?: string; le: string };
}

/** Les annonces de l'annonceur : celles en ligne, et, une semaine, celles qui ont expiré ou ont été retirées. */
export async function mesAnnonces(userId: string, maintenant = new Date().toISOString()): Promise<AnnonceDeMoi[]> {
  const [brutes, acc, offres, props] = await Promise.all([annonces(), accords(maintenant), repo().listOffers(), propositions(maintenant)]);
  return mettreAJourLesAnnonces(brutes, acc, maintenant, props)
    .filter((a) => a.porteur === userId && lisibleParSonAnnonceur(a, maintenant))
    .sort((x, y) => y.deposeeLe.localeCompare(x.deposeeLe))
    .map((a) => {
      const vivant = acc.find((x) => x.annonceId === a.id && x.etat === "accord_de_principe");
      const sousAccord = acc.some((x) => x.annonceId === a.id && (x.etat === "accord_de_principe" || x.etat === "signe" || x.etat === "bloque"));
      const etat = a.etat === "retiree" ? "retiree" : a.etat === "expiree" ? "expiree" : sousAccord ? "sous_accord" : "publiee";
      const retrait = a.retrait ?? (a.etat === "retiree" && a.moderation ? { par: "maison" as const, le: a.moderation.le, motif: a.moderation.motif } : undefined);
      return {
        ...vuePublique(a, acc),
        nom: nomDe(a, offres),
        etat,
        ouvertes: a.etat === "publiee" ? props.filter((p) => p.annonceId === a.id && p.etat === "ouverte").length : 0,
        ...(a.etat === "publiee" && a.expireLe ? { joursRestants: Math.max(0, Math.ceil((Date.parse(a.expireLe) - Date.parse(maintenant)) / 86_400_000)) } : {}),
        ...(vivant ? { accord: { id: vivant.id, heures: Math.max(0, Math.floor((Date.parse(vivant.expireLe) - Date.parse(maintenant)) / 3_600_000)) } } : {}),
        ...(retrait ? { retrait } : {}),
      };
    });
}

export interface PropositionATraiter {
  annonceId: string;
  annonce: string;
  id: string;
  titres: number;
  facial: number;
  prix: number;
  unite: UnitePrix;
  sens: Sens;
  le: string;
}

/** Les propositions ouvertes sur les annonces en ligne de l'annonceur, les plus récentes d'abord, sans nom. */
export async function propositionsATraiter(userId: string, maintenant = new Date().toISOString()): Promise<PropositionATraiter[]> {
  const [brutes, acc, offres, props] = await Promise.all([annonces(), accords(maintenant), repo().listOffers(), propositions(maintenant)]);
  const miennes = mettreAJourLesAnnonces(brutes, acc, maintenant, props).filter((a) => a.porteur === userId && a.etat === "publiee");
  return props
    .filter((p) => p.etat === "ouverte" && auTourDe(p) === "annonceur")
    .flatMap((p) => {
      const a = miennes.find((x) => x.id === p.annonceId);
      return a ? [{ annonceId: a.id, annonce: nomDe(a, offres), id: p.id, titres: p.quantite, facial: facialDe(p.quantite, a.nominal), prix: p.prix, unite: a.unite, sens: a.sens, le: p.le }] : [];
    })
    .sort((x, y) => y.le.localeCompare(x.le));
}

/** Les contre-propositions qui attendent le répondant : une négociation ouverte, où l'annonceur a parlé en dernier et où le tour tient encore. */
async function contrePropositionsAttendues(userId: string, maintenant: string): Promise<{ id: string; annonceId: string; heures: number }[]> {
  const [brutes, props] = await Promise.all([annonces(), propositions(maintenant)]);
  return props
    .filter((p) => p.porteur === userId && p.etat === "ouverte" && auTourDe(p) === "repondant" && brutes.some((a) => a.id === p.annonceId && a.etat === "publiee"))
    .map((p) => ({ id: p.id, annonceId: p.annonceId, heures: heuresJusqua(tourVivant(p).valableJusquau, maintenant) ?? 0 }));
}

/** L'annonceur retire son annonce : les propositions ouvertes tombent avec elle, et leurs auteurs en sont avisés. */
export async function retirerMonAnnonce(s: Session, id: string): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const [brutes, acc, props] = await Promise.all([annonces(), accords(maintenant), propositions()]);
  const a = brutes.find((x) => x.id === id);
  if (!a || a.porteur !== s.userId) return { ok: false, erreur: "Annonce introuvable." };
  const r = retirerParLAnnonceur(a, acc, maintenant);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  const par = s.email ?? s.name;
  await ecrire(KIND_ANNONCE, id, r.annonce, par);
  for (const p of props.filter((x) => x.annonceId === id && x.etat === "ouverte")) {
    await ecrire(KIND_PROPOSITION, p.id, { ...p, etat: "retiree" }, par);
    await aviser(p.porteur, "annonce retirée", "Une annonce sur laquelle vous aviez fait une proposition a été retirée par son annonceur. Ouvrez Guichet › Place pour voir les autres.");
  }
  await audit("place.annonce_retiree_par_son_annonceur", KIND_ANNONCE, id, { after: { etat: r.annonce.etat } });
  return { ok: true, id };
}

/** L'annonceur renouvelle son annonce : trente jours de plus, sans plafond. */
export async function renouvelerMonAnnonce(s: Session, id: string): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const [brutes, acc, props] = await Promise.all([annonces(), accords(maintenant), propositions(maintenant)]);
  const a = mettreAJourLesAnnonces(brutes, acc, maintenant, props).find((x) => x.id === id);
  if (!a || a.porteur !== s.userId) return { ok: false, erreur: "Annonce introuvable." };
  const r = renouveler(a, maintenant);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_ANNONCE, id, r.annonce, s.email ?? s.name);
  await audit("place.annonce_renouvelee", KIND_ANNONCE, id, { before: { expireLe: a.expireLe }, after: { expireLe: r.annonce.expireLe } });
  return { ok: true, id };
}

/** Le modèle d'un nouveau dépôt : l'annonce de l'annonceur, pour la redéposer à l'identique et en changer le prix. */
export async function modeleDeDepot(userId: string, id: string): Promise<{ sens: Sens; titre: TitreDeclare; titres: number; prix: number; decoupage: boolean } | null> {
  const a = (await annonces()).find((x) => x.id === id);
  if (!a || a.porteur !== userId || !a.titre) return null;
  return { sens: a.sens, titre: a.titre, titres: a.quantite, prix: a.prix, decoupage: a.decoupage };
}

export type AnnonceDuDesk = Annonce & { nom: string; ecartPct?: number; horsEcart: boolean; reconnu: boolean; sansRepere: boolean };

/** Les annonces à modérer, pour le desk. */
export const annoncesAModerer = (): Promise<AnnonceDuDesk[]> => annoncesDuDesk("en_moderation");
/** Les annonces en ligne, que le desk lit après coup et peut retirer. */
export const annoncesEnLigne = (): Promise<AnnonceDuDesk[]> => annoncesDuDesk("publiee");

async function annoncesDuDesk(etat: "en_moderation" | "publiee"): Promise<AnnonceDuDesk[]> {
  const [liste, offres, reglages] = await Promise.all([annonces(), repo().listOffers(), parametres()]);
  return liste
    .filter((a) => a.etat === etat)
    .sort((a, b) => a.deposeeLe.localeCompare(b.deposeeLe))
    .map((a) => {
      const o = ligneDeLAnnonce(a, offres);
      const repere = o ? repereDeLaLigne(o, a.unite) : undefined;
      const ecartPct = ecartAuRepere(a.prix, repere);
      return { ...a, nom: nomDe(a, offres), ecartPct, horsEcart: !prixDansLEcart(a.prix, repere, reglages.ecartMaxPct), reconnu: Boolean(o), sansRepere: repere == null };
    });
}


/* ------------------------------------------------------------------ ÉTAPE 2 : l'accord, le contrat, les frais, le règlement ------------------------------------------------------------------ */

export const KIND_FOURCHETTE = "place_fourchette";
export const KIND_PARAMETRES = "place_parametres";

/** Les deux réglages de la direction, hors fourchette de frais : l'écart permis au repère, et le facial minimum d'un échange. Défauts posés le 28 novembre 2026, réglables sur `/desk/place/accords`. */
export interface Parametres {
  ecartMaxPct: number;
  facialMinimum: number;
  /** Les fonds de l'acheteur passent par un compte de séquestre de la maison : posé par la direction si la conformité l'exige (option B « avec séquestre », 28 novembre 2026). Sans lui, la livraison se fait contre paiement chez les teneurs de compte. */
  sequestre: boolean;
}
export const PARAMETRES_PAR_DEFAUT: Parametres = { ecartMaxPct: 10, facialMinimum: 1_000_000, sequestre: false };

export async function parametres(): Promise<Parametres> {
  const r = (await repo().listPrive(KIND_PARAMETRES)).find((x) => x.key === "courants");
  return { ...PARAMETRES_PAR_DEFAUT, ...((r?.data as Partial<Parametres> | undefined) ?? {}) };
}

export async function poserLesParametresDeLaPlace(s: Session, p: Parametres): Promise<Gest> {
  if (!isResponsable(s)) return { ok: false, erreur: "Les réglages de la place sont posés par la direction." };
  if (!(Number.isFinite(p.ecartMaxPct) && p.ecartMaxPct >= 0 && p.ecartMaxPct <= 100) || !(Number.isFinite(p.facialMinimum) && p.facialMinimum >= 0) || typeof p.sequestre !== "boolean") return { ok: false, erreur: "Un écart entre 0 et 100 %, un facial minimum positif ou nul." };
  const avant = await parametres();
  await ecrire(KIND_PARAMETRES, "courants", p, s.email ?? s.name);
  await audit("place.parametres", KIND_PARAMETRES, "courants", { before: avant, after: p });
  return { ok: true, id: "courants" };
}

/** Le repère d'une ligne : le prix de l'adjudication ou du desk pour la dette (en %), le dernier cours pour une action (en francs). Sans valeur connue, la ligne n'est pas encadrée. */
export const repereDeLaLigne = (o: Offer, unite: UnitePrix): number | undefined => (unite === "pct" ? (o.servedPricePct ?? o.pricePct) : (o.lastPrice ?? o.pricePerShare)) || undefined;

/** Un avis au participant, par WhatsApp et par e-mail, sans identité ni frais : le fait seul et la page où le lire. Au mieux : un avis qui échoue ne fait jamais échouer le geste. */
async function aviser(userId: string, sujet: string, texte: string): Promise<void> {
  const { annoncerAuClient } = await import("@/lib/auth/devices");
  await annoncerAuClient(userId, `Guichet : ${sujet}`, texte).catch(() => undefined);
}
const CLE_FOURCHETTE = "courante";
/** Tant que la direction n'a rien posé, la fourchette est nulle : tout montant convenu demande sa dérogation. */
export const FOURCHETTE_NON_POSEE: FourchetteDeFrais = { pctMin: 0, pctMax: 0, plancher: 0, plafond: 0 };

export async function fourchette(): Promise<{ posee: boolean; f: FourchetteDeFrais }> {
  const r = (await repo().listPrive(KIND_FOURCHETTE)).find((x) => x.key === CLE_FOURCHETTE);
  return r ? { posee: true, f: r.data as FourchetteDeFrais } : { posee: false, f: FOURCHETTE_NON_POSEE };
}

/** La direction pose la fourchette de frais, et elle seule. L'écart des bornes au journal est le seul chiffre qui sort. */
export async function poserLaFourchette(s: Session, f: FourchetteDeFrais): Promise<Gest> {
  if (!isResponsable(s)) return { ok: false, erreur: "La fourchette de frais est posée par la direction." };
  const ok = [f.pctMin, f.pctMax, f.plancher, f.plafond].every((n) => Number.isFinite(n) && n >= 0) && f.pctMin <= f.pctMax && f.plancher <= f.plafond;
  if (!ok) return { ok: false, erreur: "Une fourchette va du plus bas au plus haut, en nombres positifs." };
  const avant = await fourchette();
  await ecrire(KIND_FOURCHETTE, CLE_FOURCHETTE, f, s.email ?? s.name);
  await audit("place.fourchette", KIND_FOURCHETTE, CLE_FOURCHETTE, { before: avant.posee ? avant.f : undefined, after: f });
  return { ok: true, id: CLE_FOURCHETTE };
}

/** L'accord tel que son participant le lit : son rôle, ses frais à lui, l'état des signatures et des blocages. Jamais l'identité ni les frais de l'autre. */
export interface AccordEnVue {
  id: string;
  annonceId: string;
  titre: string;
  role: "vendeur" | "acheteur";
  quantite: number;
  facial: number;
  prix: number;
  unite: UnitePrix;
  valeur: number;
  etat: Accord["etat"];
  creeLe: string;
  expireLe: string;
  mesFrais?: number;
  /** Le titre décrit par l'annonceur, quand il l'a décrit : le Trésor, l'instrument, l'échéance, le taux, le nominal. */
  declare?: TitreDeclare;
  jAiSigne: boolean;
  lAutreASigne: boolean;
  peutSigner: boolean;
  fondsBloques: boolean;
  titresBloques: boolean;
  /** Le teneur de compte du participant, noté par la maison ; jamais celui de l'autre partie. */
  monTeneur?: string;
  /** Les fonds de l'acheteur passent par le séquestre de la maison. */
  sequestre: boolean;
  regleLe?: string;
}

const enVue = (x: Accord, userId: string, titre: string, sequestre: boolean): AccordEnVue => {
  const role = x.vendeur === userId ? "vendeur" : "acheteur";
  const autre = role === "vendeur" ? "acheteur" : "vendeur";
  return {
    id: x.id,
    annonceId: x.annonceId,
    titre,
    declare: x.titre,
    role,
    quantite: x.quantite,
    facial: facialDe(x.quantite, x.nominal),
    prix: x.prix,
    unite: x.unite,
    valeur: valeurDeLAccord(x),
    etat: x.etat,
    creeLe: x.creeLe,
    expireLe: x.expireLe,
    mesFrais: fraisDeLaPartie(x, role),
    jAiSigne: Boolean(x.signatures[role]),
    lAutreASigne: Boolean(x.signatures[autre]),
    peutSigner: x.etat === "accord_de_principe" && Boolean(x.frais.vendeur && x.frais.acheteur) && !x.signatures[role],
    fondsBloques: Boolean(x.bloque.fonds),
    titresBloques: Boolean(x.bloque.titres),
    monTeneur: x.teneurs?.[role],
    sequestre,
    regleLe: x.regleLe,
  };
};

/** Les accords d'un participant, les plus récents d'abord. */
export async function mesAccords(userId: string): Promise<AccordEnVue[]> {
  const [liste, offres, reglages] = await Promise.all([accords(), repo().listOffers(), parametres()]);
  return liste
    .filter((x) => x.vendeur === userId || x.acheteur === userId)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe))
    .map((x) => enVue(x, userId, nomDe(x, offres), reglages.sequestre));
}

export async function monAccord(userId: string, id: string): Promise<AccordEnVue | undefined> {
  return (await mesAccords(userId)).find((x) => x.id === id);
}

/** Le participant signe le contrat d'échange avec le code de son compte (le même que celui du verrou et des ordres). */
export async function signerMonAccord(s: Session, id: string, pin: string): Promise<Gest> {
  const maintenant = new Date().toISOString();
  const x = (await accords(maintenant)).find((a) => a.id === id);
  if (!x || (x.vendeur !== s.userId && x.acheteur !== s.userId)) return { ok: false, erreur: "Accord introuvable." };
  const partie = x.vendeur === s.userId ? "vendeur" : "acheteur";
  const { verifierCodeDuCompte } = await import("@/lib/auth/devices");
  const v = await verifierCodeDuCompte(s, pin);
  if (!v.ok) return { ok: false, erreur: v.error };
  const r = signer(x, partie, maintenant);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_ACCORD, id, r.accord, s.email ?? s.name);
  await audit("place.signature", KIND_ACCORD, id, { after: { partie, etat: r.accord.etat, maniere: "code du compte" } });
  await aviser(partie === "vendeur" ? x.acheteur : x.vendeur, "signature", r.accord.etat === "signe" ? "Les deux parties ont signé le contrat d'échange. La maison prend la suite : blocage des fonds et des titres, puis règlement." : "L'autre partie a signé le contrat d'échange. À vous de signer, dans les 72 heures : Guichet › Place › Mes accords.");
  return { ok: true, id };
}

/** L'accord vu du desk : il sait qui sont les parties (il les a au téléphone), voit les deux frais et la fourchette. */
export interface AccordPourLeDesk {
  id: string;
  titre: string;
  /** Le titre décrit par l'annonceur, quand il l'a décrit. */
  declare?: TitreDeclare;
  vendeur: string;
  acheteur: string;
  quantite: number;
  facial: number;
  prix: number;
  unite: UnitePrix;
  valeur: number;
  etat: Accord["etat"];
  expireLe: string;
  frais: Accord["frais"];
  signatures: Accord["signatures"];
  bloque: Accord["bloque"];
  permis: { min: number; max: number };
  references: NonNullable<Accord["references"]>;
  teneurs: NonNullable<Accord["teneurs"]>;
  sequestre: boolean;
  regleLe?: string;
}

async function nomDuClient(userId: string): Promise<string> {
  const f = await repo().getClientFileByUser(userId).catch(() => undefined);
  const nom = f && "name" in f ? String((f as { name?: string }).name ?? "") : "";
  return nom || `Client ···${userId.slice(-4)}`;
}

export async function accordsDuDesk(): Promise<AccordPourLeDesk[]> {
  const [liste, offres, four, reglages] = await Promise.all([accords(), repo().listOffers(), fourchette(), parametres()]);
  const noms = new Map<string, string>();
  for (const id of new Set(liste.flatMap((x) => [x.vendeur, x.acheteur]))) noms.set(id, await nomDuClient(id));
  return liste
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe))
    .map((x) => ({
      id: x.id,
      titre: nomDe(x, offres),
      declare: x.titre,
      vendeur: noms.get(x.vendeur) ?? "",
      acheteur: noms.get(x.acheteur) ?? "",
      quantite: x.quantite,
      facial: facialDe(x.quantite, x.nominal),
      prix: x.prix,
      unite: x.unite,
      valeur: valeurDeLAccord(x),
      etat: x.etat,
      expireLe: x.expireLe,
      frais: x.frais,
      signatures: x.signatures,
      bloque: x.bloque,
      permis: fraisPermis(valeurDeLAccord(x), four.f),
      references: x.references ?? {},
      teneurs: x.teneurs ?? {},
      sequestre: reglages.sequestre,
      regleLe: x.regleLe,
    }));
}

async function chargerAccord(id: string): Promise<Accord | undefined> {
  return (await accords()).find((x) => x.id === id);
}

/**
 * Le desk convient de frais avec une partie (au téléphone ou sur WhatsApp ; l'application garde le résultat). Dans la fourchette, le motif suffit ; hors fourchette, la dérogation est posée par
 * la direction : un opérateur qui sort de la fourchette est refusé, et le motif de la dérogation est exigé.
 */
export async function convenirLesFrais(s: Session, id: string, partie: "vendeur" | "acheteur", d: { montant: number; motif: string; derogation?: string }): Promise<Gest> {
  const x = await chargerAccord(id);
  if (!x) return { ok: false, erreur: "Accord introuvable." };
  const conflit = partieAuDesk(s, x.vendeur, x.acheteur); // TEST-DESK
  if (conflit) return conflit;
  const maintenant = new Date().toISOString();
  const four = await fourchette();
  const valeur = valeurDeLAccord(x);
  const { min, max } = fraisPermis(valeur, four.f);
  const dehors = d.montant < min || d.montant > max;
  if (dehors && !isResponsable(s)) return { ok: false, erreur: `Ces frais sortent de la fourchette (${min} à ${max} FCFA) : seule la direction pose une dérogation.` };
  const frais = { montant: d.montant, par: s.email ?? s.name, le: maintenant, motif: d.motif, ...(dehors ? { derogation: { par: s.email ?? s.name, le: maintenant, motif: d.derogation ?? "" } } : {}) };
  const r = convenirDesFrais(x, partie, frais, valeur, four.f);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_ACCORD, id, r.accord, s.email ?? s.name);
  await audit("place.frais_convenus", KIND_ACCORD, id, { after: { partie, montant: d.montant, derogation: dehors } });
  return { ok: true, id };
}

type Passage = "bloquer_fonds" | "bloquer_titres" | "regler" | "echouer" | "annuler";

/** Les passages du desk : blocage des fonds de l'acheteur et des titres du vendeur, règlement, échec, annulation avant signature. */
export async function passageDuDesk(s: Session, id: string, passage: Passage, reference = ""): Promise<Gest> {
  const x = await chargerAccord(id);
  if (!x) return { ok: false, erreur: "Accord introuvable." };
  const conflit = partieAuDesk(s, x.vendeur, x.acheteur); // TEST-DESK
  if (conflit) return conflit;
  const maintenant = new Date().toISOString();
  const reglages = await parametres();
  const r =
    passage === "bloquer_fonds" ? bloquer(x, "fonds", maintenant, reference, reglages.sequestre)
    : passage === "bloquer_titres" ? bloquer(x, "titres", maintenant, reference, reglages.sequestre)
    : passage === "regler" ? regler(x, maintenant, reference)
    : passage === "echouer" ? echouer(x)
    : annuler(x);
  if (!r.ok) return { ok: false, erreur: r.erreur };
  await ecrire(KIND_ACCORD, id, r.accord, s.email ?? s.name);
  await audit(`place.${passage}`, KIND_ACCORD, id, { after: { etat: r.accord.etat } });
  const fait: Partial<Record<Passage, [string, string]>> = {
    regler: ["échange réglé", "Votre échange sur la Place est réglé."],
    echouer: ["échange non réglé", "Votre échange sur la Place n'a pas pu être réglé : fonds et titres sont débloqués. La maison vous appelle."],
    annuler: ["accord annulé", "Un accord de principe sur la Place a été annulé."],
  };
  const m = fait[passage];
  if (m) for (const u of [x.vendeur, x.acheteur]) await aviser(u, m[0], m[1]);
  return { ok: true, id };
}

/** Le desk note le teneur de compte d'une partie (nom et numéro de compte) : il sert aux instructions de livraison. Seule la partie concernée le lit, dans son contrat. */
export async function noterLeTeneur(s: Session, id: string, partie: "vendeur" | "acheteur", teneur: string): Promise<Gest> {
  const x = await chargerAccord(id);
  if (!x) return { ok: false, erreur: "Accord introuvable." };
  const conflit = partieAuDesk(s, x.vendeur, x.acheteur); // TEST-DESK
  if (conflit) return conflit;
  const t = teneur.trim();
  if (t.length < 3) return { ok: false, erreur: "Le teneur de compte s'écrit avec son nom et le numéro du compte." };
  await ecrire(KIND_ACCORD, id, { ...x, teneurs: { ...(x.teneurs ?? {}), [partie]: t } }, s.email ?? s.name);
  await audit("place.teneur_note", KIND_ACCORD, id, { after: { partie } });
  return { ok: true, id };
}

/* ------------------------------------------------------------------ LE FORMULAIRE D'ANNONCE : le titre se décrit, il ne se choisit plus dans une liste ------------------------------------------------------------------ */

/** Un client dépose une annonce en décrivant lui-même le titre (30 novembre 2026). Le facial s'en déduit (titres × nominal). Aucun numéro de compte : le paiement des fonds et la livraison des titres sont initiés par les parties elles-mêmes. */
export async function deposerUneAnnonceDeclaree(s: Session, d: { sens: Sens; titre: TitreDeclare; titres: number; decoupage: boolean; prix: number }): Promise<Gest> {
  const id = randomUUID();
  const le = new Date().toISOString();
  const c = creerUneAnnonce({ id, sens: d.sens, titre: d.titre, porteur: s.userId, quantite: d.titres, nominal: d.titre.nominal, decoupage: d.decoupage, prix: d.prix, unite: "pct", le });
  if (!c.ok) return { ok: false, erreur: c.erreur };
  /* PUBLIÉE TOUT DE SUITE (7 décembre 2026, le client : « le dépôt doit être immédiat, pas besoin de validation par le desk »). Le desk la lit après coup et peut la retirer, avec un motif. */
  const p = publier(c.annonce, "dépôt immédiat", le);
  if (!p.ok) return { ok: false, erreur: p.erreur };
  await ecrire(KIND_ANNONCE, id, p.annonce, s.email ?? s.name);
  /* LE TENEUR DE COMPTE N'ENTRE PAS AU JOURNAL : il n'est lu que par la maison, et le journal circule plus largement. */
  await audit("place.annonce_deposee", KIND_ANNONCE, id, { after: { sens: d.sens, titre: libelleDuTitre(c.annonce.titre!), titres: d.titres, decoupage: d.decoupage, etat: p.annonce.etat } });
  return { ok: true, id };
}

/** Un titre que le client détient au Guichet, prêt à préremplir l'écran « Le titre » : tout sauf le mode de remboursement, que le catalogue ne porte pas. */
export interface MonTitre {
  offerId: string;
  nom: string;
  detenus: number;
  titre: Omit<TitreDeclare, "remboursement">;
}

/** Les OTA et BTA que le client détient : le raccourci « Mes titres ». Un client qui n'en détient aucun ne le voit pas. */
export async function mesTitresPourLAnnonce(userId: string): Promise<MonTitre[]> {
  const [detenus, offres] = await Promise.all([titresDetenus(userId), repo().listOffers()]);
  const out: MonTitre[] = [];
  for (const o of offres) {
    const n = detenus.get(o.id) ?? 0;
    const tresor = tresorDuPays(o.countryName);
    const taux = o.kind === "OTA" ? o.couponRate : o.kind === "BTA" ? o.precountRate : undefined;
    if (n < 1 || !tresor || taux == null || !o.maturityOn || (o.kind !== "OTA" && o.kind !== "BTA")) continue;
    out.push({ offerId: o.id, nom: o.title, detenus: n, titre: { tresor, instrument: o.kind, echeance: o.maturityOn, taux, nominal: o.nominal, ...(o.isin ? { isin: o.isin } : {}) } });
  }
  return out;
}

/** Les prix de repère du catalogue, pour l'écran « L'annonce » : les OTA et BTA dont un prix est connu. Données publiques (les offres publiées le sont). */
export async function reperesDuCatalogue(): Promise<Repere[]> {
  const offres = await repo().listOffers();
  const out: Repere[] = [];
  for (const o of offres) {
    const tresor = tresorDuPays(o.countryName);
    const repere = o.servedPricePct ?? o.pricePct;
    if (!tresor || !repere || !o.maturityOn || o.hidden || (o.kind !== "OTA" && o.kind !== "BTA")) continue;
    out.push({ tresor, instrument: o.kind, echeance: o.maturityOn, repere, ...(o.isin ? { isin: o.isin } : {}) });
  }
  return out;
}

/**
 * LES ACCORDS QUI ATTENDENT LA SIGNATURE DU CLIENT, COMME DES ATTENTES (30 novembre 2026) : ils rejoignent « Ce qui m'attend » et le début de la feuille du « + » (« Ici, maintenant »). Une seule lecture
 * (les accords), puisque le gabarit de l'application la fait à chaque page : ni les offres, ni les réglages.
 */
export async function attentesDeLaPlace(userId: string, maintenant = new Date().toISOString()): Promise<Attente[]> {
  const [liste, aTraiter] = await Promise.all([accords(maintenant), propositionsATraiter(userId, maintenant)]);
  const propositionsAttendues: Attente[] = [...new Set(aTraiter.map((p) => p.annonceId))].map((annonceId) => {
    const n = aTraiter.filter((p) => p.annonceId === annonceId).length;
    return {
      cle: `proposition-${annonceId}`,
      quand: { key: "Proposition à traiter", params: {} },
      chiffre: { key: "{n} à traiter", params: { n: String(n) } },
      quoi: { key: "Votre annonce sur la Place a reçu {n} proposition(s) à accepter ou à refuser.", params: { n: String(n) } },
      geste: "Traiter les propositions",
      href: "/place?vue=mes",
      ton: "annonce" as const,
    };
  });
  const contres = await contrePropositionsAttendues(userId, maintenant);
  const contresAttendues: Attente[] = contres.map((c) => ({
    cle: `contre-${c.id}`,
    quand: { key: "Contre-proposition à traiter", params: {} },
    chiffre: { key: "{h} h pour répondre", params: { h: String(c.heures) } },
    quoi: { key: "Une contre-proposition vous attend sur la Place : elle tient encore {h} heures.", params: { h: String(c.heures) } },
    geste: "Répondre",
    href: `/place/${c.annonceId}/fil/${c.id}`,
    ton: "annonce" as const,
  }));
  const accordsAttendus = liste
    .filter((x) => (x.vendeur === userId || x.acheteur === userId) && x.etat === "accord_de_principe" && x.frais.vendeur && x.frais.acheteur && !x.signatures[x.vendeur === userId ? "vendeur" : "acheteur"])
    .map((x) => {
      const heures = Math.max(0, Math.floor((Date.parse(x.expireLe) - Date.parse(maintenant)) / 3_600_000));
      return {
        cle: `accord-${x.id}`,
        quand: { key: "Accord à signer", params: {} },
        chiffre: { key: "Accord à signer · {h} h", params: { h: String(heures) } },
        quoi: { key: "Votre accord de principe sur la Place attend votre signature : il reste {h} heures.", params: { h: String(heures) } },
        geste: "Signer mon accord",
        href: `/place/accord/${x.id}`,
        ton: "annonce" as const,
      };
    });
  return [...accordsAttendus, ...contresAttendues, ...propositionsAttendues];
}
