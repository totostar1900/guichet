import type { FinancialProfile } from "@/data/profile";
import type { ActionClient, Genre, NouvelleActionClient } from "@/lib/domain/journal-client";
import type { MesurePosee } from "@/lib/domain/mesure";
import type { AccesCompte, CauseDeRetrait } from "@/lib/domain/acces-nomme";
import type { Stockage } from "@/lib/domain/stockage";
import type { SchemaVu } from "@/lib/domain/schema-declare";
import type { Approval, AuditEntry, BudgetEtat, ChannelCode, ChannelStatus, ClientPrefs, Contact, DeskExchange, Favori, DeskThread, DeviceKind, EventLog, GeneratedDocument, InboundMessage, IntakeItem, Intent, IntentState, LigneSondee, NewLigneSondee, NewAuditEntry, NewIntentInput, NoteBudget, Notification, Offer, OfferVersion, PieceGardee, ProofChannel, PushSubscription, ReferenceDraft, ReferenceRow, StaffMember, StaffRole, TemplateText, TemplateTextStatus, TrustedDevice, Watch } from "@/lib/domain/types";
import type { CashEntry, CashPayout } from "@/lib/domain/cash";
import type { Rapprochement } from "@/lib/domain/rapprochement";
import type { Preavis } from "@/lib/domain/preavis";
import type { NouvelleRelance, Relance } from "@/lib/domain/relance";
import type { TourVu } from "@/lib/domain/robots";
import type { Temoignage } from "@/lib/domain/temoignage";
import type { AvisGarde } from "@/lib/domain/garde";
import type { NewStandingOrder, StandingOrder } from "@/lib/domain/standing";
import type { AlerteDeSeuil, SerieSuivie } from "@/lib/domain/alertes";
import type { MandatPrelevement, NewMandat } from "@/lib/domain/mandat";
import type { NewVirement, VirementRecu } from "@/lib/domain/virement";
import type { EtatDuVersementMM, NouveauVersementMM, VersementMM } from "@/lib/domain/mobile-money";
import type { NewTirage, RemiseDePrelevement, Tirage } from "@/lib/domain/prelevement";
import type { ClientFile } from "@/lib/domain/kyc";
import type { FundNav, IssuerDocument, MarketBulletin, MouvementSeance, Quote, QuoteActivity } from "@/lib/domain/market";
import type { JugementBulletin } from "@/lib/domain/jugement-bulletin";
import type { DernierEtat, ObservationBeac } from "@/lib/market/beac-journal";
import type { EncoursDette } from "@/lib/market/encours-dette";
import type { AuctionResult, NewAuctionResult, PatchAuctionResult } from "@/lib/market/auction-results";
import type { NouvelImportOja, OjaImport } from "@/lib/market/oja";
import type { EntiteFait, NouveauFait, PaysIndicateur } from "@/lib/market/pays";
import type { NouvellePiece, PieceArchivee } from "@/lib/market/pieces";
import type { EmissionNotice, EmissionNoticePatch, NewEmissionNotice } from "@/lib/market/emission-notices";
import type { NewsItem } from "@/lib/news/model";
import type { FundCurve } from "@/lib/domain/fund-curve";

/**
 * Single access point for offers, intents and the event log.
 * Two implementations: in-memory (seed, dev without backend) and Supabase.
 */
/** Un relevé de la courbe de la BEAC, tel qu'il est rangé. */
/**
 * Une opération du marché des valeurs du Trésor, telle que le tableau de bord
 * hebdomadaire de la BEAC l'imprime.
 *
 * Les montants sont EN FRANCS, à l'inverse des communiqués de résultats qui
 * sont en millions, et ils ne se valent pas : l'émission est une intention
 * (elle égale 80 fois sur 134 le montant annoncé), le remboursement et le
 * coupon sont exacts. `MONTANT_SELON_OPERATION` porte la règle.
 */
export interface OperationDuTresor {
  pays: string;
  instrument?: string;
  tenor?: string;
  codeEmission?: string;
  couponRate?: number;
  maturityOn?: string;
  operation: "emission" | "abondement" | "remboursement" | "paiement_interets" | "rachat" | "autre";
  montant?: number;
  /**
   * Ce qui a EU LIEU, lu dans le rapport hebdomadaire publié après coup, là où
   * `montant` est ce qui était prévu. L'écart entre les deux est la seule
   * mesure directe de la tension du marché : un communiqué de résultats dit ce
   * qui a été servi, il ne dit pas ce qui manquait.
   */
  montantRealise?: number;
  /** Le rapport des soumissions au montant annoncé, en pour cent. */
  tauxSouscription?: number;
  operationOn?: string;
  settleOn?: string;
  sourceUrl: string;
}

/**
 * Les six chiffres lus dans les états financiers d'un émetteur coté.
 *
 * LES MONTANTS SONT EN FRANCS : l'unité imprimée par la pièce est gardée à
 * part, mais les colonnes sont converties, sans quoi un millier et un million
 * se compareraient.
 */
export interface ComptesEmetteur {
  documentId: string;
  mnemo: string;
  exercice?: number;
  referentiel: string;
  /** « annuel » ou « semestriel ». Un résultat de six mois n'est pas un exercice. */
  periode?: string;
  resultatNet?: number;
  resultatNetPrecedent?: number;
  capitauxPropres?: number;
  chiffreAffaires?: number;
  nombreActions?: number;
  /** Seulement s'il est imprimé : jamais calculé. */
  resultatParAction?: number;
  remarques?: string;
  sourceTitre?: string;
  fileKey?: string;
  confirmePar?: string;
}

/** Un point de la courbe que la BEAC publie en dessin, relevé dans son PDF. */
export interface PointCourbeBeac {
  /** Le premier du mois de la courbe. */
  mois: string;
  pays: string;
  tenor: string;
  annees: number;
  taux: number;
  fileKey?: string;
  /** L'adresse de la feuille quand elle est une adresse (la BEAC), sinon le chemin de la bibliothèque : sans elle un point n'a pas de provenance. */
  sourceChemin?: string;
}

/** L'encours officiel d'un Trésor à un mois, en millions de francs. */
export interface EncoursOfficiel {
  mois: string;
  pays: string;
  encours: number;
  numero?: number;
  fileKey?: string;
}

/** Le coût moyen des ressources levées, par Trésor et par instrument. */
export interface CoutDesRessources {
  mois: string;
  pays: string;
  instrument: string;
  taux: number;
  fileKey?: string;
}

export interface BeacCurveRow {
  numero: number;
  /** Le mois arrêté, en AAAA-MM : la date de la courbe, pas celle du relevé. */
  mois: string;
  source: string;
  releveLe: string;
  /** Les durées sont des durées d'ÉMISSION, pas des vies restantes. */
  series: { pays: string; points: { annees: number; pct: number }[] }[];
}

