import type { ActionClient } from "@/lib/domain/journal-client";
import type { MesurePosee } from "@/lib/domain/mesure";
import type { AccesCompte } from "@/lib/domain/acces-nomme";
import type { FinancialProfile } from "@/data/profile";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { ConflictError, type Approval, type AuditEntry, type ChannelCode, type ClientPrefs, type Contact, type DocumentType, type TemplateText, type TemplateTextStatus, type DeviceKind, type EventLog, type GeneratedDocument, type IntakeItem, type Intent, type IntentState, type Notification, type Offer, type ProofChannel, type ReferenceDraft, type ReferenceRow, type StaffMember, type TrustedDevice, type Watch, type Favori, type LigneSondee, type InboundMessage, type BudgetEtat, type NoteBudget } from "@/lib/domain/types";
import type { CashEntry, CashPayout } from "@/lib/domain/cash";
import type { CompteDeclare, Rapprochement } from "@/lib/domain/rapprochement";
import type { Preavis } from "@/lib/domain/preavis";
import type { Relance } from "@/lib/domain/relance";
import type { Part } from "@/lib/domain/repartition";
import type { Temoignage } from "@/lib/domain/temoignage";
import type { AvisGarde, BaremeGarde, DroitLigne } from "@/lib/domain/garde";
import type { AlerteDeSeuil, SerieSuivie } from "@/lib/domain/alertes";
import type { StandingOrder } from "@/lib/domain/standing";
import type { ClientFile } from "@/lib/domain/kyc";
import type { BulletinNote, FundNav, IssuerDocument, MarketBulletin, Quote } from "@/lib/domain/market";
import type { JugementBulletin } from "@/lib/domain/jugement-bulletin";
import type { DernierEtat } from "@/lib/market/beac-journal";
import type { AuctionResult, NewAuctionResult, PatchAuctionResult } from "@/lib/market/auction-results";
import type { NouvelImportOja, OjaImport } from "@/lib/market/oja";
import type { EntiteFait, PaysIndicateur } from "@/lib/market/pays";
import type { PieceArchivee } from "@/lib/market/pieces";
import type { SourcesSeance } from "@/lib/market/sources-seance";
import type { EmissionNotice, EmissionNoticePatch, NewEmissionNotice } from "@/lib/market/emission-notices";
import type { NewsItem } from "@/lib/news/model";
import { CHAMP_DATE_DE_L_ETAT, receivedLabel } from "@/lib/domain/intent";
import { fmt } from "@/lib/format";
import { makeMandatRef, makeOrderNo, makeRef, makeSondageRef, makeTirageRef, type OperationDuTresor, type Repository } from "./repository";
import type { MandatPrelevement } from "@/lib/domain/mandat";
import type { VirementRecu } from "@/lib/domain/virement";
import type { VersementMM } from "@/lib/domain/mobile-money";
import type { RemiseDePrelevement, Tirage } from "@/lib/domain/prelevement";
import { fundCurveFrom, type FundCurve } from "@/lib/domain/fund-curve";
import { cleDEchange, normaliserObjet } from "@/lib/domain/echange";

/**
 * Supabase-backed repository. Server-side only (uses the service role key when
 * present so desk actions work before auth is wired; never import in client code).
 * Column names mirror supabase/migrations/0001_init.sql.
 */

type OfferRow = {
  id: string;
  kind: Offer["kind"];
  operation: Offer["operation"];
  country: Offer["country"];
  country_name: string;
  issuer: string;
  title: string;
  isin: string;
  status: Offer["status"];
  is_example: boolean;
  blurb: string;
  documents: Offer["documents"];
  opens_at: string;
  deadline_at: string;
  results_at: string | null;
  settle_on: string;
  maturity_on: string | null;
  last_coupon_on: string | null;
  nominal: number;
  coupon_rate: number | null;
  precount_rate: number | null;
  price_pct: number | null;
  price_note: string | null;
  rate_note: string | null;
  served_price_pct: number | null;
  commission_pct: number;
  min_titles: number | null;
  size_label: string | null;
  price_per_share: number | null;
  min_shares: number | null;
  shares_offered: number | null;
  dividend_per_share: number | null;
  last_price: number | null;
  last_price_on: string | null;
  price_since: string | null;
  last_traded_on: string | null;
  market: Offer["market"] | null;
  instrument: Offer["instrument"] | null;
  bid: number | null;
  ask: number | null;
  lot_size: number | null;
  settlement_days: number | null;
  price_source: Offer["priceSource"] | null;
  hidden: boolean;
  fund: Offer["fund"] | null;
  type_key: string | null;
  extra: Record<string, string> | null;
  featured: Offer["featured"] | null;
  version: number;
  priced_at: string | null;
  result_line: string | null;
};

type IntentRow = {
  id: string;
  ref: string;
  register_no: string | null;
  closed_reason: string | null;
  counter: unknown;
  offer_id: string;
  offer_version: number;
  client_id: string | null;
  client_name: string;
  client_segment: string;
  type: Intent["type"];
  amount: number | null;
  channel: Intent["channel"];
  contact_phone: string | null;
  contact_email: string | null;
  message: string | null;
  state: IntentState;
  allocation_pct: number | null;
  served_units: number | null;
  limit_price: number | null;
  executed_price: number | null;
  switch_to_offer?: string | null;
  switch_from_intent?: string | null;
  switch_floor?: number | null;
  switch_by?: string | null;
  standing_id?: string | null;
  phone_verified?: boolean | null;
  profile_flag?: string | null;
  email_verified?: boolean | null;
  pending_code_hash?: string | null;
  pending_code_at?: string | null;
  pending_code_tries?: number | null;
  pending_code_to?: string | null;
  signed_at?: string | null;
  signed_method?: string | null;
  signed_to?: string | null;
  order_doc_id?: string | null;
  max_amount?: number | string | null;
  covered_at?: string | null;
  covered_amount?: number | string | null;
  confirmed_at?: string | null;
  transmitted_at?: string | null;
  served_at?: string | null;
  settled_at?: string | null;
  closed_at?: string | null;
  value_on?: string | null;
  created_at: string;
  updated_at: string;
};

type EventRow = { id: string; at: string; kind: EventLog["kind"]; html: string; intent_id: string | null; offer_id: string | null };

const u = <T>(v: T | null): T | undefined => (v === null ? undefined : v);

function toOffer(r: OfferRow): Offer {
  return {
    id: r.id,
    kind: r.kind,
    operation: r.operation,
    country: r.country,
    countryName: r.country_name,
    issuer: r.issuer,
    title: r.title,
    isin: r.isin,
    status: r.status,
    isExample: r.is_example || undefined,
    blurb: r.blurb,
    documents: r.documents ?? [],
    opensAt: r.opens_at,
    deadlineAt: r.deadline_at,
    resultsAt: u(r.results_at),
    settleOn: r.settle_on,
    maturityOn: u(r.maturity_on),
    lastCouponOn: r.last_coupon_on,
    nominal: Number(r.nominal),
    couponRate: u(r.coupon_rate) && Number(r.coupon_rate),
    precountRate: u(r.precount_rate) && Number(r.precount_rate),
    pricePct: u(r.price_pct) && Number(r.price_pct),
    priceNote: u(r.price_note),
    rateNote: u(r.rate_note),
    servedPricePct: u(r.served_price_pct) && Number(r.served_price_pct),
    commissionPct: Number(r.commission_pct),
    minTitles: u(r.min_titles),
    sizeLabel: u(r.size_label),
    pricePerShare: u(r.price_per_share) && Number(r.price_per_share),
    minShares: u(r.min_shares),
    sharesOffered: u(r.shares_offered),
    dividendPerShare: u(r.dividend_per_share) && Number(r.dividend_per_share),
    lastPrice: u(r.last_price) && Number(r.last_price),
    lastPriceOn: u(r.last_price_on),
    priceSince: u(r.price_since),
    lastTradedOn: u(r.last_traded_on),
    market: u(r.market),
    instrument: u(r.instrument),
    bid: u(r.bid) && Number(r.bid),
    ask: u(r.ask) && Number(r.ask),
    lotSize: u(r.lot_size),
    settlementDays: u(r.settlement_days),
    priceSource: u(r.price_source),
    hidden: r.hidden || undefined,
    fund: u(r.fund),
    typeKey: u(r.type_key),
    extra: u(r.extra),
    featured: u(r.featured),
    version: r.version,
    pricedAt: u(r.priced_at),
    resultLine: u(r.result_line),
  };
}

