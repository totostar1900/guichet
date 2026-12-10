import "server-only";
import { audit } from "@/lib/audit";
import { repo } from "@/lib/data";
import {
  DELAI_DE_VALIDATION_S,
  EST_FINAL,
  fraisDuVersement,
  libelleDuCredit,
  montantValide,
  normaliserNumero,
  OPERATEURS,
  PAYS_OUVERTS,
  pieceDuCredit,
  type AvisMM,
  type OperateurMM,
  type VersementMM,
} from "@/lib/domain/mobile-money";
import { noter } from "@/lib/journal";
import { direLeVersement } from "@/lib/notify/mobile-money";
import { passerelle, SIMULATION_DELAI_S, simulationRefuse } from "./passerelle";

/**
 * LES TROIS GESTES D'UN VERSEMENT PAR MOBILE MONEY, côté serveur : demander, lire l'avis, créditer.
 * Les règles sont dans `domain/mobile-money.ts` ; ici, l'ordre des écritures.
 */

/** Une prise de crédit plus ancienne que cela, sans mouvement, est tombée en route : le passage suivant la reprend. */
const PRISE_DU_CREDIT_S = 60;

export type DemandeResult = { ok: true; versement: VersementMM } | { ok: false; error: string };

/**
 * DEMANDER. Une ligne « en attente » est écrite AVANT d'appeler l'agrégateur : si l'appel tombe, il reste une demande connue,
 * marquée refusée avec sa raison, plutôt qu'un débit sans trace. La clef d'idempotence vient du navigateur (une par ouverture du
 * formulaire) : un double appui retombe sur la même ligne.
 */
export async function demanderUnVersement(p: { userId: string; pays: string; operator: OperateurMM; saisie: string; amount: number; cle: string }): Promise<DemandeResult> {
  const pass = passerelle();
  if (!pass?.prete) return { ok: false, error: "Le versement par mobile money n'est pas encore ouvert." };
  const pays = PAYS_OUVERTS[p.pays];
  if (!pays) return { ok: false, error: "Ce pays n'est pas encore ouvert au versement par mobile money." };
  if (!pays.operateurs.includes(p.operator)) return { ok: false, error: "Cet opérateur n'est pas proposé dans ce pays." };
  const msisdn = normaliserNumero(p.saisie, p.pays);
  if (!msisdn) return { ok: false, error: "Ce numéro n'est pas un numéro de portable du pays : neuf chiffres, qui commencent par 6." };
  if (!montantValide(p.amount)) return { ok: false, error: "Indiquez le montant à verser, en francs entiers." };
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(p.cle)) return { ok: false, error: "Demande incomplète : rechargez la page." };

  const r = repo();
  const deja = await r.findVersementMM({ idempotencyKey: p.cle });
  if (deja) return deja.userId === p.userId ? { ok: true, versement: deja } : { ok: false, error: "Demande introuvable." };

  /* UNE SEULE DEMANDE VIVANTE À LA FOIS : tant qu'une demande attend la validation, une deuxième, d'un autre montant, enverrait deux
     invites sur le même téléphone. Le client reprend celle qui attend. */
  const enCours = (await r.listVersementsMM({ userId: p.userId, state: "en_attente" })).find((v) => Date.now() - Date.parse(v.createdAt) < DELAI_DE_VALIDATION_S * 1000);
  if (enCours) return { ok: true, versement: enCours };

  let v: VersementMM;
  try {
    v = await r.addVersementMM({ userId: p.userId, pays: p.pays, operator: p.operator, msisdn, amount: p.amount, fee: fraisDuVersement(p.amount), idempotencyKey: p.cle });
  } catch {
    // La même clef est arrivée deux fois à la fois : l'une des deux a gagné, on relit celle-là.
    const l = await r.findVersementMM({ idempotencyKey: p.cle });
    return l && l.userId === p.userId ? { ok: true, versement: l } : { ok: false, error: "La demande n'a pas pu être enregistrée. Réessayez." };
  }
  await audit("versement_mm.demande", "versement_mm", v.id, { after: { amount: v.amount, operator: v.operator, pays: v.pays, msisdn: `…${v.msisdn.slice(-3)}` }, reason: `Demande de versement de ${v.amount} FCFA par ${OPERATEURS[v.operator].nom}`, actor: p.userId });

  try {
    const { providerRef } = await pass.initier({ versementId: v.id, reference: v.id, amount: v.amount, msisdn: v.msisdn, operator: v.operator });
    v = await r.completerVersementMM(v.id, { providerRef });
  } catch (e) {
    const raison = e instanceof Error ? e.message : "demande non transmise";
    const fermé = await r.transiterVersementMM(v.id, "en_attente", { state: "refuse", reason: `non transmise : ${raison}` });
    await audit("versement_mm.refuse", "versement_mm", v.id, { after: { reason: raison }, reason: "La demande n'a pas pu partir chez l'agrégateur", actor: "système" });
    return { ok: true, versement: fermé ?? v };
  }
  return { ok: true, versement: v };
}

