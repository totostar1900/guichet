"use client";

import { useEffect, useState } from "react";
import { useDates, useT } from "@/i18n/client";
import { Rubriques } from "./mobile/Rubriques";
import { useVerrouDeDefilement } from "./mobile/verrou-defilement";
import styles from "./PreventionFraude.module.css";

const CLE = "guichet:prevention:v1";

/** Le jour de validation, écrit en AAAA-MM-JJ ; l'ancienne valeur « 1 » (sans date) reste une validation. */
function aujourdhui() {
  return new Date().toISOString().slice(0, 10);
}
function lireValidation(): string | null {
  try {
    return localStorage.getItem(CLE);
  } catch {
    return null;
  }
}

const D = {
  code: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
  virement: "M5 12h14M13 6l6 6-6 6",
  presser: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
};

/**
 * « CE QUE GUICHET NE FERA JAMAIS », UNE PAGE ENTIÈRE QU'ON VALIDE UNE FOIS.
 *
 * Principe lu dans une application de courtage (2 décembre 2026) : dire à l'avance ce que la maison ne demandera jamais, et faire valider ce texte d'un geste. Le geste d'abord (que faire au moindre doute), puis les trois choses qu'on ne vous demandera pas — ETALON § 10.
 *
 * ÉTAIT UNE FEUILLE QU'ON FERMAIT SANS COCHER LA CASE (7 décembre 2026, le client : « elle devrait être pleine page et requérir la validation »). Planche 1A : une porte calquée sur la fenêtre des mentions (`ConsentGate`) — ni croix, ni tiré, ni Échap, ni toucher à côté, défilement de la page verrouillé. Les trois points sont trois cartes aérées (2A) ; la case et « Valider » restent au pied.
 *
 * DEUX ENTRÉES, UN TEXTE. « auto » pose la porte à la première ouverture sur cet appareil (localStorage, comme les premiers pas) ; « ligne » la rend toujours lisible depuis l'Aide : une fois validée, c'est une page de lecture avec sa flèche de retour et le jour de validation, sans case (3A) ; pas encore validée, c'est la porte. Le texte est écrit une fois ici : deux copies d'une consigne de sécurité divergent.
 *
 * LE TEXTE DIT CE QUE LA MAISON FAIT : un conseiller PEUT rappeler pour confirmer un ordre déclaré, il ne demande jamais un code. Les phrases sont à relire par la direction avant toute mise en ligne.
 */
export function PreventionFraude({ auto, ligne }: { auto?: boolean; ligne?: boolean }) {
  const t = useT();
  const { fmtDate } = useDates();
  const [ouverte, setOuverte] = useState(false);
  const [lu, setLu] = useState(false);
  const [valide, setValide] = useState<string | null>(null);
  useEffect(() => {
    if (!auto) return;
    /* Un court délai : la page ne se pose pas sur l'écran de démarrage ni sur le voile de l'application. */
    const id = setTimeout(() => {
      if (!lireValidation()) setOuverte(true);
    }, 1200);
    return () => clearTimeout(id);
  }, [auto]);
  /* Le défilement de la page est verrouillé tant que la page est là, comme sous les mentions. */
  useVerrouDeDefilement(ouverte);
  const ouvrir = () => {
    setValide(lireValidation());
    setLu(false);
    setOuverte(true);
  };
  const valider = () => {
    try {
      localStorage.setItem(CLE, aujourdhui());
    } catch {
      /* sans stockage, la page se ferme quand même */
    }
    setOuverte(false);
  };
  /* Porte tant qu'elle n'est pas validée ; lecture ensuite (ouverte depuis l'Aide). */
  const lecture = valide !== null;
  return (
    <>
      {ligne && <Rubriques items={[{ nom: t("Ce que Guichet ne fera jamais"), quoi: t("trois repères pour reconnaître un vrai message de Guichet, et quoi faire au moindre doute"), aller: ouvrir }]} />}
      {ouverte && (
        <div className={styles.page} role="dialog" aria-modal="true" aria-labelledby="prevention-titre">
          <div className={styles.tete}>
            {lecture ? (
              <button type="button" className={styles.retour} onClick={() => setOuverte(false)}>
                <span aria-hidden="true">←</span> {t("Retour")}
              </button>
            ) : (
              <span className="eyebrow">{t("Avant de commencer")}</span>
            )}
            <h2 id="prevention-titre">{t("Ce que Guichet ne fera jamais")}</h2>
          </div>
          <div className={styles.corps}>
            <p className={styles.phrase}>{t("Au moindre doute, ne répondez pas : écrivez-nous depuis la fiche ou l'Aide. Nous vérifions avec vous.")}</p>
            <ul className={styles.points}>
              {(
                [
                  [D.code, "Vous demander un code.", "Ni votre code à six chiffres, ni celui reçu par e-mail ou WhatsApp : il n'est pour personne d'autre que vous."],
                  [D.virement, "Vous demander un virement ailleurs.", "L'argent part uniquement vers le compte de votre appel de fonds, avec la référence de l'ordre."],
                  [D.presser, "Vous presser.", "Un conseiller peut vous rappeler pour confirmer un ordre que vous avez déclaré ; rien n'est engagé sans votre confirmation."],
                ] as const
              ).map(([d, titre, texte]) => (
                <li key={titre} className={styles.point}>
                  <span className={styles.icone} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d={d} />
                    </svg>
                  </span>
                  <div>
                    <b>{t(titre)}</b>
                    <p>{t(texte)}</p>
                  </div>
                </li>
              ))}
            </ul>
            {lecture && <p className={styles.date}>{valide && valide !== "1" ? t("Validé le {date} sur cet appareil.", { date: fmtDate(valide) }) : t("Validé sur cet appareil.")}</p>}
          </div>
          {!lecture && (
            <div className={styles.pied}>
              <label className={styles.case}>
                <input type="checkbox" checked={lu} onChange={(e) => setLu(e.target.checked)} /> {t("J'ai lu ces trois points.")}
              </label>
              <button type="button" className={`btn primary ${styles.valider}`} disabled={!lu} onClick={valider}>
                {t("Valider")}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