function toIntent(r: IntentRow): Intent {
  return {
    id: r.id,
    ref: r.ref,
    registerNo: u(r.register_no),
    offerId: r.offer_id,
    offerVersion: r.offer_version,
    clientId: u(r.client_id),
    clientName: r.client_name,
    clientSegment: r.client_segment,
    type: r.type,
    amount: r.amount === null ? null : Number(r.amount),
    channel: r.channel,
    contactPhone: u(r.contact_phone),
    contactEmail: u(r.contact_email),
    message: u(r.message),
    state: r.state,
    phoneVerified: r.phone_verified ?? undefined,
    profileFlag: u(r.profile_flag),
    emailVerified: r.email_verified ?? undefined,
    allocationPct: r.allocation_pct === null ? undefined : Number(r.allocation_pct),
    servedUnits: r.served_units === null ? undefined : Number(r.served_units),
    limitPrice: r.limit_price === null ? null : Number(r.limit_price),
    switchToOfferId: r.switch_to_offer ?? undefined,
    switchFromIntentId: r.switch_from_intent ?? undefined,
    switchFloor: r.switch_floor ?? undefined,
    switchBy: r.switch_by ?? undefined,
    standingId: r.standing_id ?? undefined,
    executedPrice: r.executed_price === null ? null : Number(r.executed_price),
    closedReason: u(r.closed_reason),
    counter: (r.counter as Intent["counter"]) ?? undefined,
    // La signature de l'ordre, et le code qui la donne : migration 0071.
    pendingCodeHash: u(r.pending_code_hash),
    pendingCodeAt: u(r.pending_code_at),
    pendingCodeTries: r.pending_code_tries ?? undefined,
    pendingCodeTo: u(r.pending_code_to),
    signedAt: u(r.signed_at),
    signedMethod: u(r.signed_method),
    signedTo: u(r.signed_to),
    orderDocId: u(r.order_doc_id),
    maxAmount: r.max_amount == null ? undefined : Number(r.max_amount),
    coveredAt: u(r.covered_at),
    coveredAmount: r.covered_amount == null ? undefined : Number(r.covered_amount),
    confirmedAt: u(r.confirmed_at),
    transmittedAt: u(r.transmitted_at),
    servedAt: u(r.served_at),
    settledAt: u(r.settled_at),
    closedAt: u(r.closed_at),
    valueOn: u(r.value_on),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** La colonne qui date le premier passage dans chaque état (voir `CHAMP_DATE_DE_L_ETAT`). */
const COLONNE_DATE: Record<"confirmedAt" | "transmittedAt" | "servedAt" | "settledAt" | "closedAt", string> = { confirmedAt: "confirmed_at", transmittedAt: "transmitted_at", servedAt: "served_at", settledAt: "settled_at", closedAt: "closed_at" };

/** Pose la date du premier passage dans l'état, UNE FOIS : la condition « encore vide » est dans la requête, deux passages simultanés ne se réécrivent pas. */
async function poserLaDateDuPassage(id: string, etat: IntentState, repli: IntentRow): Promise<IntentRow> {
  const champ = CHAMP_DATE_DE_L_ETAT[etat];
  if (!champ) return repli;
  const colonne = COLONNE_DATE[champ];
  const { data, error } = await db().from("intents").update({ [colonne]: new Date().toISOString() }).eq("id", id).is(colonne, null).select("*").maybeSingle();
  /* TANT QUE LA MIGRATION 0131 N'EST PAS APPLIQUÉE, la colonne n'existe pas : le passage de l'ordre ne doit pas échouer pour une date qu'on ne peut pas encore ranger.
     Le passage a déjà eu lieu (la requête d'avant) ; la date manque, et c'est tout. Toute autre erreur reste une erreur. */
  if (error && new RegExp(`${colonne}|schema cache|does not exist`).test(error.message)) return repli;
  if (error) fail("poserLaDateDuPassage", error);
  return (data as IntentRow | null) ?? repli;
}

type IntakeRow = {
  id: string; source: IntakeItem["source"]; title: string; from_label: string; received_at: string; state: IntakeItem["state"];
  file_name: string | null; mime_type: string | null; raw_text: string | null; draft: IntakeItem["draft"]; offer_id: string | null;
  published_at: string | null; extracted_in: number | null; notes: string | null; review_by?: string | null; reject_reason?: string | null;
  read_at: string | null; read_model: string | null;
};
const toIntake = (r: IntakeRow): IntakeItem => ({
  id: r.id, source: r.source, title: r.title, fromLabel: r.from_label, receivedAt: r.received_at, state: r.state,
  fileName: u(r.file_name), mimeType: u(r.mime_type), rawText: u(r.raw_text), draft: r.draft, offerId: u(r.offer_id),
  publishedAt: u(r.published_at), extractedIn: u(r.extracted_in), notes: u(r.notes), reviewBy: u(r.review_by), rejectReason: u(r.reject_reason),
  readAt: u(r.read_at), readModel: u(r.read_model),
});
const fromIntake = (p: Partial<IntakeItem>): Partial<IntakeRow> => {
  const row: Partial<IntakeRow> = {};
  if (p.source !== undefined) row.source = p.source;
  if (p.title !== undefined) row.title = p.title;
  if (p.fromLabel !== undefined) row.from_label = p.fromLabel;
  if (p.receivedAt !== undefined) row.received_at = p.receivedAt;
  if (p.state !== undefined) row.state = p.state;
  if (p.fileName !== undefined) row.file_name = p.fileName;
  if (p.mimeType !== undefined) row.mime_type = p.mimeType;
  if (p.rawText !== undefined) row.raw_text = p.rawText;
  if (p.draft !== undefined) row.draft = p.draft;
  if (p.offerId !== undefined) row.offer_id = p.offerId;
  if (p.publishedAt !== undefined) row.published_at = p.publishedAt;
  if (p.extractedIn !== undefined) row.extracted_in = p.extractedIn;
  if (p.reviewBy !== undefined) row.review_by = p.reviewBy;
  if (p.rejectReason !== undefined) row.reject_reason = p.rejectReason;
  if (p.readAt !== undefined) row.read_at = p.readAt;
  if (p.readModel !== undefined) row.read_model = p.readModel;
  if (p.notes !== undefined) row.notes = p.notes;
  return row;
};
function fromOffer(o: Offer): OfferRow {
  return {
    id: o.id, kind: o.kind, operation: o.operation, country: o.country, country_name: o.countryName, issuer: o.issuer, title: o.title, isin: o.isin,
    status: o.status, is_example: Boolean(o.isExample), blurb: o.blurb, documents: o.documents, opens_at: o.opensAt, deadline_at: o.deadlineAt,
    results_at: o.resultsAt ?? null, settle_on: o.settleOn, maturity_on: o.maturityOn ?? null, last_coupon_on: o.lastCouponOn ?? null,
    nominal: o.nominal, coupon_rate: o.couponRate ?? null, precount_rate: o.precountRate ?? null, price_pct: o.pricePct ?? null,
    price_note: o.priceNote ?? null, rate_note: o.rateNote ?? null, served_price_pct: o.servedPricePct ?? null, commission_pct: o.commissionPct,
    min_titles: o.minTitles ?? null, size_label: o.sizeLabel ?? null, price_per_share: o.pricePerShare ?? null, min_shares: o.minShares ?? null,
    shares_offered: o.sharesOffered ?? null, dividend_per_share: o.dividendPerShare ?? null, last_price: o.lastPrice ?? null,
    last_price_on: o.lastPriceOn ?? null, price_since: o.priceSince ?? null, last_traded_on: o.lastTradedOn ?? null, market: o.market ?? null, instrument: o.instrument ?? null, bid: o.bid ?? null, ask: o.ask ?? null, lot_size: o.lotSize ?? null, settlement_days: o.settlementDays ?? null, price_source: o.priceSource ?? null, hidden: Boolean(o.hidden), fund: o.fund ?? null, type_key: o.typeKey ?? null, extra: o.extra ?? null, featured: o.featured ?? null, version: o.version, priced_at: o.pricedAt ?? null, result_line: o.resultLine ?? null,
  };
}

type DocRow = {
  register_no: string | null;
  id: string; type: GeneratedDocument["type"]; number: string; title: string; intent_id: string | null; offer_id: string | null; client_name: string | null;
  auction_key: string | null; client_file_id: string | null; client_id: string | null; source_id?: string | null; file_key: string; status: GeneratedDocument["status"]; sent_via: string[] | null; sent_at: string | null; signed_at: string | null;
  created_at: string; created_by: string | null; template_versions?: Record<string, number> | null; flow_key?: string | null;
};
const toDoc = (r: DocRow): GeneratedDocument => ({
  id: r.id, type: r.type, number: r.number, registerNo: u(r.register_no), title: r.title, intentId: u(r.intent_id), offerId: u(r.offer_id), clientName: u(r.client_name),
  auctionKey: u(r.auction_key), clientFileId: u(r.client_file_id), clientId: u(r.client_id), sourceId: u(r.source_id), fileKey: r.file_key, status: r.status, sentVia: u(r.sent_via), sentAt: u(r.sent_at), signedAt: u(r.signed_at),
  createdAt: r.created_at, createdBy: u(r.created_by), templateVersions: u(r.template_versions), flowKey: u(r.flow_key),
});
const fromDoc = (p: Partial<GeneratedDocument>): Partial<DocRow> => {
  const row: Partial<DocRow> = {};
  if (p.templateVersions !== undefined) row.template_versions = p.templateVersions;
  if (p.flowKey !== undefined) row.flow_key = p.flowKey;
  if (p.type !== undefined) row.type = p.type;
  if (p.number !== undefined) row.number = p.number;
  if (p.registerNo !== undefined) row.register_no = p.registerNo;
  if (p.title !== undefined) row.title = p.title;
  if (p.intentId !== undefined) row.intent_id = p.intentId;
  if (p.offerId !== undefined) row.offer_id = p.offerId;
  if (p.clientName !== undefined) row.client_name = p.clientName;
  if (p.auctionKey !== undefined) row.auction_key = p.auctionKey;
  if (p.clientFileId !== undefined) row.client_file_id = p.clientFileId;
  if (p.clientId !== undefined) row.client_id = p.clientId;
  if (p.sourceId !== undefined) row.source_id = p.sourceId;
  if (p.fileKey !== undefined) row.file_key = p.fileKey;
  if (p.status !== undefined) row.status = p.status;
  if (p.sentVia !== undefined) row.sent_via = p.sentVia;
  if (p.sentAt !== undefined) row.sent_at = p.sentAt;
  if (p.signedAt !== undefined) row.signed_at = p.signedAt;
  if (p.createdAt !== undefined) row.created_at = p.createdAt;
  if (p.createdBy !== undefined) row.created_by = p.createdBy;
  return row;
};

type ProfileRow = { id: string; display_name: string | null; segment: string | null; phone: string | null; email: string | null; whatsapp_opt_in: boolean; email_opt_in?: boolean | null; tier?: number | null; created_at?: string | null; demo?: boolean | null; mesure?: string | null; mesure_motif?: string | null; mesure_par?: string | null; mesure_le?: string | null; mesure_jusqu_au?: string | null };
type CodeRow = { id: string; user_id: string | null; channel: ProofChannel; target: string; code_hash: string; expires_at: string; attempts: number; verified_at: string | null; created_at: string };
const toCode = (r: CodeRow): ChannelCode => ({ id: r.id, userId: u(r.user_id), channel: r.channel, target: r.target, codeHash: r.code_hash, expiresAt: r.expires_at, attempts: r.attempts, verifiedAt: u(r.verified_at), createdAt: r.created_at });
type DeviceRow = { id: string; user_id: string; kind: DeviceKind; name: string; credential_id: string | null; public_key: string | null; counter: number | null; secret_hash: string | null; failures: number; created_at: string; last_used_at: string | null };
const toDevice = (r: DeviceRow): TrustedDevice => ({ id: r.id, userId: r.user_id, kind: r.kind, name: r.name, credentialId: u(r.credential_id), publicKey: u(r.public_key), counter: r.counter ?? undefined, secretHash: u(r.secret_hash), failures: r.failures, createdAt: r.created_at, lastUsedAt: u(r.last_used_at) });
const PROFILE_COLS = "id, display_name, segment, phone, email, whatsapp_opt_in, email_opt_in, tier, created_at, demo, mesure, mesure_motif, mesure_par, mesure_le, mesure_jusqu_au";
const toContact = (r: ProfileRow): Contact => ({ id: r.id, name: r.display_name ?? r.email ?? r.id, segment: r.segment ?? "", phone: u(r.phone), email: u(r.email), whatsappOptIn: r.whatsapp_opt_in, emailOptIn: Boolean(r.email_opt_in), tier: (r.tier ?? 1) as 0 | 1 | 2, since: u(r.created_at), demo: Boolean(r.demo), mesure: { mesure: (r.mesure ?? "aucune") as MesurePosee["mesure"], motif: u(r.mesure_motif) as MesurePosee["motif"], par: u(r.mesure_par), le: u(r.mesure_le), jusquAu: u(r.mesure_jusqu_au) } });
type StaffRow = { id: string; display_name: string | null; email: string | null; phone: string | null; role: string; mfa_enrolled_at: string | null; role_set_by: string | null; role_set_at: string | null };
const STAFF_COLS = "id, display_name, email, phone, role, mfa_enrolled_at, role_set_by, role_set_at";
const toStaff = (r: StaffRow): StaffMember => ({ id: r.id, name: r.display_name ?? r.email ?? r.id, email: u(r.email), phone: u(r.phone), role: r.role === "responsable" ? "responsable" : "desk", mfaEnrolledAt: u(r.mfa_enrolled_at), roleSetBy: u(r.role_set_by), roleSetAt: u(r.role_set_at) });
type ActionRow = { id: string; at: string; user_id: string; geste: string; genre: string; objet: string | null; detail: string | null; canal: string | null; agissant: string | null; ip: string | null; user_agent: string | null };
const toAction = (r: ActionRow): ActionClient => ({ id: r.id, at: r.at, userId: r.user_id, geste: r.geste, genre: r.genre as ActionClient["genre"], objet: u(r.objet), detail: u(r.detail), canal: u(r.canal), agissant: u(r.agissant), ip: u(r.ip), userAgent: u(r.user_agent) });
type PushRow = { id: string; user_id: string; endpoint: string; keys: { p256dh: string; auth: string }; user_agent: string | null; created_at: string; failures: number };
type AuditRow = { id: number; at: string; actor: string; actor_id: string | null; action: string; entity: string; entity_id: string; before: unknown; after: unknown; reason: string | null; ip: string | null; user_agent: string | null; prev_hash: string | null; hash: string };
const toAudit = (r: AuditRow): AuditEntry => ({ id: String(r.id), at: r.at, actor: r.actor, actorId: u(r.actor_id), action: r.action, entity: r.entity, entityId: r.entity_id, before: r.before ?? undefined, after: r.after ?? undefined, reason: u(r.reason), ip: u(r.ip), userAgent: u(r.user_agent), prevHash: u(r.prev_hash), hash: r.hash });
type ApprovalRow = { id: string; kind: Approval["kind"]; entity_id: string; title: string; payload: Offer; reason: string; requested_by: string; requested_at: string; decided_by: string | null; decided_at: string | null; decision: Approval["decision"] | null; note: string | null };
const toApproval = (r: ApprovalRow): Approval => ({ id: r.id, kind: r.kind, entityId: r.entity_id, title: r.title, payload: r.payload, reason: r.reason, requestedBy: r.requested_by, requestedAt: r.requested_at, decidedBy: u(r.decided_by), decidedAt: u(r.decided_at), decision: u(r.decision), note: u(r.note) });
/**
 * Un mouvement d'espèces. Le montant revient en chaîne depuis Postgres, parce
 * qu'un numérique de précision ne tient pas toujours dans un nombre : on le
 * convertit ici, une fois, plutôt qu'à chaque lecture.
 */
type CashRow = {
  id: string;
  user_id: string;
  at: string;
  amount: string | number;
  kind: CashEntry["kind"];
  label: string;
  intent_id: string | null;
  due_by: string | null;
  /** L'échéance encaissée, et la période d'avis réglée : les deux garde-fous d'unicité de la migration 0051. */
  flow_key?: string | null;
  fee_period?: string | null;
  created_by: string | null;
  /** La pièce qui atteste, et ce que l'échéancier annonçait : migration 0059. */
  evidence?: string | null;
  expected?: string | number | null;
};
/** « DG-2610-K7Q4 » : le client la cite quand il parle de son avis de garde. */
function makeAvisRef(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(2);
  const tail = Array.from({ length: 4 }, () => "ACDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
  return `DG-${yy}${mm}-${tail}`;
}

type AvisRow = {
  id: string;
  ref: string;
  user_id: string;
  client_name: string;
  period: string;
  period_from: string;
  period_to: string;
  bareme: BaremeGarde;
  lignes: DroitLigne[];
  assiette_moyenne: string | number;
  brut: string | number;
  du: string | number;
  raison: string | null;
  plancher: boolean;
  cash_id: string | null;
  issued_at: string;
  issued_by: string;
};

const toAvis = (r: AvisRow): AvisGarde => ({
  id: r.id,
  ref: r.ref,
  userId: r.user_id,
  clientName: r.client_name,
  period: r.period,
  periodFrom: String(r.period_from).slice(0, 10),
  periodTo: String(r.period_to).slice(0, 10),
  bareme: r.bareme,
  lignes: r.lignes ?? [],
  assietteMoyenne: Number(r.assiette_moyenne),
  brut: Number(r.brut),
  du: Number(r.du),
  raison: r.raison ?? undefined,
  plancher: Boolean(r.plancher),
  cashId: r.cash_id ?? undefined,
  issuedAt: r.issued_at,
  issuedBy: r.issued_by,
});

/** « EP-2610-K7Q4 » : le client la cite quand il parle de son versement mensuel. */
function makeStandingRef(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(2);
  const tail = Array.from({ length: 4 }, () => "ACDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
  return `EP-${yy}${mm}-${tail}`;
}

type StandingRow = {
  id: string;
  ref: string;
  user_id: string;
  client_name: string;
  client_segment: string;
  offer_id: string;
  amount: number;
  source: StandingOrder["source"];
  /** Migration 0128 : absent d'une base qui ne l'a pas encore. */
  reglement?: StandingOrder["reglement"];
  min_amount: number;
  day_of_month: number;
  starts_on: string;
  ends_on: string | null;
  state: StandingOrder["state"];
  on_blocked: StandingOrder["onBlocked"];
  channel: StandingOrder["channel"];
  contact_phone: string | null;
  contact_email: string | null;
  last_run_on: string | null;
  stop_reason: string | null;
  created_at: string;
  updated_at: string;
  /** La clé du client et la lignée des versions : migration 0064. */
  splits?: Part[] | null;
  supersedes?: string | null;
};

const toStanding = (r: StandingRow): StandingOrder => ({
  id: r.id,
  ref: r.ref,
  userId: r.user_id,
  clientName: r.client_name,
  clientSegment: r.client_segment,
  offerId: r.offer_id,
  amount: Number(r.amount),
  /* Les lignes écrites avant la migration 0051 n'ont pas de source : elles
     viennent toutes d'un virement, qui était la seule façon d'alimenter. */
  source: r.source ?? "virement",
  reglement: r.reglement ?? "virement",
  minAmount: Number(r.min_amount ?? 0),
  dayOfMonth: Number(r.day_of_month),
  startsOn: String(r.starts_on).slice(0, 10),
  endsOn: r.ends_on ? String(r.ends_on).slice(0, 10) : undefined,
  state: r.state,
  onBlocked: r.on_blocked,
  channel: r.channel,
  contactPhone: r.contact_phone ?? undefined,
  contactEmail: r.contact_email ?? undefined,
  lastRunOn: r.last_run_on ? String(r.last_run_on).slice(0, 10) : undefined,
  stopReason: r.stop_reason ?? undefined,
  splits: r.splits ?? undefined,
  supersedes: r.supersedes ?? undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toCash = (r: CashRow): CashEntry => ({
  id: r.id,
  userId: r.user_id,
  at: r.at,
  amount: Number(r.amount),
  kind: r.kind,
  label: r.label,
  intentId: u(r.intent_id),
  dueBy: u(r.due_by),
  flowKey: u(r.flow_key),
  feePeriod: u(r.fee_period),
  evidence: u(r.evidence),
  expected: r.expected == null ? undefined : Number(r.expected),
});

type PreavisRow = {
  id: string;
  standing_id: string;
  user_id: string;
  due_on: string;
  amount: string | number;
  announced_at: string;
  notice_sent: boolean;
  notice_error: string | null;
  state: Preavis["state"];
  closed_at: string | null;
  stop_reason: string | null;
  intent_id: string | null;
  /** Les ordres produits, plusieurs quand la clé partage : migration 0064. */
  intents?: string[] | null;
  paid_amount: string | number | null;
};
const toPreavis = (r: PreavisRow): Preavis => ({
  id: r.id,
  standingId: r.standing_id,
  userId: r.user_id,
  dueOn: r.due_on,
  amount: Number(r.amount),
  announcedAt: r.announced_at,
  noticeSent: r.notice_sent,
  noticeError: u(r.notice_error),
  state: r.state,
  closedAt: u(r.closed_at),
  stopReason: u(r.stop_reason),
  intentId: u(r.intent_id),
  intents: r.intents ?? undefined,
  paidAmount: r.paid_amount == null ? undefined : Number(r.paid_amount),
});

type RelanceRow = {
  id: string;
  user_id: string;
  sujet: Relance["sujet"];
  cle: string;
  state: Relance["state"];
  envois: number;
  dernier_on: string | null;
  ouvert_le: string;
  clos_le: string | null;
  motif: string | null;
};
const toRelance = (r: RelanceRow): Relance => ({
  id: r.id,
  userId: r.user_id,
  sujet: r.sujet,
  cle: r.cle,
  state: r.state,
  envois: Number(r.envois),
  dernierOn: u(r.dernier_on),
  ouvertLe: r.ouvert_le,
  closLe: u(r.clos_le),
  motif: u(r.motif),
});

type TemoinRow = {
  id: string;
  user_id: string;
  flow_key: string;
  said: Temoignage["said"];
  said_amount: string | number | null;
  said_on: string | null;
  note: string | null;
  at: string;
};
const toTemoin = (r: TemoinRow): Temoignage => ({
  id: r.id,
  userId: r.user_id,
  flowKey: r.flow_key,
  said: r.said,
  saidAmount: r.said_amount == null ? undefined : Number(r.said_amount),
  saidOn: u(r.said_on),
  note: u(r.note),
  at: r.at,
});

type RapproRow = {
  id: string;
  on_date: string;
  owed: string | number;
  owed_assigned: string | number;
  held: string | number;
  accounts: CompteDeclare[] | null;
  note: string | null;
  created_at: string;
  created_by: string;
};
const toRappro = (r: RapproRow): Rapprochement => ({
  id: r.id,
  onDate: r.on_date,
  owed: Number(r.owed),
  owedAssigned: Number(r.owed_assigned),
  held: Number(r.held),
  accounts: r.accounts ?? [],
  note: u(r.note),
  createdAt: r.created_at,
  createdBy: r.created_by,
});

type PayoutRow = {
  id: string;
  user_id: string;
  asked_at: string;
  asked_amount: string | number;
  note: string | null;
  state: CashPayout["state"];
  closed_at: string | null;
  closed_by: string | null;
  closed_reason: string | null;
  paid_amount: string | number | null;
  cash_entry: string | null;
};
const toPayout = (r: PayoutRow): CashPayout => ({
  id: r.id,
  userId: r.user_id,
  askedAt: r.asked_at,
  askedAmount: Number(r.asked_amount),
  note: u(r.note),
  state: r.state,
  closedAt: u(r.closed_at),
  closedBy: u(r.closed_by),
  closedReason: u(r.closed_reason),
  paidAmount: r.paid_amount == null ? undefined : Number(r.paid_amount),
  cashEntry: u(r.cash_entry),
});

type FavoriRow = { id: string; user_id: string; href: string; title: string; created_at: string };
const toFavori = (r: FavoriRow): Favori => ({ id: r.id, userId: r.user_id, href: r.href, title: r.title, createdAt: r.created_at });
type WatchRow = { id: string; user_id: string; offer_id: string; last_hero: string | null; last_status: string | null; alerted_at: string | null; created_at: string; mode?: string | null; last_daily?: string | null };
type SerieRow = { id: string; user_id: string; country: string; kind: string; label: string; notified: string[] | null; created_at: string };
const toSerie = (r: SerieRow): SerieSuivie => ({ id: r.id, userId: r.user_id, country: r.country, kind: r.kind, label: r.label, notified: r.notified ?? [], createdAt: r.created_at });
type SeuilRow = { id: string; user_id: string; offer_id: string; metric: AlerteDeSeuil["metric"]; sens: AlerteDeSeuil["sens"]; value: number | string; state: AlerteDeSeuil["state"]; fired_at: string | null; fired_value: number | string | null; created_at: string };
const toSeuil = (r: SeuilRow): AlerteDeSeuil => ({ id: r.id, userId: r.user_id, offerId: r.offer_id, metric: r.metric, sens: r.sens, value: Number(r.value), state: r.state, firedAt: r.fired_at ?? undefined, firedValue: r.fired_value != null ? Number(r.fired_value) : undefined, createdAt: r.created_at });

const toWatch = (r: WatchRow): Watch => ({ id: r.id, userId: r.user_id, offerId: r.offer_id, lastHero: u(r.last_hero), lastStatus: u(r.last_status), alertedAt: u(r.alerted_at), createdAt: r.created_at, mode: (u(r.mode) as Watch["mode"]) ?? "evenement", lastDaily: u(r.last_daily) });
/* Le sondage d'avant séance : « montant » et « dans_jours » reviennent en
   nombres, et la date en jour nu. Voir migration 0117. */
type SurveyLineRow = {
  id: string; ref: string; origine: LigneSondee["origine"]; reponse_a: string | null; famille_id: string | null; user_id: string | null; client_name: string | null; client_segment: string | null;
  instrument: LigneSondee["instrument"]; country: string; tenor: string; rate: number | null; price_pct: number | null; montant: number;
  seance_le: string | null; dans_jours: number | null; jusqu_a: string | null; note: string | null; state: LigneSondee["state"]; closed_reason: string | null; created_at: string; updated_at: string;
};
const toLigneSondee = (r: SurveyLineRow): LigneSondee => ({
  id: r.id, ref: r.ref, origine: r.origine, repondA: u(r.reponse_a), familleId: u(r.famille_id), userId: u(r.user_id), clientName: u(r.client_name), clientSegment: u(r.client_segment),
  instrument: r.instrument, country: r.country as LigneSondee["country"], tenor: r.tenor, rate: r.rate ?? undefined, pricePct: r.price_pct ?? undefined,
  montant: Number(r.montant), seanceLe: u(r.seance_le), dansJours: r.dans_jours ?? undefined, jusquA: u(r.jusqu_a), note: u(r.note), state: r.state, closedReason: u(r.closed_reason),
  createdAt: r.created_at, updatedAt: r.updated_at,
});
type NotifRow = {
  id: string; kind: Notification["kind"]; channel: Notification["channel"]; to_address: string; contact_name: string | null; subject: string | null; body: string;
  document_id: string | null; intent_id: string | null; offer_id: string | null; status: Notification["status"]; provider_id: string | null; error: string | null; conv_key: string | null; created_at: string; sent_at: string | null;
};
const toNotif = (r: NotifRow): Notification => ({
  id: r.id, kind: r.kind, channel: r.channel, to: r.to_address, contactName: u(r.contact_name), subject: u(r.subject), body: r.body, documentId: u(r.document_id), intentId: u(r.intent_id),
  offerId: u(r.offer_id), status: r.status, providerId: u(r.provider_id), error: u(r.error), convKey: u(r.conv_key), createdAt: r.created_at, sentAt: u(r.sent_at),
});
type InboundRow = { id: string; channel: InboundMessage["channel"]; from_address: string; contact_name: string | null; subject: string | null; body: string | null; received_at: string; handled_at: string | null; handled_by: string | null; attachments: InboundMessage["attachments"] | null; message_id: string | null; in_reply_to: string | null; conv_key: string | null };
const toInbound = (r: InboundRow): InboundMessage => ({ id: r.id, channel: r.channel, from: r.from_address, name: u(r.contact_name), subject: u(r.subject), body: r.body ?? "", receivedAt: r.received_at, handledAt: u(r.handled_at), handledBy: u(r.handled_by), attachments: r.attachments ?? [], messageId: u(r.message_id), inReplyTo: u(r.in_reply_to), convKey: u(r.conv_key) });
const fromNotif = (p: Partial<Notification>): Partial<NotifRow> => {
  const row: Partial<NotifRow> = {};
  if (p.kind !== undefined) row.kind = p.kind;
  if (p.channel !== undefined) row.channel = p.channel;
  if (p.to !== undefined) row.to_address = p.to;
  if (p.contactName !== undefined) row.contact_name = p.contactName;
  if (p.subject !== undefined) row.subject = p.subject;
  if (p.body !== undefined) row.body = p.body;
  if (p.documentId !== undefined) row.document_id = p.documentId;
  if (p.intentId !== undefined) row.intent_id = p.intentId;
  if (p.offerId !== undefined) row.offer_id = p.offerId;
  if (p.status !== undefined) row.status = p.status;
  if (p.providerId !== undefined) row.provider_id = p.providerId;
  if (p.error !== undefined) row.error = p.error;
  if (p.convKey !== undefined) row.conv_key = p.convKey;
  if (p.sentAt !== undefined) row.sent_at = p.sentAt;
  return row;
};

type KycRow = {
  id: string; user_id: string; kind: ClientFile["kind"]; status: ClientFile["status"]; identity: ClientFile["identity"]; persons: ClientFile["persons"];
  documents: ClientFile["documents"]; funds: ClientFile["funds"]; profile: ClientFile["profile"]; consents: ClientFile["consents"]; review: ClientFile["review"];
  screening: ClientFile["screening"] | null; acts?: ClientFile["acts"] | null;
  created_at: string; updated_at: string; submitted_at: string | null;
};
const toKyc = (r: KycRow): ClientFile => ({
  id: r.id, userId: r.user_id, kind: r.kind, status: r.status, identity: r.identity, persons: r.persons ?? [], documents: r.documents ?? [], funds: r.funds,
  profile: r.profile, consents: r.consents ?? {}, review: r.review ?? {}, screening: r.screening ?? undefined, acts: r.acts ?? undefined, createdAt: r.created_at, updatedAt: r.updated_at, submittedAt: u(r.submitted_at),
});
const fromKyc = (p: Partial<ClientFile>): Partial<KycRow> => {
  const row: Partial<KycRow> = {};
  if (p.userId !== undefined) row.user_id = p.userId;
  if (p.kind !== undefined) row.kind = p.kind;
  if (p.status !== undefined) row.status = p.status;
  if (p.identity !== undefined) row.identity = p.identity;
  if (p.persons !== undefined) row.persons = p.persons;
  if (p.documents !== undefined) row.documents = p.documents;
  if (p.funds !== undefined) row.funds = p.funds;
  if (p.profile !== undefined) row.profile = p.profile;
  if (p.consents !== undefined) row.consents = p.consents;
  if (p.review !== undefined) row.review = p.review;
  if (p.screening !== undefined) row.screening = p.screening;
  if (p.acts !== undefined) row.acts = p.acts;
  if (p.submittedAt !== undefined) row.submitted_at = p.submittedAt;
  return row;
};

const toEvent = (r: EventRow): EventLog => ({ id: r.id, at: r.at, kind: r.kind, html: r.html, intentId: u(r.intent_id), offerId: u(r.offer_id) });

let client: SupabaseClient | undefined;
type TemplateTextRow = { id: string; doc_type: DocumentType; passage: string; version: number; fr: string; en: string; status: TemplateTextStatus; by_name: string; at: string; note: string | null; approved_by: string | null; approved_at: string | null };
const toTemplateText = (r: TemplateTextRow): TemplateText => ({ id: r.id, docType: r.doc_type, passage: r.passage, version: r.version, fr: r.fr, en: r.en ?? "", status: r.status, by: r.by_name, at: r.at, note: r.note ?? undefined, approvedBy: r.approved_by ?? undefined, approvedAt: r.approved_at ?? undefined });

type BulletinRow = {
  session_date: string; number: number; source_url: string | null; file_key: string | null; ingested_at: string; ingested_by: MarketBulletin["ingestedBy"]; status: MarketBulletin["status"];
  index_value: string | null; index_variation_pct: string | null; counts: MarketBulletin["counts"]; warnings: string[]; anomalies: string[]; notices: string[];
  notes: BulletinNote[] | null; reader_version: number | null;
};
const toBulletin = (r: BulletinRow): MarketBulletin => ({
  id: r.session_date, number: r.number, sessionDate: r.session_date, sourceUrl: u(r.source_url), fileKey: u(r.file_key), ingestedAt: r.ingested_at, ingestedBy: r.ingested_by, status: r.status,
  indexValue: nn(r.index_value), indexVariationPct: nn(r.index_variation_pct), counts: r.counts, warnings: r.warnings ?? [], anomalies: r.anomalies ?? [], notices: r.notices ?? [],
  /* Une liste vide et une absence ne disent pas la même chose : « lue sans
     difficulté » contre « lue par un lecteur qui ne gardait pas ses notes ».
     Les aplatir en tableau vide perdrait la seule chose que la colonne
     apprend des 812 lectures d'avant. */
  notes: r.notes ?? undefined, readerVersion: u(r.reader_version),
});
type JugementRow = {
  id: string; portee: JugementBulletin["portee"]; motif: JugementBulletin["motif"]; seance: string | null; cible: string | null;
  famille: string | null; depuis: string | null; jusquau: string | null; page: number | null; note: string | null; par: string; at: string;
  retire_le: string | null; retire_par: string | null;
};
const toJugement = (r: JugementRow): JugementBulletin => ({
  id: r.id, portee: r.portee, motif: r.motif, seance: u(r.seance), cible: u(r.cible), famille: u(r.famille),
  depuis: u(r.depuis), jusquau: u(r.jusquau), page: u(r.page), note: u(r.note), par: r.par, at: r.at, retireLe: u(r.retire_le), retirePar: u(r.retire_par),
});
const fromBulletin = (b: MarketBulletin): BulletinRow => ({
  session_date: b.sessionDate, number: b.number, source_url: b.sourceUrl ?? null, file_key: b.fileKey ?? null, ingested_at: b.ingestedAt, ingested_by: b.ingestedBy, status: b.status,
  index_value: b.indexValue != null ? String(b.indexValue) : null, index_variation_pct: b.indexVariationPct != null ? String(b.indexVariationPct) : null, counts: b.counts, warnings: b.warnings, anomalies: b.anomalies, notices: b.notices,
  notes: b.notes ?? null, reader_version: b.readerVersion ?? null,
});
type QuoteRow = {
  isin: string; session_date: string; bulletin_no: number; instrument: Quote["instrument"]; mnemo: string; issuer: string; designation: string; segment: Quote["segment"] | null;
  previous_close: string; previous_date: string; open: string; close: string; threshold_high: string; threshold_low: string; variation_pct: string; reference_next: string;
  volume_traded: number; value_traded: string; trades: number; status: string; nominal_remaining: string | null; accrued_coupon: string | null; ytd_variation_pct: string | null;
  shares_float: number | null; shares_total: number | null; last_dividend: string | null; dividend_year: number | null; dividend_date: string | null; liquidity_3m_pct: string | null; eps: string | null; market_cap_float: string | null; market_cap_total: string | null;
};
const N = (v: string | number) => Number(v);
const nn = (v: string | number | null): number | undefined => (v === null ? undefined : Number(v));
const toQuote = (r: QuoteRow): Quote => ({
  isin: r.isin, sessionDate: r.session_date, bulletinNo: r.bulletin_no, instrument: r.instrument, mnemo: r.mnemo, issuer: r.issuer, designation: r.designation, segment: u(r.segment),
  previousClose: N(r.previous_close), previousDate: r.previous_date, open: N(r.open), close: N(r.close), thresholdHigh: N(r.threshold_high), thresholdLow: N(r.threshold_low), variationPct: N(r.variation_pct),
  referenceNext: N(r.reference_next), volumeTraded: r.volume_traded, valueTraded: N(r.value_traded), trades: r.trades, status: r.status,
  nominalRemaining: nn(r.nominal_remaining), accruedCoupon: nn(r.accrued_coupon), ytdVariationPct: r.ytd_variation_pct === null ? null : N(r.ytd_variation_pct),
  sharesFloat: u(r.shares_float), sharesTotal: u(r.shares_total), lastDividend: nn(r.last_dividend), dividendYear: u(r.dividend_year), dividendDate: u(r.dividend_date), liquidity3mPct: nn(r.liquidity_3m_pct), eps: nn(r.eps), marketCapFloat: nn(r.market_cap_float), marketCapTotal: nn(r.market_cap_total),
});
const fromQuote = (q: Quote): QuoteRow => ({
  isin: q.isin, session_date: q.sessionDate, bulletin_no: q.bulletinNo, instrument: q.instrument, mnemo: q.mnemo, issuer: q.issuer, designation: q.designation, segment: q.segment ?? null,
  previous_close: String(q.previousClose), previous_date: q.previousDate, open: String(q.open), close: String(q.close), threshold_high: String(q.thresholdHigh), threshold_low: String(q.thresholdLow),
  variation_pct: String(q.variationPct), reference_next: String(q.referenceNext), volume_traded: q.volumeTraded, value_traded: String(q.valueTraded), trades: q.trades, status: q.status,
  nominal_remaining: q.nominalRemaining != null ? String(q.nominalRemaining) : null, accrued_coupon: q.accruedCoupon != null ? String(q.accruedCoupon) : null, ytd_variation_pct: q.ytdVariationPct != null ? String(q.ytdVariationPct) : null,
  shares_float: q.sharesFloat ?? null, shares_total: q.sharesTotal ?? null, last_dividend: numOrNull(q.lastDividend), dividend_year: q.dividendYear ?? null, dividend_date: q.dividendDate ?? null, liquidity_3m_pct: numOrNull(q.liquidity3mPct), eps: numOrNull(q.eps), market_cap_float: numOrNull(q.marketCapFloat), market_cap_total: numOrNull(q.marketCapTotal),
});
type NavRow = {
  fund_key: string; nav_date: string; name: string; manager: string; depositary: string; category: FundNav["category"]; frequency: FundNav["frequency"]; nav: string; previous_nav: string | null; previous_date: string | null;
  nav_origin: string; inception_date: string; perf_since_inception_pct: string; variation_pct: string | null; variation_monthly_pct: string | null; variation_quarterly_pct: string | null; bulletin_no: number; session_date: string;
};
const toNav = (r: NavRow): FundNav => ({
  fundKey: r.fund_key, navDate: r.nav_date, name: r.name, manager: r.manager, depositary: r.depositary, category: r.category, frequency: r.frequency, nav: N(r.nav), previousNav: nn(r.previous_nav),
  previousDate: u(r.previous_date), navOrigin: N(r.nav_origin), inceptionDate: r.inception_date, perfSinceInceptionPct: N(r.perf_since_inception_pct), variationPct: nn(r.variation_pct),
  variationMonthlyPct: nn(r.variation_monthly_pct), variationQuarterlyPct: nn(r.variation_quarterly_pct), bulletinNo: r.bulletin_no, sessionDate: r.session_date,
});
const numOrNull = (v?: number) => (v != null && Number.isFinite(v) ? String(v) : null);
const fromNav = (n: FundNav): NavRow => ({
  fund_key: n.fundKey, nav_date: n.navDate, name: n.name, manager: n.manager, depositary: n.depositary, category: n.category, frequency: n.frequency, nav: String(n.nav), previous_nav: numOrNull(n.previousNav),
  previous_date: n.previousDate ?? null, nav_origin: String(n.navOrigin), inception_date: n.inceptionDate, perf_since_inception_pct: String(n.perfSinceInceptionPct), variation_pct: numOrNull(n.variationPct),
  variation_monthly_pct: numOrNull(n.variationMonthlyPct), variation_quarterly_pct: numOrNull(n.variationQuarterlyPct), bulletin_no: n.bulletinNo, session_date: n.sessionDate,
});

// Les montants sont en francs côté application ; Postgres les rend en chaînes
// parce que « numeric » ne tient pas dans un double, et « nn » les ramène.
export type AuctionResultRow = {
  id: string; code_emission: string | null; country: AuctionResult["country"]; instrument: AuctionResult["instrument"]; tenor: string; session_on: string; abondement: boolean;
  announced: string | null; bid: string | null; served: string | null; network_size: number | null; bidders: number | null;
  rate_min: string | null; rate_max: string | null; rate_limit: string | null; rate_avg: string | null;
  price_min: string | null; price_max: string | null; price_limit: string | null; price_avg: string | null; price_avg_fcfa: string | null;
  yield_avg: string | null; yield_limit: string | null; coupon_rate: string | null; maturity_on: string | null; read_at: string | null; read_model: string | null; anomalies_vues: string[] | null;
  coverage: string | null; source_url: string; source_title: string; file_key: string | null; confirmed_by: string | null; confirmed_at: string | null;
  set_aside_reason?: string | null; set_aside_by?: string | null; set_aside_at?: string | null;
  correction?: string | null; corrected_by?: string | null; corrected_at?: string | null;
  /* Migration 0124 : les deux sources de la séance. */
  sources?: SourcesSeance | null;
  offer_id: string | null; created_at: string; updated_at: string;
};
/**
 * Une séance de la base, mise en objet du domaine.
 *
 * Exportée parce que les scripts de relecture la lisent aussi : un outil qui
 * refait la conversion de son côté finit par lire autre chose que l'écran, et
 * c'est exactement ce qu'une vérification ne doit pas faire.
 */
export const toAuctionResult = (r: AuctionResultRow): AuctionResult => ({
  id: r.id, codeEmission: u(r.code_emission), country: r.country, instrument: r.instrument, tenor: r.tenor, sessionOn: r.session_on, abondement: r.abondement,
  announced: nn(r.announced), bid: nn(r.bid), served: nn(r.served), networkSize: u(r.network_size), bidders: u(r.bidders),
  rateMin: nn(r.rate_min), rateMax: nn(r.rate_max), rateLimit: nn(r.rate_limit), rateAvg: nn(r.rate_avg),
  priceMin: nn(r.price_min), priceMax: nn(r.price_max), priceLimit: nn(r.price_limit), priceAvg: nn(r.price_avg), priceAvgFcfa: nn(r.price_avg_fcfa),
  yieldAvg: nn(r.yield_avg), yieldLimit: nn(r.yield_limit), couponRate: nn(r.coupon_rate), maturityOn: u(r.maturity_on), readAt: u(r.read_at), readModel: u(r.read_model), anomaliesVues: u(r.anomalies_vues),
  coverage: nn(r.coverage), sourceUrl: r.source_url, sourceTitle: r.source_title, fileKey: u(r.file_key), confirmedBy: u(r.confirmed_by), confirmedAt: u(r.confirmed_at), offerId: u(r.offer_id),
  /* Les trois colonnes de la migration 0052 : absentes avant elle, et une
     séance sans elles est simplement une séance qui n'est pas écartée. */
  setAsideReason: u(r.set_aside_reason), setAsideBy: u(r.set_aside_by), setAsideAt: u(r.set_aside_at),
  /* Migration 0097 : un chiffre qui s ecarte de la piece dit lequel, et qui l a decide. */
  correction: u(r.correction), correctedBy: u(r.corrected_by), correctedAt: u(r.corrected_at),
  /* Migration 0124 : le communiqué et l'export OJA, côte à côte. */
  sources: u(r.sources),
  createdAt: r.created_at, updatedAt: r.updated_at,
});
type OjaImportRow = {
  id: string; created_at: string; created_by: string; fichiers: OjaImport["fichiers"]; plage_du: string | null; plage_au: string | null;
  seances: number; nouvelles: number; rapprochees: number; concordantes: number; ecarts: number; ignorees: number; exclu: boolean;
  exclu_motif?: string | null; exclu_par?: string | null; exclu_le?: string | null;
};
const toOjaImport = (r: OjaImportRow): OjaImport => ({
  id: r.id, at: r.created_at, by: r.created_by, fichiers: r.fichiers ?? [], plage: r.plage_du && r.plage_au ? { du: r.plage_du, au: r.plage_au } : undefined,
  seances: r.seances, nouvelles: r.nouvelles, rapprochees: r.rapprochees, concordantes: r.concordantes, ecarts: r.ecarts, ignorees: r.ignorees, exclu: r.exclu,
  excluMotif: r.exclu_motif ?? undefined, excluPar: r.exclu_par ?? undefined, excluLe: r.exclu_le ?? undefined,
});
const fromOjaImport = (i: NouvelImportOja) => ({
  created_by: i.by, fichiers: i.fichiers, plage_du: i.plage?.du ?? null, plage_au: i.plage?.au ?? null,
  seances: i.seances, nouvelles: i.nouvelles, rapprochees: i.rapprochees, concordantes: i.concordantes, ecarts: i.ecarts, ignorees: i.ignorees, exclu: i.exclu,
});
type PaysIndicateurRow = { pays: string; indicateur: string; annee: number; valeur: string | number; source: string; estime: boolean; lu_le: string };
const toPaysIndicateur = (r: PaysIndicateurRow): PaysIndicateur => ({ pays: r.pays as PaysIndicateur["pays"], indicateur: r.indicateur as PaysIndicateur["indicateur"], annee: r.annee, valeur: Number(r.valeur), source: r.source as PaysIndicateur["source"], estime: r.estime, luLe: r.lu_le });
type EntiteFaitRow = { id: string; entite: string; genre: string; organisme: string; valeur: string; perspective: string | null; unite: string | null; date_fait: string; url: string; saisi_par: string; saisi_le: string };
type PieceRow = { id: string; entite: string; objet: string; titre: string; editeur: string; url_origine: string | null; cle: string; sha256: string; taille: number | string; type_mime: string; archive_le: string; archive_par: string };
const toPiece = (r: PieceRow): PieceArchivee => ({ id: r.id, entite: r.entite, objet: r.objet as PieceArchivee["objet"], titre: r.titre, editeur: r.editeur, urlOrigine: u(r.url_origine), cle: r.cle, sha256: r.sha256, taille: Number(r.taille), typeMime: r.type_mime, archiveLe: r.archive_le, archivePar: r.archive_par });
const toEntiteFait = (r: EntiteFaitRow): EntiteFait => ({ id: r.id, entite: r.entite, genre: r.genre as EntiteFait["genre"], organisme: r.organisme, valeur: r.valeur, perspective: u(r.perspective), unite: u(r.unite), dateFait: r.date_fait, url: r.url, saisiPar: r.saisi_par, saisiLe: r.saisi_le });
type EmissionNoticeRow = {
  id: string; source_url: string; source_title: string; file_key: string | null;
  country: string; instrument: string; tenor: string | null; session_on: string; abondement: boolean;
  code_emission: string | null; maturity_on: string | null; coupon_rate: string | null; redemption: string | null;
  nominal_unit: string | null; issue_volume: string | null; settle_on: string | null;
  read_at: string | null; read_model: string | null; remarks: string[] | null;
  confirmed_by: string | null; confirmed_at: string | null; created_at: string; updated_at: string;
};

/**
 * Un avis d'annonce, mis en objet du domaine.
 *
 * Exporté pour la même raison que son voisin des séances : un script de
 * relecture qui referait la conversion de son côté finirait par lire autre
 * chose que l'écran.
 */
export const toEmissionNotice = (r: EmissionNoticeRow): EmissionNotice => ({
  id: r.id, sourceUrl: r.source_url, sourceTitle: r.source_title, fileKey: u(r.file_key),
  country: r.country as EmissionNotice["country"], instrument: r.instrument as EmissionNotice["instrument"],
  tenor: u(r.tenor), sessionOn: r.session_on, abondement: r.abondement,
  codeEmission: u(r.code_emission), maturityOn: u(r.maturity_on), couponRate: nn(r.coupon_rate),
  redemption: u(r.redemption), nominalUnit: nn(r.nominal_unit), issueVolume: nn(r.issue_volume), settleOn: u(r.settle_on),
  readAt: u(r.read_at), readModel: u(r.read_model), remarks: r.remarks ?? [],
  confirmedBy: u(r.confirmed_by), confirmedAt: u(r.confirmed_at),
  createdAt: r.created_at, updatedAt: r.updated_at,
});

/**
 * Un avis, mis en colonnes, sans toucher à ce dont on ne parle pas.
 *
 * Même règle que pour les séances, et pour la même raison : « undefined » veut
 * dire « non fourni » et saute la colonne. Un partiel construit avec un
 * helper qui rend « undefined » pour « ne change pas » écrivait autrefois un
 * null, et effaçait précisément le champ qu'on voulait garder.
 */
const fromEmissionNotice = (n: EmissionNoticePatch): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  const put = (col: string, key: keyof NewEmissionNotice) => {
    if (!(key in n) || n[key] === undefined) return;
    row[col] = n[key];
  };
  put("source_url", "sourceUrl");
  put("source_title", "sourceTitle");
  put("file_key", "fileKey");
  put("country", "country");
  put("instrument", "instrument");
  put("tenor", "tenor");
  put("session_on", "sessionOn");
  put("abondement", "abondement");
  put("code_emission", "codeEmission");
  put("maturity_on", "maturityOn");
  put("coupon_rate", "couponRate");
  put("redemption", "redemption");
  put("nominal_unit", "nominalUnit");
  put("issue_volume", "issueVolume");
  put("settle_on", "settleOn");
  put("read_at", "readAt");
  put("read_model", "readModel");
  put("remarks", "remarks");
  put("confirmed_by", "confirmedBy");
  put("confirmed_at", "confirmedAt");
  return row;
};

/**
 * Une séance, mise en colonnes, sans toucher à ce dont on ne parle pas.
 *
 * La distinction qui compte ici est entre « la clef n'est pas là » et « la clef
 * vaut rien ». Le formulaire du desk ne porte ni le communiqué ni la
 * confirmation : ces clefs sont absentes de sa correction, et une absence doit
 * laisser la colonne intacte. Écrite « ?? null », elle l'effaçait : enregistrer
 * une lecture emportait le communiqué gardé, et l'aurait emporté avec la
 * confirmation sur une séance déjà relue.
 *
 * Une clef présente mais vide, elle, efface pour de bon : c'est un champ que le
 * desk a vidé, et il a le droit de le vider.
 */
const fromAuctionResult = (r: PatchAuctionResult): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  // « undefined » veut dire « non fourni » et ne touche pas la colonne ; seul
  // un « null » écrit efface. La clef absente et la clef à « undefined » sont
  // la même chose pour qui écrit le code, et les traiter différemment a coûté
  // trente et une obligations : un helper qui rend « undefined » pour « ne
  // change pas » posait la clef, et la colonne partait à null.
  const put = <K extends keyof NewAuctionResult>(col: string, key: K, conv?: (v: NonNullable<NewAuctionResult[K]>) => unknown) => {
    if (!(key in r) || r[key] === undefined) return;
    const v = r[key];
    row[col] = v === null ? null : conv ? conv(v as NonNullable<NewAuctionResult[K]>) : v;
  };
  const num = (v: number) => (Number.isFinite(v) ? String(v) : null);
  put("code_emission", "codeEmission");
  put("country", "country");
  put("instrument", "instrument");
  put("tenor", "tenor");
  put("session_on", "sessionOn");
  put("abondement", "abondement");
  put("announced", "announced", num);
  put("bid", "bid", num);
  put("served", "served", num);
  put("network_size", "networkSize");
  put("bidders", "bidders");
  put("rate_min", "rateMin", num);
  put("rate_max", "rateMax", num);
  put("rate_limit", "rateLimit", num);
  put("rate_avg", "rateAvg", num);
  put("price_min", "priceMin", num);
  put("price_max", "priceMax", num);
  put("price_limit", "priceLimit", num);
  put("price_avg", "priceAvg", num);
  put("price_avg_fcfa", "priceAvgFcfa", num);
  put("yield_avg", "yieldAvg", num);
  put("yield_limit", "yieldLimit", num);
  put("coupon_rate", "couponRate", num);
  put("maturity_on", "maturityOn");
  put("read_at", "readAt");
  put("read_model", "readModel");
  put("anomalies_vues", "anomaliesVues");
  put("coverage", "coverage", num);
  put("source_url", "sourceUrl");
  put("source_title", "sourceTitle");
  put("file_key", "fileKey");
  put("sources", "sources");
  put("confirmed_by", "confirmedBy");
  put("confirmed_at", "confirmedAt");
  /* Un null ecrit remet la seance dans la file : la mise a l ecart se defait. */
  put("set_aside_reason", "setAsideReason");
  put("set_aside_by", "setAsideBy");
  put("set_aside_at", "setAsideAt");
  put("correction", "correction");
  put("corrected_by", "correctedBy");
  put("corrected_at", "correctedAt");
  put("offer_id", "offerId");
  return row;
};

type IssuerDocRow = { id: string; mnemo: string; kind: string; year: number | null; title: string; source_url: string; file_key: string | null; bytes: number | null; has_text: boolean | null; collected_at: string };
const toIssuerDoc = (r: IssuerDocRow): IssuerDocument => ({ id: r.id, mnemo: r.mnemo, kind: r.kind, year: u(r.year), title: r.title, sourceUrl: r.source_url, fileKey: u(r.file_key), bytes: u(r.bytes), hasText: u(r.has_text), collectedAt: r.collected_at });

function db(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Supabase env vars missing");
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

function fail(ctx: string, error: { message: string } | null): never {
  throw new Error(`${ctx}: ${error?.message ?? "unknown error"}`);
}

/** Le plafond que PostgREST applique sans le dire à toute lecture non bornée. */
export const PLAFOND_POSTGREST = 1000;

/**
 * TOUTES LES LIGNES D'UNE LECTURE, PAR LOTS DE MILLE.
 *
 * SUPABASE PLAFONNE UN « select » À MILLE LIGNES ET NE LE DIT PAS. Pas
 * d'erreur, pas d'avertissement : la réponse arrive, complète en apparence, et
 * il manque tout ce qui venait après. La maison l'a déjà payé une fois — « la
 * dette adjugée aurait perdu un septième de ses coupons en silence », et une
 * mesure d'encours est sortie à 48 %.
 *
 * ELLE L'A REPAYÉ LE 29 OCTOBRE 2026, et plus cher, parce que le piège avait
 * été refermé QUATRE FOIS À LA MAIN sans jamais être nommé : quatre boucles
 * identiques recopiées, et les lectures écrites depuis ne les ont pas vues.
 * Le journal des observations BEAC, 2 740 lignes, se lisait entier pour en
 * tirer le dernier état de chaque adresse : tronqué à mille, il en perdait
 * 353 sur 1 347, que le robot reprenait alors pour neuves à chaque tour.
 * 1 199 réécritures sans le moindre changement mesurées en base, et chacune
 * poussait une adresse de plus hors de la fenêtre.
 *
 * LE MOTIF EST DONC NOMMÉ ICI, UNE FOIS. Un lot plein veut dire qu'il y a
 * peut-être une suite ; un lot incomplet dit qu'on tient la fin.
 *
 * ET LE LOT DEMANDE UN ORDRE TOTAL, SANS QUOI IL REMPLACE UN DÉFAUT MUET PAR
 * UN AUTRE. Deux lots sont deux requêtes : entre les deux, Postgres est libre
 * de départager comme il veut les lignes que le tri laisse à égalité. Un
 * journal trié sur le seul horodatage, avec deux écritures à la même seconde
 * de part et d'autre d'une frontière de lot, rend donc une ligne deux fois et
 * en perd une autre — et ne le dit pas davantage que le plafond. Chaque
 * lecture paginée finit par conséquent sur la clé primaire de sa table ;
 * l'épreuve « mille lignes » le vérifie ligne par ligne, en lisant les clés
 * dans les migrations.
 */
export async function parLots<T>(quoi: string, lot: (de: number, a: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let de = 0; ; de += PLAFOND_POSTGREST) {
    const { data, error } = await lot(de, de + PLAFOND_POSTGREST - 1);
    if (error) fail(quoi, error);
    const page = data ?? [];
    out.push(...page);
    if (page.length < PLAFOND_POSTGREST) return out;
  }
}

/**
 * JUSQU'À N LIGNES, ET VRAIMENT N.
 *
 * Une liste qui accepte un « limit » promet un nombre. Au-dessus de mille,
 * elle n'en tenait rien : douze appels de la maison en demandaient entre
 * mille et vingt mille — dont les deux exports CSV du desk — et recevaient
 * mille lignes sans un mot. Demander plus que le plafond n'était pas une
 * erreur qu'on corrige, c'était une phrase que personne n'entendait.
 *
 * Sous le plafond, une seule requête ; au-dessus, les lots. Le dernier lot
 * est rogné à ce qu'on a demandé, et c'est lui qui arrête la boucle.
 *
 * ZÉRO LIGNE SE DEMANDE SANS ALLER LE DEMANDER. Un « .limit(0) » rendait une
 * liste vide ; une plage de zéro à moins un n'est pas une plage, et la
 * remplacer par une erreur aurait fait payer la conversion à un appelant qui
 * n'a rien changé.
 */
export async function jusqua<T>(quoi: string, voulu: number, lot: (de: number, a: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  if (voulu <= 0) return [];
  if (voulu <= PLAFOND_POSTGREST) {
    const { data, error } = await lot(0, voulu - 1);
    if (error) fail(quoi, error);
    return data ?? [];
  }
  return parLots(quoi, (de, a) => lot(de, Math.min(a, voulu - 1)));
}

type RefRow = { kind: string; key: string; data: unknown; updated_at: string; updated_by: string | null; draft?: unknown; draft_by?: string | null; draft_at?: string | null };
const toReferenceRow = (r: RefRow): ReferenceRow => ({ kind: r.kind, key: r.key, data: r.data ?? null, updatedAt: r.updated_at, updatedBy: u(r.updated_by), ...(r.draft ? { draft: r.draft as ReferenceDraft, draftBy: u(r.draft_by ?? null), draftAt: r.draft_at ?? undefined } : {}) });

type AccesRow = { id: string; compte_user_id: string; nom: string; role: string; canal: string; canal_valeur: string; personne_user_id: string | null; premiere_connexion_le: string | null; plafond_par_ordre: number | null; accorde_par: string; accorde_le: string; revoque_le: string | null; revoque_par: string | null; revoque_cause: string | null; revoque_motif: string | null };
const acces = (r: unknown): AccesCompte => {
  const x = r as AccesRow;
  return {
    id: x.id,
    compteUserId: x.compte_user_id,
    nom: x.nom,
    role: x.role as AccesCompte["role"],
    canal: x.canal as AccesCompte["canal"],
    canalValeur: x.canal_valeur,
    personneUserId: u(x.personne_user_id),
    premiereConnexionLe: u(x.premiere_connexion_le),
    plafondParOrdre: x.plafond_par_ordre ?? undefined,
    accordePar: x.accorde_par,
    accordeLe: x.accorde_le,
    revoqueLe: u(x.revoque_le),
    revoquePar: u(x.revoque_par),
    revoqueCause: (u(x.revoque_cause) as AccesCompte["revoqueCause"]) ?? undefined,
    revoqueMotif: u(x.revoque_motif),
  };
};

export const supabaseRepository: Repository = {
  async listOffers() {
    const data = await parLots<unknown>("listOffers", (de, a) => db().from("offers").select("*").neq("status", "draft").order("deadline_at").order("id").range(de, a));
    return (data as OfferRow[]).map(toOffer);
  },
  async getOffer(id) {
    const { data, error } = await db().from("offers").select("*").eq("id", id).maybeSingle();
    if (error) fail("getOffer", error);
    return data ? toOffer(data as OfferRow) : undefined;
  },
  async publishOffer(id, patch) {
    const current = await this.getOffer(id);
    if (!current) throw new Error(`Offer ${id} not found`);
    const row: Partial<OfferRow> = {
      status: "published",
      version: current.version + 1,
      priced_at: new Date().toISOString(),
      price_note: null,
      rate_note: null,
    };
    if (patch.pricePct !== undefined) row.price_pct = patch.pricePct;
    if (patch.precountRate !== undefined) row.precount_rate = patch.precountRate;
    if (patch.commissionPct !== undefined) row.commission_pct = patch.commissionPct;
    if (patch.minTitles !== undefined) row.min_titles = patch.minTitles;
    const { data, error } = await db().from("offers").update(row).eq("id", id).select("*").single();
    if (error) fail("publishOffer", error);
    // keep the price history
    await db().from("offer_versions").insert({ offer_id: id, version: row.version, price_pct: row.price_pct ?? current.pricePct ?? null, precount_rate: row.precount_rate ?? current.precountRate ?? null, commission_pct: row.commission_pct ?? current.commissionPct, min_titles: row.min_titles ?? current.minTitles ?? null });
    return toOffer(data as OfferRow);
  },

  async listIntents() {
    const data = await parLots<unknown>("listIntents", (de, a) => db().from("intents").select("*").order("created_at", { ascending: false }).order("id").range(de, a));
    return (data as IntentRow[]).map(toIntent);
  },
  async createIntent(input) {
    const offer = await this.getOffer(input.offerId);
    if (!offer) throw new Error(`Offer ${input.offerId} not found`);
    const { data: seqData, error: seqErr } = await db().rpc("next_intent_seq");
    if (seqErr) fail("next_intent_seq", seqErr);
    // two references : the one the client quotes carries no rank, the journal entry does
    const ref = makeRef(input.type);
    const row: Record<string, unknown> = {
      ref,
      register_no: makeOrderNo(Number(seqData)),
      offer_id: offer.id,
      offer_version: offer.version,
      client_id: input.clientId ?? null,
      client_name: input.clientName,
      client_segment: input.clientSegment,
      type: input.type,
      amount: input.amount ?? null,
      limit_price: input.limitPrice ?? null,
      switch_to_offer: input.switchToOfferId ?? null,
      switch_from_intent: input.switchFromIntentId ?? null,
      switch_floor: input.switchFloor ?? null,
      switch_by: input.switchBy ?? null,
      standing_id: input.standingId ?? null,
      channel: input.channel,
      contact_phone: input.contactPhone ?? null,
      contact_email: input.contactEmail ?? null,
      message: input.message?.trim() || null,
      state: "recue",
      phone_verified: input.phoneVerified ?? null,
      email_verified: input.emailVerified ?? null,
      profile_flag: input.profileFlag ?? null,
    };
    let { data, error } = await db().from("intents").insert(row).select("*").single();
    if (error && /register_no/.test(error.message)) {
      // Migration 0035 not applied yet: the order still leaves, its journal entry waits for the migration.
      console.warn("[intents] migration 0035_intent_register.sql manquante : le numéro de journal attend");
      delete row.register_no;
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    // an opaque reference can, very rarely, land on one already taken: draw another
    for (let i = 0; error && /intents_ref_key|duplicate key/.test(error.message) && i < 5; i++) {
      row.ref = makeRef(input.type);
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    if (error && /profile_flag/.test(error.message)) {
      // Migration 0028 not applied yet: the intent still leaves, the flag stays in the message.
      delete row.profile_flag;
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    if (error && /standing_id/.test(error.message)) {
      // Migration 0043 pas encore appliquée : le versement part, et c'est son
      // rattachement à l'instruction qui attend.
      console.warn("[intents] migration 0043_standing_orders.sql manquante : le versement part sans son instruction");
      delete row.standing_id;
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    /* LES DEUX BORNES TOMBENT AVANT LE FIL, et dans cet ordre-là. Sans la
       0116, « switch_floor » n'existe pas et l'insertion échoue sur elle ;
       retirer le fil d'abord aurait désarmé l'arbitrage alors que la seule
       chose qui manque est sa borne. Le fil part donc avec ce que la base
       accepte, et le desk voit l'arbitrage même si la contrainte attend. */
    if (error && /switch_(floor|by)/.test(error.message)) {
      console.warn("[intents] migration 0116_arbitrage_generalise.sql manquante : l'arbitrage part sans ses bornes");
      delete row.switch_floor;
      delete row.switch_by;
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    if (error && /switch_(to_offer|from_intent)/.test(error.message)) {
      // Migration 0042 pas encore appliquée : l'ordre part, et c'est le fil du
      // passage qui attend. Un rachat sans destination vaut mieux qu'un rachat
      // refusé, et le desk virera le produit au client comme il le faisait avant.
      console.warn("[intents] migration 0042_intent_switch.sql manquante : le passage part sans son fil");
      delete row.switch_to_offer;
      delete row.switch_from_intent;
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    if (error && /(phone|email)_verified/.test(error.message)) {
      // Migration 0026 not applied yet: the intent still leaves, the proof marks wait for the migration.
      delete row.phone_verified;
      delete row.email_verified;
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    if (error && /contact_(phone|email)/.test(error.message)) {
      // Migration 0013 not applied yet: keep taking orders, the contact stays in the message.
      console.warn("[intents] migration 0013_intent_contact.sql manquante : contact gardé dans le message");
      delete row.contact_phone;
      delete row.contact_email;
      const contact = [input.contactPhone, input.contactEmail].filter(Boolean).join(" · ");
      if (contact) row.message = `[${contact}] ${row.message ?? ""}`.trim();
      ({ data, error } = await db().from("intents").insert(row).select("*").single());
    }
    if (error) fail("createIntent", error);
    const intent = toIntent(data as IntentRow);
    const unit = offer.kind === "RACHAT" ? "titres" : "FCFA";
    await this.logEvent({
      kind: "intent",
      intentId: intent.id,
      offerId: offer.id,
      html: `<b>${receivedLabel(intent.type)}</b> de ${intent.clientName} sur ${offer.title}${intent.amount ? ` · ${fmt(intent.amount)} ${unit}` : ""} · réf. ${intent.ref}`,
    });
    return intent;
  },
  async updateIntent(id, patch) {
    const row: Partial<IntentRow> = { updated_at: new Date().toISOString() };
    if (patch.state !== undefined) row.state = patch.state;
    if (patch.allocationPct !== undefined) row.allocation_pct = patch.allocationPct;
    if (patch.servedUnits !== undefined) row.served_units = patch.servedUnits;
    if (patch.executedPrice !== undefined) row.executed_price = patch.executedPrice;
    if (patch.message !== undefined) row.message = patch.message ?? null;
    if (patch.amount !== undefined) row.amount = patch.amount;
    if (patch.limitPrice !== undefined) row.limit_price = patch.limitPrice;
    if (patch.switchToOfferId !== undefined) row.switch_to_offer = patch.switchToOfferId;
    if (patch.switchFromIntentId !== undefined) row.switch_from_intent = patch.switchFromIntentId;
    if (patch.switchFloor !== undefined) row.switch_floor = patch.switchFloor;
    if (patch.switchBy !== undefined) row.switch_by = patch.switchBy;
    if (patch.counter !== undefined) row.counter = patch.counter ?? null;
    // La signature de l'ordre : « null » efface, et c'est voulu à la signature,
    // où le code consommé doit disparaître plutôt que rester rejouable.
    if (patch.pendingCodeHash !== undefined) row.pending_code_hash = patch.pendingCodeHash ?? null;
    if (patch.pendingCodeAt !== undefined) row.pending_code_at = patch.pendingCodeAt ?? null;
    if (patch.pendingCodeTries !== undefined) row.pending_code_tries = patch.pendingCodeTries ?? 0;
    if (patch.pendingCodeTo !== undefined) row.pending_code_to = patch.pendingCodeTo ?? null;
    if (patch.signedAt !== undefined) row.signed_at = patch.signedAt ?? null;
    if (patch.signedMethod !== undefined) row.signed_method = patch.signedMethod ?? null;
    if (patch.signedTo !== undefined) row.signed_to = patch.signedTo ?? null;
    if (patch.orderDocId !== undefined) row.order_doc_id = patch.orderDocId ?? null;
    if (patch.maxAmount !== undefined) row.max_amount = patch.maxAmount ?? null;
    if (patch.coveredAt !== undefined) row.covered_at = patch.coveredAt ?? null;
    if (patch.coveredAmount !== undefined) row.covered_amount = patch.coveredAmount ?? null;
    if (patch.valueOn !== undefined) row.value_on = patch.valueOn ?? null;
    const { data, error } = await db().from("intents").update(row).eq("id", id).select("*").single();
    if (error) fail("updateIntent", error);
    return toIntent(patch.state ? await poserLaDateDuPassage(id, patch.state, data as IntentRow) : (data as IntentRow));
  },
  async setIntentState(id, state, closedReason) {
    const { data, error } = await db()
      .from("intents")
      .update({ state, updated_at: new Date().toISOString(), ...(closedReason ? { closed_reason: closedReason } : {}) })
      .eq("id", id)
      .select("*")
      .single();
    if (error) fail("setIntentState", error);
    return toIntent(await poserLaDateDuPassage(id, state, data as IntentRow));
  },

  async listEvents(limit = 50) {
    const data = await jusqua<unknown>("listEvents", limit, (de, a) => db().from("events").select("*").order("at", { ascending: false }).order("id").range(de, a));
    return (data as EventRow[]).map(toEvent);
  },
  async listEventsOfIntents(intentIds) {
    if (!intentIds.length) return [];
    /* Par paquets : une clause « in » trop longue se fait refuser, et la
       file des ordres ouverts reste courte de toute façon. */
    const out: EventRow[] = [];
    for (let i = 0; i < intentIds.length; i += 50) {
      const paquet = intentIds.slice(i, i + 50);
      out.push(...(await parLots<EventRow>("listEventsOfIntents", (de, a) => db().from("events").select("*").in("intent_id", paquet).order("at", { ascending: false }).order("id").range(de, a))));
    }
    return out.map(toEvent);
  },
  async logEvent(e) {
    const { data, error } = await db()
      .from("events")
      .insert({ kind: e.kind, html: e.html, intent_id: e.intentId ?? null, offer_id: e.offerId ?? null })
      .select("*")
      .single();
    if (error) fail("logEvent", error);
    return toEvent(data as EventRow);
  },

  async listIntake() {
    const data = await parLots<unknown>("listIntake", (de, a) => db().from("intake_items").select("*").order("received_at", { ascending: false }).order("id").range(de, a));
    return (data as IntakeRow[]).map(toIntake);
  },
  async getIntake(id) {
    const { data, error } = await db().from("intake_items").select("*").eq("id", id).maybeSingle();
    if (error) fail("getIntake", error);
    return data ? toIntake(data as IntakeRow) : undefined;
  },
  async createIntake(item) {
    const { data, error } = await db().from("intake_items").insert(fromIntake(item)).select("*").single();
    if (error) fail("createIntake", error);
    return toIntake(data as IntakeRow);
  },
  async updateIntake(id, patch) {
    const { data, error } = await db().from("intake_items").update(fromIntake(patch)).eq("id", id).select("*").single();
    if (error) fail("updateIntake", error);
    return toIntake(data as IntakeRow);
  },
  async deleteIntake(id) {
    const { error } = await db().from("intake_items").delete().eq("id", id);
    if (error) fail("deleteIntake", error);
  },
  async upsertOffer(offer, opts = {}) {
    let row: OfferRow;
    if (opts.expectedVersion != null) {
      // Optimistic locking: the update only lands if nobody moved the version meanwhile.
      const { data, error } = await db().from("offers").update(fromOffer(offer)).eq("id", offer.id).eq("version", opts.expectedVersion).select("*").maybeSingle();
      if (error) fail("upsertOffer", error);
      if (!data) {
        const { data: cur } = await db().from("offers").select("version").eq("id", offer.id).maybeSingle();
        if (cur) throw new ConflictError("offer", offer.id, opts.expectedVersion, (cur as { version: number }).version);
        const ins = await db().from("offers").insert(fromOffer(offer)).select("*").single();
        if (ins.error) fail("upsertOffer", ins.error);
        row = ins.data as OfferRow;
      } else row = data as OfferRow;
    } else {
      const { data, error } = await db().from("offers").upsert(fromOffer(offer)).select("*").single();
      if (error) fail("upsertOffer", error);
      row = data as OfferRow;
    }
    const base = { offer_id: offer.id, version: offer.version, price_pct: offer.pricePct ?? null, precount_rate: offer.precountRate ?? null, commission_pct: offer.commissionPct, min_titles: offer.minTitles ?? null };
    const { error: vErr } = await db().from("offer_versions").upsert({ ...base, snapshot: offer, published_by_name: opts.by ?? null, note: opts.note ?? null }, { onConflict: "offer_id,version" });
    // Before migration 0019 the snapshot columns do not exist: keep the old shape.
    if (vErr) await db().from("offer_versions").upsert(base, { onConflict: "offer_id,version" });
    return toOffer(row);
  },
  async listOfferVersions(offerId) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listOfferVersions", (de, a) => db().from("offer_versions").select("offer_id, version, published_at, published_by_name, note, snapshot").eq("offer_id", offerId).order("version", { ascending: false }).order("id").range(de, a));
    } catch {
      // Avant la migration 0019 les colonnes d'instantané n'existent pas.
      return [];
    }
    return (data as { offer_id: string; version: number; published_at: string; published_by_name: string | null; note: string | null; snapshot: Offer | null }[]).map((r) => ({ offerId: r.offer_id, version: r.version, publishedAt: r.published_at, publishedBy: u(r.published_by_name), note: u(r.note), snapshot: u(r.snapshot) }));
  },
  /**
   * Une ligne d'audit, chaînée à la précédente.
   *
   * Lire l'empreinte puis insérer laisse une fenêtre : deux actions
   * simultanées lisent la même dernière ligne, écrivent le même `prev_hash`,
   * et la chaîne se rompt sans que personne ait touché à la base. L'index
   * unique de la migration 0040 refuse la seconde ; il ne reste qu'à relire
   * et recommencer, ce que fait cette boucle.
   *
   * L'empreinte reste calculée ici et non dans une fonction SQL : elle porte
   * sur `JSON.stringify`, dont l'ordre des clefs et l'échappement sont ceux
   * de JavaScript. Les refaire en plpgsql donnerait deux calculs à tenir
   * d'accord, et le jour où ils divergeraient la chaîne casserait vraiment.
   */
  async logAudit(e) {
    for (let essai = 0; ; essai++) {
      const { data: last } = await db().from("audit").select("hash").order("id", { ascending: false }).limit(1).maybeSingle();
      const prevHash = (last as { hash: string } | null)?.hash;
      const at = new Date().toISOString();
      const hash = createHash("sha256").update((prevHash ?? "") + JSON.stringify({ at, ...e })).digest("hex");
      const { data, error } = await db()
        .from("audit")
        .insert({ at, actor: e.actor, actor_id: e.actorId ?? null, action: e.action, entity: e.entity, entity_id: e.entityId, before: e.before ?? null, after: e.after ?? null, reason: e.reason ?? null, ip: e.ip ?? null, user_agent: e.userAgent ?? null, prev_hash: prevHash ?? null, hash })
        .select("id")
        .single();
      if (!error) return { id: String((data as { id: number }).id), at, ...e, prevHash, hash };
      // 23505 : quelqu'un a pris ce prédécesseur entre notre lecture et notre
      // écriture. On relit et on se remet à la suite.
      if (error.code !== "23505" || essai >= 4) fail("logAudit", error);
      await new Promise((r) => setTimeout(r, 20 * (essai + 1)));
    }
  },
  async listAudit(filter = {}) {
    const data = await jusqua<unknown>("listAudit", filter.limit ?? 100, (de, a) => {
      let q = db().from("audit").select("*").order("id", { ascending: false });
      if (filter.entity) q = q.eq("entity", filter.entity);
      if (filter.entityId) q = q.eq("entity_id", filter.entityId);
      if (filter.actorId) q = q.eq("actor_id", filter.actorId);
      if (filter.from) q = q.gte("at", filter.from);
      return q.range(de, a);
    }).catch(() => []);
    return (data as AuditRow[]).map(toAudit);
  },
  async logClientAction(e) {
    /* UN JOURNAL QUI CASSE UN GESTE EST PIRE QUE PAS DE JOURNAL. L'écriture
       ne remonte jamais : un client qui signe son mandat ne doit pas voir son
       geste échouer parce que la ligne de registre n'est pas passée. Le
       doublon d'une consultation (23505 sur la clef du jour) est le cas
       normal, pas une panne. */
    const { error } = await db()
      .from("client_actions")
      .insert({ user_id: e.userId, geste: e.geste, genre: e.genre, objet: e.objet ?? null, detail: e.detail ?? null, canal: e.canal ?? null, agissant: e.agissant ?? null, ip: e.ip ?? null, user_agent: e.userAgent ?? null, clef_du_jour: e.clefDuJour ?? null });
    if (error && error.code !== "23505") console.error("logClientAction", error.message);
  },
  async listClientActions(filter = {}) {
    /* UNE DEMANDE AU-DESSUS DU PLAFOND DOIT ÊTRE HONORÉE, et c'est elle qu'on
       faisait taire : le journal des gestes du desk et son export CSV
       demandent vingt mille lignes, et PostgREST en rendait mille sans le
       dire. Le registre d'activité d'un client — treize mois de détail — est
       une pièce qu'on lui remet ; en perdre la queue en silence n'est pas
       une approximation, c'est une pièce fausse. */
    const data = await jusqua<unknown>("listClientActions", filter.limit ?? 200, (de, a) => {
      let q = db().from("client_actions").select("*").order("at", { ascending: false });
      if (filter.userId) q = q.eq("user_id", filter.userId);
      if (filter.genre) q = q.eq("genre", filter.genre);
      if (filter.from) q = q.gte("at", `${filter.from}T00:00:00Z`);
      if (filter.to) q = q.lte("at", `${filter.to}T23:59:59Z`);
      return q.order("id").range(de, a);
    }).catch(() => []);
    return (data as ActionRow[]).map(toAction);
  },
  async purgerGestes(avant) {
    /* Un seul ordre : la fonction compte ce qu elle supprime, de sorte qu un
       arret au milieu ne laisse ni compteur double ni geste perdu. */
    const { data, error } = await db().rpc("purger_gestes", { avant: avant.toISOString() });
    if (error) {
      console.error("purgerGestes", error.message);
      return 0;
    }
    return Number(data ?? 0);
  },
  async listPushSubscriptions(userIds) {
    let data: PushRow[];
    try {
      data = await parLots<PushRow>("listPushSubscriptions", (de, a) => {
        let q = db().from("push_subscriptions").select("*").order("id");
        if (userIds) q = q.in("user_id", userIds);
        return q.range(de, a);
      });
    } catch {
      return [];
    }
    return (data as PushRow[]).map((r) => ({ id: r.id, userId: r.user_id, endpoint: r.endpoint, keys: r.keys, userAgent: u(r.user_agent), createdAt: r.created_at, failures: r.failures }));
  },
  async savePushSubscription(s) {
    const { error } = await db().from("push_subscriptions").upsert({ user_id: s.userId, endpoint: s.endpoint, keys: s.keys, user_agent: s.userAgent ?? null, failures: 0 }, { onConflict: "endpoint" });
    if (error) fail("savePushSubscription", error);
  },
  async removePushSubscription(endpoint) {
    await db().from("push_subscriptions").delete().eq("endpoint", endpoint);
  },
  async markPushFailure(endpoint, gone) {
    if (gone) {
      await db().from("push_subscriptions").delete().eq("endpoint", endpoint);
      return;
    }
    const { data } = await db().from("push_subscriptions").select("failures").eq("endpoint", endpoint).maybeSingle();
    const n = ((data as { failures: number } | null)?.failures ?? 0) + 1;
    if (n >= 5) await db().from("push_subscriptions").delete().eq("endpoint", endpoint);
    else await db().from("push_subscriptions").update({ failures: n }).eq("endpoint", endpoint);
  },
  async listApprovals(open = true) {
    let data: ApprovalRow[];
    try {
      const lot = (de: number, a: number) => {
        const q = db().from("approvals").select("*").order("requested_at", { ascending: false });
        return (open ? q.is("decided_at", null) : q.not("decided_at", "is", null)).range(de, a);
      };
      // Les demandes tranchées gardent leur plafond de cent : c'est un choix de
      // liste, pas le plafond muet de PostgREST. Les ouvertes, elles, passent
      // toutes, parce qu'une demande en attente invisible ne se tranche jamais.
      data = open ? await parLots<ApprovalRow>("listApprovals", lot) : await jusqua<ApprovalRow>("listApprovals", 100, lot);
    } catch {
      return [];
    }
    return (data as ApprovalRow[]).map(toApproval);
  },
  async createApproval(a) {
    const { data, error } = await db().from("approvals").insert({ kind: a.kind, entity_id: a.entityId, title: a.title, payload: a.payload, reason: a.reason, requested_by: a.requestedBy }).select("*").single();
    if (error) fail("createApproval", error);
    return toApproval(data as ApprovalRow);
  },
  async decideApproval(id, decision, by, note) {
    const { data, error } = await db().from("approvals").update({ decision, decided_by: by, decided_at: new Date().toISOString(), note: note ?? null }).eq("id", id).select("*").single();
    if (error) fail("decideApproval", error);
    return toApproval(data as ApprovalRow);
  },

  async listDocuments() {
    const data = await parLots<unknown>("listDocuments", (de, a) => db().from("documents").select("*").order("created_at", { ascending: false }).order("id").range(de, a));
    return (data as DocRow[]).map(toDoc);
  },
  async getDocument(id) {
    const { data, error } = await db().from("documents").select("*").eq("id", id).maybeSingle();
    if (error) fail("getDocument", error);
    return data ? toDoc(data as DocRow) : undefined;
  },
  async createDocument(doc) {
    const { data, error } = await db().from("documents").insert(fromDoc(doc)).select("*").single();
    if (error) fail("createDocument", error);
    return toDoc(data as DocRow);
  },
  async updateDocument(id, patch) {
    const { data, error } = await db().from("documents").update(fromDoc(patch)).eq("id", id).select("*").single();
    if (error) fail("updateDocument", error);
    return toDoc(data as DocRow);
  },

  async listContacts() {
    const data = await parLots<ProfileRow>("listContacts", (de, a) => db().from("profiles").select(PROFILE_COLS).eq("role", "client").order("id").range(de, a));
    return data.map(toContact);
  },
  async getContact(id) {
    const { data, error } = await db().from("profiles").select(PROFILE_COLS).eq("id", id).maybeSingle();
    if (error) fail("getContact", error);
    return data ? toContact(data as ProfileRow) : undefined;
  },
  async tailleDuStockage() {
    /* storage.objects n est pas exposé par PostgREST : une fonction en
       security definer rend les agrégats, et rien d autre. */
    const { data, error } = await db().rpc("taille_du_stockage");
    if (error || !data || !data[0]) return undefined;
    const r = data[0] as { octets: number; fichiers: number; octets_par_jour: number };
    return { octets: Number(r.octets), fichiers: Number(r.fichiers), octetsParJour: Number(r.octets_par_jour) };
  },
  async objetsDuSchema() {
    /* Les catalogues ne sont pas exposés par PostgREST : même chemin que pour
       le stockage, une fonction en security definer qui ne rend que des NOMS.

       UNE SEULE LIGNE, QUATRE TABLEAUX — et c'est une correction du 27 octobre
       2026 au soir. La fonction rendait jusque-là UNE LIGNE PAR OBJET ; la base
       en porte 1 307, PostgREST s'arrête à mille, et le point « Schéma » a
       annoncé 228 objets manquants dont aucun ne manquait. Une lecture tronquée
       ressemble à une lecture complète : la forme de la réponse est donc ce qui
       nous protège, pas la vigilance de celui qui la lit.

       UNE ERREUR REND « undefined » ET NON DES TABLEAUX VIDES, et la nuance
       porte tout le point : la fonction peut manquer — c'est le cas sur une
       base où la migration 0120 n'est pas passée, ce qui est exactement la
       situation que ce contrôle existe pour voir. Des tableaux vides diraient
       « tout manque » ; « undefined » dit « je n'ai pas pu regarder », et la
       page le distingue.

       UNE BASE SANS AUCUNE TABLE N'EST PAS UNE BASE, c'est une lecture qui a
       échoué sans le dire — un droit retiré, une réponse vide. On se tait
       plutôt que d'annoncer que tout manque. */
    const { data, error } = await db().rpc("schema_vu");
    if (error) return undefined;
    const r = (Array.isArray(data) ? data[0] : data) as { tables?: string[]; colonnes?: string[]; index?: string[]; valeurs?: string[] } | undefined;
    if (!r?.tables?.length) return undefined;
    return { tables: r.tables, colonnes: r.colonnes ?? [], index: r.index ?? [], valeurs: r.valeurs ?? [] };
  },
  async setMesure(userId, m) {
    const { error } = await db()
      .from("profiles")
      .update({ mesure: m.mesure, mesure_motif: m.motif ?? null, mesure_par: m.par ?? null, mesure_le: m.le ?? null, mesure_jusqu_au: m.jusquAu ?? null })
      .eq("id", userId);
    if (error) fail("setMesure", error);
  },
  /* ---------------- Accès nommés ---------------- */
  async listAccesDuCompte(compteUserId) {
    const data = await parLots<Record<string, unknown>>("listAccesDuCompte", (de, a) => db().from("acces_compte").select("*").eq("compte_user_id", compteUserId).order("accorde_le", { ascending: false }).order("id").range(de, a));
    return (data ?? []).map(acces);
  },
  async accesParCanal(canalValeur) {
    const { data, error } = await db().from("acces_compte").select("*").eq("canal_valeur", canalValeur).is("revoque_le", null).maybeSingle();
    if (error) fail("accesParCanal", error);
    return data ? acces(data) : undefined;
  },
  async accesDeLaPersonne(personneUserId) {
    /* PAS DE FILTRE SUR LES VIVANTS : le retrait doit se dire. Même lecture,
       et la session décide ensuite. L index unique ne porte que sur les
       vivants, donc on prend le plus récent. */
    const { data, error } = await db().from("acces_compte").select("*").eq("personne_user_id", personneUserId).order("accorde_le", { ascending: false }).limit(1).maybeSingle();
    if (error) fail("accesDeLaPersonne", error);
    return data ? acces(data) : undefined;
  },
  async accorderAcces(a) {
    const { data, error } = await db()
      .from("acces_compte")
      .insert({ compte_user_id: a.compteUserId, nom: a.nom, role: a.role, canal: a.canal, canal_valeur: a.canalValeur, plafond_par_ordre: a.plafondParOrdre ?? null, accorde_par: a.accordePar })
      .select("*")
      .single();
    if (error) fail("accorderAcces", error);
    return acces(data);
  },
  async lierAcces(id, personneUserId) {
    const { error } = await db().from("acces_compte").update({ personne_user_id: personneUserId, premiere_connexion_le: new Date().toISOString() }).eq("id", id);
    if (error) fail("lierAcces", error);
  },
  async fixerPlafondAcces(id, plafond) {
    const { error } = await db().from("acces_compte").update({ plafond_par_ordre: plafond ?? null }).eq("id", id);
    if (error) fail("fixerPlafondAcces", error);
  },
  async revoquerAcces(id, par, motif, cause) {
    const { error } = await db().from("acces_compte").update({ revoque_le: new Date().toISOString(), revoque_par: par, revoque_motif: motif, revoque_cause: cause ?? null }).eq("id", id);
    if (error) fail("revoquerAcces", error);
  },
  async setContactOptIn(id, optIn) {
    const { error } = await db().from("profiles").update({ whatsapp_opt_in: optIn, whatsapp_opt_in_at: optIn ? new Date().toISOString() : null }).eq("id", id);
    if (error) fail("setContactOptIn", error);
  },
  async setEmailOptIn(id, optIn) {
    const { error } = await db().from("profiles").update({ email_opt_in: optIn, email_opt_in_at: optIn ? new Date().toISOString() : null }).eq("id", id);
    if (error) fail("setContactOptIn", error);
  },
  async listStaff() {
    const data = await parLots<StaffRow>("listStaff", (de, a) => db().from("profiles").select(STAFF_COLS).in("role", ["desk", "responsable"]).order("display_name").order("id").range(de, a));
    return data.map(toStaff);
  },
  async findProfileByEmail(email) {
    const { data, error } = await db().from("profiles").select(STAFF_COLS).ilike("email", email).maybeSingle();
    if (error) fail("findProfileByEmail", error);
    if (data) return toStaff(data as StaffRow);
    // The profile row is filled from auth.users on first login; look there for someone who never signed in.
    const { data: users } = await db().auth.admin.listUsers({ perPage: 1000 });
    const hit = users?.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
    return hit ? { id: hit.id, name: hit.email ?? hit.id, email: hit.email ?? undefined, role: "desk" } : undefined;
  },
  async setProfileName(userId, name) {
    const { error } = await db().from("profiles").update({ name }).eq("id", userId);
    if (error) fail("setProfileName", error);
  },
  async setRole(userId, role, by) {
    const { error } = await db().from("profiles").upsert({ id: userId, role, role_set_by: by, role_set_at: new Date().toISOString() }, { onConflict: "id" });
    if (error) fail("setRole", error);
  },
  async findAdvisor(userId) {
    const { data, error } = await db().from("profiles").select("advisor_id").eq("id", userId).maybeSingle();
    if (error) fail("findAdvisor", error);
    const id = (data as { advisor_id: string | null } | null)?.advisor_id;
    if (!id) return undefined;
    // LE RÔLE EST VÉRIFIÉ ICI, pas seulement à l'affectation : un profil peut
    // perdre son accès au desk sans que les clients qu'il suivait bougent, et
    // un ancien membre ne doit pas rester affiché comme conseiller.
    const { data: a, error: e } = await db().from("profiles").select(STAFF_COLS).eq("id", id).in("role", ["desk", "responsable"]).maybeSingle();
    if (e) fail("findAdvisor", e);
    return a ? toStaff(a as StaffRow) : undefined;
  },
  async setAdvisor(userId, advisorId) {
    const { error } = await db().from("profiles").update({ advisor_id: advisorId ?? null }).eq("id", userId);
    if (error) fail("setAdvisor", error);
  },
  async markMfaEnrolled(userId) {
    const { error } = await db().from("profiles").update({ mfa_enrolled_at: new Date().toISOString() }).eq("id", userId);
    if (error) fail("markMfaEnrolled", error);
  },
  async listReference(kind) {
    let data: RefRow[];
    try {
      data = await parLots<RefRow>("listReference", (de, a) => db().from("reference").select("*").eq("kind", kind).order("key").order("kind").range(de, a));
    } catch (e) {
      if (/reference/.test((e as Error).message)) return []; // migration 0016 not applied yet
      throw e;
    }
    return data.map(toReferenceRow);
  },
  async saveReferenceDraft(kind, key, draft, by) {
    const { data: existing } = await db().from("reference").select("key").eq("kind", kind).eq("key", key).maybeSingle();
    const patch = { draft, draft_by: by, draft_at: new Date().toISOString() };
    const { error } = existing ? await db().from("reference").update(patch).eq("kind", kind).eq("key", key) : await db().from("reference").insert({ kind, key, data: null, updated_by: by, ...patch });
    if (error) fail("saveReferenceDraft", error);
  },
  async publishReference(kind, keys) {
    const data = await parLots<RefRow>("publishReference", (de, a) => {
      let q = db().from("reference").select("*").eq("kind", kind).not("draft", "is", null).order("key");
      if (keys) q = q.in("key", keys);
      return q.order("kind").range(de, a);
    });
    const done: string[] = [];
    for (const r of data) {
      const d = r.draft as ReferenceDraft;
      const res = d.op === "reset" ? await db().from("reference").delete().eq("kind", kind).eq("key", r.key) : await db().from("reference").update({ data: d.data, updated_at: new Date().toISOString(), updated_by: r.draft_by, draft: null, draft_by: null, draft_at: null }).eq("kind", kind).eq("key", r.key);
      if (res.error) fail("publishReference", res.error);
      done.push(r.key);
    }
    return done;
  },
  async discardReference(kind, keys) {
    const data = await parLots<RefRow>("discardReference", (de, a) => {
      let q = db().from("reference").select("*").eq("kind", kind).not("draft", "is", null).order("key");
      if (keys) q = q.in("key", keys);
      return q.order("kind").range(de, a);
    });
    const done: string[] = [];
    for (const r of data) {
      const res = r.data == null ? await db().from("reference").delete().eq("kind", kind).eq("key", r.key) : await db().from("reference").update({ draft: null, draft_by: null, draft_at: null }).eq("kind", kind).eq("key", r.key);
      if (res.error) fail("discardReference", res.error);
      done.push(r.key);
    }
    return done;
  },
  async upsertReference(kind, key, data, by) {
    const { error } = await db().from("reference").upsert({ kind, key, data, updated_at: new Date().toISOString(), updated_by: by ?? null }, { onConflict: "kind,key" });
    if (error) fail("upsertReference", error);
  },
  async deleteReference(kind, key) {
    const { error } = await db().from("reference").delete().eq("kind", kind).eq("key", key);
    if (error) fail("deleteReference", error);
  },
  async listPrive(kind) {
    let data: RefRow[];
    try {
      data = await parLots<RefRow>("listPrive", (de, a) => db().from("desk_prive").select("*").eq("kind", kind).order("key").order("kind").range(de, a));
    } catch (e) {
      if (/desk_prive/.test((e as Error).message)) return []; // migration 0130 pas encore appliquée
      throw e;
    }
    return data.map(toReferenceRow);
  },
  async upsertPrive(kind, key, data, by) {
    const { error } = await db().from("desk_prive").upsert({ kind, key, data, updated_at: new Date().toISOString(), updated_by: by ?? null }, { onConflict: "kind,key" });
    if (error) fail("upsertPrive", error);
  },
  // Le journal des espèces : la table est immuable, il n'y a donc ni mise à jour ni suppression.
  async listStandingOrders(userId) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listStandingOrders", (de, fin) => {
        let q = db().from("standing_orders").select("*").order("created_at", { ascending: false });
        if (userId) q = q.eq("user_id", userId);
        return q.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0043 pas encore appliquée : aucune épargne programmée plutôt qu'une page en erreur.
      if (/standing_orders/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as StandingRow[]).map(toStanding);
  },
  async createStandingOrder(input) {
    const row = {
      ref: makeStandingRef(),
      user_id: input.userId,
      client_name: input.clientName,
      client_segment: input.clientSegment,
      offer_id: input.offerId,
      amount: input.amount,
      source: input.source ?? "virement",
      /* La colonne n'est écrite que si elle dit autre chose que son défaut : une base où la migration 0128 n'est pas encore passée continue de créer ses épargnes par virement. */
      ...(input.reglement === "prelevement" ? { reglement: "prelevement" } : {}),
      min_amount: input.minAmount ?? 0,
      day_of_month: input.dayOfMonth,
      starts_on: input.startsOn,
      ends_on: input.endsOn ?? null,
      on_blocked: input.onBlocked,
      channel: input.channel,
      contact_phone: input.contactPhone ?? null,
      contact_email: input.contactEmail ?? null,
      splits: input.splits?.length ? input.splits : null,
      supersedes: input.supersedes ?? null,
    };
    const { data, error } = await db().from("standing_orders").insert(row).select("*").single();
    if (error) fail("createStandingOrder", error);
    return toStanding(data);
  },
  async updateStandingOrder(id, patch) {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.state !== undefined) row.state = patch.state;
    if (patch.lastRunOn !== undefined) row.last_run_on = patch.lastRunOn;
    if (patch.stopReason !== undefined) row.stop_reason = patch.stopReason;
    if (patch.endsOn !== undefined) row.ends_on = patch.endsOn;
    const { data, error } = await db().from("standing_orders").update(row).eq("id", id).select("*").single();
    if (error) fail("updateStandingOrder", error);
    return toStanding(data);
  },
  async remplacerStandingOrder(id, input) {
    /* L'ordre compte : l'ancienne d'abord. Si la création échouait après, le
       client n'aurait plus d'instruction active, ce qui se voit et se répare ;
       l'inverse en laisserait deux, et le robot prélèverait deux fois. */
    const { error } = await db().from("standing_orders").update({ state: "remplacee", stop_reason: "remplacée par une nouvelle version", updated_at: new Date().toISOString() }).eq("id", id).eq("state", "active");
    if (error) fail("remplacerStandingOrder", error);
    return this.createStandingOrder({ ...input, supersedes: id });
  },
  async listMandats(userId) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listMandats", (de, fin) => {
        let q = db().from("direct_debit_mandates").select("*").order("created_at", { ascending: false });
        if (userId) q = q.eq("user_id", userId);
        return q.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0074 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/direct_debit_mandates/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as MandatRow[]).map(toMandat);
  },
  async createMandat(input) {
    const row = {
      ref: makeMandatRef(),
      user_id: input.userId,
      objet: input.objet,
      standing_id: input.standingId ?? null,
      bank_name: input.bankName,
      bank_account: input.bankAccount,
      account_holder: input.accountHolder,
      day_of_month: input.dayOfMonth ?? null,
      amount: input.amount,
      ...(input.copieRequise ? { copy_required: true } : {}),
    };
    const { data, error } = await db().from("direct_debit_mandates").insert(row).select("*").single();
    if (error) fail("createMandat", error);
    return toMandat(data as MandatRow);
  },
  async updateMandat(id, patch) {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.state !== undefined) row.state = patch.state;
    if (patch.signedAt !== undefined) row.signed_at = patch.signedAt ?? null;
    if (patch.signedMethod !== undefined) row.signed_method = patch.signedMethod ?? null;
    if (patch.signedTo !== undefined) row.signed_to = patch.signedTo ?? null;
    if (patch.docId !== undefined) row.doc_id = patch.docId ?? null;
    if (patch.pendingCodeHash !== undefined) row.pending_code_hash = patch.pendingCodeHash ?? null;
    if (patch.pendingCodeAt !== undefined) row.pending_code_at = patch.pendingCodeAt ?? null;
    if (patch.pendingCodeTries !== undefined) row.pending_code_tries = patch.pendingCodeTries ?? 0;
    if (patch.pendingCodeTo !== undefined) row.pending_code_to = patch.pendingCodeTo ?? null;
    if (patch.revokedAt !== undefined) row.revoked_at = patch.revokedAt ?? null;
    if (patch.revokedReason !== undefined) row.revoked_reason = patch.revokedReason ?? null;
    if (patch.rejects !== undefined) row.rejects = patch.rejects ?? 0;
    if (patch.copieKey !== undefined) row.copy_key = patch.copieKey ?? null;
    if (patch.copieNom !== undefined) row.copy_name = patch.copieNom ?? null;
    if (patch.copieType !== undefined) row.copy_type = patch.copieType ?? null;
    if (patch.copieRecueLe !== undefined) row.copy_received_at = patch.copieRecueLe ?? null;
    if (patch.verifieLe !== undefined) row.verified_at = patch.verifieLe ?? null;
    if (patch.verifiePar !== undefined) row.verified_by = patch.verifiePar ?? null;
    if (patch.refusMotif !== undefined) row.refusal_reason = patch.refusMotif ?? null;
    if (patch.refusLe !== undefined) row.refused_at = patch.refusLe ?? null;
    if (patch.relanceLe !== undefined) row.reminded_at = patch.relanceLe ?? null;
    const { data, error } = await db().from("direct_debit_mandates").update(row).eq("id", id).select("*").single();
    if (error) fail("updateMandat", error);
    return toMandat(data as MandatRow);
  },
  async listVirements(q) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listVirements", (de, fin) => {
        let sel = db().from("incoming_transfers").select("*").order("at", { ascending: false }).order("created_at", { ascending: false });
        if (q?.state) sel = sel.eq("state", q.state);
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        return sel.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0075 pas encore appliquée : une file vide vaut mieux qu'une page en erreur.
      if (/incoming_transfers/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as VirementRow[]).map(toVirement);
  },
  async addVirement(input) {
    const row = {
      fingerprint: input.fingerprint,
      at: input.at.slice(0, 10),
      amount: input.amount,
      payer: input.payer,
      motif: input.motif ?? null,
      bank_ref: input.bankRef ?? null,
      user_id: input.userId ?? null,
      note: input.note ?? null,
      read_by: input.readBy ?? null,
    };
    const { data, error } = await db().from("incoming_transfers").insert(row).select("*").single();
    if (error) fail("addVirement", error);
    return toVirement(data as VirementRow);
  },
  async listRemises(limit = 60) {
    let data: unknown[];
    try {
      data = await jusqua<unknown>("listRemises", limit, (de, a) => db().from("debit_batches").select("*").order("due_on", { ascending: false }).order("id").range(de, a));
    } catch (e) {
      // Migration 0076 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/debit_batches/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as RemiseRow[]).map(toRemise);
  },
  async creerRemise(p) {
    const { data, error } = await db().from("debit_batches").insert({ ref: p.ref, due_on: p.dueOn, created_by: p.createdBy ?? null }).select("*").single();
    if (error) fail("creerRemise", error);
    return toRemise(data as RemiseRow);
  },
  async remettreRemise(id, p) {
    /* `eq("state", "preparee")` est le garde : deux onglets ouverts sur la même
       échéance ne remettent pas deux fois le même fichier. */
    const { data, error } = await db().from("debit_batches").update({ state: "remise", handed_at: new Date().toISOString(), handed_by: p.handedBy }).eq("id", id).eq("state", "preparee").select("*").single();
    if (error) fail("remettreRemise", error);
    return toRemise(data as RemiseRow);
  },
  async listTirages(q) {
    let data: TirageRow[];
    try {
      data = await parLots<TirageRow>("listTirages", (de, a) => {
        let sel = db().from("debit_draws").select("*").order("due_on", { ascending: false }).order("created_at", { ascending: true });
        if (q?.dueOn) sel = sel.eq("due_on", q.dueOn);
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        if (q?.state) sel = sel.eq("state", q.state);
        if (q?.batchId) sel = sel.eq("batch_id", q.batchId);
        return sel.order("id").range(de, a);
      });
    } catch (e) {
      if (/debit_draws/.test((e as Error).message)) return [];
      throw e;
    }
    return data.map(toTirage);
  },
  async creerTirage(input) {
    const row = { ref: makeTirageRef(), mandate_id: input.mandatId, user_id: input.userId, due_on: input.dueOn, amount: input.amount };
    const { data, error } = await db().from("debit_draws").insert(row).select("*").single();
    if (error) fail("creerTirage", error);
    return toTirage(data as TirageRow);
  },
  async updateTirage(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.state !== undefined) row.state = patch.state;
    if (patch.remiseId !== undefined) row.batch_id = patch.remiseId ?? null;
    if (patch.announcedAt !== undefined) row.announced_at = patch.announcedAt ?? null;
    if (patch.noticeSent !== undefined) row.notice_sent = patch.noticeSent;
    if (patch.noticeError !== undefined) row.notice_error = patch.noticeError ?? null;
    if (patch.handedAt !== undefined) row.handed_at = patch.handedAt ?? null;
    if (patch.settledAt !== undefined) row.settled_at = patch.settledAt ?? null;
    if (patch.rejectCode !== undefined) row.reject_code = patch.rejectCode ?? null;
    if (patch.rejectNote !== undefined) row.reject_note = patch.rejectNote ?? null;
    if (patch.cashEntry !== undefined) row.cash_entry = patch.cashEntry ?? null;
    const { data, error } = await db().from("debit_draws").update(row).eq("id", id).select("*").single();
    if (error) fail("updateTirage", error);
    return toTirage(data as TirageRow);
  },
  async closeVirement(id, p) {
    const row: Record<string, unknown> = { state: p.state, closed_at: new Date().toISOString(), closed_by: p.closedBy };
    if (p.userId !== undefined) row.user_id = p.userId;
    if (p.cashEntry !== undefined) row.cash_entry = p.cashEntry;
    if (p.closedReason !== undefined) row.closed_reason = p.closedReason ?? null;
    if (p.note !== undefined) row.note = p.note ?? null;
    /* `eq("state", "recu")` est le garde : deux onglets ouverts sur la même
       file, ou un double clic, ne doivent pas rattacher deux fois le même
       crédit. La seconde écriture ne trouve alors aucune ligne et échoue, ce
       qui est le comportement voulu. */
    const { data, error } = await db().from("incoming_transfers").update(row).eq("id", id).eq("state", "recu").select("*").single();
    if (error) fail("closeVirement", error);
    return toVirement(data as VirementRow);
  },
  async listVersementsMM(q) {
    let sel = db().from("mobile_money_payments").select("*").order("created_at", { ascending: false });
    if (q?.userId) sel = sel.eq("user_id", q.userId);
    if (q?.state) sel = sel.eq("state", q.state);
    const { data, error } = await sel.limit(500);
    if (error) {
      // Migration 0138 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/mobile_money_payments/.test(error.message)) return [];
      fail("listVersementsMM", error);
    }
    return (data as VersementMMRow[]).map(toVersementMM);
  },
  async getVersementMM(id) {
    const { data, error } = await db().from("mobile_money_payments").select("*").eq("id", id).maybeSingle();
    if (error) fail("getVersementMM", error);
    return data ? toVersementMM(data as VersementMMRow) : undefined;
  },
  async findVersementMM(q) {
    if (!q.idempotencyKey && !q.providerRef) return undefined;
    let sel = db().from("mobile_money_payments").select("*");
    sel = q.idempotencyKey ? sel.eq("idempotency_key", q.idempotencyKey) : sel.eq("provider_ref", q.providerRef!);
    const { data, error } = await sel.limit(1).maybeSingle();
    if (error) fail("findVersementMM", error);
    return data ? toVersementMM(data as VersementMMRow) : undefined;
  },
  async addVersementMM(input) {
    const row = { user_id: input.userId, country: input.pays, operator: input.operator, msisdn: input.msisdn, amount: input.amount, fee: input.fee, idempotency_key: input.idempotencyKey };
    const { data, error } = await db().from("mobile_money_payments").insert(row).select("*").single();
    if (error) fail("addVersementMM", error);
    return toVersementMM(data as VersementMMRow);
  },
  async transiterVersementMM(id, de, vers) {
    const row: Record<string, unknown> = { state: vers.state, settled_at: new Date().toISOString() };
    if (vers.reason !== undefined) row.reason = vers.reason;
    if (vers.providerRef !== undefined) row.provider_ref = vers.providerRef;
    /* `eq("state", de)` est le garde : un avis rejoué ou deux avis simultanés ne règlent qu'une fois. */
    const { data, error } = await db().from("mobile_money_payments").update(row).eq("id", id).eq("state", de).select("*").maybeSingle();
    if (error) fail("transiterVersementMM", error);
    return data ? toVersementMM(data as VersementMMRow) : undefined;
  },
  async reclamerLeCreditMM(id, avant) {
    /* Une seule écriture conditionnelle décide qui crédite : réglée, sans mouvement, et sans prise plus récente que `avant`. */
    const { data, error } = await db()
      .from("mobile_money_payments")
      .update({ credit_claimed_at: new Date().toISOString() })
      .eq("id", id)
      .eq("state", "regle")
      .is("cash_entry", null)
      .or(`credit_claimed_at.is.null,credit_claimed_at.lt.${avant}`)
      .select("id")
      .maybeSingle();
    if (error) fail("reclamerLeCreditMM", error);
    return !!data;
  },
  async completerVersementMM(id, p) {
    const row: Record<string, unknown> = {};
    if (p.providerRef !== undefined) row.provider_ref = p.providerRef;
    if (p.cashEntry !== undefined) row.cash_entry = p.cashEntry;
    const { data, error } = await db().from("mobile_money_payments").update(row).eq("id", id).select("*").single();
    if (error) fail("completerVersementMM", error);
    return toVersementMM(data as VersementMMRow);
  },
  async listCash(userId) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listCash", (de, a) => db().from("client_cash").select("*").eq("user_id", userId).order("at", { ascending: true }).order("id").range(de, a));
    } catch (e) {
      // Migration 0041 pas encore appliquée : un journal vide vaut mieux qu'une page en erreur.
      if (/client_cash/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as CashRow[]).map(toCash);
  },
  async addCash(entry) {
    const row = {
      user_id: entry.userId,
      amount: entry.amount,
      kind: entry.kind,
      label: entry.label,
      intent_id: entry.intentId ?? null,
      due_by: entry.dueBy ?? null,
      /* L'unicité est en base : deux clics sur le même bouton ne créditent pas
         deux fois, et deux avis du même trimestre ne prélèvent pas deux fois. */
      flow_key: entry.flowKey ?? null,
      fee_period: entry.feePeriod ?? null,
      evidence: entry.evidence ?? null,
      expected: entry.expected ?? null,
      created_by: entry.createdBy ?? null,
      ...(entry.at ? { at: entry.at } : {}),
    };
    const { data, error } = await db().from("client_cash").insert(row).select("*").single();
    if (error) fail("addCash", error);
    return toCash(data);
  },

  async listTours(limit = 200) {
    let data: unknown[];
    try {
      data = await jusqua<unknown>("listTours", limit, (de, a) => db().from("cron_runs").select("*").order("started_at", { ascending: false }).order("id").range(de, a));
    } catch (e) {
      // Migration 0065 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/cron_runs/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as { robot: Awaited<ReturnType<Repository["listTours"]>>[number]["robot"]; par: Awaited<ReturnType<Repository["listTours"]>>[number]["par"] | null; started_at: string; finished_at: string | null; ok: boolean | null; detail: string | null; error: string | null }[]).map((r) => ({ robot: r.robot, par: r.par ?? undefined, startedAt: r.started_at, finishedAt: r.finished_at ?? undefined, ok: r.ok ?? undefined, detail: r.detail ?? undefined, error: r.error ?? undefined }));
  },
  async ouvrirTour(robot, par) {
    const { data, error } = await db().from("cron_runs").insert({ robot, par: par ?? null }).select("id").single();
    if (error) fail("ouvrirTour", error);
    return { id: data.id };
  },
  async fermerTour(id, p) {
    /* Le détail est ce que le robot a rendu, tel quel : les compteurs d'un tour
       se lisent mieux bruts qu'interprétés par l'enveloppe. */
    const { error } = await db()
      .from("cron_runs")
      .update({ finished_at: new Date().toISOString(), ok: p.ok, detail: p.detail === undefined ? null : p.detail, error: p.error ?? null })
      .eq("id", id);
    if (error) fail("fermerTour", error);
  },

  async listPreavis(q) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listPreavis", (de, fin) => {
        let sel = db().from("standing_runs").select("*").order("due_on", { ascending: true });
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        if (q?.standingId) sel = sel.eq("standing_id", q.standingId);
        if (q?.state) sel = sel.eq("state", q.state);
        return sel.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0063 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/standing_runs/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as PreavisRow[]).map(toPreavis);
  },
  async annoncerPreavis(p) {
    const { data, error } = await db().from("standing_runs").insert({ standing_id: p.standingId, user_id: p.userId, due_on: p.dueOn, amount: p.amount }).select("*").single();
    if (error) fail("annoncerPreavis", error);
    return toPreavis(data);
  },
  async listRelances(q) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listRelances", (de, fin) => {
        let sel = db().from("relances").select("*").order("ouvert_le", { ascending: true });
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        if (q?.state) sel = sel.eq("state", q.state);
        return sel.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0111 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/relances/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as RelanceRow[]).map(toRelance);
  },
  async ouvrirRelance(r) {
    /* UN SECOND CONSTAT NE REMET RIEN À ZÉRO, et c'est tout le point du
       « ignoreDuplicates ». Le robot repasse tous les jours sur le même
       bulletin non signé : une insertion qui écraserait la ligne ferait
       repartir le compteur chaque matin, donc relancerait sans fin. */
    const { error } = await db()
      .from("relances")
      .upsert({ user_id: r.userId, sujet: r.sujet, cle: r.cle, ouvert_le: r.ouvertLe }, { onConflict: "user_id,sujet,cle", ignoreDuplicates: true });
    if (error) fail("ouvrirRelance", error);
    const { data, error: e2 } = await db().from("relances").select("*").eq("user_id", r.userId).eq("sujet", r.sujet).eq("cle", r.cle).single();
    if (e2) fail("ouvrirRelance", e2);
    return toRelance(data);
  },
  async majRelance(id, p) {
    const row: Record<string, unknown> = {};
    if (p.state !== undefined) {
      row.state = p.state;
      if (p.state !== "en_cours") row.clos_le = new Date().toISOString();
    }
    if (p.envois !== undefined) row.envois = p.envois;
    if (p.dernierOn !== undefined) row.dernier_on = p.dernierOn;
    if (p.motif !== undefined) row.motif = p.motif ?? null;
    const { data, error } = await db().from("relances").update(row).eq("id", id).select("*").single();
    if (error) fail("majRelance", error);
    return toRelance(data);
  },

  async cloturerPreavis(id, p) {
    const row: Record<string, unknown> = {};
    if (p.state) {
      row.state = p.state;
      row.closed_at = new Date().toISOString();
    }
    if (p.noticeSent !== undefined) row.notice_sent = p.noticeSent;
    if (p.noticeError !== undefined) row.notice_error = p.noticeError ?? null;
    if (p.stopReason !== undefined) row.stop_reason = p.stopReason ?? null;
    if (p.intentId !== undefined) row.intent_id = p.intentId ?? null;
    if (p.intents !== undefined) row.intents = p.intents ?? null;
    if (p.paidAmount !== undefined) row.paid_amount = p.paidAmount ?? null;
    /* Une occurrence qui change d'état ne se ferme que si elle est encore
       annoncée : deux tours du robot, ou un arrêt qui croise une exécution, ne
       doivent pas se marcher dessus. Le simple accusé d'envoi du préavis, lui,
       n'est pas un changement d'état et passe toujours. */
    let q = db().from("standing_runs").update(row).eq("id", id);
    if (p.state) q = q.eq("state", "annoncee");
    const { data, error } = await q.select("*").single();
    if (error) fail("cloturerPreavis", error);
    return toPreavis(data);
  },

  async listTemoignages(q) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listTemoignages", (de, fin) => {
        let sel = db().from("flow_reports").select("*").order("at", { ascending: false });
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        return sel.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0062 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/flow_reports/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as TemoinRow[]).map(toTemoin);
  },
  async direLeFlux(t) {
    /* Une déclaration se remplace, là où un mouvement ne se corrige pas : c'est
       un témoignage sur le monde, et quelqu'un qui relit son relevé doit pouvoir
       se reprendre. L'index d'unicité porte le remplacement. */
    const { data, error } = await db()
      .from("flow_reports")
      .upsert(
        { user_id: t.userId, flow_key: t.flowKey, said: t.said, said_amount: t.saidAmount ?? null, said_on: t.saidOn ?? null, note: t.note ?? null, at: new Date().toISOString() },
        { onConflict: "user_id,flow_key" },
      )
      .select("*")
      .single();
    if (error) fail("direLeFlux", error);
    return toTemoin(data);
  },

  async listRapprochements(limit = 40) {
    let data: unknown[];
    try {
      data = await jusqua<unknown>("listRapprochements", limit, (de, a) => db().from("cash_reconciliations").select("*").order("on_date", { ascending: false }).order("id").range(de, a));
    } catch (e) {
      // Migration 0061 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/cash_reconciliations/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as RapproRow[]).map(toRappro);
  },
  async addRapprochement(r) {
    const { data, error } = await db()
      .from("cash_reconciliations")
      .insert({ on_date: r.onDate, owed: r.owed, owed_assigned: r.owedAssigned, held: r.held, accounts: r.accounts, note: r.note ?? null, created_by: r.createdBy })
      .select("*")
      .single();
    if (error) fail("addRapprochement", error);
    return toRappro(data);
  },

  async listPayouts(q) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listPayouts", (de, fin) => {
        let sel = db().from("cash_payouts").select("*").order("asked_at", { ascending: true });
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        if (q?.state) sel = sel.eq("state", q.state);
        return sel.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0060 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/cash_payouts/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as PayoutRow[]).map(toPayout);
  },
  async askPayout(p) {
    const { data, error } = await db().from("cash_payouts").insert({ user_id: p.userId, asked_amount: p.askedAmount, note: p.note ?? null }).select("*").single();
    if (error) fail("askPayout", error);
    return toPayout(data);
  },
  async closePayout(id, p) {
    const { data, error } = await db()
      .from("cash_payouts")
      .update({ state: p.state, closed_at: new Date().toISOString(), closed_by: p.closedBy, closed_reason: p.closedReason ?? null, paid_amount: p.paidAmount ?? null, cash_entry: p.cashEntry ?? null })
      /* Seule une demande encore ouverte se ferme : deux opérateurs sur la même
         ligne ne paient pas deux fois, et le second ne trouve rien à mettre à
         jour plutôt que d'écraser la réponse du premier. */
      .eq("id", id)
      .eq("state", "demandee")
      .select("*")
      .single();
    if (error) fail("closePayout", error);
    return toPayout(data);
  },

  async listCustodyNotices(q) {
    let data: unknown[];
    try {
      data = await parLots<unknown>("listCustodyNotices", (de, fin) => {
        let sel = db().from("custody_notices").select("*").order("period", { ascending: false });
        if (q?.userId) sel = sel.eq("user_id", q.userId);
        if (q?.period) sel = sel.eq("period", q.period);
        return sel.order("id").range(de, fin);
      });
    } catch (e) {
      // Migration 0051 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/custody_notices/.test((e as Error).message)) return [];
      throw e;
    }
    return (data as AvisRow[]).map(toAvis);
  },
  async createCustodyNotice(input) {
    const row = {
      ref: makeAvisRef(),
      user_id: input.userId,
      client_name: input.clientName,
      period: input.period,
      period_from: input.periodFrom,
      period_to: input.periodTo,
      bareme: input.bareme,
      lignes: input.lignes,
      assiette_moyenne: input.assietteMoyenne,
      brut: input.brut,
      du: input.du,
      raison: input.raison ?? null,
      plancher: input.plancher,
      cash_id: input.cashId ?? null,
      issued_by: input.issuedBy,
    };
    const { data, error } = await db().from("custody_notices").insert(row).select("*").single();
    if (error) fail("createCustodyNotice", error);
    return toAvis(data);
  },

  /* ---------- Le sondage d'avant séance (migration 0117) ---------- */
  async listLignesSondees(filter) {
    const f = filter ?? {};
    let data: SurveyLineRow[];
    try {
      data = await parLots<SurveyLineRow>("listLignesSondees", (de, a) => {
        let q = db().from("survey_lines").select("*").order("created_at", { ascending: false }).order("id");
        if (f.userId) q = q.eq("user_id", f.userId);
        if (f.origine) q = q.eq("origine", f.origine);
        if (f.state) q = q.eq("state", f.state);
        return q.range(de, a);
      });
    } catch (e) {
      /* MIGRATION 0117 PAS ENCORE APPLIQUÉE : la page s'ouvre vide plutôt que
         de tomber. Un sondage absent coûte une page sans contenu ; une page qui
         casse coûte la confiance dans tout le reste de l'application. */
      if (/survey_lines/.test((e as Error).message)) return [];
      throw e;
    }
    return data.map(toLigneSondee);
  },
  async createLigneSondee(input) {
    const row = {
      ref: makeSondageRef(),
      origine: input.origine,
      reponse_a: input.repondA ?? null,
      famille_id: input.familleId ?? null,
      user_id: input.userId ?? null,
      client_name: input.clientName ?? null,
      client_segment: input.clientSegment ?? null,
      instrument: input.instrument,
      country: input.country,
      tenor: input.tenor,
      rate: input.rate ?? null,
      price_pct: input.pricePct ?? null,
      montant: input.montant,
      seance_le: input.seanceLe ?? null,
      dans_jours: input.dansJours ?? null,
      jusqu_a: input.jusquA ?? null,
      note: input.note ?? null,
    };
    const { data, error } = await db().from("survey_lines").insert(row).select("*").single();
    if (error) fail("createLigneSondee", error);
    return toLigneSondee(data as SurveyLineRow);
  },
  async updateLigneSondee(id, patch) {
    /* LA PRÉSENCE DE LA CLEF DÉCIDE, ET NON SA VALEUR. « patch.rate !== undefined »
       rendait l'effacement impossible : un client qui retire sa condition de
       coupon la voyait disparaître en mémoire et rester en base. « in » dit ce
       que l'appelant a voulu — la clef absente ne touche à rien, la clef posée à
       undefined efface. */
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const colonnes: Record<string, string> = {
      state: "state",
      closedReason: "closed_reason",
      instrument: "instrument",
      country: "country",
      tenor: "tenor",
      montant: "montant",
      rate: "rate",
      pricePct: "price_pct",
      seanceLe: "seance_le",
      dansJours: "dans_jours",
      jusquA: "jusqu_a",
      note: "note",
    };
    for (const [cle, colonne] of Object.entries(colonnes)) {
      if (cle in patch) row[colonne] = (patch as Record<string, unknown>)[cle] ?? null;
    }
    const { data, error } = await db().from("survey_lines").update(row).eq("id", id).select("*").single();
    if (error) fail("updateLigneSondee", error);
    return toLigneSondee(data as SurveyLineRow);
  },
  async listWatches(userId) {
    let data: WatchRow[];
    try {
      data = await parLots<WatchRow>("listWatches", (de, a) => {
        let q = db().from("watchlist").select("*").order("created_at", { ascending: false }).order("id");
        if (userId) q = q.eq("user_id", userId);
        return q.range(de, a);
      });
    } catch (e) {
      if (/watchlist/.test((e as Error).message)) return []; // migration 0014 not applied yet
      throw e;
    }
    return data.map(toWatch);
  },
  async addWatch(userId, offerId, snapshot, mode) {
    const { data, error } = await db().from("watchlist").upsert({ user_id: userId, offer_id: offerId, last_hero: snapshot.hero, last_status: snapshot.status, mode: mode ?? "evenement" }, { onConflict: "user_id,offer_id" }).select("*").single();
    if (error) fail("addWatch", error);
    return toWatch(data as WatchRow);
  },
  async removeWatch(userId, offerId) {
    const { error } = await db().from("watchlist").delete().eq("user_id", userId).eq("offer_id", offerId);
    if (error) fail("removeWatch", error);
  },
  async listSerieFollows(userId) {
    try {
      const data = await parLots<SerieRow>("listSerieFollows", (de, a) => {
        let q = db().from("serie_follows").select("*").order("created_at", { ascending: false }).order("id");
        if (userId) q = q.eq("user_id", userId);
        return q.range(de, a);
      });
      return data.map(toSerie);
    } catch (e) {
      if (/serie_follows/.test((e as Error).message)) return []; // migration 0129 not applied yet
      throw e;
    }
  },
  async addSerieFollow(userId, cle) {
    const { data, error } = await db().from("serie_follows").upsert({ user_id: userId, country: cle.country, kind: cle.kind, label: cle.label }, { onConflict: "user_id,country,kind" }).select("*").single();
    if (error) fail("addSerieFollow", error);
    return toSerie(data as SerieRow);
  },
  async removeSerieFollow(userId, id) {
    const { error } = await db().from("serie_follows").delete().eq("user_id", userId).eq("id", id);
    if (error) fail("removeSerieFollow", error);
  },
  async markSerieNotified(id, offerId) {
    const { data, error } = await db().from("serie_follows").select("notified").eq("id", id).maybeSingle();
    if (error) fail("markSerieNotified", error);
    const deja = ((data as { notified?: string[] | null } | null)?.notified ?? []) as string[];
    if (deja.includes(offerId)) return;
    const { error: e2 } = await db().from("serie_follows").update({ notified: [...deja, offerId] }).eq("id", id);
    if (e2) fail("markSerieNotified", e2);
  },
  async listThresholdAlerts(userId) {
    try {
      const data = await parLots<SeuilRow>("listThresholdAlerts", (de, a) => {
        let q = db().from("threshold_alerts").select("*").order("created_at", { ascending: false }).order("id");
        if (userId) q = q.eq("user_id", userId);
        return q.range(de, a);
      });
      return data.map(toSeuil);
    } catch (e) {
      if (/threshold_alerts/.test((e as Error).message)) return []; // migration 0129 not applied yet
      throw e;
    }
  },
  async addThresholdAlert(input) {
    const { data, error } = await db().from("threshold_alerts").insert({ user_id: input.userId, offer_id: input.offerId, metric: input.metric, sens: input.sens, value: input.value }).select("*").single();
    if (error) fail("addThresholdAlert", error);
    return toSeuil(data as SeuilRow);
  },
  async updateThresholdAlert(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.state !== undefined) row.state = patch.state;
    if (patch.firedAt !== undefined) row.fired_at = patch.firedAt;
    if (patch.firedValue !== undefined) row.fired_value = patch.firedValue;
    /* Remise en service : la trace du franchissement précédent s'efface. */
    if (patch.state === "active") {
      row.fired_at = null;
      row.fired_value = null;
    }
    const { error } = await db().from("threshold_alerts").update(row).eq("id", id);
    if (error) fail("updateThresholdAlert", error);
  },
  async listFavoris(userId) {
    try {
      const data = await parLots<FavoriRow>("listFavoris", (de, a) => db().from("favoris").select("*").eq("user_id", userId).order("created_at", { ascending: false }).order("id").range(de, a));
      return data.map(toFavori);
    } catch (e) {
      if (/favoris/.test((e as Error).message)) return []; // migration 0123 not applied yet
      throw e;
    }
  },
  async addFavori(userId, href, title) {
    const { data, error } = await db().from("favoris").upsert({ user_id: userId, href, title }, { onConflict: "user_id,href" }).select("*").single();
    if (error) fail("addFavori", error);
    return toFavori(data as FavoriRow);
  },
  async removeFavori(userId, href) {
    const { error } = await db().from("favoris").delete().eq("user_id", userId).eq("href", href);
    if (error) fail("removeFavori", error);
  },
  async updateWatch(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.lastHero !== undefined) row.last_hero = patch.lastHero;
    if (patch.lastStatus !== undefined) row.last_status = patch.lastStatus;
    if (patch.alertedAt !== undefined) row.alerted_at = patch.alertedAt;
    if (patch.lastDaily !== undefined) row.last_daily = patch.lastDaily;
    const { error } = await db().from("watchlist").update(row).eq("id", id);
    if (error) fail("updateWatch", error);
  },
  async getFinancialProfile(userId) {
    const { data, error } = await db().from("profiles").select("financial_profile").eq("id", userId).maybeSingle();
    if (error) fail("getFinancialProfile", error);
    const r = (data ?? {}) as { financial_profile?: FinancialProfile | null };
    return r.financial_profile ?? undefined;
  },
  async setFinancialProfile(userId, p) {
    const { error } = await db().from("profiles").upsert({ id: userId, financial_profile: p }, { onConflict: "id" });
    if (error) fail("setFinancialProfile", error);
  },
  async getPrefs(userId) {
    const { data, error } = await db().from("profiles").select("prefs").eq("id", userId).maybeSingle();
    if (error) fail("getPrefs", error);
    const r = (data ?? {}) as { prefs?: ClientPrefs | null };
    return r.prefs ?? {};
  },
  async setPrefs(userId, p) {
    const cur = await this.getPrefs(userId);
    const { error } = await db().from("profiles").update({ prefs: { ...cur, ...p } }).eq("id", userId);
    if (error) fail("setPrefs", error);
  },
  async listTemplateTexts(docType) {
    const data = await parLots<TemplateTextRow>("listTemplateTexts", (de, a) => {
      let q = db().from("template_texts").select("*").order("doc_type").order("passage").order("version", { ascending: false });
      if (docType) q = q.eq("doc_type", docType);
      return q.order("id").range(de, a);
    });
    return data.map(toTemplateText);
  },
  async addTemplateText(t) {
    const rows = await parLots<{ id: string; version: number; status: string }>("addTemplateText", (de, a) =>
      db().from("template_texts").select("id, version, status").eq("doc_type", t.docType).eq("passage", t.passage).order("version").order("id").range(de, a),
    );
    const version = Math.max(0, ...rows.map((x) => x.version)) + 1;
    if (t.status === "current") {
      const ids = rows.filter((x) => x.status === "current").map((x) => x.id);
      if (ids.length) {
        const { error } = await db().from("template_texts").update({ status: "superseded" }).in("id", ids);
        if (error) fail("addTemplateText", error);
      }
    }
    const { data, error } = await db()
      .from("template_texts")
      .insert({ doc_type: t.docType, passage: t.passage, version, fr: t.fr, en: t.en, status: t.status, by_name: t.by, note: t.note ?? null, approved_by: t.approvedBy ?? null, approved_at: t.approvedAt ?? null })
      .select("*")
      .single();
    if (error) fail("addTemplateText", error);
    return toTemplateText(data as TemplateTextRow);
  },
  async setTemplateTextStatus(id, status, approvedBy) {
    const { data: row, error: e0 } = await db().from("template_texts").select("*").eq("id", id).maybeSingle();
    if (e0) fail("setTemplateTextStatus", e0);
    if (!row) return;
    const r = row as TemplateTextRow;
    if (status === "current") {
      const { error } = await db().from("template_texts").update({ status: "superseded" }).eq("doc_type", r.doc_type).eq("passage", r.passage).eq("status", "current");
      if (error) fail("setTemplateTextStatus", error);
    }
    const patch: Record<string, unknown> = { status };
    if (status === "current") Object.assign(patch, { approved_by: approvedBy ?? null, approved_at: new Date().toISOString() });
    const { error } = await db().from("template_texts").update(patch).eq("id", id);
    if (error) fail("setTemplateTextStatus", error);
  },
  async getConsent(userId) {
    const { data, error } = await db().from("profiles").select("terms_version, terms_accepted_at").eq("id", userId).maybeSingle();
    if (error) fail("getConsent", error);
    const r = (data ?? {}) as { terms_version?: string | null; terms_accepted_at?: string | null };
    return { version: u(r.terms_version), at: u(r.terms_accepted_at) };
  },
  async setConsent(userId, version) {
    const { error } = await db().from("profiles").upsert({ id: userId, terms_version: version, terms_accepted_at: new Date().toISOString() }, { onConflict: "id" });
    if (error) fail("setConsent", error);
  },
  async getChannelStatus(userId) {
    const { data, error } = await db().from("profiles").select("phone, email, phone_verified_at, email_verified_at").eq("id", userId).maybeSingle();
    if (error) fail("getChannelStatus", error);
    const r = (data ?? {}) as { phone?: string | null; email?: string | null; phone_verified_at?: string | null; email_verified_at?: string | null };
    return { phone: u(r.phone), email: u(r.email), phoneVerifiedAt: u(r.phone_verified_at), emailVerifiedAt: u(r.email_verified_at) };
  },
  async markChannelVerified(userId, channel, target) {
    const row = channel === "phone" ? { phone: target, phone_verified_at: new Date().toISOString(), whatsapp_opt_in: true, whatsapp_opt_in_at: new Date().toISOString() } : { email: target, email_verified_at: new Date().toISOString() };
    const { error } = await db().from("profiles").upsert({ id: userId, ...row }, { onConflict: "id" });
    if (error) fail("markChannelVerified", error);
  },
  async channelOwner(channel, target) {
    const colonnes = channel === "phone" ? { valeur: "phone", preuve: "phone_verified_at" } : { valeur: "email", preuve: "email_verified_at" };
    const { data, error } = await db().from("profiles").select("id").eq(colonnes.valeur, target).not(colonnes.preuve, "is", null).limit(1).maybeSingle();
    if (error) fail("channelOwner", error);
    return data ? String((data as { id: string }).id) : undefined;
  },
  async createChannelCode(c) {
    await db().from("channel_codes").delete().eq("channel", c.channel).eq("target", c.target).is("verified_at", null);
    const { data, error } = await db().from("channel_codes").insert({ user_id: c.userId ?? null, channel: c.channel, target: c.target, code_hash: c.codeHash, expires_at: c.expiresAt }).select("*").single();
    if (error) fail("createChannelCode", error);
    return toCode(data as CodeRow);
  },
  async findChannelCode(channel, target) {
    const { data, error } = await db().from("channel_codes").select("*").eq("channel", channel).eq("target", target).is("verified_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) fail("findChannelCode", error);
    return data ? toCode(data as CodeRow) : undefined;
  },
  async updateChannelCode(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.attempts !== undefined) row.attempts = patch.attempts;
    if (patch.verifiedAt !== undefined) row.verified_at = patch.verifiedAt;
    const { error } = await db().from("channel_codes").update(row).eq("id", id);
    if (error) fail("updateChannelCode", error);
  },
  async listDevices(userId) {
    const data = await parLots<unknown>("listDevices", (de, a) => db().from("trusted_devices").select("*").eq("user_id", userId).order("created_at").order("id").range(de, a));
    return (data as DeviceRow[]).map(toDevice);
  },
  async credentialsPartages() {
    /* Deux colonnes seulement : ni empreinte de code, ni clef publique. */
    const { data, error } = await db().from("trusted_devices").select("credential_id,user_id").not("credential_id", "is", null);
    if (error) return [];
    const par = new Map<string, Set<string>>();
    for (const r of (data ?? []) as { credential_id: string; user_id: string }[]) {
      const vu = par.get(r.credential_id) ?? new Set<string>();
      vu.add(r.user_id);
      par.set(r.credential_id, vu);
    }
    return [...par].filter(([, u]) => u.size > 1).map(([credentialId, u]) => ({ credentialId, userIds: [...u] }));
  },
  async findDevice(by) {
    let q = db().from("trusted_devices").select("*");
    q = by.id ? q.eq("id", by.id) : q.eq("credential_id", by.credentialId ?? "");
    const { data, error } = await q.maybeSingle();
    if (error) fail("findDevice", error);
    return data ? toDevice(data as DeviceRow) : undefined;
  },
  async addDevice(d) {
    const { data, error } = await db().from("trusted_devices").insert({ user_id: d.userId, kind: d.kind, name: d.name, credential_id: d.credentialId ?? null, public_key: d.publicKey ?? null, counter: d.counter ?? null, secret_hash: d.secretHash ?? null, last_used_at: d.lastUsedAt ?? null }).select("*").single();
    if (error) fail("addDevice", error);
    return toDevice(data as DeviceRow);
  },
  async updateDevice(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.counter !== undefined) row.counter = patch.counter;
    if (patch.failures !== undefined) row.failures = patch.failures;
    if (patch.lastUsedAt !== undefined) row.last_used_at = patch.lastUsedAt;
    if (patch.name !== undefined) row.name = patch.name;
    const { error } = await db().from("trusted_devices").update(row).eq("id", id);
    if (error) fail("updateDevice", error);
  },
  async removeDevice(id, userId) {
    let q = db().from("trusted_devices").delete().eq("id", id);
    if (userId) q = q.eq("user_id", userId);
    const { error } = await q;
    if (error) fail("removeDevice", error);
  },
  async removeDevices(userId, kind) {
    let q = db().from("trusted_devices").delete().eq("user_id", userId);
    if (kind) q = q.eq("kind", kind);
    const { error } = await q;
    if (error) fail("removeDevices", error);
  },
  async updateContact(id, patch) {
    const row: Record<string, string | null> = {};
    if (patch.name) row.display_name = patch.name;
    if (patch.segment) row.segment = patch.segment;
    if (patch.phone) row.phone = patch.phone;
    if (patch.email) row.email = patch.email;
    if (!Object.keys(row).length) return;
    if (patch.phone || patch.email) {
      // A new number or address is a new channel: its proof falls with the old one.
      const { data: cur } = await db().from("profiles").select("phone, email").eq("id", id).maybeSingle();
      const c = (cur ?? {}) as { phone?: string | null; email?: string | null };
      if (patch.phone && c.phone && c.phone !== patch.phone) row.phone_verified_at = null;
      if (patch.email && c.email && c.email !== patch.email) row.email_verified_at = null;
    }
    const { error } = await db().from("profiles").update(row).eq("id", id);
    if (error) fail("updateContact", error);
  },
  async listNotifications(limit = 50) {
    const data = await jusqua<unknown>("listNotifications", limit, (de, a) => db().from("notifications").select("*").order("created_at", { ascending: false }).order("id").range(de, a));
    return (data as NotifRow[]).map(toNotif);
  },
  async createNotification(n) {
    const { data, error } = await db().from("notifications").insert(fromNotif(n)).select("*").single();
    if (error) fail("createNotification", error);
    return toNotif(data as NotifRow);
  },
  async listInbound(limit = 200) {
    const data = await jusqua<unknown>("listInbound", limit, (de, a) => db().from("inbound_messages").select("*").order("received_at", { ascending: false }).order("id").range(de, a));
    return (data as InboundRow[]).map(toInbound);
  },
  async createInbound(m) {
    const receivedAt = m.receivedAt ?? new Date().toISOString();
    /* LA CLEF D'ÉCHANGE SE POSE ICI, au passage obligé : quatre points d'entrée
       écrivent des messages, et la règle doit être unique. Deux lectures au
       plus, et seulement celles dont la règle a besoin. */
    let convKey = m.convKey;
    if (!convKey && (m.channel === "whatsapp" || m.channel === "email")) {
      let cleDuParent: string | undefined;
      if (m.inReplyTo) {
        const { data } = await db().from("inbound_messages").select("conv_key").eq("message_id", m.inReplyTo).limit(1).maybeSingle();
        cleDuParent = u((data as { conv_key: string | null } | null)?.conv_key ?? null);
      }
      let dernier: { receivedAt: string; convKey?: string } | undefined;
      /* Le dernier message n'est lu que si la règle peut en avoir besoin : avec
         un objet ou un parent trouvé, elle tranche sans lui. */
      if (!cleDuParent && !normaliserObjet(m.subject)) {
        const { data } = await db().from("inbound_messages").select("received_at, conv_key").eq("channel", m.channel).eq("from_address", m.from).order("received_at", { ascending: false }).limit(1).maybeSingle();
        const d = data as { received_at: string; conv_key: string | null } | null;
        if (d) dernier = { receivedAt: d.received_at, convKey: u(d.conv_key) };
      }
      convKey = cleDEchange({ channel: m.channel, from: m.from, subject: m.subject, receivedAt, inReplyTo: m.inReplyTo }, { cleDuParent, dernier }).cle;
    }
    const row = { channel: m.channel, from_address: m.from, contact_name: m.name ?? null, subject: m.subject ?? null, body: m.body, received_at: receivedAt, attachments: m.attachments ?? [], message_id: m.messageId ?? null, in_reply_to: m.inReplyTo ?? null, conv_key: convKey ?? null };
    const { data, error } = await db().from("inbound_messages").insert(row).select("*").single();
    if (error) fail("createInbound", error);
    return toInbound(data as InboundRow);
  },
  async setInboundAttachments(id, pieces) {
    const { error } = await db().from("inbound_messages").update({ attachments: pieces }).eq("id", id);
    if (error) fail("setInboundAttachments", error);
  },
  async markInboundUnhandled(id) {
    const { error } = await db().from("inbound_messages").update({ handled_at: null, handled_by: null }).eq("id", id);
    if (error) fail("markInboundUnhandled", error);
  },
  async listDeskExchanges() {
    const data = await parLots<Record<string, unknown>>("listDeskExchanges", (de, a) => db().from("desk_exchanges").select("*").order("conv_key").range(de, a));
    return (data ?? []).map((r: Record<string, unknown>) => ({
      convKey: r.conv_key as string,
      handledAt: u(r.handled_at as string | null),
      handledBy: u(r.handled_by as string | null),
      snoozedUntil: u(r.snoozed_until as string | null),
      labels: (r.labels as string[] | null) ?? [],
    }));
  },
  async setDeskExchange(convKey, patch, by) {
    /* « undefined » veut dire « ne touche pas », « null » veut dire « efface ».
       Sans cette distinction, rouvrir un échange et le laisser tel quel seraient
       le même geste, et l'un des deux ne marcherait jamais. */
    const row: Record<string, unknown> = { conv_key: convKey, updated_at: new Date().toISOString(), updated_by: by };
    if ("handledAt" in patch) {
      row.handled_at = patch.handledAt ?? null;
      row.handled_by = patch.handledAt ? by : null;
    }
    if ("snoozedUntil" in patch) row.snoozed_until = patch.snoozedUntil ?? null;
    if ("labels" in patch) row.labels = patch.labels ?? [];
    const { error } = await db().from("desk_exchanges").upsert(row, { onConflict: "conv_key" });
    if (error) fail("setDeskExchange", error);
  },
  async listDeskThreads() {
    const data = await parLots<Record<string, unknown>>("listDeskThreads", (de, a) => db().from("desk_threads").select("*").order("channel").order("addr").range(de, a));
    return (data ?? []).map((r: Record<string, unknown>) => ({
      channel: r.channel as "whatsapp" | "email",
      addr: r.addr as string,
      pinnedAt: (r.pinned_at as string | null) ?? undefined,
      snoozedUntil: (r.snoozed_until as string | null) ?? undefined,
      labels: (r.labels as string[] | null) ?? [],
    }));
  },
  async setDeskThread(channel, addr, patch, by) {
    /* « undefined » veut dire « ne touche pas », « null » veut dire « efface ».
       Sans cette distinction, désépingler et laisser tel quel seraient le même
       geste, et l'un des deux ne marcherait jamais. */
    const row: Record<string, unknown> = { channel, addr, updated_at: new Date().toISOString(), updated_by: by };
    if ("pinnedAt" in patch) row.pinned_at = patch.pinnedAt ?? null;
    if ("snoozedUntil" in patch) row.snoozed_until = patch.snoozedUntil ?? null;
    if ("labels" in patch) row.labels = patch.labels ?? [];
    const { error } = await db().from("desk_threads").upsert(row, { onConflict: "channel,addr" });
    if (error) fail("setDeskThread", error);
  },
  async markInboundHandled(id, by) {
    const { error } = await db().from("inbound_messages").update({ handled_at: new Date().toISOString(), handled_by: by }).eq("id", id);
    if (error) fail("markInboundHandled", error);
  },
  async updateNotification(id, patch) {
    const { data, error } = await db().from("notifications").update(fromNotif(patch)).eq("id", id).select("*").single();
    if (error) fail("updateNotification", error);
    return toNotif(data as NotifRow);
  },

  async listClientFiles() {
    const data = await parLots<unknown>("listClientFiles", (de, a) => db().from("client_files").select("*").order("updated_at", { ascending: false }).order("id").range(de, a));
    return (data as KycRow[]).map(toKyc);
  },
  async getClientFile(id) {
    const { data, error } = await db().from("client_files").select("*").eq("id", id).maybeSingle();
    if (error) fail("getClientFile", error);
    return data ? toKyc(data as KycRow) : undefined;
  },
  async getClientFileByUser(userId) {
    const { data, error } = await db().from("client_files").select("*").eq("user_id", userId).maybeSingle();
    if (error) fail("getClientFileByUser", error);
    return data ? toKyc(data as KycRow) : undefined;
  },
  async createClientFile(f) {
    const { data, error } = await db().from("client_files").insert(fromKyc(f)).select("*").single();
    if (error) fail("createClientFile", error);
    return toKyc(data as KycRow);
  },
  async updateClientFile(id, patch) {
    const { data, error } = await db().from("client_files").update(fromKyc(patch)).eq("id", id).select("*").single();
    if (error) fail("updateClientFile", error);
    const f = toKyc(data as KycRow);
    // Mirror the essentials onto the profile (name, phone, opt-in, tier).
    await db().from("profiles").update({ display_name: f.identity.name, phone: f.identity.phone ?? null, segment: f.kind, whatsapp_opt_in: Boolean(f.consents.whatsappAt), whatsapp_opt_in_at: f.consents.whatsappAt ?? null, tier: f.status === "approuve" && f.review.custodianAccount ? 2 : 1 }).eq("id", f.userId);
    return f;
  },

  async listBulletins(limit = 30) {
    const data = await jusqua<unknown>("listBulletins", limit, (de, a) => db().from("market_bulletins").select("*").order("session_date", { ascending: false }).range(de, a));
    return (data as BulletinRow[]).map(toBulletin);
  },
  async getBulletin(sessionDate) {
    const { data, error } = await db().from("market_bulletins").select("*").eq("session_date", sessionDate).maybeSingle();
    if (error) fail("getBulletin", error);
    return data ? toBulletin(data as BulletinRow) : undefined;
  },
  async upsertBulletin(b) {
    const { data, error } = await db().from("market_bulletins").upsert(fromBulletin(b), { onConflict: "session_date" }).select("*").single();
    if (error) fail("upsertBulletin", error);
    return toBulletin(data as BulletinRow);
  },
  async listJugementsBulletin() {
    /* On ne rend que l'identifiant de l'auteur. Le nom se résout au-dessus,
       depuis listStaff() que la page du desk charge déjà : une jointure ici
       aurait recopié une règle de nommage qui vit ailleurs. */
    let data: unknown[];
    try {
      data = await parLots<unknown>("listJugementsBulletin", (de, a) => db().from("bulletin_jugements").select("*").order("at", { ascending: false }).order("id").range(de, a));
    } catch (e) {
      // Migration 0092 pas encore appliquée : une liste vide vaut mieux qu'une page en erreur.
      if (/bulletin_jugements/.test((e as Error).message)) return [];
      throw e;
    }
    return data.map((r) => toJugement(r as JugementRow));
  },
  async ajouterJugementBulletin(j) {
    const { data, error } = await db()
      .from("bulletin_jugements")
      .insert({ portee: j.portee, motif: j.motif, seance: j.seance ?? null, cible: j.cible ?? null, famille: j.famille ?? null, depuis: j.depuis ?? null, jusquau: j.jusquau ?? null, page: j.page ?? null, note: j.note ?? null, par: j.par })
      .select("*")
      .single();
    if (error) fail("ajouterJugementBulletin", error);
    return toJugement(data as JugementRow);
  },
  async dernieresObservationsBeac() {
    /**
     * LE DERNIER ÉTAT DE CHAQUE DOCUMENT, en une requête et sans fenêtre
     * analytique : l'index est sur (url, vu_le desc), on prend tout dans cet
     * ordre et on garde le premier de chaque adresse.
     *
     * CETTE LECTURE ÉTAIT TRONQUÉE, ET ELLE S'AUTO-AGGRAVAIT. Son commentaire
     * disait « le journal ne compte que quelques milliers de lignes, donc la
     * lecture entière reste bon marché longtemps » : vrai du COÛT, aveugle au
     * PLAFOND. Supabase rendait les mille lignes les plus récentes et se
     * taisait sur les 1 740 autres.
     *
     * CE QUE LA TRONCATURE FAISAIT, mesuré en base le 29 octobre 2026 : sur
     * 1 347 adresses distinctes, 994 seulement tenaient dans la fenêtre. Les
     * 353 autres étaient inconnues du robot, donc reprises pour NEUVES à
     * chaque tour — réécrites, ce qui ajoutait une ligne, ce qui poussait une
     * adresse de plus dehors. 1 199 réécritures sans le moindre changement
     * ont été comptées, 44 % de la table. Et les disparitions ne se voyaient
     * plus : un document retiré du site dont la dernière observation était
     * sortie de la fenêtre ne pouvait plus être marqué absent.
     */
    let data: { url: string; present: boolean; empreinte: string; page: string | null }[];
    try {
      data = await parLots("dernieresObservationsBeac", (de, a) =>
        db().from("beac_observations").select("url, present, empreinte, page, vu_le").order("vu_le", { ascending: false }).order("id", { ascending: false }).range(de, a),
      );
    } catch (e) {
      // Migration 0095 pas encore appliquée : un journal vide vaut mieux qu'un robot en erreur.
      if (/beac_observations/.test((e as Error).message)) return [];
      throw e;
    }
    const vus = new Map<string, DernierEtat>();
    for (const r of data) {
      if (!vus.has(r.url)) vus.set(r.url, { url: r.url, present: r.present, empreinte: r.empreinte, page: r.page ?? "annonces" });
    }
    return [...vus.values()];
  },
  async ajouterObservationsBeac(obs) {
    if (obs.length === 0) return 0;
    const { error } = await db()
      .from("beac_observations")
      .insert(obs.map((o) => ({ url: o.url, present: o.present, titre: o.titre, genre: o.genre ?? null, pays: o.pays ?? null, instrument: o.instrument ?? null, tenor: o.tenor ?? null, seance: o.seance ?? null, abondement: o.abondement, empreinte: o.empreinte, page: o.page ?? "annonces" })));
    if (error) {
      if (/beac_observations/.test(error.message)) return 0;
      fail("ajouterObservationsBeac", error);
    }
    return obs.length;
  },
  async retirerJugementBulletin(id, par) {
    /* Retiré, jamais supprimé : un jugement faux doit laisser sa trace, et
       tout ce qu'il fermait revient de lui-même puisque le domaine ne compte
       que les vivants. */
    const { error } = await db().from("bulletin_jugements").update({ retire_le: new Date().toISOString(), retire_par: par }).eq("id", id).is("retire_le", null);
    if (error) fail("retirerJugementBulletin", error);
  },
  async upsertQuotes(quotes) {
    if (!quotes.length) return;
    const { error } = await db().from("quotes").upsert(quotes.map(fromQuote), { onConflict: "isin,session_date" });
    if (error) fail("upsertQuotes", error);
  },
  async upsertEncoursDette(lignes) {
    if (!lignes.length) return;
    const { error } = await db()
      .from("debt_outstandings")
      .upsert(
        lignes.map((l) => ({
          session_date: l.sessionDate,
          isin: l.isin,
          mnemo: l.mnemo || null,
          issuer: l.issuer,
          designation: l.designation,
          coupon_rate: Number.isFinite(l.couponRate) ? l.couponRate : null,
          first_listed_on: l.firstListedOn || null,
          amount_raised: Number.isFinite(l.amountRaised) ? l.amountRaised : null,
          units: l.units,
          nominal_remaining: l.nominalRemaining,
          price_pct: l.pricePct,
          outstanding: l.outstanding,
          maturity_years: Number.isFinite(l.maturityYears) ? l.maturityYears : null,
          amortisation: l.amortisation || null,
          periodicity: l.periodicity || null,
          previous_coupon_on: l.previousCouponOn || null,
          next_coupon_on: l.nextCouponOn || null,
          net_yield_pct: l.netYieldPct ?? null,
          turnover_pct: l.turnoverPct ?? null,
          reader_version: l.readerVersion ?? null,
        })),
        { onConflict: "session_date,isin" },
      );
    if (error) fail("upsertEncoursDette", error);
  },
  async derniereEcritureDesSeries() {
    /* Cinq lectures d'une rangée chacune, en parallèle : on ne demande que la
       colonne de date, triée, limitée à un. Compter coûterait cher pour une
       réponse qui ne sert à rien ici. */
    const lire = async (cle: string, table: string, colonne: string): Promise<[string, string | undefined]> => {
      const { data, error } = await db().from(table).select(colonne).order(colonne, { ascending: false }).limit(1);
      /* UNE LECTURE QUI ÉCHOUE N'EST PAS UNE SÉRIE VIDE. On laisse la clef
         absente, et la page dira « jamais rien reçu » : c'est faux et c'est
         voulu, parce qu'un point rouge appelle quelqu'un alors qu'un point
         vert sur une lecture cassée est exactement la panne muette qu'on
         cherche à supprimer. */
      if (error) return [cle, undefined];
      /* La colonne est choisie à l'exécution, donc le client typé ne sait pas
         ce qu'il rend : le détour par `unknown` est ici la forme honnête. */
      const v = (data as unknown as Record<string, unknown>[] | null)?.[0]?.[colonne];
      return [cle, typeof v === "string" ? v : undefined];
    };
    const paires = await Promise.all([
      lire("serie-encours", "debt_outstandings", "created_at"),
      lire("serie-cotations", "quotes", "session_date"),
      lire("serie-calendrier-beac", "beac_observations", "vu_le"),
      lire("serie-adjudications", "auction_results", "created_at"),
      lire("serie-avis-emission", "emission_notices", "created_at"),
    ]);
    return Object.fromEntries(paires);
  },
  async trousDeLEncours() {
    const { data, error } = await db().rpc("trous_encours");
    if (error) fail("trousDeLEncours", error);
    const r = (data as { manquants: number; attendus: number; seances_trouees: number }[] | null)?.[0];
    return { manquants: Number(r?.manquants ?? 0), attendus: Number(r?.attendus ?? 0), seances: Number(r?.seances_trouees ?? 0) };
  },
  /**
   * LES BUDGETS DES SIX, ET LES NOTES DU DESK.
   *
   * Les postes, le plan de financement et le corps d'une note sont stockés en
   * JSON : les six États ne découpent pas leur budget pareil, et le découpage
   * change d'une loi à l'autre. Une nomenclature commune imposerait un format
   * que personne n'a voté.
   */
  async budgetsDesEtats() {
    const data = await parLots<Record<string, unknown>>("budgetsDesEtats", (de, a) => db().from("budgets_etats").select("*").order("pays").order("id").range(de, a));
    return ((data as Record<string, unknown>[]) ?? []).map((r) => ({
      pays: r.pays as BudgetEtat["pays"],
      exercice: Number(r.exercice),
      millesime: r.millesime as BudgetEtat["millesime"],
      loi: r.loi as string,
      promulgueeLe: u(r.promulguee_le as string | null),
      hypotheses: (r.hypotheses ?? []) as BudgetEtat["hypotheses"],
      budgetTotal: r.budget_total === null || r.budget_total === undefined ? undefined : Number(r.budget_total),
      recettes: (r.recettes ?? []) as BudgetEtat["recettes"],
      depenses: (r.depenses ?? []) as BudgetEtat["depenses"],
      soldeDeclare: r.solde_declare === null || r.solde_declare === undefined ? undefined : Number(r.solde_declare),
      besoinDeFinancement: r.besoin_de_financement === null || r.besoin_de_financement === undefined ? undefined : Number(r.besoin_de_financement),
      financement: (r.financement ?? []) as BudgetEtat["financement"],
      source: r.source as BudgetEtat["source"],
      references: (r.references_pieces ?? []) as BudgetEtat["references"],
      aRelever: (r.a_relever ?? []) as string[],
    }));
  },
  async notesBudget() {
    const data = await parLots<Record<string, unknown>>("notesBudget", (de, a) => db().from("notes_budget").select("*").order("numero", { ascending: false }).order("id").range(de, a));
    return ((data as Record<string, unknown>[]) ?? []).map((r) => ({
      id: r.id as string,
      pays: r.pays as NoteBudget["pays"],
      exercice: Number(r.exercice),
      numero: Number(r.numero),
      titre: r.titre as string,
      enUnePhrase: r.en_une_phrase as string,
      motif: r.motif as string,
      demandeePar: r.demandee_par as string,
      redigeePar: r.redigee_par as string,
      reluePar: u(r.relue_par as string | null),
      closeLe: (r.close_le as string | null) ?? "",
      corps: (r.corps ?? []) as NoteBudget["corps"],
      surveiller: (r.surveiller ?? []) as string[],
      malLu: r.mal_lu as string,
      releve: (r.releve ?? []) as NoteBudget["releve"],
      references: (r.references_pieces ?? []) as NoteBudget["references"],
    }));
  },
  async createNoteBudget(n: NoteBudget) {
    /* AUCUN « upsert » ICI, et c'est le point : une note s'ajoute et ne se
       reprend pas. La contrainte d'unicité (pays, exercice, numero) refuse un
       rang déjà pris plutôt que d'écraser ce que le desk croyait ce jour-là. */
    const { error } = await db()
      .from("notes_budget")
      .insert({
        id: n.id,
        pays: n.pays,
        exercice: n.exercice,
        numero: n.numero,
        titre: n.titre,
        en_une_phrase: n.enUnePhrase,
        motif: n.motif,
        demandee_par: n.demandeePar,
        redigee_par: n.redigeePar,
        relue_par: n.reluePar ?? null,
        close_le: n.closeLe,
        corps: n.corps,
        surveiller: n.surveiller,
        mal_lu: n.malLu,
        releve: n.releve,
        references_pieces: n.references,
      });
    if (error) fail("createNoteBudget", error);
    return n;
  },
  async operationsDuTresor() {
    /* LA PAGINATION N EST PAS UN DETAIL : sans elle, la dette adjugee aurait
       perdu un septieme de ses coupons en silence, et le piege a deja coute
       une mesure a 48 % sur les encours. Voir « parLots ». */
    const lignes = await parLots<Record<string, unknown>>("operationsDuTresor", (de, a) =>
      db().from("treasury_operations").select("*").order("operation_on").order("id").range(de, a),
    );
    return lignes.map((r) => ({
      pays: r.pays as string,
      instrument: u(r.instrument as string | null),
      tenor: u(r.tenor as string | null),
      codeEmission: u(r.code_emission as string | null),
      couponRate: nn(r.coupon_rate as string | null),
      maturityOn: u(r.maturity_on as string | null),
      operation: r.operation as OperationDuTresor["operation"],
      montant: nn(r.montant as string | null),
      montantRealise: nn(r.montant_realise as string | null),
      tauxSouscription: nn(r.taux_souscription as string | null),
      operationOn: u(r.operation_on as string | null),
      settleOn: u(r.settle_on as string | null),
      sourceUrl: r.source_url as string,
    }));
  },
  /**
   * LES TROIS SÉRIES PUBLIÉES PAR LA BEAC.
   *
   * Paginées, toutes les trois, et ce n'est pas une précaution de style : la
   * table des courbes porte 1 277 lignes et Supabase plafonne un select à
   * mille sans le dire. Le piège a déjà coûté une mesure fausse sur les
   * encours, et il ne laisse aucune trace.
   */
  async courbesBeac() {
    const lignes = await parLots<Record<string, unknown>>("courbesBeac", (de, a) =>
      db().from("beac_yield_curves").select("mois, pays, tenor, annees, taux, file_key, source_chemin").order("mois").order("id").range(de, a),
    );
    return lignes.map((r) => ({
      mois: r.mois as string,
      pays: r.pays as string,
      tenor: r.tenor as string,
      annees: Number(r.annees),
      taux: Number(r.taux),
      fileKey: u(r.file_key as string | null),
      sourceChemin: u(r.source_chemin as string | null),
    }));
  },
  async ajouterCourbesBeac(points, reserve) {
    if (!points.length) return 0;
    const { data, error } = await db()
      .from("beac_yield_curves")
      .upsert(
        points.map((p) => ({ mois: p.mois, pays: p.pays, tenor: p.tenor, annees: p.annees, taux: p.taux, source_titre: "Statistiques mensuelles du marché des valeurs du Trésor", source_chemin: p.sourceChemin ?? null, file_key: null, reserves: reserve })),
        { onConflict: "mois,pays,tenor", ignoreDuplicates: true },
      )
      .select("id");
    if (error) fail("ajouterCourbesBeac", error);
    return data?.length ?? 0;
  },
  async encoursOfficiel() {
    const lignes = await parLots<Record<string, unknown>>("encoursOfficiel", (de, a) =>
      db().from("beac_encours_officiel").select("mois, pays, encours, numero, file_key").order("mois").order("id").range(de, a),
    );
    return lignes.map((r) => ({ mois: r.mois as string, pays: r.pays as string, encours: Number(r.encours), numero: r.numero == null ? undefined : Number(r.numero), fileKey: u(r.file_key as string | null) }));
  },
  async coutDesRessources() {
    const lignes = await parLots<Record<string, unknown>>("coutDesRessources", (de, a) =>
      db().from("beac_cout_ressources").select("mois, pays, instrument, taux, file_key").order("mois").order("id").range(de, a),
    );
    return lignes.map((r) => ({ mois: r.mois as string, pays: r.pays as string, instrument: r.instrument as string, taux: Number(r.taux), fileKey: u(r.file_key as string | null) }));
  },
  async comptesDesEmetteurs() {
    const data = await parLots<Record<string, unknown>>("comptesDesEmetteurs", (de, a) =>
      db()
        .from("issuer_financials")
        .select("document_id, mnemo, exercice, referentiel, periode, resultat_net, resultat_net_precedent, capitaux_propres, chiffre_affaires, nombre_actions, resultat_par_action, remarques, source_titre, file_key, confirme_par")
        .order("mnemo")
        .order("exercice", { ascending: false })
        .order("document_id")
        .order("id").range(de, a),
    );
    return data.map((x) => ({
      documentId: x.document_id as string,
      mnemo: x.mnemo as string,
      exercice: x.exercice == null ? undefined : Number(x.exercice),
      referentiel: x.referentiel as string,
      periode: u(x.periode as string | null),
      resultatNet: nn(x.resultat_net as string | null),
      resultatNetPrecedent: nn(x.resultat_net_precedent as string | null),
      capitauxPropres: nn(x.capitaux_propres as string | null),
      chiffreAffaires: nn(x.chiffre_affaires as string | null),
      nombreActions: nn(x.nombre_actions as string | null),
      resultatParAction: nn(x.resultat_par_action as string | null),
      remarques: u(x.remarques as string | null),
      sourceTitre: u(x.source_titre as string | null),
      fileKey: u(x.file_key as string | null),
      confirmePar: u(x.confirme_par as string | null),
    }));
  },
  async encoursDette(sessionDate) {
    /* SANS SÉANCE DEMANDÉE, ON REND LA DERNIÈRE QUI EN PORTE UN, et non celle
       d'aujourd'hui : toutes les séances n'ont pas cette table, et rendre un
       tableau vide un jour de bulletin maigre ferait dire au desk que
       l'encours est tombé à zéro. */
    let jour = sessionDate;
    if (!jour) {
      const { data, error } = await db().from("debt_outstandings").select("session_date").order("session_date", { ascending: false }).limit(1);
      if (error) fail("encoursDette", error);
      jour = (data as { session_date: string }[] | null)?.[0]?.session_date;
      if (!jour) return [];
    }
    const data = await parLots<Record<string, unknown>>("encoursDette", (de, a) => db().from("debt_outstandings").select("*").eq("session_date", jour).order("outstanding", { ascending: false }).order("session_date").order("isin").range(de, a));
    return (data as Record<string, unknown>[]).map((r) => ({
      sessionDate: r.session_date as string,
      isin: r.isin as string,
      mnemo: (r.mnemo as string) ?? "",
      issuer: r.issuer as string,
      designation: r.designation as string,
      couponRate: Number(r.coupon_rate),
      firstListedOn: (r.first_listed_on as string) ?? "",
      amountRaised: Number(r.amount_raised),
      units: Number(r.units),
      nominalRemaining: Number(r.nominal_remaining),
      pricePct: Number(r.price_pct),
      outstanding: Number(r.outstanding),
      maturityYears: Number(r.maturity_years),
      amortisation: (r.amortisation as string) ?? "",
      periodicity: (r.periodicity as string) ?? "",
      previousCouponOn: (r.previous_coupon_on as string) ?? "",
      nextCouponOn: (r.next_coupon_on as string) ?? "",
      netYieldPct: r.net_yield_pct == null ? undefined : Number(r.net_yield_pct),
      turnoverPct: r.turnover_pct == null ? undefined : Number(r.turnover_pct),
      readerVersion: r.reader_version == null ? undefined : Number(r.reader_version),
    }));
  },
  async listQuotes(isin, limit = 60) {
    const data = await jusqua<unknown>("listQuotes", limit, (de, a) => db().from("quotes").select("*").eq("isin", isin).order("session_date", { ascending: false }).order("isin").range(de, a));
    return (data as QuoteRow[]).map(toQuote);
  },
  async quotesOn(sessionDate) {
    const data = await parLots<unknown>("quotesOn", (de, a) => db().from("quotes").select("*").eq("session_date", sessionDate).order("isin").order("session_date").range(de, a));
    return (data as QuoteRow[]).map(toQuote);
  },
  async actionQuotesSince(depuis) {
    const data = await parLots<unknown>("actionQuotesSince", (de, a) => db().from("quotes").select("*").eq("instrument", "action").gte("session_date", depuis).order("session_date").order("isin").range(de, a));
    return (data as QuoteRow[]).map(toQuote);
  },
  async marketMovements() {
    /* UNE FONCTION EN BASE, et non une lecture suivie d'un recoupement ici :
       la différence d'ensembles porte sur toutes les séances à la fois, donc
       sur toute la table. La rapatrier coûterait vingt-deux mille cotations
       par ouverture de page, là où un passage sur place rend 807 lignes. */
    const { data, error } = await db().rpc("market_movements");
    if (error) fail("marketMovements", error);
    return (data as { session_date: string; prev_date: string; partis: number; arrivees: number }[]).map((r) => ({
      sessionDate: r.session_date,
      prevDate: r.prev_date,
      partis: r.partis,
      arrivees: r.arrivees,
    }));
  },
  async quoteActivity(since) {
    /* CETTE BOUCLE ÉTAIT ÉCRITE À LA MAIN, et elle a échappé à la première
       clause de l'épreuve parce qu'elle disait « from » là où les quatre
       autres disaient « de ». Une clause qui garde un nom de variable ne
       garde rien : élargie, elle en a trouvé trois de plus, celle-ci
       comprise. Elles paginaient sans ORDRE, ce qui n'a rien perdu sur le
       relevé du 29 octobre 2026 — 9 542 lignes sur la fenêtre d'un an,
       recollées sans perte — mais par la grâce de l'ordre physique du balayage
       séquentiel, pas par une promesse : un plan parallèle, un VACUUM ou une
       écriture concurrente suffisent à décaler deux pages. */
    const lignes = await parLots<{ isin: string; session_date: string; volume_traded: number; value_traded: string | number; trades: number }>("quoteActivity", (de, a) =>
      db().from("quotes").select("isin, session_date, volume_traded, value_traded, trades").gte("session_date", since).order("isin").order("session_date").range(de, a),
    );
    return lignes.map((r) => ({ isin: r.isin, sessionDate: r.session_date, volumeTraded: Number(r.volume_traded ?? 0), valueTraded: Number(r.value_traded ?? 0), trades: Number(r.trades ?? 0) }));
  },
  async latestQuotes() {
    const data = await parLots<unknown>("latestQuotes", (de, a) => db().from("latest_quotes").select("*").order("isin").range(de, a));
    return (data as QuoteRow[]).map(toQuote);
  },
  async nominauxDeReference(avant) {
    const { data, error } = await db().rpc("nominaux_de_reference", { avant });
    if (error) {
      /* Migration 0093 pas encore appliquée : une carte vide rend au lecteur
         le comportement d'avant la seconde identité, c'est-à-dire une lecture
         plus pauvre mais jamais fausse. Le refuser serait pire : la séance
         entière ne serait pas lue. */
      if (/nominaux_de_reference/.test(error.message)) return new Map<string, number>();
      fail("nominauxDeReference", error);
    }
    return new Map((data as { isin: string; nominal: string | number }[]).map((r) => [r.isin, Number(r.nominal)]));
  },
  async upsertFundNavs(navs) {
    if (!navs.length) return;
    /**
     * UNE SEULE LIGNE PAR COUPLE (FONDS, DATE) DANS UN MÊME LOT.
     *
     * Postgres refuse qu'un « on conflict do update » touche deux fois la même
     * ligne, et il a raison : rien ne dit laquelle des deux l'emporterait.
     * Mais le refus emporte TOUT le lot, donc la séance entière était perdue
     * pour un doublon, sans qu'aucune cotation ni aucune VL ne s'écrive.
     *
     * LE DOUBLON VIENT DU BULLETIN, ET IL EST ATTENDU. La table des OPCVM y
     * paraît jusqu'à quatre fois, par période de variation, et un fonds
     * hebdomadaire reparaît au mensuel avec la même valeur et la même date.
     * La clef se fabrique du nom indépendamment des espaces, précisément pour
     * que « FCP BGFI Bank ATLAS » et « FCP BGFIBank ATLAS » ne fassent qu'un
     * fonds : le 7 août 2023 la bourse a écrit les deux DANS LE MÊME
     * BULLETIN, les deux clefs se sont rejointes, et l'écriture est morte.
     * Mesuré le 12 octobre 2026 à la relecture de 2023 : une séance sur 124.
     *
     * LA DERNIÈRE L'EMPORTE, et c'est le bon choix : le lecteur range les
     * variations mensuelle et trimestrielle sur l'occurrence la plus tardive,
     * qui porte donc le plus d'informations.
     */
    const parCouple = new Map<string, FundNav>();
    for (const n of navs) parCouple.set(`${n.fundKey}\u0000${n.navDate}`, n);
    const { error } = await db()
      .from("fund_navs")
      .upsert([...parCouple.values()].map(fromNav), { onConflict: "fund_key,nav_date" });
    if (error) fail("upsertFundNavs", error);
  },
  async listFundNavs(fundKey, limit = 60) {
    const data = await jusqua<unknown>("listFundNavs", limit, (de, a) => db().from("fund_navs").select("*").eq("fund_key", fundKey).order("nav_date", { ascending: false }).order("fund_key").range(de, a));
    return (data as NavRow[]).map(toNav);
  },
  /**
   * Les VL de plusieurs fonds, en une seule lecture paginée.
   *
   * PostgREST rend mille lignes au plus ; l'historique en compte davantage, donc
   * on avance par tranches jusqu'à la fin. Trois colonnes suffisent : la courbe
   * ne dessine que des valeurs et deux dates.
   */
  async listFundCurves(keys, points = 60) {
    const out = new Map<string, FundCurve>();
    if (!keys.length) return out;
    const rows = await parLots<{ fund_key: string; nav_date: string; nav: string }>("listFundCurves", (de, a) =>
      db().from("fund_navs").select("fund_key, nav_date, nav").in("fund_key", keys).order("nav_date", { ascending: true }).order("fund_key").range(de, a),
    );
    const by = new Map<string, { navDate: string; nav: number }[]>();
    for (const r of rows) {
      const list = by.get(r.fund_key);
      const one = { navDate: r.nav_date, nav: N(r.nav) };
      if (list) list.push(one);
      else by.set(r.fund_key, [one]);
    }
    for (const [key, list] of by) {
      const curve = fundCurveFrom(list, points);
      if (curve) out.set(key, curve);
    }
    return out;
  },
  async latestFundNavs() {
    const data = await parLots<unknown>("latestFundNavs", (de, a) => db().from("latest_fund_navs").select("*").order("name").order("fund_key").range(de, a));
    return (data as NavRow[]).map(toNav);
  },
  async fundNavDates(since) {
    // Une fenêtre d'un an sur quarante-six fonds hebdomadaires compte deux
    // mille quatre cents lignes : par lots, et dans un ordre total.
    const lignes = await parLots<{ fund_key: string; nav_date: string }>("fundNavDates", (de, a) =>
      db().from("fund_navs").select("fund_key, nav_date").gte("nav_date", since).order("fund_key").order("nav_date").range(de, a),
    );
    return lignes.map((r) => ({ fundKey: r.fund_key, navDate: r.nav_date }));
  },

  async listAuctionResults(filter) {
    const f = filter ?? {};
    /* Sept appels de la maison en demandent entre mille et cinq mille — dont
       l'export CSV des adjudications. Voir « jusqua ». */
    const data = await jusqua<unknown>("listAuctionResults", f.limit ?? 200, (de, a) => {
      let q = db().from("auction_results").select("*").order("session_on", { ascending: false });
      if (f.codeEmission) q = q.eq("code_emission", f.codeEmission);
      if (f.instrument) q = q.eq("instrument", f.instrument);
      if (f.tenor) q = q.eq("tenor", f.tenor);
      if (f.country) q = q.eq("country", f.country);
      if (f.confirmed === true) q = q.not("confirmed_by", "is", null);
      if (f.confirmed === false) q = q.is("confirmed_by", null);
      return q.order("id").range(de, a);
    });
    return (data as AuctionResultRow[]).map(toAuctionResult);
  },
  async getAuctionResult(id) {
    const { data, error } = await db().from("auction_results").select("*").eq("id", id).maybeSingle();
    if (error) fail("getAuctionResult", error);
    return data ? toAuctionResult(data as AuctionResultRow) : undefined;
  },
  async upsertAuctionResult(r) {
    // Ce qu'un second passage du robot ne doit pas défaire.
    //
    // La relecture du desk d'abord : le robot repasse, la confirmation reste.
    //
    // La pièce ensuite, et celle-là s'est perdue pour de bon. Le robot rapatrie
    // le communiqué et rend « undefined » quand la BEAC ne répond pas, ce qui
    // arrive : elle renvoie des 502 par intermittence. Écrit tel quel, cet
    // « undefined » devenait un null, et un passage malchanceux effaçait la
    // référence d'un document déjà gardé. Une séance congolaise l'a perdue ainsi
    // entre deux exécutions à quarante minutes d'intervalle, et l'écran de
    // relecture n'avait plus rien à montrer.
    //
    // Un champ vide ne remplace donc jamais un champ rempli : le robot ajoute ce
    // qu'il a, il ne retire pas ce qu'il n'a pas.
    /**
     * LA CLEF D UNE SEANCE N EST PAS L ADRESSE DE SA PIECE.
     *
     * La BEAC publie la meme seance deux fois, en francais et en traduction :
     * se clore sur `source_url` en faisait deux lignes, et trente-huit
     * seances ont compte double le 15 octobre 2026. Ce qui identifie une
     * seance est le Tresor, le jour, et la ligne ouverte (migration 0108).
     *
     * SANS CODE, ON RETOMBE SUR L ADRESSE : six communiques n en impriment
     * pas, et deux seances sans code le meme jour ne sont pas la meme, le
     * Gabon ayant adjuge un BTA et un OTA le 12 juin 2019.
     */
    const parSeance = r.codeEmission ? { country: r.country, session_on: r.sessionOn, code_emission: r.codeEmission } : undefined;
    const ancienne = parSeance
      ? await db().from("auction_results").select("confirmed_by, confirmed_at, file_key").match(parSeance).maybeSingle()
      : await db().from("auction_results").select("confirmed_by, confirmed_at, file_key").eq("source_url", r.sourceUrl).maybeSingle();
    const kept = ancienne.data;
    const row = fromAuctionResult(r);
    if (kept?.confirmed_by) {
      row.confirmed_by = kept.confirmed_by;
      row.confirmed_at = kept.confirmed_at;
    }
    if (kept?.file_key && !r.fileKey) row.file_key = kept.file_key;
    row.updated_at = new Date().toISOString();
    const { data, error } = await db()
      .from("auction_results")
      .upsert(row, { onConflict: parSeance ? "country,session_on,code_emission" : "source_url" })
      .select("*")
      .single();
    if (error) fail("upsertAuctionResult", error);
    return toAuctionResult(data as AuctionResultRow);
  },
  async latestBeacCurve() {
    const { data, error } = await db().from("beac_curves").select("*").order("mois", { ascending: false }).limit(1).maybeSingle();
    if (error) fail("latestBeacCurve", error);
    if (!data) return undefined;
    return { numero: data.numero, mois: data.mois, source: data.source, releveLe: data.releve_le, series: data.series };
  },

  async saveBeacCurve(c) {
    const { error } = await db()
      .from("beac_curves")
      .upsert({ numero: c.numero, mois: c.mois, source: c.source, releve_le: c.releveLe, series: c.series, updated_at: new Date().toISOString() }, { onConflict: "numero" });
    if (error) fail("saveBeacCurve", error);
  },

  async listEmissionNotices(filter) {
    /* Deux appels en demandent mille et deux mille. Voir « jusqua ». */
    const data = await jusqua<unknown>("listEmissionNotices", filter?.limit ?? 500, (de, a) => {
      let q = db().from("emission_notices").select("*").order("session_on", { ascending: false });
      if (filter?.codeEmission) q = q.eq("code_emission", filter.codeEmission);
      if (filter?.country) q = q.eq("country", filter.country);
      if (filter?.confirmed === true) q = q.not("confirmed_by", "is", null);
      if (filter?.confirmed === false) q = q.is("confirmed_by", null);
      return q.order("id").range(de, a);
    });
    return data.map((x) => toEmissionNotice(x as EmissionNoticeRow));
  },
  async upsertEmissionNotice(n) {
    // Ce qu'un second passage du robot ne doit pas défaire : la relecture du
    // desk, et la pièce déjà rapatriée. La BEAC renvoie des 502 par
    // intermittence, et un passage malchanceux ne doit pas effacer un document
    // qu'un passage heureux avait gardé.
    const { data: kept } = await db().from("emission_notices").select("confirmed_by, confirmed_at, file_key").eq("source_url", n.sourceUrl).maybeSingle();
    const row = fromEmissionNotice(n);
    if (kept?.confirmed_by) {
      row.confirmed_by = kept.confirmed_by;
      row.confirmed_at = kept.confirmed_at;
    }
    if (kept?.file_key && !n.fileKey) row.file_key = kept.file_key;
    row.updated_at = new Date().toISOString();
    const { data, error } = await db().from("emission_notices").upsert(row, { onConflict: "source_url" }).select("*").single();
    if (error) fail("upsertEmissionNotice", error);
    return toEmissionNotice(data as EmissionNoticeRow);
  },
  async updateEmissionNotice(id, patch) {
    const row = fromEmissionNotice(patch);
    row.updated_at = new Date().toISOString();
    const { data, error } = await db().from("emission_notices").update(row).eq("id", id).select("*").single();
    if (error) fail("updateEmissionNotice", error);
    return toEmissionNotice(data as EmissionNoticeRow);
  },
  async insertAuctionResults(rows) {
    // Par paquets : une séance déjà présente (même pays, même jour, même code) est laissée telle quelle, ce qui rend l'import rejouable sans rien défaire.
    let n = 0;
    for (let i = 0; i < rows.length; i += 250) {
      const lot = rows.slice(i, i + 250).map((r) => ({ ...fromAuctionResult(r), updated_at: new Date().toISOString() }));
      const { data, error } = await db().from("auction_results").upsert(lot, { onConflict: "country,session_on,code_emission", ignoreDuplicates: true }).select("id");
      if (error) fail("insertAuctionResults", error);
      n += data?.length ?? 0;
    }
    return n;
  },
  async listPaysIndicateurs() {
    const data = await parLots<PaysIndicateurRow>("listPaysIndicateurs", (de, a) => db().from("pays_indicateurs").select("*").order("pays").order("indicateur").order("annee").range(de, a));
    return data.map(toPaysIndicateur);
  },
  async upsertPaysIndicateurs(rows) {
    if (!rows.length) return 0;
    for (let i = 0; i < rows.length; i += 500) {
      const lot = rows.slice(i, i + 500).map((r) => ({ pays: r.pays, indicateur: r.indicateur, annee: r.annee, valeur: r.valeur, source: r.source, estime: r.estime, lu_le: r.luLe }));
      const { error } = await db().from("pays_indicateurs").upsert(lot, { onConflict: "pays,indicateur,annee" });
      if (error) fail("upsertPaysIndicateurs", error);
    }
    return rows.length;
  },
  async listEntiteFaits(entite) {
    let q = db().from("entite_faits").select("*").order("date_fait", { ascending: false }).order("saisi_le", { ascending: false }).limit(1000);
    if (entite) q = q.eq("entite", entite);
    const { data, error } = await q;
    if (error) fail("listEntiteFaits", error);
    return (data as EntiteFaitRow[]).map(toEntiteFait);
  },
  async addEntiteFait(f) {
    const { data, error } = await db().from("entite_faits").insert({ entite: f.entite, genre: f.genre, organisme: f.organisme, valeur: f.valeur, perspective: f.perspective ?? null, unite: f.unite ?? null, date_fait: f.dateFait, url: f.url, saisi_par: f.saisiPar }).select("*").single();
    if (error) fail("addEntiteFait", error);
    return toEntiteFait(data as EntiteFaitRow);
  },
  async deleteEntiteFait(id) {
    const { data, error } = await db().from("entite_faits").delete().eq("id", id).select("*");
    if (error) fail("deleteEntiteFait", error);
    const row = (data as EntiteFaitRow[] | null)?.[0];
    return row ? toEntiteFait(row) : undefined;
  },
  async listPiecesArchivees(entite) {
    let q = db().from("pieces_archivees").select("*").order("archive_le", { ascending: false }).limit(1000);
    if (entite) q = q.eq("entite", entite);
    const { data, error } = await q;
    if (error) fail("listPiecesArchivees", error);
    return (data as PieceRow[]).map(toPiece);
  },
  async addPieceArchivee(p) {
    const { data, error } = await db().from("pieces_archivees").insert({ entite: p.entite, objet: p.objet, titre: p.titre, editeur: p.editeur, url_origine: p.urlOrigine ?? null, cle: p.cle, sha256: p.sha256, taille: p.taille, type_mime: p.typeMime, archive_le: p.archiveLe, archive_par: p.archivePar }).select("*").single();
    if (error) fail("addPieceArchivee", error);
    return toPiece(data as PieceRow);
  },
  async upsertBudgetEtat(b) {
    const row = {
      pays: b.pays, exercice: b.exercice, millesime: b.millesime, loi: b.loi, promulguee_le: b.promulgueeLe ?? null, hypotheses: b.hypotheses ?? [], budget_total: b.budgetTotal ?? null,
      recettes: b.recettes, depenses: b.depenses, solde_declare: b.soldeDeclare ?? null, besoin_de_financement: b.besoinDeFinancement ?? null, financement: b.financement,
      source: b.source, references_pieces: b.references ?? [], a_relever: b.aRelever ?? [], updated_at: new Date().toISOString(),
    };
    const { error } = await db().from("budgets_etats").upsert(row, { onConflict: "pays,exercice" });
    if (error) fail("upsertBudgetEtat", error);
    return b;
  },
  async listOjaImports() {
    const { data, error } = await db().from("oja_imports").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) fail("listOjaImports", error);
    return (data as OjaImportRow[]).map(toOjaImport);
  },
  async createOjaImport(i) {
    const { data, error } = await db().from("oja_imports").insert(fromOjaImport(i)).select("*").single();
    if (error) fail("createOjaImport", error);
    return toOjaImport(data as OjaImportRow);
  },
  async updateOjaImport(id, patch) {
    const { data, error } = await db().from("oja_imports").update({
      ...(patch.exclu !== undefined ? { exclu: patch.exclu } : {}),
      ...(patch.nouvelles !== undefined ? { nouvelles: patch.nouvelles } : {}),
      ...(patch.excluMotif !== undefined ? { exclu_motif: patch.excluMotif } : {}),
      ...(patch.excluPar !== undefined ? { exclu_par: patch.excluPar } : {}),
      ...(patch.excluLe !== undefined ? { exclu_le: patch.excluLe } : {}),
      ...(patch.efface ? { exclu_motif: null, exclu_par: null, exclu_le: null } : {}),
    }).eq("id", id).select("*").single();
    if (error) fail("updateOjaImport", error);
    return toOjaImport(data as OjaImportRow);
  },
  async reopenAuctionResult(id) {
    const { data, error } = await db().from("auction_results").update({ confirmed_by: null, confirmed_at: null, updated_at: new Date().toISOString() }).eq("id", id).select("*").single();
    if (error) fail("reopenAuctionResult", error);
    return toAuctionResult(data as AuctionResultRow);
  },
  async updateAuctionResult(id, patch) {
    const { data, error } = await db().from("auction_results").update({ ...fromAuctionResult(patch), updated_at: new Date().toISOString() }).eq("id", id).select("*").single();
    if (error) fail("updateAuctionResult", error);
    return toAuctionResult(data as AuctionResultRow);
  },

  async listIssuerDocuments(mnemo) {
    const data = await parLots<IssuerDocRow>("listIssuerDocuments", (de, a) => {
      let q = db().from("issuer_documents").select("*").order("year", { ascending: false }).order("id");
      if (mnemo) q = q.eq("mnemo", mnemo);
      return q.range(de, a);
    });
    return data.map(toIssuerDoc);
  },
  async upsertIssuerDocument(d) {
    const { data, error } = await db().from("issuer_documents").upsert({ mnemo: d.mnemo, kind: d.kind, year: d.year ?? null, title: d.title, source_url: d.sourceUrl, file_key: d.fileKey ?? null, bytes: d.bytes ?? null, has_text: d.hasText ?? null, collected_at: d.collectedAt }, { onConflict: "source_url" }).select("*").single();
    if (error) fail("upsertIssuerDocument", error);
    return toIssuerDoc(data as IssuerDocRow);
  },
  async listNews() {
    let data: NewsRow[];
    try {
      data = await parLots<NewsRow>("listNews", (de, a) => db().from("news").select("*").order("published_at", { ascending: false }).order("id").range(de, a));
    } catch (e) {
      if (/news/.test((e as Error).message)) return []; // migration 0025 not applied yet
      throw e;
    }
    return data.map(toNews);
  },
  async upsertNews(n) {
    const { error } = await db().from("news").upsert(fromNews(n), { onConflict: "id" });
    if (error) fail("upsertNews", error);
  },
  async deleteNews(id) {
    const { error } = await db().from("news").delete().eq("id", id);
    if (error) fail("deleteNews", error);
  },
};

