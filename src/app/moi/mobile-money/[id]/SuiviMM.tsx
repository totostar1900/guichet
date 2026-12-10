"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useT } from "@/i18n/client";
import { OPERATEURS, type EtatDuVersementMM, type OperateurMM } from "@/lib/domain/mobile-money";
import { fmt } from "@/lib/format";
import { lireLEtat } from "../actions";
import styles from "../page.module.css";

/**
 * L'ÉCRAN D'ATTENTE ET LES TROIS FINS (10 décembre 2026, planche 4A et 5 « oui »).
 *
 * Le décompte est une courtoisie, pas un délai : à zéro, l'écran passe à « Pas encore confirmé » et continue de lire l'état, plus
 * lentement. L'opérateur peut répondre après deux minutes, et sa réponse tardive crédite quand même (règle 2 de domain/mobile-money.ts).
 */
export function SuiviMM(p: { id: string; state: EtatDuVersementMM; amount: number; operator: OperateurMM; numero: string; creeLe: string; delai: number }) {
  const t = useT();
  const [etat, setEtat] = useState<EtatDuVersementMM>(p.state);
  const [reste, setReste] = useState(() => Math.max(0, p.delai - Math.floor((Date.now() - Date.parse(p.creeLe)) / 1000)));
  const [aide, setAide] = useState(false);

  useEffect(() => {
    if (etat !== "en_attente") return;
    const horloge = setInterval(() => setReste((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(horloge);
  }, [etat]);

  const decompteEnCours = reste > 0;
  useEffect(() => {
    if (etat !== "en_attente") return;
    let vivant = true;
    const lire = async () => {
      const e = await lireLEtat(p.id).catch(() => null);
      if (vivant && e && e.state !== "en_attente") setEtat(e.state);
    };
    const minuteur = setInterval(lire, decompteEnCours ? 2000 : 6000);
    return () => {
      vivant = false;
      clearInterval(minuteur);
    };
  }, [etat, p.id, decompteEnCours]);

  const op = OPERATEURS[p.operator].nom;
  if (etat === "regle") {
    return (
      <section className={styles.fin} aria-live="polite">
        <span className={`${styles.pastille} ${styles.ok}`}>{t("Réglé")}</span>
        <h2>{t("C'est fait")}</h2>
        <p>{t("{n} FCFA sont sur votre provision. Vous pouvez les placer ou les reprendre.", { n: fmt(p.amount) })}</p>
        <Link href="/moi/argent" className="btn primary">
          {t("Voir mon argent")}
        </Link>
      </section>
    );
  }
  if (etat !== "en_attente") {
    return (
      <section className={styles.fin} aria-live="polite">
        <span className={`${styles.pastille} ${styles.non}`}>{t("Refusé")}</span>
        <h2>{t("Le versement n'a pas abouti")}</h2>
        <p>{t("Rien n'a été débité de votre portefeuille, ou si c'est le cas, nous le retrouvons : écrivez-nous depuis cette page. Vous pouvez réessayer, ou verser par virement.")}</p>
        <div className={styles.puces}>
          <Link href="/moi/mobile-money" className="btn primary">
            {t("Réessayer")}
          </Link>
          <Link href="/moi/provision/alimenter/virement" className="btn">
            {t("Verser par virement")}
          </Link>
          <Link href="/aide" className="btn ghost">
            {t("Nous écrire")}
          </Link>
        </div>
      </section>
    );
  }
  if (reste === 0) {
    return (
      <section className={styles.fin} aria-live="polite">
        <span className={`${styles.pastille} ${styles.attend}`}>{t("En attente")}</span>
        <h2>{t("Pas encore confirmé")}</h2>
        <p>{t("Votre opérateur n'a pas encore répondu. Ne refaites pas le versement : dès sa réponse, votre provision est mise à jour et nous vous écrivons.")}</p>
        <Link href="/moi/argent" className="btn">
          {t("Retour à Mon argent")}
        </Link>
      </section>
    );
  }
  const mm = String(Math.floor(reste / 60));
  const ss = String(reste % 60).padStart(2, "0");
  return (
    <section className={`${styles.fin} ${styles.attente}`} aria-live="polite">
      <h2>{t("Validez sur votre téléphone")}</h2>
      <span className={styles.rond} aria-hidden="true" />
      <p>{t("Nous avons envoyé la demande au {n}. Entrez votre code secret {op} pour valider {m} FCFA.", { n: p.numero, op, m: fmt(p.amount) })}</p>
      <p className={styles.note}>
        {t("Elle expire dans")} <span className={styles.decompte}>{mm}:{ss}</span>
      </p>
      <button type="button" className="btn ghost" onClick={() => setAide((x) => !x)}>
        {t("Je n'ai rien reçu")}
      </button>
      {aide && <p className={styles.note}>{t("Vérifiez que le numéro est bien celui de votre portefeuille et que vous avez du réseau. Si rien n'arrive, attendez la fin du décompte : vous pourrez réessayer.")}</p>}
    </section>
  );
}