export interface Repository {
  listOffers(): Promise<Offer[]>;
  getOffer(id: string): Promise<Offer | undefined>;
  /** Desk: publish a price → new version, status published. */
  publishOffer(id: string, patch: Partial<Offer>): Promise<Offer>;

  listIntents(): Promise<Intent[]>;
  createIntent(input: NewIntentInput): Promise<Intent>;
  /** `closedReason` n’a de sens qu’avec l’état « annulee » : c’est le motif que le client lit. */
  setIntentState(id: string, state: IntentState, closedReason?: string): Promise<Intent>;
  updateIntent(
    id: string,
    patch: Partial<
      Pick<
        Intent,
        | "state"
        | "allocationPct"
        | "servedUnits"
        | "message"
        | "executedPrice"
        | "amount"
        | "limitPrice"
        | "counter"
        | "switchToOfferId"
        | "switchFromIntentId"
        // Les deux bornes de l'arbitrage : migration 0116.
        | "switchFloor"
        | "switchBy"
        // La signature de l'ordre et le code qui la donne : migration 0071.
        | "pendingCodeHash"
        | "pendingCodeAt"
        | "pendingCodeTries"
        | "pendingCodeTo"
        | "signedAt"
        | "signedMethod"
        | "signedTo"
        | "orderDocId"
        | "maxAmount"
        | "coveredAt"
        | "coveredAmount"
        | "valueOn"
      >
    >,
  ): Promise<Intent>;

  listEvents(limit?: number): Promise<EventLog[]>;
  /**
   * Le journal de quelques ordres nommés, et d'eux seuls.
   *
   * « listEvents(n) » rend les n plus récents, tous ordres confondus : pour
   * dater la transition d'un ordre de septembre il en faudrait des milliers,
   * et le client du dépôt coupe à mille sans le dire. Une liste d'identités
   * borne la lecture par ce qu'on cherche plutôt que par une profondeur
   * devinée.
   */
  listEventsOfIntents(intentIds: string[]): Promise<EventLog[]>;
  logEvent(e: Omit<EventLog, "id" | "at">): Promise<EventLog>;

  /** Intake queue (desk « À valider »). */
  listIntake(): Promise<IntakeItem[]>;
  getIntake(id: string): Promise<IntakeItem | undefined>;
  createIntake(item: Omit<IntakeItem, "id">): Promise<IntakeItem>;
  updateIntake(id: string, patch: Partial<IntakeItem>): Promise<IntakeItem>;
  /** Retire une pièce de la file « À valider ». Le fichier gardé au dépôt n'est pas touché. */
  deleteIntake(id: string): Promise<void>;
  /** Create or replace a whole offer (publication from a draft). */
  /** Writes the offer; with expectedVersion, refuses (ConflictError) when the stored version moved. Keeps a full snapshot per version. */
  upsertOffer(offer: Offer, opts?: { expectedVersion?: number; by?: string; note?: string }): Promise<Offer>;
  listOfferVersions(offerId: string): Promise<OfferVersion[]>;
  /** Audit trail (append-only, hash-chained). */
  logAudit(e: NewAuditEntry): Promise<AuditEntry>;
  /**
   * La chaine d audit, filtrée.
   *
   * « actorId » et « from » ont été ajoutés le 20 octobre 2026 pour le poste
   * du desk, qui compte les gestes d UNE personne sur UN jour. Les filtrer en
   * mémoire sur une page bornée aurait sous-compté EN SILENCE le jour où le
   * desk travaille beaucoup : c est la famille de pannes la plus coûteuse de
   * la maison, et un compteur faux vaut moins que pas de compteur.
   */
  listAudit(filter?: { entity?: string; entityId?: string; actorId?: string; from?: string; limit?: number }): Promise<AuditEntry[]>;
  /** Registre des gestes des clients : memes colonnes que l audit, sans la chaine. */
  logClientAction(e: NouvelleActionClient): Promise<void>;
  listClientActions(filter?: { userId?: string; genre?: Genre; from?: string; to?: string; limit?: number }): Promise<ActionClient[]>;
  /** Resume puis supprime les gestes anterieurs a cette date ; rend le nombre resume. */
  purgerGestes(avant: Date): Promise<number>;
  /** Four-eyes: proposals waiting for a responsable. */
  listApprovals(open?: boolean): Promise<Approval[]>;
  createApproval(a: Omit<Approval, "id" | "requestedAt">): Promise<Approval>;
  decideApproval(id: string, decision: "approuve" | "refuse", by: string, note?: string): Promise<Approval>;

  /** Generated documents (PDFs on the letterhead). */
  listDocuments(): Promise<GeneratedDocument[]>;
  getDocument(id: string): Promise<GeneratedDocument | undefined>;
  createDocument(doc: Omit<GeneratedDocument, "id">): Promise<GeneratedDocument>;
  updateDocument(id: string, patch: Partial<GeneratedDocument>): Promise<GeneratedDocument>;

  /** Reachable contacts. */
  listContacts(): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  setContactOptIn(id: string, optIn: boolean): Promise<void>;
  /** Ce que pèse le stockage et ce qui s y ajoute : sert au point de Santé qui annonce le plafond du plan. */
  tailleDuStockage(): Promise<Stockage | undefined>;
  /**
   * Les noms des objets que la base porte : tables, colonnes, index, valeurs
   * d énumération du schéma public.
   *
   * Sert au point « Schéma » de Santé, qui les compare à ce que les migrations
   * du dépôt déclarent. Rend « undefined » là où la question n a pas de sens —
   * le dépôt mémoire n a pas de schéma — et le point se tait alors plutôt que
   * d annoncer cinquante huit tables manquantes.
   */
  objetsDuSchema(): Promise<SchemaVu | undefined>;
  /** Pose ou lève la mesure qui pèse sur un compte ; l histoire vit dans l audit. */
  setMesure(userId: string, m: MesurePosee): Promise<void>;