type NewsRow = {
  id: string;
  url: string;
  domain: string;
  title: string;
  title_en: string | null;
  why: string;
  why_en: string | null;
  source: string;
  format: string | null;
  published_at: string;
  rubric: string;
  links: NewsItem["links"];
  featured: boolean;
  status: string;
  visible_until: string | null;
  received_from: string | null;
  note: string | null;
  page_title: string | null;
  link_ok: boolean | null;
  link_checked_at: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
  published_by: string | null;
  version: number;
};
const toNews = (r: NewsRow): NewsItem => ({
  id: r.id,
  url: r.url,
  domain: r.domain,
  title: r.title,
  titleEn: u(r.title_en),
  why: r.why,
  whyEn: u(r.why_en),
  source: r.source,
  format: u(r.format),
  publishedAt: r.published_at,
  rubric: r.rubric as NewsItem["rubric"],
  links: r.links ?? [],
  featured: r.featured,
  status: r.status as NewsItem["status"],
  visibleUntil: u(r.visible_until),
  receivedFrom: u(r.received_from),
  note: u(r.note),
  pageTitle: u(r.page_title),
  linkOk: r.link_ok ?? undefined,
  linkCheckedAt: u(r.link_checked_at),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  updatedBy: u(r.updated_by),
  publishedBy: u(r.published_by),
  version: r.version,
});
const fromNews = (n: NewsItem): NewsRow => ({
  id: n.id,
  url: n.url,
  domain: n.domain,
  title: n.title,
  title_en: n.titleEn ?? null,
  why: n.why,
  why_en: n.whyEn ?? null,
  source: n.source,
  format: n.format ?? null,
  published_at: n.publishedAt,
  rubric: n.rubric,
  links: n.links,
  featured: n.featured,
  status: n.status,
  visible_until: n.visibleUntil ?? null,
  received_from: n.receivedFrom ?? null,
  note: n.note ?? null,
  page_title: n.pageTitle ?? null,
  link_ok: n.linkOk ?? null,
  link_checked_at: n.linkCheckedAt ?? null,
  created_at: n.createdAt,
  updated_at: n.updatedAt,
  updated_by: n.updatedBy ?? null,
  published_by: n.publishedBy ?? null,
  version: n.version,
});

