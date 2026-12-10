"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/i18n/client";
import { BarreCollante } from "@/components/mobile/BarreDEtape";
import barre from "@/components/mobile/BarreDEtape.module.css";
import { BoutonRetour } from "@/components/mobile/BoutonRetour";
import { fmt } from "@/lib/format";
import { demanderLeVersement, type DemandeAction } from "./actions";
import styles from "./page.module.css";

type Operateur = { code: string; nom: string };

/** Les montants d'un geste : ce sont des raccourcis, le champ reste libre (aucun plafond de Guichet). */
const RACCOURCIS = [10000, 25000, 50000];

/**
 * « PAR MOBILE MONEY » (10 décembre 2026, planche : 1A 2A 3A). Le pays est celui du compte (un seul pour l'instant), l'opérateur se choisit en puce,
 * le numéro est celui du portefeuille qui paie (aucune obligation qu'il soit au nom du client). Le client lit UNE ligne « Frais » : zéro, la maison les porte.
 */
export function FormulaireMM({ pays, indicatif, operateurs, frais }: { pays: string; indicatif: string; operateurs: Operateur[]; frais: number }) {
  const t = useT();
  const router = useRouter();
  const [operator, setOperator] = useState(operateurs[0]?.code ?? "");
  const [numero, setNumero] = useState("");
  const [montant, setMontant] = useState("25000");
  /* Une clef par ouverture du formulaire : un double appui, ou un rejeu, retombe sur la même demande. */
  const [cle] = useState(() => crypto.randomUUID());
  const [etat, agir, envoi] = useActionState<DemandeAction | null, FormData>(demanderLeVersement, null);
  useEffect(() => {
    if (etat?.ok) router.push(`/moi/mobile-money/${etat.id}`);
  }, [etat, router]);

  const n = Number(montant.replace(/\D/g, "")) || 0;
  const pret = n > 0 && /^\d[\d\s]{7,}$/.test(numero.trim()) && !!operator;
  return (
    <form action={agir} className={styles.form}>
      <input type="hidden" name="cle" value={cle} />
      <input type="hidden" name="operator" value={operator} />
      <div className={styles.groupe}>
        <span className={styles.etiquette}>{t("Pays")}</span>
        <div className={styles.puces}>
          <span className={styles.puce} aria-pressed="true">
            {t(pays)}
          </span>
        </div>
      </div>
      <div className={styles.groupe}>
        <span className={styles.etiquette}>{t("Opérateur")}</span>
        <div className={styles.puces}>
          {operateurs.map((o) => (
            <button key={o.code} type="button" className={styles.puce} aria-pressed={operator === o.code} onClick={() => setOperator(o.code)}>
              {o.nom}
            </button>
          ))}
        </div>
      </div>
      <label className={styles.groupe}>
        <span className={styles.etiquette}>{t("Numéro")}</span>
        <span className={styles.champ}>
          <span>+{indicatif}</span>
          <input name="numero" value={numero} onChange={(e) => setNumero(e.target.value.replace(/[^\d\s]/g, "").slice(0, 14))} inputMode="tel" autoComplete="tel-national" placeholder="6 77 00 00 00" />
        </span>
      </label>
      <label className={styles.groupe}>
        <span className={styles.etiquette}>{t("Combien ?")}</span>
        <span className={`${styles.champ} ${styles.gros}`}>
          <input name="amount" value={n ? fmt(n) : ""} onChange={(e) => setMontant(e.target.value.replace(/\D/g, "").slice(0, 12))} inputMode="numeric" placeholder="25 000" />
          <span>FCFA</span>
        </span>
      </label>
      <div className={styles.puces}>
        {RACCOURCIS.map((r) => (
          <button key={r} type="button" className={styles.puce} aria-pressed={n === r} onClick={() => setMontant(String(r))}>
            {fmt(r)}
          </button>
        ))}
      </div>
      <dl className={styles.lignes}>
        <div>
          <dt>{t("Vous envoyez")}</dt>
          <dd>{fmt(n)} FCFA</dd>
        </div>
        <div>
          <dt>{t("Frais")}</dt>
          <dd>{fmt(frais)} FCFA</dd>
        </div>
        <div>
          <dt>{t("Votre provision gagne")}</dt>
          <dd>{fmt(n)} FCFA</dd>
        </div>
      </dl>
      {etat && !etat.ok && (
        <p className={styles.erreur} role="alert">
          {t(etat.error)}
        </p>
      )}
      <BarreCollante indice={!pret ? t("Choisissez l'opérateur, le numéro et le montant.") : undefined}>
        <BoutonRetour href="/moi/argent" className={`btn ${barre.retour}`}>
          {t("Retour")}
        </BoutonRetour>
        <button type="submit" className={`btn primary ${barre.suivant}`} disabled={!pret || envoi}>
          {envoi ? "…" : t("Envoyer {n} FCFA", { n: fmt(n) })}
        </button>
      </BarreCollante>
    </form>
  );
}
