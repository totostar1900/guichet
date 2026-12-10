import "server-only";
import type { VersementMM } from "@/lib/domain/mobile-money";
import { OPERATEURS } from "@/lib/domain/mobile-money";
import { fmt } from "@/lib/format";
import { tmpl } from "./compose";
import { contactDuClient } from "./destinataire";
import { notifyRaw } from "./dispatch";

/**
 * LE VERSEMENT, DIT AU CLIENT. Le client a quitté l'écran d'attente avant la réponse de son opérateur, ou n'y était plus : « nous vous
 * écrivons » (écran « Pas encore confirmé ») n'est tenu que si un message part à la réponse. Réglé ou refusé, un message ; aucun canal
 * joignable, l'échec est rendu à l'appelant plutôt que tu.
 */
export async function direLeVersement(v: VersementMM): Promise<{ sent: boolean; error?: string }> {
  const regle = v.state === "regle";
  if (!regle && v.state !== "refuse" && v.state !== "expire") return { sent: false, error: "versement encore en attente" };
  const op = OPERATEURS[v.operator].nom;
  const text = regle
    ? `Purpose Capital : votre versement de ${fmt(v.amount)} FCFA par ${op} est confirmé, et porté à votre provision.`
    : `Purpose Capital : votre versement de ${fmt(v.amount)} FCFA par ${op} n'a pas abouti. Si une somme a quitté votre portefeuille, écrivez-nous depuis l'application : nous la retrouvons. Vous pouvez aussi réessayer, ou verser par virement.`;
  try {
    const contact = await contactDuClient(v.userId);
    if (!contact) return { sent: false, error: "Aucun canal joignable pour annoncer le versement." };
    const template = { name: tmpl("WA_TEMPLATE_UPDATE", "guichet_maj"), params: [contact.name, text] };
    const rows = await notifyRaw("intent_update", contact, { subject: regle ? "Versement confirmé" : "Versement non abouti", text, template });
    return rows.some((x) => x.status === "sent") ? { sent: true } : { sent: false, error: rows.map((x) => `${x.channel} : ${x.status}`).join(" · ") || "aucun canal joignable" };
  } catch (e) {
    return { sent: false, error: e instanceof Error ? e.message : "échec de l'envoi" };
  }
}
