"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useT } from "@/i18n/client";
import { GROUPES_DU_PLUS, actionsDuPlus } from "@/lib/actions-plus";
import type { Attente } from "@/lib/domain/services";
import { Sheet } from "./Sheet";
import styles from "./BoutonPlus.module.css";

/**
 * LE BOUTON « + » : UN SEUL POINT POUR CE QUE LE CLIENT PEUT ENTREPRENDRE DE NOUVEAU (30 novembre 2026, planche « Annonce et bouton plus », 2.1 A et 2.2 A).
 *
 * Un rond flottant en bas à droite, au-dessus de la barre, sur les racines seulement (comme la barre). Il ouvre la feuille « Que voulez-vous faire ? » : d'abord « Ici, maintenant » (ce qui attend déjà
 * le client : un accord ou un ordre à signer), puis les gestes de création rangés par rayon. « Haut de page » s'efface devant lui : il se pose au-dessus, quand on a défilé (`data-plus` sur la page).
 *
 * Il ne paraît pas pour un visiteur, pour le desk, ni dans une page de détail : un seul geste principal par écran.
 */
export function BoutonPlus({ attentes, place, titres }: { attentes: Attente[]; place: boolean; titres: boolean }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const monte = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  useEffect(() => {
    document.documentElement.dataset.plus = "1";
    return () => {
      delete document.documentElement.dataset.plus;
    };
  }, []);
  if (!monte) return null;
  const actions = actionsDuPlus({ titres, place });
  const ici = attentes.slice(0, 2);
  return createPortal(
    <>
      <button type="button" className={styles.fab} onClick={() => setOuvert(true)} aria-haspopup="dialog" aria-label={t("Que voulez-vous faire ?")}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      <Sheet open={ouvert} onClose={() => setOuvert(false)} title={t("Que voulez-vous faire ?")}>
        <div className={styles.feuille}>
          {ici.length > 0 && (
            <section className={styles.groupe}>
              <h3>{t("Ici, maintenant")}</h3>
              <div className={styles.tuiles}>
                {ici.map((a) => (
                  <Link key={a.cle} href={a.href} className={`${styles.tuile} ${styles.ici}`} onClick={() => setOuvert(false)}>
                    <b>{typeof a.chiffre === "string" ? a.chiffre : t(a.chiffre.key, a.chiffre.params)}</b>
                    <small>{t(a.geste)}</small>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {GROUPES_DU_PLUS.map((g) => {
            const liste = actions.filter((a) => a.groupe === g.cle);
            if (liste.length === 0) return null;
            return (
              <section key={g.cle} className={styles.groupe}>
                <h3>{t(g.titre)}</h3>
                <div className={styles.tuiles}>
                  {liste.map((a) => (
                    <Link key={a.cle} href={a.href} className={styles.tuile} onClick={() => setOuvert(false)}>
                      <b>{t(a.libelle)}</b>
                      <small>{t(a.indice)}</small>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </Sheet>
    </>,
    document.body,
  );
}
