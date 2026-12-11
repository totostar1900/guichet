"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { TRESORS } from "@/lib/domain/place-de-marche";
import { accepterUneProposition, contreProposerUnTour, deposerUneAnnonceDeclaree, peutAllerSurLaPlace, placeOuverte, refuserUneProposition, renouvelerMonAnnonce, repondre, retirerMonAnnonce, signerMonAccord } from "@/lib/place-donnees";

/**
 * LES GESTES DU CLIENT SUR LA PLACE DE MARCHÉ (28 novembre 2026) : déposer, répondre, accepter ou refuser une proposition. Chacun vérifie l'interrupteur et que le client peut participer ; aucun ne reçoit ni
 * ne rend l'identité d'un autre participant.
 */
export type PlaceResult = { ok: true; message: string } | { ok: false; error: string };

const chiffres = (v: unknown): number => Number(String(v ?? "").replace(/[^\d.,]/g, "").replace(",", "."));

const depot = z.object({
  sens: z.enum(["vend", "achete"]),
  tresor: z.enum(TRESORS.map((x) => x.pays) as [string, ...string[]], { message: "Choisissez le Trésor émetteur." }),
  instrument: z.enum(["OTA", "BTA"], { message: "Choisissez l'instrument : OTA ou BTA." }),
  echeance: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "L'échéance s'écrit jour, mois, année."),
  taux: z.preprocess(chiffres, z.number({ message: "Indiquez le taux." })),
  remboursement: z.enum(["in_fine", "amortissable"]).optional().catch(undefined),
  periodicite: z.preprocess((v) => (v === "" || v == null ? undefined : chiffres(v)), z.union([z.literal(1), z.literal(2), z.literal(4)]).optional()).catch(undefined),
  nominal: z.preprocess(chiffres, z.number({ message: "Indiquez la valeur nominale." }).positive("Indiquez la valeur nominale.")),
  isin: z.string().optional(),
  titres: z.preprocess(chiffres, z.number({ message: "Indiquez le nombre de titres." }).min(1, "Indiquez le nombre de titres.")),
  prix: z.preprocess(chiffres, z.number({ message: "Indiquez le prix." }).positive("Indiquez le prix.")),
  decoupage: z.preprocess((v) => v === "on", z.boolean()),
});

async function participant() {
  const s = await requireSession("/place");
  if (!placeOuverte() || !peutAllerSurLaPlace(s)) redirect("/");
  return s;
}

export async function deposer(_prev: PlaceResult | null, form: FormData): Promise<PlaceResult> {
  const s = await participant();
  const p = depot.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Saisie invalide." };
  const d = p.data;
  const r = await deposerUneAnnonceDeclaree(s, {
    sens: d.sens,
    titre: { tresor: d.tresor as (typeof TRESORS)[number]["pays"], instrument: d.instrument, echeance: d.echeance, taux: d.taux, nominal: d.nominal, ...(d.instrument === "OTA" && d.remboursement ? { remboursement: d.remboursement } : {}), ...(d.instrument === "OTA" && d.periodicite ? { periodicite: d.periodicite } : {}), ...(d.isin?.trim() ? { isin: d.isin } : {}) },
    titres: d.titres,
    decoupage: d.decoupage,
    prix: d.prix,
  });
  if (!r.ok) return { ok: false, error: r.erreur };
  revalidatePath("/place");
  redirect("/place?depose=1");
}

const reponse = z.object({ annonceId: z.string().min(1), facial: z.preprocess((v) => (v === "" || v == null ? undefined : chiffres(v)), z.number().optional()), prix: z.preprocess(chiffres, z.number().positive("Indiquez le prix.")) });

export async function repondreAction(_prev: PlaceResult | null, form: FormData): Promise<PlaceResult> {
  const s = await participant();
  const p = reponse.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Saisie invalide." };
  const r = await repondre(s, p.data.annonceId, { facial: p.data.facial, prix: p.data.prix });
  if (!r.ok) return { ok: false, error: r.erreur };
  revalidatePath(`/place/${p.data.annonceId}`);
  redirect(`/place/${p.data.annonceId}/fil/${r.id}`);
}

