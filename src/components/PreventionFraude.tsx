"use client";

import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { Sheet } from "./mobile/Sheet";
import { Rubriques } from "./mobile/Rubriques";

const CLE = "guichet:prevention:v1";

/**
 * « CE QUE GUICHET NE FERA JAMAIS », UNE FEUILLE QU'ON VALIDE UNE FOIS.
 *
 * Principe lu dans une application de courtage (2 décembre 2026) : dire à
 * l'avance ce que la maison ne demandera jamais, et faire valider ce texte
 * d'un geste. Le geste d'abord (que faire au moindre doute), puis les trois
 * choses qu'on ne vous demandera pas — ETALON § 10.
 *
 * DEUX ENTRÉES, UN TEXTE. « auto » l'ouvre à la première ouverture de
 * l'application sur cet appareil (localStorage, comme les premiers pas) ;
 * « ligne » le rend toujours lisible depuis l'Aide. Le texte est écrit une
 * fois ici : deux copies d'une consigne de sécurité divergent.
 *
 * LE TEXTE DIT CE QUE LA MAISON FAIT : un conseiller PEUT rappeler pour
 * confirmer un ordre déclaré, il ne demande jamais un code. Les phrases
 * sont à relire par la direction avant toute mise en ligne.
 */
export function PreventionFraude({ auto, ligne }: { auto?: boolean; ligne?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [lu, setLu] = useState(false);
  useEffect(() => {
    if (!auto) return;
    /* Un court délai : la feuille ne se pose pas sur l'écran de démarrage ni sur le voile de l'application. */
    const id = setTimeout(() => {
      try {
        if (!localStorage.getItem(CLE)) setOpen(true);
      } catch {
        /* stockage refusé : on ne rouvre pas à chaque page */
      }
    }, 1200);
    return () => clearTimeout(id);
  }, [auto]);
  const fermer = () => setOpen(false);
  const valider = () => {
    try {
      localStorage.setItem(CLE, "1");
    } catch {
      /* sans stockage, la feuille se ferme quand même */
    }
    fermer();
  };
  return (
    <>
      {ligne && <Rubriques items={[{ nom: t("Ce que Guichet ne fera jamais"), quoi: t("trois choses qu'on ne vous demandera pas, et quoi faire au moindre doute"), aller: () => setOpen(true) }]} />}
      <Sheet open={open} onClose={fermer} title={t("Ce que Guichet ne fera jamais")}>
        <p>{t("Au moindre doute, ne répondez pas : écrivez-nous depuis la fiche ou l'Aide. Nous vérifions avec vous.")}</p>
        <ul>
          <li>
            <b>{t("Vous demander un code.")}</b> {t("Ni votre code à six chiffres, ni celui reçu par e-mail ou WhatsApp : il n'est pour personne d'autre que vous.")}
          </li>
          <li>
            <b>{t("Vous demander un virement ailleurs.")}</b> {t("L'argent part uniquement vers le compte de votre appel de fonds, avec la référence de l'ordre.")}
          </li>
          <li>
            <b>{t("Vous presser.")}</b> {t("Un conseiller peut vous rappeler pour confirmer un ordre que vous avez déclaré ; rien n'est engagé sans votre confirmation.")}
          </li>
        </ul>
        <label>
          <input type="checkbox" checked={lu} onChange={(e) => setLu(e.target.checked)} /> {t("J'ai lu ces trois points.")}
        </label>
        <p>
          <button type="button" className="btn primary" disabled={!lu} onClick={valider}>
            {t("Valider")}
          </button>
        </p>
      </Sheet>
    </>
  );
}
