import type { Fiabilite } from "@/lib/domain/place-de-marche";
import { fmtPct } from "@/lib/format";

/** Une fonction de traduction, telle que `useT` ou `getT` la rendent. */
export type Traduire = (cle: string, params?: Record<string, string>) => string;

/** Un prix de ligne de dette comme la Place l'écrit : « 93,50 % ». */
export const prixEnClair = (p: number): string => fmtPct(p, 2);

/** Ce que l'on sait de la tenue de l'autre partie, en une ligne, sans jamais un nom : « 14 échanges réglés · 0 abandon ». */
export function fiabiliteEnTexte(t: Traduire, f: Fiabilite): string {
  if (f.regles === 0 && f.abandons === 0) return t("Nouveau sur la Place");
  const regles = f.regles === 1 ? t("{n} échange réglé", { n: "1" }) : t("{n} échanges réglés", { n: String(f.regles) });
  const abandons = f.abandons > 1 ? t("{n} abandons", { n: String(f.abandons) }) : t("{n} abandon", { n: String(f.abandons) });
  return `${regles} · ${abandons}`;
}

/** « 46 h » : les heures qui restent à un tour. */
export const heuresEnClair = (_t: Traduire, h: number | undefined): string => (h == null ? "" : `${h} h`);

/** « Acheteur A » / « Vendeur » : l'étiquette d'une partie, traduite (la lettre est celle de l'ordre d'arrivée). */
export function etiquetteEnClair(t: Traduire, e: string): string {
  const [mot, lettre] = e.split(" ");
  const sens = mot === "Acheteur" ? "Acheteur" : "Vendeur";
  return lettre ? t(`${sens} {l}`, { l: lettre }) : t(sens === "Acheteur" ? "L'acheteur" : "Le vendeur");
}