const tour = z.object({ annonceId: z.string().min(1), propositionId: z.string().min(1), facial: z.preprocess((v) => (v === "" || v == null ? undefined : chiffres(v)), z.number().optional()), prix: z.preprocess(chiffres, z.number().positive("Indiquez le prix.")) });

/** Contre-proposer : un autre prix, une autre quantité. Le tour engage son auteur 48 h. */
export async function contreProposerAction(_prev: PlaceResult | null, form: FormData): Promise<PlaceResult> {
  const s = await participant();
  const p = tour.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Saisie invalide." };
  const r = await contreProposerUnTour(s, p.data.annonceId, p.data.propositionId, { facial: p.data.facial, prix: p.data.prix });
  if (!r.ok) return { ok: false, error: r.erreur };
  revalidatePath(`/place/${p.data.annonceId}`);
  revalidatePath(`/place/${p.data.annonceId}/fil/${p.data.propositionId}`);
  return { ok: true, message: "Contre-proposition envoyée. Elle vous engage 48 heures ; vous serez prévenu de la réponse." };
}

/** Accepter le tour vivant, depuis le fil : l'accord de principe naît, et la page de l'accord s'ouvre. Un refus se dit sur place. */
export async function accepterLeTourAction(_prev: PlaceResult | null, form: FormData): Promise<PlaceResult> {
  const s = await participant();
  const annonceId = String(form.get("annonceId") ?? "");
  const r = await accepterUneProposition(s, annonceId, String(form.get("propositionId") ?? ""));
  revalidatePath(`/place/${annonceId}`);
  if (!r.ok) return { ok: false, error: r.erreur };
  redirect(`/place/accord/${r.id}`);
}

/** Décliner, depuis le fil : la négociation s'arrête. */
export async function declinerLeTourAction(_prev: PlaceResult | null, form: FormData): Promise<PlaceResult> {
  const s = await participant();
  const annonceId = String(form.get("annonceId") ?? "");
  const r = await refuserUneProposition(s, annonceId, String(form.get("propositionId") ?? ""));
  revalidatePath(`/place/${annonceId}`);
  revalidatePath("/place");
  if (!r.ok) return { ok: false, error: r.erreur };
  redirect(`/place/${annonceId}`);
}

export async function accepterAction(form: FormData): Promise<void> {
  const s = await participant();
  const annonceId = String(form.get("annonceId") ?? "");
  const propositionId = String(form.get("propositionId") ?? "");
  const r = await accepterUneProposition(s, annonceId, propositionId);
  revalidatePath(`/place/${annonceId}`);
  if (r.ok) redirect(`/place/accord/${r.id}`);
}

export async function refuserAction(form: FormData): Promise<void> {
  const s = await participant();
  const annonceId = String(form.get("annonceId") ?? "");
  await refuserUneProposition(s, annonceId, String(form.get("propositionId") ?? ""));
  revalidatePath(`/place/${annonceId}`);
  revalidatePath("/place");
}

/** L'annonceur retire son annonce (les propositions ouvertes tombent avec elle). */
export async function retirerMonAnnonceAction(form: FormData): Promise<void> {
  const s = await participant();
  await retirerMonAnnonce(s, String(form.get("annonceId") ?? ""));
  revalidatePath("/place");
  redirect("/place?vue=mes");
}

/** L'annonceur renouvelle son annonce : trente jours de plus. */
export async function renouvelerMonAnnonceAction(form: FormData): Promise<void> {
  const s = await participant();
  await renouvelerMonAnnonce(s, String(form.get("annonceId") ?? ""));
  revalidatePath("/place");
  redirect("/place?vue=mes");
}

/** Signer le contrat d'échange avec le code du compte. */
export async function signerAction(accordId: string, pin: string): Promise<PlaceResult> {
  const s = await participant();
  const r = await signerMonAccord(s, accordId, pin);
  if (!r.ok) return { ok: false, error: r.erreur };
  revalidatePath(`/place/accord/${accordId}`);
  return { ok: true, message: "Contrat signé." };
}