/**
 * APPLIQUER UN AVIS. Idempotent : l'écriture d'état est conditionnelle, donc un avis rejoué ou simultané ne règle qu'une fois.
 * Un versement déjà « réglé » mais sans mouvement (le crédit avait échoué) est réparé ici : on recrédite, une fois.
 */
export async function appliquerUnAvis(avis: AvisMM): Promise<VersementMM | undefined> {
  const r = repo();
  const v = avis.versementId ? await r.getVersementMM(avis.versementId) : avis.providerRef ? await r.findVersementMM({ providerRef: avis.providerRef }) : undefined;
  if (!v) return undefined;
  let courant = v;
  if (v.state === "en_attente") {
    const t = await r.transiterVersementMM(v.id, "en_attente", { state: avis.etat, reason: avis.reason, providerRef: avis.providerRef ?? v.providerRef });
    if (t) {
      courant = t;
      await audit(`versement_mm.${avis.etat}`, "versement_mm", v.id, { before: { state: "en_attente" }, after: { state: avis.etat, reason: avis.reason, providerRef: t.providerRef }, reason: `Avis de l'opérateur : ${avis.etat}`, actor: "agrégateur" });
    } else {
      courant = (await r.getVersementMM(v.id)) ?? v;
    }
  }
  if (courant.state === "regle" && !courant.cashEntry) {
    /* UN SEUL CRÉDITE : l'écriture de prise est conditionnelle, et celui qui ne l'obtient pas relit la ligne au lieu de créditer à son tour. */
    const avant = new Date(Date.now() - PRISE_DU_CREDIT_S * 1000).toISOString();
    courant = (await r.reclamerLeCreditMM(courant.id, avant)) ? await crediter(courant) : ((await r.getVersementMM(courant.id)) ?? courant);
  }
  if (EST_FINAL(courant.state) && courant.state !== v.state) await direLeVersement(courant).catch(() => undefined);
  return courant;
}

/** Porter le règlement à la provision du client : un mouvement « provision », sa pièce, puis le lien sur la ligne. */
async function crediter(v: VersementMM): Promise<VersementMM> {
  const r = repo();
  const entry = await r.addCash({ userId: v.userId, amount: v.amount, kind: "provision", label: libelleDuCredit(v), evidence: pieceDuCredit(v), createdBy: "mobile money" });
  const lie = await r.completerVersementMM(v.id, { cashEntry: entry.id });
  await audit("versement_mm.credite", "client", v.userId, { after: { versement: v.id, entry: entry.id, amount: v.amount }, reason: `${v.amount} FCFA portés à la provision par ${OPERATEURS[v.operator].nom}`, actor: "agrégateur" });
  await noter("versement.regle", { userId: v.userId, objet: v.id, detail: OPERATEURS[v.operator].nom });
  return lie;
}

/**
 * LIRE L'ÉTAT D'UN VERSEMENT, et, en essai à blanc, le faire avancer : la passerelle simulée n'envoie pas d'avis, elle règle
 * (ou refuse) quand l'état est lu après quelques secondes. Avec un vrai agrégateur, cette fonction ne fait que lire.
 */
export async function etatDuVersement(id: string, userId: string): Promise<VersementMM | undefined> {
  const r = repo();
  let v = await r.getVersementMM(id);
  if (!v || v.userId !== userId) return undefined;
  if (v.state === "en_attente" && passerelle()?.simulee && Date.now() - Date.parse(v.createdAt) >= SIMULATION_DELAI_S * 1000) {
    const refus = simulationRefuse(v.msisdn);
    v = (await appliquerUnAvis({ versementId: v.id, providerRef: v.providerRef, etat: refus ? "refuse" : "regle", reason: refus ? "fonds insuffisants" : undefined })) ?? v;
  } else if (v.state === "regle" && !v.cashEntry) {
    v = (await appliquerUnAvis({ versementId: v.id, etat: "regle" })) ?? v;
  }
  return v;
}
