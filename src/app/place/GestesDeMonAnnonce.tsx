"use client";

import Link from "next/link";
import { useState } from "react";
import { useT } from "@/i18n/client";
import { renouvelerMonAnnonceAction, retirerMonAnnonceAction } from "./actions";
import styles from "./MesAnnonces.module.css";

/**
 * LES GESTES DE L'ANNONCEUR (7 décembre 2026, planche « Mes annonces », 3A) : retirer (avec sa confirmation : les propositions ouvertes tombent avec l'annonce), renouveler (trente jours de plus, sans plafond), redéposer
 * à l'identique pour en changer le prix. Pas de modification en place : un prix changé après une proposition la rendrait caduque sans que son auteur le sache.
 */
export function GestesDeMonAnnonce({ id, ouvertes, etat, peutRedeposer }: { id: string; ouvertes: number; etat: "publiee" | "sous_accord" | "expiree" | "retiree"; peutRedeposer: boolean }) {
  const t = useT();
  const [confirme, setConfirme] = useState(false);
  return (
    <div className={styles.gestesDeLigne}>
      {confirme ? (
        <form action={retirerMonAnnonceAction} className={styles.confirmation}>
          <input type="hidden" name="annonceId" value={id} />
          <strong>{t("Retirer cette annonce ?")}</strong>
          <span>
            {ouvertes > 0 ? t("Les {n} propositions ouvertes seront refusées. Vous pourrez la redéposer.", { n: String(ouvertes) }) : t("Personne ne la verra plus. Vous pourrez la redéposer.")}
          </span>
          <span className={styles.gestes}>
            <button className="btn primary sm" type="submit">
              {t("Retirer")}
            </button>
            <button className="btn sm" type="button" onClick={() => setConfirme(false)}>
              {t("Garder")}
            </button>
          </span>
        </form>
      ) : (
        <span className={styles.gestes}>
          {etat === "publiee" && (
            <button className="btn sm" type="button" onClick={() => setConfirme(true)}>
              {t("Retirer")}
            </button>
          )}
          {etat !== "retiree" && (
            <form action={renouvelerMonAnnonceAction}>
              <input type="hidden" name="annonceId" value={id} />
              <button className="btn sm" type="submit">
                {t("Renouveler 30 jours")}
              </button>
            </form>
          )}
          {peutRedeposer && (
            <Link className="btn sm" href={`/place/deposer?depuis=${id}`}>
              {etat === "publiee" || etat === "sous_accord" ? t("Dupliquer") : t("Redéposer")}
            </Link>
          )}
        </span>
      )}
    </div>
  );
}
