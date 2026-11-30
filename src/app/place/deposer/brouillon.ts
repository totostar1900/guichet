import { BROUILLON_VIDE, type Brouillon } from "./calcul";

/**
 * LE BROUILLON D'UNE ANNONCE (30 novembre 2026) : gardé dans l'onglet (sessionStorage), jamais envoyé avant « Déposer l'annonce ». Il relie l'écran de saisie à la page « Relire et confirmer » : le retour
 * du téléphone ramène à la saisie avec tout ce qui a été tapé, et un rechargement ne perd rien. Il s'efface quand l'annonce est déposée.
 */
const CLEF = "guichet:annonce";

export function lireLeBrut(): string | null {
  try {
    return sessionStorage.getItem(CLEF);
  } catch {
    return null;
  }
}
export const lireLeBrutDuServeur = (): string | null => null;
export const sAbonner = (): (() => void) => () => {};

/** Le brouillon rangé depuis son texte, ou rien s'il n'y en a pas ou s'il est abîmé. */
export function brouillonDe(brut: string | null): Brouillon | null {
  if (!brut) return null;
  try {
    const b = JSON.parse(brut) as Partial<Brouillon>;
    return { ...BROUILLON_VIDE, ...b };
  } catch {
    return null;
  }
}

export function ecrireLeBrouillon(b: Brouillon): void {
  try {
    sessionStorage.setItem(CLEF, JSON.stringify(b));
  } catch {
    /* un onglet privé peut refuser : l'écran marche sans */
  }
}
export function effacerLeBrouillon(): void {
  try {
    sessionStorage.removeItem(CLEF);
  } catch {
    /* idem */
  }
}