  /* ---------------- Accès nommés : qui agit sur le compte d'une personne morale ---------------- */
  /** Les accès d'un compte, révoqués compris : un accès retiré ne disparaît pas de l'histoire. */
  listAccesDuCompte(compteUserId: string): Promise<AccesCompte[]>;
  /** L'accès vivant posé sur ce canal, s'il y en a un : c'est ce que la connexion interroge. */
  accesParCanal(canalValeur: string): Promise<AccesCompte | undefined>;
  /** L'accès vivant d'une personne déjà liée : la session s'en sert à chaque requête. */
  /** Le DERNIER accès d une personne, vivant ou retiré : un retrait doit se dire, pas se taire. */
  accesDeLaPersonne(personneUserId: string): Promise<AccesCompte | undefined>;
  accorderAcces(a: Omit<AccesCompte, "id" | "accordeLe">): Promise<AccesCompte>;
  /** La liaison de la première connexion : le canal devient un identifiant, une fois. */
  lierAcces(id: string, personneUserId: string): Promise<void>;
  /** Le plafond par ordre d une personne ; rien pour le retirer et revenir à celui du compte. */
  fixerPlafondAcces(id: string, plafond: number | undefined): Promise<void>;
  /** La cause vient de la liste fermée et décide de ce que la personne lit ; le motif est la note libre du desk. */
  revoquerAcces(id: string, par: string, motif: string, cause?: CauseDeRetrait): Promise<void>;
  /** Le consentement aux informations par courrier : le service n’en dépend pas. */
  setEmailOptIn(id: string, optIn: boolean): Promise<void>;
  /** Desk team: who has desk access, at which level, with MFA or not. */
  listStaff(): Promise<StaffMember[]>;
  findProfileByEmail(email: string): Promise<StaffMember | undefined>;
  setRole(userId: string, role: StaffRole | "client", by: string): Promise<void>;
  /**
   * Corriger le nom affiché de quelqu'un.
   *
   * L'adresse n'a pas d'équivalent ici, et c'est délibéré : elle est l'identité
   * de connexion, et la changer sans la changer dans l'authentification
   * couperait la personne de son compte, en silence.
   */
  setProfileName(userId: string, name: string): Promise<void>;
  markMfaEnrolled(userId: string): Promise<void>;
  /** Le membre de l'équipe qui suit ce client. Absent : le desk répond. */
  findAdvisor(userId: string): Promise<StaffMember | undefined>;
  setAdvisor(userId: string, advisorId: string | undefined): Promise<void>;
  /** Reference data the desk edits in the app (product types, bond terms, companies, issuers, glossary). */
  listReference(kind: string): Promise<ReferenceRow[]>;
  upsertReference(kind: string, key: string, data: unknown, by?: string): Promise<void>;
  deleteReference(kind: string, key: string): Promise<void>;
  /**
   * Les données du desk que le client ne lit jamais : ce que la maison reçoit de tiers, les relevés d'un gestionnaire. La table de référence
   * est en lecture publique et ne peut pas les porter (migration 0130). Même forme qu'une ligne de référence, sans brouillon.
   */
  listPrive(kind: string): Promise<ReferenceRow[]>;
  upsertPrive(kind: string, key: string, data: unknown, by?: string): Promise<void>;
  /** Stages a change on one entry; nothing the app reads moves until publishReference. */
  saveReferenceDraft(kind: string, key: string, draft: ReferenceDraft, by: string): Promise<void>;
  /** Applies the drafts of one kind (all, or the given keys): set → published, reset → row removed. Returns the keys applied. */
  publishReference(kind: string, keys?: string[]): Promise<string[]>;
  /** Drops the drafts of one kind (all, or the given keys); a row with no published value disappears. */
  discardReference(kind: string, keys?: string[]): Promise<string[]>;
  /** Lines followed by clients (all of them for the daily alert, one client's for their page). */
  /** Le journal des espèces d'un client : ce qui est entré, ce qui est sorti, dans l'ordre. */
  listCash(userId: string): Promise<CashEntry[]>;
  /** Un mouvement s'ajoute, il ne se modifie pas : une correction est un mouvement inverse. */
  addCash(entry: Omit<CashEntry, "id" | "at"> & { at?: string; createdBy?: string }): Promise<CashEntry>;

  /** Les tours des robots, du plus récent au plus ancien. Ce qui compte est l'absence d'une ligne. */
  listTours(limit?: number): Promise<TourVu[]>;
  /** Ouvrir un tour : il existe dès son début, pour qu'un robot mort en plein travail se voie. */
  ouvrirTour(robot: string, par?: "cron" | "main"): Promise<{ id: string }>;
  /** Le fermer : abouti avec ses compteurs, ou échoué avec sa raison. */
  fermerTour(id: string, p: { ok: boolean; detail?: unknown; error?: string }): Promise<void>;

  /** Les occurrences annoncées : celles d'un client, celles d'une instruction, ou la file. */
  listPreavis(q?: { userId?: string; standingId?: string; state?: Preavis["state"] }): Promise<Preavis[]>;
  /** Annoncer une occurrence. Une seule par instruction et par jour prévu : la base le garantit. */
  annoncerPreavis(p: { standingId: string; userId: string; dueOn: string; amount: number }): Promise<Preavis>;
  /** Clore une occurrence : partie, arrêtée par le client, ou périmée. Et dire si le préavis est parti. */
  cloturerPreavis(id: string, p: { state?: Preavis["state"]; noticeSent?: boolean; noticeError?: string; stopReason?: string; intentId?: string; intents?: string[]; paidAmount?: number }): Promise<Preavis>;

  /** Les rappels d'une procédure laissée en route : ceux d'un client, ou la file du robot. */
  listRelances(q?: { userId?: string; state?: Relance["state"] }): Promise<Relance[]>;
  /** Constater un devoir. Une seule ligne par devoir : la base le garantit, et un second constat ne remet pas le compteur à zéro. */
  ouvrirRelance(r: NouvelleRelance): Promise<Relance>;
  /** Noter un rappel parti, un écart du client, ou un devoir accompli. */
  majRelance(id: string, p: { state?: Relance["state"]; envois?: number; dernierOn?: string; motif?: string }): Promise<Relance>;

  /** Ce que les clients disent de leurs échéances : ceux d'un client, ou la file du desk. */
  listTemoignages(q?: { userId?: string }): Promise<Temoignage[]>;
  /** Le client témoigne. Une seule déclaration vivante par échéance : la nouvelle remplace. */
  direLeFlux(t: Omit<Temoignage, "id" | "at">): Promise<Temoignage>;

  /** Les rapprochements, du plus récent au plus ancien. Un contrôle ne se modifie pas. */
  listRapprochements(limit?: number): Promise<Rapprochement[]>;
  /** Enregistrer un contrôle : les deux chiffres sont gelés à la date du jour. */
  addRapprochement(r: Omit<Rapprochement, "id" | "createdAt">): Promise<Rapprochement>;

