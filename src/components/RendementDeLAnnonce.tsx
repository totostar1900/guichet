"use client";

import { useT } from "@/i18n/client";
import { tauxEnClair } from "@/lib/domain/place-de-marche";
import styles from "./RendementDeLAnnonce.module.css";

/**
 * LE RENDEMENT À CE PRIX, EN TÊTE DE CE QUI SE LIT (7 décembre 2026, retouche du client : « le rendement doit être plus visible, comme une information utile »). Une tuile à part, le chiffre en gras et en or de la marque,
 * la phrase juste dessous : « Un calcul, pas une promesse » reste écrit à côté du chiffre (ETALON § 10). Même tuile à la saisie et à la relecture.
 */
export function RendementDeLAnnonce({ rendement }: { rendement: number }) {
  const t = useT();
  return (
    <div className={styles.tuile}>
      <span className={styles.etiquette}>{t("Rendement à ce prix")}</span>
      <b className={styles.chiffre}>{tauxEnClair(Math.round(rendement * 100) / 100)} %</b>
      <span className={styles.phrase}>{t("par an, brut, coupon couru compris. Un calcul, pas une promesse.")}</span>
    </div>
  );
}
