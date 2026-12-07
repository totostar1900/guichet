"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { EnTete } from "@/components/EnTete";
import { RendementDeLAnnonce } from "@/components/RendementDeLAnnonce";
import { FluxDeLAnnonce } from "@/components/FluxDeLAnnonce";
import { fmt } from "@/lib/format";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { LIBELLE_DE_LA_PERIODICITE, LIBELLE_DU_REMBOURSEMENT, libelleDuTitre, tauxEnClair, type Repere } from "@/lib/domain/place-de-marche";
import { deposer, type PlaceResult } from "../../actions";
import { brouillonDe, lireLeBrut, lireLeBrutDuServeur, sAbonner } from "../brouillon";
import { calculer } from "../calcul";
import styles from "../page.module.css";

/**
 * LA RELECTURE : le brouillon de l'onglet, dit tel qu'on le lira sur la Place. Le facial en gros, la valeur de l'échange dessous, le repère du marché, puis ce que la maison seule lit. L'action serveur reçoit les
 * mêmes champs qu'avant (le titre décrit, jamais une ligne choisie) ; « Modifier » revient à la saisie, qui retrouve tout.
 */
export function RelireUneAnnonce({ reperes, facialMinimum, aujourdhui, titrePage }: { reperes: Repere[]; facialMinimum: number; aujourdhui: string; titrePage: string }) {
  const t = useT();
  const brut = useSyncExternalStore(sAbonner, lireLeBrut, lireLeBrutDuServeur);
  const b = brouillonDe(brut);
  const [etat, action, enCours] = useActionState<PlaceResult | null, FormData>(deposer, null);
  const retour = { href: "/place/deposer", mot: t("Modifier l'annonce") };

  const c = b ? calculer(b, reperes, aujourdhui) : null;
  if (!b || !c || !c.pret || !c.valide.ok) {
    return (
      <div className={styles.form}>
        <EnTete retour={retour} titre={titrePage} />
        <p className={styles.phrase}>{t("Il n'y a rien à relire pour l'instant : l'annonce n'est pas encore complète.")}</p>
        <Link className="btn primary" href="/place/deposer">
          {t("Revenir à la saisie")}
        </Link>
      </div>
    );
  }
  const titre = c.valide.titre;
  return (
    <form action={action} className={styles.form}>
      <EnTete retour={retour} surTitre={t("Relire et confirmer")} titre={titrePage} />
      <div className={styles.carte}>
        <span className={styles.sens}>{b.sens === "vend" ? t("À vendre") : t("Recherché")}</span>
        <strong className={styles.facial}>{facialLisible(c.facial)} FCFA</strong>
        <span className={styles.prix}>{tauxEnClair(c.prixNum)} %</span>
        <span className={styles.nom}>
          {libelleDuTitre(titre, c.achat ? "maturité" : "échéance")}
          {titre.remboursement ? ` · ${t(LIBELLE_DU_REMBOURSEMENT[titre.remboursement])}` : ""}
          {titre.periodicite ? ` · ${t("coupon")} ${t(LIBELLE_DE_LA_PERIODICITE[titre.periodicite])}` : ""}
        </span>
        <span className={styles.meta}>
          {c.achat ? "" : `${fmt(c.nbTitres)} ${t("titres de")} ${fmt(titre.nominal)} FCFA · `}
          {c.decoupage ? t("découpage permis") : t("tout ou rien")}
          {c.decoupage ? ` ${t("dès {m} de facial", { m: `${facialLisible(facialMinimum)} FCFA` })}` : ""}
        </span>
      </div>
      <div className={styles.valeur}>
        <span>{t("Valeur de l'échange")}</span>
        <b>{fmt(c.valeur)} FCFA</b>
      </div>
      {c.flux?.couru && (
        <div className={styles.bloc}>
          <div className={styles.ligne}>
            <span>{t("Coupon couru")} ({t("{n} jours, calculé", { n: String(c.flux.couru.jours) })})</span>
            <b>+ {fmt(c.flux.couru.total)} FCFA</b>
          </div>
          <div className={styles.ligne}>
            <span>{t("À régler par l'acheteur")}</span>
            <b>{fmt(c.flux.aRegler)} FCFA</b>
          </div>
        </div>
      )}
      {c.flux?.rendement != null && <RendementDeLAnnonce rendement={c.flux.rendement} />}
      {c.flux && <FluxDeLAnnonce flux={c.flux} aujourdhui={aujourdhui} />}
      {c.repere != null && (
        <div className={styles.bloc}>
          <div className={styles.ligne}>
            <span>{t("Repère du marché pour ce titre")}</span>
            <b>{tauxEnClair(c.repere)} %</b>
          </div>
          {c.ecart != null && (
            <div className={styles.ligne}>
              <span>{t("Écart")}</span>
              <b>
                {c.ecart > 0 ? "+" : ""}
                {tauxEnClair(Math.round(c.ecart * 10) / 10)} %
              </b>
            </div>
          )}
        </div>
      )}
      <p className={styles.phrase}>{t("Sans votre nom : personne ne verra qui vous êtes. L'annonce est publiée dès que vous la déposez ; la maison la lit ensuite et peut la retirer, avec un motif que vous lisez.")}</p>
      <input type="hidden" name="sens" value={b.sens} />
      <input type="hidden" name="tresor" value={titre.tresor} />
      <input type="hidden" name="instrument" value={titre.instrument} />
      <input type="hidden" name="echeance" value={titre.echeance} />
      <input type="hidden" name="taux" value={titre.taux} />
      <input type="hidden" name="remboursement" value={titre.remboursement ?? ""} />
      <input type="hidden" name="periodicite" value={titre.periodicite ?? ""} />
      <input type="hidden" name="nominal" value={titre.nominal} />
      <input type="hidden" name="isin" value={titre.isin ?? ""} />
      <input type="hidden" name="titres" value={c.nbTitres} />
      <input type="hidden" name="prix" value={c.prixNum} />
      {c.decoupage && <input type="hidden" name="decoupage" value="on" />}
      <div className={styles.pied}>
        {etat && !etat.ok && (
          <p className={styles.erreur} role="alert">
            {t(etat.error)}
          </p>
        )}
        <div className={styles.gestes}>
          <Link className="btn" href="/place/deposer">
            {t("Modifier")}
          </Link>
          <button className="btn primary" type="submit" disabled={enCours}>
            {t("Déposer l'annonce")}
          </button>
        </div>
      </div>
    </form>
  );
}