  /** Les demandes de restitution : celles d'un client, ou la file ouverte du desk. */
  listPayouts(q?: { userId?: string; state?: CashPayout["state"] }): Promise<CashPayout[]>;
  /** Le client demande. Une seule demande ouverte à la fois, la base le garantit. */
  askPayout(p: { userId: string; askedAmount: number; note?: string }): Promise<CashPayout>;
  /** Le desk répond : payée avec son mouvement, ou refusée avec son motif. */
  closePayout(id: string, p: { state: "payee" | "refusee"; closedBy: string; closedReason?: string; paidAmount?: number; cashEntry?: string }): Promise<CashPayout>;

  /** Les avis de droits de garde émis : ceux d'un client, ou tous ceux d'une période. */
  listCustodyNotices(q?: { userId?: string; period?: string }): Promise<AvisGarde[]>;
  /**
   * Un avis s'émet une fois par client et par période, et la base le garantit :
   * un double prélèvement est l'erreur que personne ne voit passer, parce
   * qu'elle ressemble à un fonctionnement normal.
   */
  createCustodyNotice(input: Omit<AvisGarde, "id" | "ref" | "issuedAt">): Promise<AvisGarde>;

  /** Les épargnes programmées : toutes pour le robot mensuel, celles d'un client pour sa page. */
  listStandingOrders(userId?: string): Promise<StandingOrder[]>;
  createStandingOrder(input: NewStandingOrder): Promise<StandingOrder>;
  updateStandingOrder(id: string, patch: Partial<Pick<StandingOrder, "state" | "lastRunOn" | "stopReason" | "endsOn">>): Promise<StandingOrder>;
  /**
   * Modifier, c'est remplacer : l'ancienne passe à « remplacee » et garde ses
   * ordres, la nouvelle dit laquelle elle remplace. Les deux écritures vont
   * ensemble, sans quoi un client se retrouverait avec deux instructions actives.
   */
  remplacerStandingOrder(id: string, input: NewStandingOrder): Promise<StandingOrder>;

  /**
   * Les mandats de prélèvement : ceux d'un client pour sa page, tous pour le
   * robot qui prépare les tirages du jour.
   *
   * Un mandat révoqué ne disparaît pas de la liste : une contestation porte
   * sur un tirage passé, et une ligne effacée ne se conteste plus.
   */
  listMandats(userId?: string): Promise<MandatPrelevement[]>;
  createMandat(input: NewMandat): Promise<MandatPrelevement>;
  updateMandat(
    id: string,
    patch: Partial<
      Pick<MandatPrelevement, "state" | "signedAt" | "signedMethod" | "signedTo" | "docId" | "pendingCodeHash" | "pendingCodeAt" | "pendingCodeTries" | "pendingCodeTo" | "revokedAt" | "revokedReason" | "rejects" | "copieKey" | "copieNom" | "copieType" | "copieRecueLe" | "verifieLe" | "verifiePar" | "refusMotif" | "refusLe" | "relanceLe">
    >,
  ): Promise<MandatPrelevement>;

  /**
   * Les crédits reçus sur le compte de règlement, lus au relevé.
   *
   * La liste entière, parce que la page du desk a besoin des trois états
   * ensemble : ce qui attend un nom, ce qui a été rattaché, ce qui est reparti.
   * Un crédit ne disparaît jamais de cette liste : c'est le registre de ce qui
   * est arrivé, et un rattachement est une décision qui doit rester lisible.
   */
  listVirements(q?: { state?: VirementRecu["state"]; userId?: string }): Promise<VirementRecu[]>;
  /**
   * Inscrire une ligne de relevé. L'empreinte est unique en base : une même
   * ligne relue ne crée pas un second crédit, et c'est la base qui le garantit
   * plutôt qu'un contrôle d'écran qu'une relecture simultanée contournerait.
   */
  addVirement(input: NewVirement & { fingerprint: string }): Promise<VirementRecu>;
  /** Rattacher à un client, ou restituer avec son motif. Un crédit ne se clôt qu'une fois. */
  closeVirement(id: string, p: { state: "rattache" | "restitue"; userId?: string; cashEntry?: string; closedBy: string; closedReason?: string; note?: string }): Promise<VirementRecu>;
  /** Les versements par mobile money, les plus récents d'abord (migration 0138). */
  listVersementsMM(q?: { userId?: string; state?: EtatDuVersementMM }): Promise<VersementMM[]>;
  getVersementMM(id: string): Promise<VersementMM | undefined>;
  /** Retrouver un versement par sa clef d'idempotence ou par la référence de l'agrégateur. */
  findVersementMM(q: { idempotencyKey?: string; providerRef?: string }): Promise<VersementMM | undefined>;
  /**
   * Créer un versement « en attente ». La clef d'idempotence est unique : un second appel avec la même
   * clef échoue, et l'appelant relit la ligne existante plutôt que d'en créer une deuxième.
   */
  addVersementMM(input: NouveauVersementMM): Promise<VersementMM>;
  /**
   * LA TRANSITION CONDITIONNELLE : n'écrit que si le versement est encore dans l'état `de`, et rend la ligne
   * mise à jour, ou `undefined` si quelqu'un l'a déjà fait passer. C'est elle qui garantit qu'un avis rejoué
   * ne règle pas deux fois.
   */
  transiterVersementMM(id: string, de: EtatDuVersementMM, vers: { state: EtatDuVersementMM; reason?: string; providerRef?: string }): Promise<VersementMM | undefined>;
  /**
   * PRENDRE LA CHARGE DE CRÉDITER, UN SEUL À LA FOIS. Rend vrai pour l'unique appelant qui obtient la ligne : réglée, sans mouvement, et
   * dont la dernière prise date d'avant `avant` (une prise plus récente est un crédit en cours ailleurs). Deux avis simultanés ne
   * créditent donc jamais deux fois ; si le premier tombe en route, la prise expire et le suivant répare.
   */
  reclamerLeCreditMM(id: string, avant: string): Promise<boolean>;
  /** Poser la référence de l'agrégateur ou le mouvement de provision sur une ligne, sans changer son état. */
  completerVersementMM(id: string, p: { providerRef?: string; cashEntry?: string }): Promise<VersementMM>;

  /**
   * Les remises de prélèvement : le fichier tel qu'il a été déposé.
   *
   * Une seule par échéance, et la base le garantit : deux fichiers pour le
   * même jour, c'est un double prélèvement chez chaque client de la liste.
   */
  listRemises(limit?: number): Promise<RemiseDePrelevement[]>;
  creerRemise(p: { ref: string; dueOn: string; createdBy?: string }): Promise<RemiseDePrelevement>;
  remettreRemise(id: string, p: { handedBy: string }): Promise<RemiseDePrelevement>;

