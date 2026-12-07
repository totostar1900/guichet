"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import { Info } from "@/components/Info";
import { PARCOURS_DE_L_ARGENT, TERME_DE, type ParcoursDeLArgent as Parcours } from "@/lib/domain/parcours-argent";
import { IconeActeur } from "./IconesActeurs";
import styles from "./ParcoursDeLArgent.module.css";

type Sens = "aller" | "retour";

/**
 * UN PARCOURS, UNE DIRECTION À LA FOIS (planche « Parcours de l'argent », choix B : un interrupteur « L'argent part » / « Ce qui revient »).
 *
 * Les deux directions étaient dessinées côte à côte, et le client les lisait comme une seule histoire. Ici une seule est visible, de haut en bas ; l'autre est derrière l'interrupteur, et se lit elle aussi de haut en bas (le retour repart de l'émetteur, il ne remonte jamais). Aller par défaut.
 * Chaque acteur porte le « i » de son mot du glossaire (une définition). Le trait se trace quand on change de sens ; « moins de mouvement » le laisse entier.
 * Ce que la direction doit encore trancher (`aConfirmer`) ne s'affiche pas ici.
 */
function UnParcours({ p }: { p: Parcours }) {
  const t = useT();
  const [sens, setSens] = useState<Sens>("aller");
  const s = p[sens];
  return (
    <section className={styles.carte} data-sens={sens}>
      <h3 className={styles.titre}>{p.titre}</h3>
      <div className={styles.interrupteur} role="group" aria-label={t("Sens du parcours")}>
        <button type="button" aria-pressed={sens === "aller"} onClick={() => setSens("aller")}>
          {t("L'argent part")}
        </button>
        <button type="button" aria-pressed={sens === "retour"} onClick={() => setSens("retour")}>
          {t("Ce qui revient")}
        </button>
      </div>
      <ol className={styles.chaine} key={sens}>
        {s.etapes.map((x, i) => {
          const terme = TERME_DE[x.acteur];
          return (
            <li key={`${sens}-${i}`} className={styles.etape} style={{ "--i": i } as React.CSSProperties}>
              <span className={styles.pastille}>
                <IconeActeur acteur={x.acteur} />
              </span>
              <span className={styles.texte}>
                <b>
                  {x.nom}
                  {terme && <Info term={terme} subtle />}
                </b>
                <small>{x.sous}</small>
              </span>
              {i < s.liens.length && (
                <span className={styles.lien} aria-hidden="true">
                  <span className={styles.trait} />
                  <span className={styles.etiquette}>{s.liens[i]}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function ParcoursDeLArgent({ ids }: { ids?: Parcours["id"][] }) {
  const liste = ids ? PARCOURS_DE_L_ARGENT.filter((p) => ids.includes(p.id)) : PARCOURS_DE_L_ARGENT;
  return (
    <>
      {liste.map((p) => (
        <UnParcours key={p.id} p={p} />
      ))}
    </>
  );
}
