"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { noter } from "@/lib/journal";
import { OPERATEURS, PAYS_PAR_DEFAUT, type OperateurMM, type VersementMM } from "@/lib/domain/mobile-money";
import { mobileMoneyOuvert } from "@/lib/mobile-money/passerelle";
import { demanderUnVersement, etatDuVersement } from "@/lib/mobile-money/versement";

export type DemandeAction = { ok: true; id: string } | { ok: false; error: string };

/** Ce que l'écran d'attente lit : l'état, et rien de plus (jamais le numéro entier). */
export type EtatLu = { state: VersementMM["state"]; amount: number; operator: OperateurMM; creeLe: string };

/**
 * « ENVOYER » : la demande part chez l'opérateur, le client valide sur son téléphone. Réservé au client connecté : le desk n'a pas de
 * provision à garnir. Les messages d'erreur sont écrits pour être lus tels quels.
 */
export async function demanderLeVersement(_p: DemandeAction | null, form: FormData): Promise<DemandeAction> {
  const s = await requireSession("/moi/mobile-money");
  if (s.role !== "client") return { ok: false, error: "Le versement par mobile money est réservé aux clients." };
  if (!mobileMoneyOuvert()) return { ok: false, error: "Le versement par mobile money n'est pas encore ouvert." };
  const operator = String(form.get("operator") ?? "") as OperateurMM;
  if (!(operator in OPERATEURS)) return { ok: false, error: "Choisissez Orange Money ou MTN MoMo." };
  const amount = Number(String(form.get("amount") ?? "").replace(/[\s ]/g, ""));
  const r = await demanderUnVersement({ userId: s.userId, pays: PAYS_PAR_DEFAUT, operator, saisie: String(form.get("numero") ?? ""), amount, cle: String(form.get("cle") ?? "") });
  if (!r.ok) return r;
  await noter("versement.demande", { objet: r.versement.id, detail: OPERATEURS[operator].nom });
  revalidatePath("/moi/argent");
  return { ok: true, id: r.versement.id };
}

/** Lue toutes les deux secondes par l'écran d'attente ; en essai à blanc, c'est elle qui fait avancer la passerelle simulée. */
export async function lireLEtat(id: string): Promise<EtatLu | null> {
  const s = await requireSession("/moi/mobile-money");
  const v = await etatDuVersement(id, s.userId);
  if (!v) return null;
  if (v.state !== "en_attente") {
    revalidatePath("/moi/argent");
    revalidatePath("/moi/provision");
  }
  return { state: v.state, amount: v.amount, operator: v.operator, creeLe: v.createdAt };
}