  /** Les tirages : ceux d'une échéance pour le desk, ceux d'un client pour sa page. */
  listTirages(q?: { dueOn?: string; userId?: string; state?: Tirage["state"]; batchId?: string }): Promise<Tirage[]>;
  creerTirage(input: NewTirage): Promise<Tirage>;
  updateTirage(
    id: string,
    patch: Partial<Pick<Tirage, "state" | "remiseId" | "announcedAt" | "noticeSent" | "noticeError" | "handedAt" | "settledAt" | "rejectCode" | "rejectNote" | "cashEntry">>,
  ): Promise<Tirage>;

  /* ---------- Le sondage d'avant séance (migration 0117) ----------

     Trois lectures, parce que trois écrans posent trois questions : la page du
     client veut les questions de la maison ET ses propres attentes, la file du
     desk veut tout, et le robot du soir veut ce qui est ouvert. Une seule
     lecture « tout » les servirait toutes les trois, et la page d'un client
     balaierait la table entière à chaque visite. */
  listLignesSondees(filter?: { userId?: string; origine?: LigneSondee["origine"]; state?: LigneSondee["state"] }): Promise<LigneSondee[]>;
  createLigneSondee(input: NewLigneSondee): Promise<LigneSondee>;
  /** Le desk constate l'état ; le client ne peut que retirer la sienne, et « close » est ce retrait. */
  /**
   * CE QU'UNE LIGNE SONDÉE LAISSE MODIFIER.
   *
   * LES TROIS CARACTÉRISTIQUES SONT ENTRÉES LE 26 OCTOBRE 2026, avec le geste
   * « modifier » du client : une ligne qu'il a poussée lui-même porte son
   * compartiment, son Trésor et sa durée, et les corriger est la première chose
   * qu'on fait quand on s'est trompé de pays. Elles manquaient à cette liste, et
   * RIEN ne l'avait dit — le patch est passé en variable, pas en littéral, et le
   * contrôle des propriétés en trop ne s'applique qu'aux littéraux. Le dépôt en
   * mémoire les écrivait (`Object.assign`), celui de Supabase les ignorait : la
   * correction marchait en développement et se perdait en production.
   *
   * UN « undefined » EXPLICITE EFFACE, et les deux dépôts doivent en convenir :
   * un client qui retire sa condition de coupon la retire vraiment.
   */
  updateLigneSondee(
    id: string,
    patch: Partial<Pick<LigneSondee, "state" | "closedReason" | "instrument" | "country" | "tenor" | "montant" | "rate" | "pricePct" | "seanceLe" | "dansJours" | "jusquA" | "note">>,
  ): Promise<LigneSondee>;

  listWatches(userId?: string): Promise<Watch[]>;
  /** Les pages mises en favori par un client, la dernière posée d'abord. */
  listFavoris(userId: string): Promise<Favori[]>;
  addFavori(userId: string, href: string, title: string): Promise<Favori>;
  removeFavori(userId: string, href: string): Promise<void>;
  addWatch(userId: string, offerId: string, snapshot: { hero: string; status: string }, mode?: Watch["mode"]): Promise<Watch>;
  removeWatch(userId: string, offerId: string): Promise<void>;
  /** Les séries suivies (la prochaine séance d'un Trésor et d'un instrument) et les seuils : planche « Alertes de séance et de seuil ». */
  listSerieFollows(userId?: string): Promise<SerieSuivie[]>;
  addSerieFollow(userId: string, cle: { country: string; kind: string; label: string }): Promise<SerieSuivie>;
  removeSerieFollow(userId: string, id: string): Promise<void>;
  markSerieNotified(id: string, offerId: string): Promise<void>;
  listThresholdAlerts(userId?: string): Promise<AlerteDeSeuil[]>;
  addThresholdAlert(input: { userId: string; offerId: string; metric: AlerteDeSeuil["metric"]; sens: AlerteDeSeuil["sens"]; value: number }): Promise<AlerteDeSeuil>;
  updateThresholdAlert(id: string, patch: Partial<Pick<AlerteDeSeuil, "state" | "firedAt" | "firedValue">>): Promise<void>;
  updateWatch(id: string, patch: Partial<Pick<Watch, "lastHero" | "lastStatus" | "alertedAt" | "lastDaily">>): Promise<void>;
  /** Client-side updates to reachability (phone, e-mail) : the desk keeps the last one given. */
  updateContact(id: string, patch: Partial<Pick<Contact, "name" | "phone" | "email" | "segment">>): Promise<void>;
  /** The client's personal preferences, set from the account sheet. */
  getPrefs(userId: string): Promise<ClientPrefs>;
  /** The document models' wording: every version (newest first), for one type or all. */
  listTemplateTexts(docType?: TemplateText["docType"]): Promise<TemplateText[]>;
  addTemplateText(t: Omit<TemplateText, "id" | "at" | "version">): Promise<TemplateText>;
  setTemplateTextStatus(id: string, status: TemplateTextStatus, approvedBy?: string): Promise<void>;
  setPrefs(userId: string, p: ClientPrefs): Promise<void>;
  /** Proven channels of a client, and the proof itself (a code, six digits, ten minutes, five tries). */
  /** The legal text the client accepted: its version (a date) and when. */
  getConsent(userId: string): Promise<{ version?: string; at?: string }>;
  /** The client's financial profile, as computed from their answers. */
  getFinancialProfile(userId: string): Promise<FinancialProfile | undefined>;
  setFinancialProfile(userId: string, p: FinancialProfile): Promise<void>;
  setConsent(userId: string, version: string): Promise<void>;
  getChannelStatus(userId: string): Promise<ChannelStatus>;
  markChannelVerified(userId: string, channel: "phone" | "email", target: string): Promise<void>;
  /** Le compte qui porte déjà ce numéro ou cette adresse, PROUVÉ : un canal ne sert qu'à un compte (21 novembre 2026). */
  channelOwner(channel: "phone" | "email", target: string): Promise<string | undefined>;
  createChannelCode(c: Omit<ChannelCode, "id" | "createdAt" | "attempts">): Promise<ChannelCode>;
  findChannelCode(channel: ProofChannel, target: string): Promise<ChannelCode | undefined>;
  updateChannelCode(id: string, patch: Partial<Pick<ChannelCode, "attempts" | "verifiedAt">>): Promise<void>;
  /** Devices a client trusts for a fast return (passkeys, four-digit codes). */
  listDevices(userId: string): Promise<TrustedDevice[]>;
  findDevice(by: { credentialId?: string; id?: string }): Promise<TrustedDevice | undefined>;
  /**
   * Les clefs d'accès qu'au moins DEUX comptes partagent.
   *
   * « findDevice » ne rend qu'un appareil : il ne peut pas constater un
   * partage. Et charger tous les appareils pour le voir sortirait des
   * empreintes de code et des clefs publiques vers une page du desk, pour
   * répondre à une question qui n'en a pas besoin. Cette lecture ne rend donc
   * que des identifiants de clef et des comptes : rien de secret ne bouge.
   */
  credentialsPartages(): Promise<{ credentialId: string; userIds: string[] }[]>;
  addDevice(d: Omit<TrustedDevice, "id" | "createdAt" | "failures">): Promise<TrustedDevice>;
  updateDevice(id: string, patch: Partial<Pick<TrustedDevice, "counter" | "failures" | "lastUsedAt" | "name">>): Promise<void>;
  removeDevice(id: string, userId?: string): Promise<void>;
  removeDevices(userId: string, kind?: DeviceKind): Promise<void>;