/* ---------------- Mandats de prélèvement (migration 0074) ---------------- */

type MandatRow = {
  id: string;
  ref: string;
  user_id: string;
  objet: "provision" | "instruction";
  standing_id?: string | null;
  bank_name: string;
  bank_account: string;
  account_holder: string;
  day_of_month?: number | null;
  amount: number | string;
  state: "actif" | "suspendu" | "revoque";
  signed_at?: string | null;
  signed_method?: string | null;
  signed_to?: string | null;
  doc_id?: string | null;
  pending_code_hash?: string | null;
  pending_code_at?: string | null;
  pending_code_tries?: number | null;
  pending_code_to?: string | null;
  revoked_at?: string | null;
  revoked_reason?: string | null;
  rejects?: number | null;
  copy_required?: boolean | null;
  copy_key?: string | null;
  copy_name?: string | null;
  copy_type?: string | null;
  copy_received_at?: string | null;
  verified_at?: string | null;
  verified_by?: string | null;
  refusal_reason?: string | null;
  refused_at?: string | null;
  reminded_at?: string | null;
  created_at: string;
  updated_at: string;
};

const toMandat = (r: MandatRow): MandatPrelevement => ({
  id: r.id,
  ref: r.ref,
  userId: r.user_id,
  objet: r.objet,
  standingId: u(r.standing_id),
  bankName: r.bank_name,
  bankAccount: r.bank_account,
  accountHolder: r.account_holder,
  dayOfMonth: r.day_of_month ?? undefined,
  amount: Number(r.amount),
  state: r.state,
  signedAt: u(r.signed_at),
  signedMethod: u(r.signed_method),
  signedTo: u(r.signed_to),
  docId: u(r.doc_id),
  pendingCodeHash: u(r.pending_code_hash),
  pendingCodeAt: u(r.pending_code_at),
  pendingCodeTries: r.pending_code_tries ?? 0,
  pendingCodeTo: u(r.pending_code_to),
  revokedAt: u(r.revoked_at),
  revokedReason: u(r.revoked_reason),
  rejects: r.rejects ?? 0,
  copieRequise: r.copy_required ?? undefined,
  copieKey: u(r.copy_key),
  copieNom: u(r.copy_name),
  copieType: u(r.copy_type),
  copieRecueLe: u(r.copy_received_at),
  verifieLe: u(r.verified_at),
  verifiePar: u(r.verified_by),
  refusMotif: u(r.refusal_reason),
  refusLe: u(r.refused_at),
  relanceLe: u(r.reminded_at),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/* ---------------- Virements entrants (migration 0075) ---------------- */

type VirementRow = {
  id: string;
  fingerprint: string;
  at: string;
  amount: number | string;
  payer: string;
  motif?: string | null;
  bank_ref?: string | null;
  state: "recu" | "rattache" | "restitue";
  user_id?: string | null;
  cash_entry?: string | null;
  note?: string | null;
  read_by?: string | null;
  closed_at?: string | null;
  closed_by?: string | null;
  closed_reason?: string | null;
  created_at: string;
};

/* ---------------- Versements par mobile money (migration 0138) ---------------- */

type VersementMMRow = {
  id: string;
  user_id: string;
  country: string;
  operator: "orange" | "mtn";
  msisdn: string;
  amount: number | string;
  fee: number | string;
  state: "en_attente" | "regle" | "refuse" | "expire";
  idempotency_key: string;
  provider_ref?: string | null;
  reason?: string | null;
  cash_entry?: string | null;
  credit_claimed_at?: string | null;
  created_at: string;
  settled_at?: string | null;
};

const toVersementMM = (r: VersementMMRow): VersementMM => ({
  id: r.id,
  userId: r.user_id,
  pays: r.country,
  operator: r.operator,
  msisdn: r.msisdn,
  amount: Number(r.amount),
  fee: Number(r.fee),
  state: r.state,
  idempotencyKey: r.idempotency_key,
  providerRef: u(r.provider_ref),
  reason: u(r.reason),
  cashEntry: u(r.cash_entry),
  creditReclameLe: u(r.credit_claimed_at),
  createdAt: r.created_at,
  settledAt: u(r.settled_at),
});

/* ---------------- Remises et tirages (migration 0076) ---------------- */

type RemiseRow = { id: string; ref: string; due_on: string; state: "preparee" | "remise"; created_at: string; created_by?: string | null; handed_at?: string | null; handed_by?: string | null };

const toRemise = (r: RemiseRow): RemiseDePrelevement => ({
  id: r.id,
  ref: r.ref,
  dueOn: r.due_on,
  state: r.state,
  createdAt: r.created_at,
  createdBy: u(r.created_by),
  handedAt: u(r.handed_at),
  handedBy: u(r.handed_by),
});

type TirageRow = {
  id: string;
  ref: string;
  batch_id?: string | null;
  mandate_id: string;
  user_id: string;
  due_on: string;
  amount: number | string;
  state: Tirage["state"];
  announced_at?: string | null;
  notice_sent: boolean;
  notice_error?: string | null;
  handed_at?: string | null;
  settled_at?: string | null;
  reject_code?: Tirage["rejectCode"] | null;
  reject_note?: string | null;
  cash_entry?: string | null;
  created_at: string;
};

const toTirage = (r: TirageRow): Tirage => ({
  id: r.id,
  ref: r.ref,
  remiseId: u(r.batch_id),
  mandatId: r.mandate_id,
  userId: r.user_id,
  dueOn: r.due_on,
  amount: Number(r.amount),
  state: r.state,
  announcedAt: u(r.announced_at),
  noticeSent: Boolean(r.notice_sent),
  noticeError: u(r.notice_error),
  handedAt: u(r.handed_at),
  settledAt: u(r.settled_at),
  rejectCode: r.reject_code ?? undefined,
  rejectNote: u(r.reject_note),
  cashEntry: u(r.cash_entry),
  createdAt: r.created_at,
});

const toVirement = (r: VirementRow): VirementRecu => ({
  id: r.id,
  fingerprint: r.fingerprint,
  at: r.at,
  amount: Number(r.amount),
  payer: r.payer,
  motif: u(r.motif),
  bankRef: u(r.bank_ref),
  state: r.state,
  userId: u(r.user_id),
  cashEntry: u(r.cash_entry),
  note: u(r.note),
  readBy: u(r.read_by),
  closedAt: u(r.closed_at),
  closedBy: u(r.closed_by),
  closedReason: u(r.closed_reason),
  createdAt: r.created_at,
});
