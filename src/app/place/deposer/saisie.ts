import type { ChangeEvent } from "react";

/**
 * LE SÉPARATEUR DE MILLIERS PENDANT LA FRAPPE (30 novembre 2026, le client : « rajouter le séparateur de milliers pendant la frappe ») : « 5000000 » se lit « 5 000 000 » au fil des chiffres, avec l'espace fine insécable de la maison.
 * Le curseur reste là où on tapait : on compte les chiffres avant lui, et on le repose après le même nombre de chiffres dans le texte regroupé. Un lecteur ne reçoit que des chiffres : `nombre` retire tout ce qui n'en est pas un.
 */
export const grouper = (v: string): string => v.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function saisirUnNombre(e: ChangeEvent<HTMLInputElement>, poser: (valeur: string) => void): void {
  const champ = e.target;
  const brut = champ.value;
  const curseur = champ.selectionStart ?? brut.length;
  const chiffresAvant = brut.slice(0, curseur).replace(/\D/g, "").length;
  const regroupe = grouper(brut);
  poser(regroupe);
  requestAnimationFrame(() => {
    let vus = 0;
    let pos = 0;
    while (pos < regroupe.length && vus < chiffresAvant) {
      if (/\d/.test(regroupe[pos])) vus += 1;
      pos += 1;
    }
    try {
      champ.setSelectionRange(pos, pos);
    } catch {
      /* un champ qui n'a plus de curseur (démonté, ou type refusé) : rien à replacer */
    }
  });
}