  /** Browsers that accepted push notifications. */
  listPushSubscriptions(userIds?: string[]): Promise<PushSubscription[]>;
  savePushSubscription(s: Omit<PushSubscription, "id" | "createdAt" | "failures">): Promise<void>;
  removePushSubscription(endpoint: string): Promise<void>;
  markPushFailure(endpoint: string, gone: boolean): Promise<void>;
  /** Outbound messages, whatever the channel. */
  listNotifications(limit?: number): Promise<Notification[]>;
  listInbound(limit?: number): Promise<InboundMessage[]>;
  createInbound(m: Omit<InboundMessage, "id" | "receivedAt"> & { receivedAt?: string }): Promise<InboundMessage>;
  /** Rattacher ou mettre a jour les pieces d'un message : la promotion y pose l'identifiant d'intake. */
  setInboundAttachments(id: string, pieces: PieceGardee[]): Promise<void>;
  markInboundHandled(id: string, by: string): Promise<void>;
  /**
   * L'inverse, qui manquait : « marquer comme traité » était une porte à sens
   * unique, et un clic de trop sortait un fil de la file sans retour.
   */
  markInboundUnhandled(id: string): Promise<void>;
  /** L'état des échanges : traité, reporté, étiqueté. */
  listDeskExchanges(): Promise<DeskExchange[]>;
  /** Poser ou corriger l'état d'un échange. Une valeur nulle efface la sienne. */
  setDeskExchange(convKey: string, patch: Partial<Omit<DeskExchange, "convKey">>, by: string): Promise<void>;
  /** L'état des fils du desk : épinglé, reporté, étiqueté. */
  listDeskThreads(): Promise<DeskThread[]>;
  /** Poser ou corriger l'état d'un fil. Une valeur nulle efface la sienne. */
  setDeskThread(channel: "whatsapp" | "email", addr: string, patch: Partial<Omit<DeskThread, "channel" | "addr">>, by: string): Promise<void>;
  createNotification(n: Omit<Notification, "id" | "createdAt">): Promise<Notification>;
  updateNotification(id: string, patch: Partial<Notification>): Promise<Notification>;

  /** KYC files : one per user. */
  listClientFiles(): Promise<ClientFile[]>;
  getClientFile(id: string): Promise<ClientFile | undefined>;
  getClientFileByUser(userId: string): Promise<ClientFile | undefined>;
  createClientFile(f: Omit<ClientFile, "id">): Promise<ClientFile>;
  updateClientFile(id: string, patch: Partial<ClientFile>): Promise<ClientFile>;

  /** Market data from the BVMAC bulletin (ingested, never typed). */
  listBulletins(limit?: number): Promise<MarketBulletin[]>;
  getBulletin(sessionDate: string): Promise<MarketBulletin | undefined>;
  upsertBulletin(b: MarketBulletin): Promise<MarketBulletin>;
  /**
   * Ce qu'une personne a répondu aux remarques du lecteur.
   *
   * Les retirés viennent avec : un jugement faux doit laisser sa trace, et
   * c'est le domaine qui décide de ne plus les faire compter.
   */
  listJugementsBulletin(): Promise<JugementBulletin[]>;
  ajouterJugementBulletin(j: Omit<JugementBulletin, "id" | "at">): Promise<JugementBulletin>;
  retirerJugementBulletin(id: string, par: string): Promise<void>;
  /**
   * LE JOURNAL DES ANNONCES DE LA BEAC, EN AJOUT SEUL.
   *
   * Deux méthodes, et pas de mise à jour : c'est la forme qui fait l'outil.
   * Une séance programmée puis annulée ne laisse aucune trace ailleurs, la
   * page de la BEAC ne montrant que l'état courant. Une table qu'on
   * mettrait à jour écraserait précisément ce qu'on veut étudier.
   *
   * `dernieresObservationsBeac` rend le dernier état connu de chaque
   * document, ce qui est la seule question posée à chaque tour du robot :
   * ce que la BEAC affiche a-t-il changé depuis la dernière fois.
   */
  dernieresObservationsBeac(): Promise<DernierEtat[]>;
  ajouterObservationsBeac(obs: ObservationBeac[]): Promise<number>;
  /** Idempotent on (isin, sessionDate). */
  upsertQuotes(quotes: Quote[]): Promise<void>;
  /**
   * L encours des titres de dette d une séance. Idempotent sur (sessionDate, isin).
   *
   * ON ÉCRIT LE RELEVÉ ENTIER À CHAQUE SÉANCE, et c est voulu : ici c est la
   * SÉRIE qui est le produit, contrairement au journal des annonces BEAC, qui
   * n écrit que ce qui bouge parce qu il garde la trace d une page sans
   * mémoire. Le cours et l encours changent presque chaque séance.
   */
  upsertEncoursDette(lignes: EncoursDette[]): Promise<void>;
  /** Le relevé d une séance, ou de la dernière séance qui en porte un. */
  encoursDette(sessionDate?: string): Promise<EncoursDette[]>;
  /** Le livre des mouvements du marché primaire, lu sur les tableaux de bord. */
  operationsDuTresor(): Promise<OperationDuTresor[]>;
  /**
   * LE BUDGET DES SIX ÉTATS, ET LES NOTES DU DESK DESSUS. INTERNE.
   *
   * « Dette des États » lit le stock ; ceci lit le flux qui le fabrique. Les
   * budgets se saisissent au Référentiel, comme les types de produits.
   *
   * UNE NOTE S'AJOUTE ET NE SE REPREND PAS. Elle porte un rang dans une série
   * qui fait récit : la corriger après coup réécrirait ce que le desk croyait
   * à une date, et c'est précisément ce que la série sert à montrer. Une
   * lecture fausse se corrige dans la note SUIVANTE, au champ « ce que la
   * note précédente a mal lu » — même discipline qu'un jugement de bulletin,
   * qui se retire sans jamais s'effacer.
   */
  budgetsDesEtats(): Promise<BudgetEtat[]>;
  notesBudget(): Promise<NoteBudget[]>;
  createNoteBudget(n: NoteBudget): Promise<NoteBudget>;
  /**
   * LES TROIS SÉRIES QUE LA BEAC PUBLIE ELLE-MÊME, et qui sont les seules de
   * la maison qu'on puisse montrer à un client sans engager notre lecture :
   * ses courbes de rendement, son encours officiel et son coût des ressources.
   */
  courbesBeac(): Promise<PointCourbeBeac[]>;
  /** Ajoute des points de courbe de la BEAC, sans jamais remplacer un point déjà en base (mois, pays, durée). Rend le nombre de points ajoutés. */
  ajouterCourbesBeac(points: PointCourbeBeac[], reserve: string): Promise<number>;
  encoursOfficiel(): Promise<EncoursOfficiel[]>;
  coutDesRessources(): Promise<CoutDesRessources[]>;
  /** Les comptes lus dans les états financiers des émetteurs cotés. */
  comptesDesEmetteurs(): Promise<ComptesEmetteur[]>;
  /** Les relevés d encours attendus et manquants, comptés en base. */
  trousDeLEncours(): Promise<{ manquants: number; attendus: number; seances: number }>;
  /**
   * La dernière écriture de chaque série suivie, par clef de `SERIES`.
   *
   * UN ROBOT DIT « J AI TOURNÉ », PAS « LA DONNÉE EST ARRIVÉE ». Les deux se
   * sont déjà séparés : le volume échangé des obligations valait zéro en dur
   * sur 18 575 rangées pendant trois ans et demi, tous les robots au vert.
   * Cette lecture est ce qui permet à Santé de poser la seconde question.
   *
   * Une clef absente du résultat vaut « jamais rien reçu », et c est le pire
   * des cas, pas une donnée manquante.
   */
  derniereEcritureDesSeries(): Promise<Record<string, string | undefined>>;
  /** History of one line, most recent first. */
  listQuotes(isin: string, limit?: number): Promise<Quote[]>;
  /**
   * Le dernier nominal NON NUL de chaque obligation, strictement avant une
   * séance. Une requête, et c'est voulu.
   *
   * C'est la seconde identité du lecteur : sur une ligne amortissable le prix
   * reste rapporté au nominal qui courait avant le remboursement du capital,
   * et le bulletin finit par imprimer zéro.
   *
   * NON NUL, parce qu'un zéro n'apprend rien et effacerait la seule référence
   * utile : sur une ligne arrivée au bout, la dernière lecture ramène le zéro
   * qu'on vient justement de ne pas savoir couper.
   */
  nominauxDeReference(avant: string): Promise<Map<string, number>>;
  /** Latest quote of every line. */
  latestQuotes(): Promise<Quote[]>;
  /** Every line quoted at one session. */
  quotesOn(sessionDate: string): Promise<Quote[]>;
  /**
   * Les cotations des ACTIONS depuis une date, toutes lignes, en une seule lecture.
   *
   * C'est ce qui permet d'écrire la performance sur trois mois ET son petit graphe sans lire
   * l'histoire ligne par ligne : une requête bornée, quelque 70 séances par action. Les
   * obligations n'y sont pas — leur mouvement dit l'état des taux, pas celui d'une société.
   */
  actionQuotesSince(depuis: string): Promise<Quote[]>;
  /** Les volumes échangés depuis une date, toutes lignes : de quoi calculer un taux de service. */
  quoteActivity(since: string): Promise<QuoteActivity[]>;
  /** Pour chaque séance, les lignes entrées et sorties depuis la précédente de la série. */
  marketMovements(): Promise<MouvementSeance[]>;
  /** Idempotent on (fundKey, navDate). */
  upsertFundNavs(navs: FundNav[]): Promise<void>;
  listFundNavs(fundKey: string, limit?: number): Promise<FundNav[]>;
  /** Les courbes de plusieurs fonds en une lecture : la liste les emporte, les cartes n'ont plus à les demander. */
  listFundCurves(keys: string[], points?: number): Promise<Map<string, FundCurve>>;
  /** Latest NAV of every fund. */
  latestFundNavs(): Promise<FundNav[]>;
  /**
   * Les dates de VL de tous les fonds depuis une date, et rien d'autre.
   *
   * De quoi lire le RYTHME réel d'un fonds, que sa fréquence déclarée ne
   * donne pas : la section du bulletin où il paraît est un horizon de
   * comparaison, pas une cadence de valorisation. Une seule lecture bornée
   * dans le temps, là où une série par fonds en demanderait quarante-six.
   */
  fundNavDates(since: string): Promise<{ fundKey: string; navDate: string }[]>;

  /**
   * Les résultats des adjudications de la zone, séance par séance.
   *
   * Le filtre porte sur ce que le desk cherche vraiment : les séances d'une de
   * nos lignes (« codeEmission »), ou les comparables d'une offre à venir
   * (instrument et durée). La lecture rend les plus récentes d'abord, parce que
   * c'est la dernière séance qui fait référence.
   */
  listAuctionResults(filter?: { codeEmission?: string; instrument?: AuctionResult["instrument"]; tenor?: string; country?: AuctionResult["country"]; confirmed?: boolean; limit?: number }): Promise<AuctionResult[]>;
  getAuctionResult(id: string): Promise<AuctionResult | undefined>;
  /** Idempotent sur l'URL du communiqué : la pièce est la séance, et on ne saisit pas deux fois la même. */
  upsertAuctionResult(r: NewAuctionResult): Promise<AuctionResult>;
  /** La relecture du desk, et le rattachement à une de nos lignes. */
  /** Un champ « undefined » n'est pas fourni et ne touche pas la colonne : pour effacer, voir reopenAuctionResult. */
  /**
   * Un champ absent ne touche pas sa colonne ; un `null` écrit l'efface.
   *
   * La distinction était déjà celle du mappeur, qui la documente en toutes
   * lettres, mais le type ne la portait pas : effacer une confirmation en
   * écartant une pièce ne se disait pas. Elle se dit maintenant.
   */
  updateAuctionResult(id: string, patch: PatchAuctionResult): Promise<AuctionResult>;
  /** Le seul effacement légitime de la table : la séance repasse « à relire ». */
  reopenAuctionResult(id: string): Promise<AuctionResult>;
  /** Insère des séances nouvelles d'un coup (import OJA : plus de deux mille). Une séance déjà là, même pays, même jour, même code, n'est PAS touchée. Rend le nombre inséré. */
  insertAuctionResults(rows: NewAuctionResult[]): Promise<number>;
  /** Le journal des imports OJA, du plus récent au plus ancien. */
  /** Les fiches pays (7 novembre 2026) : les indicateurs lus au FMI et à la Banque mondiale, et les faits saisis au Desk. */
  listPaysIndicateurs(): Promise<PaysIndicateur[]>;
  upsertPaysIndicateurs(rows: PaysIndicateur[]): Promise<number>;
  listEntiteFaits(entite?: string): Promise<EntiteFait[]>;
  addEntiteFait(f: NouveauFait): Promise<EntiteFait>;
  deleteEntiteFait(id: string): Promise<EntiteFait | undefined>;
  /** Les pièces conservées (copie d'une source publique) et leur écriture. Le fichier vit dans le dépôt « sources ». */
  listPiecesArchivees(entite?: string): Promise<PieceArchivee[]>;
  addPieceArchivee(p: NouvellePiece): Promise<PieceArchivee>;
  /** Un budget d'État s'enregistre par (pays, exercice) : le nouveau remplace l'ancien, qui part au journal d'audit de l'appelant. */
  upsertBudgetEtat(b: BudgetEtat): Promise<BudgetEtat>;
  listOjaImports(): Promise<OjaImport[]>;
  createOjaImport(i: NouvelImportOja): Promise<OjaImport>;
  /** Un import exclu ne compte plus pour les valeurs retenues : réversible. */
  updateOjaImport(id: string, patch: Partial<Pick<OjaImport, "exclu" | "nouvelles" | "excluMotif" | "excluPar" | "excluLe">> & { efface?: boolean }): Promise<OjaImport>;

  /**
   * Les avis d'annonce de la BEAC : les modalités de l'emprunt, que le
   * communiqué de résultats ne porte jamais.
   *
   * C'est là que le Trésor écrit « Remboursement : In fine », le taux facial,
   * la valeur nominale et le volume émis. Une ligne par document, le
   * regroupement par code d'émission se faisant dans le domaine.
   */
  /**
   * La courbe que la BEAC publie, relevée dans son bulletin mensuel.
   *
   * Elle sert de repère à côté de la nôtre et jamais de source de chiffres :
   * son abscisse est la durée d'émission quand la nôtre est la vie restante, et
   * son univers l'encours quand le nôtre est la dernière séance.
   */
  latestBeacCurve(): Promise<BeacCurveRow | undefined>;
  /** Idempotent sur le numéro : un bulletin ne se republie pas. */
  saveBeacCurve(c: BeacCurveRow): Promise<void>;

  listEmissionNotices(filter?: { codeEmission?: string; country?: EmissionNotice["country"]; confirmed?: boolean; limit?: number }): Promise<EmissionNotice[]>;
  /** Idempotent sur l'adresse du document : la pièce est l'avis. */
  upsertEmissionNotice(n: NewEmissionNotice): Promise<EmissionNotice>;
  /**
   * Un champ « undefined » n'est pas fourni et ne touche pas la colonne ; un
   * null écrit l'efface. Une relecture complète se sert du second, puisqu'elle
   * fait autorité sur la pièce qu'elle vient de lire.
   */
  updateEmissionNotice(id: string, patch: EmissionNoticePatch): Promise<EmissionNotice>;

  /** Documents published by listed companies (collected from the BVMAC site). */
  listIssuerDocuments(mnemo?: string): Promise<IssuerDocument[]>;
  upsertIssuerDocument(d: IssuerDocument): Promise<IssuerDocument>;

  // Actualités : its own table: only published items are readable by everyone.
  listNews(): Promise<NewsItem[]>;
  upsertNews(n: NewsItem): Promise<void>;
  deleteNews(id: string): Promise<void>;
}

export const INTENT_PREFIX: Record<NewIntentInput["type"], string> = {
  appetit: "AP",
  ferme: "PF",
  info: "IN",
  rappel: "RP",
  cession: "CS",
  achat: "OA",
  vente: "OV",
  souscription: "SO",
  rachat: "RA",
};

/** No I, L, O, U, 0 or 1: a reference is read out on the phone and typed on a transfer form. */
const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

/**
 * PF-0914-K7Q4 : the operation, the day, then four characters drawn at random.
 * The client quotes this one, and it is the reference of their bank transfer.
 * It carries no rank: an order says nothing about how many the firm has taken.
 */
export function makeRef(type: NewIntentInput["type"], now = new Date()): string {
  const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const tail = [...bytes].map((b) => REF_ALPHABET[b % REF_ALPHABET.length]).join("");
  return `${INTENT_PREFIX[type]}-${mmdd}-${tail}`;
}

/**
 * PC-ORD-000018 : the order journal, one unbroken sequence, desk and audit only.
 * It is never printed on what a client receives.
 */
export const makeOrderNo = (seq: number): string => `PC-ORD-${String(seq).padStart(6, "0")}`;

/**
 * La référence d'une ligne sondée : « SD-1026-K7PQ ».
 *
 * MÊME FORME QUE CELLE D'UN ORDRE, ET UN PRÉFIXE QUI NE SE CONFOND PAS. Le desk
 * lit les deux dans la même journée, et un client cite sa référence au
 * téléphone : si « SD » et « PF » se ressemblaient, la maison chercherait un
 * ordre là où il n'y a qu'une attente — et répondrait « vous n'avez rien signé »
 * à quelqu'un qui n'a effectivement rien signé, mais qui demandait autre chose.
 */
export function makeSondageRef(now = new Date()): string {
  const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const tail = [...bytes].map((b) => REF_ALPHABET[b % REF_ALPHABET.length]).join("");
  return `SD-${mmdd}-${tail}`;
}

/**
 * MP-K7Q4 : la référence d'un mandat de prélèvement.
 *
 * Elle est imprimée sur chaque opération présentée à la banque du client et
 * citée dans toute contestation : elle doit donc se lire au téléphone et se
 * recopier sans faute. Même alphabet que les autres références de la maison,
 * qui écarte déjà ce qui se confond.
 */
export function makeMandatRef(now = new Date()): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const tail = [...bytes].map((b) => REF_ALPHABET[b % REF_ALPHABET.length]).join("");
  return `MP-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}-${tail}`;
}

/**
 * TP-2610-K7Q4 : la référence d'un tirage, celle qui part dans le fichier.
 *
 * Elle est distincte de celle du mandat, et c'est la raison d'être des deux :
 * la banque répond sur un tirage, pas sur une autorisation. Sans une référence
 * par ligne, un rejet dirait « le mandat MP-… » et on ne saurait pas laquelle
 * des deux présentations du mois il refuse.
 */
export function makeTirageRef(now = new Date()): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const tail = [...bytes].map((b) => REF_ALPHABET[b % REF_ALPHABET.length]).join("");
  return `TP-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}-${tail}`;
}
