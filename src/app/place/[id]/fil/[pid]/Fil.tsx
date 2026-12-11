"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { HEURES_D_UN_TOUR, type TitreDeclare } from "@/lib/domain/place-de-marche";
import { fmt } from "@/lib/format";
import type { FilEnVue } from "@/lib/place-donnees";
import { accepterLeTourAction, contreProposerAction, declinerLeTourAction, type PlaceResult } from "../../../actions";
import { Composeur } from "../../../Composeur";
import { etiquetteEnClair, fiabiliteEnTexte, heuresEnClair, prixEnClair } from "../../../lecture";
import styles from "./fil.module.css";

/**
 * LE FIL D'UNE NÉGOCIATION, EN TROIS VUES AU CHOIX DU CLIENT (planche « Négociation sur la Place », point 1 : « laisser à chacun choisir la vue A, B ou C », 11 décembre 2026).
 * A, des cartes : le tour vivant en haut, les précédents dessous. B, un tableau : une ligne par tour. C, des bulles : à gauche l'autre, à droite soi. La vue se retient sur l'appareil. Les trois lisent les mêmes
 * données et posent les mêmes gestes (accepter, contre-proposer, décliner) ; aucune ne laisse taper un texte.
 */
type Vue = "cartes" | "tableau" | "bulles";
const VUES: Vue[] = ["cartes", "tableau", "bulles"];
const CLE = "guichet:place-fil";
const EVENEMENT = "guichet:place-fil";

const lireLaVue = (): Vue => {
  try {
    const v = localStorage.getItem(CLE);
    return VUES.includes(v as Vue) ? (v as Vue) : "cartes";
  } catch {
    return "cartes";
  }
};
const suivre = (cb: () => void) => {
  window.addEventListener(EVENEMENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENEMENT, cb);
    window.removeEventListener("storage", cb);
  };
};
const choisir = (v: Vue) => {
  try {
    localStorage.setItem(CLE, v);
  } catch {
    // le stockage est indisponible : le choix vaut pour la page seulement
  }
  window.dispatchEvent(new Event(EVENEMENT));
};

export function Fil({ fil, titreDeclare, aujourdhui }: { fil: FilEnVue; titreDeclare?: TitreDeclare; aujourdhui: string }) {
  const t = useT();
  const vue = useSyncExternalStore(suivre, lireLaVue, () => "cartes" as Vue);
  const v = fil.vivant;
  const nomDuTour = (n: number, auteur: "moi" | "autre"): string => (n === 0 ? t("Annonce") : auteur === "moi" ? t("Vous") : etiquetteEnClair(t, fil.etiquette));
  const libelleDeLaVue: Record<Vue, string> = { cartes: t("Cartes"), tableau: t("Tableau"), bulles: t("Bulles") };
  const a = v.aRegler != null ? `${fmt(v.aRegler)} FCFA` : undefined;
  const qte = `${facialLisible(v.facial)} FCFA${fil.decoupage ? "" : ` · ${t("tout ou rien")}`}`;
  const totaux = (
    <>
      <div className={styles.kv}><span>{t("Quantité")}</span><b>{qte}</b></div>
      {a && <div className={styles.kv}><span>{fil.jeVends ? t("Vous recevez") : t("Vous réglez")}</span><b>{a}</b></div>}
      <div className={styles.kv}><span>{t("Frais")}</span><b>{t("convenus avec la maison après l'accord")}</b></div>
      {v.valableJusquau && v.etat === "ouverte" && <div className={styles.kv}><span>{t("Ferme encore")}</span><b>{heuresEnClair(t, v.heures)}</b></div>}
    </>
  );
  const dessus = v.etat === "ouverte" && fil.vivant.auTourDe === "moi" ? "moi" : "autre";
  const [reponse, accepter, accepte] = useActionState<PlaceResult | null, FormData>(accepterLeTourAction, null);
  const [refus, decliner, decline] = useActionState<PlaceResult | null, FormData>(declinerLeTourAction, null);
  const champs = { annonceId: fil.annonceId, propositionId: fil.propositionId };
  const milieu = (() => {
    const mien = [...fil.tours].reverse().find((x) => x.auteur === "moi");
    const leur = [...fil.tours].reverse().find((x) => x.auteur === "autre");
    return mien && leur ? Math.round(((mien.prix + leur.prix) / 2 / 0.05)) * 0.05 : undefined;
  })();
  const reperes = [
    ...(milieu != null ? [{ libelle: "Au milieu", prix: Math.round(milieu * 100) / 100 }] : []),
    { libelle: "Leur prix", prix: v.prix },
    ...(fil.tours.filter((x) => x.auteur === "moi").slice(-1).map((x) => ({ libelle: "Votre dernier", prix: x.prix }))),
  ];

  const gestes = fil.peutRepondre ? (
    <div className={styles.gestes}>
      <form action={accepter}>
        {Object.entries(champs).map(([k, val]) => <input key={k} type="hidden" name={k} value={val} />)}
        <button className="btn primary" type="submit" disabled={accepte}>{t("Accepter à {p}", { p: prixEnClair(v.prix) })}</button>
      </form>
      <div className={styles.deux}>
        {fil.peutContreProposer ? (
          <Composeur
            action={contreProposerAction}
            champs={champs}
            declencheur={t("Contre-proposer")}
            titre={t("Votre contre-proposition")}
            {...(titreDeclare ? { titreDeclare } : {})}
            aujourdhui={aujourdhui}
            nominal={fil.nominal}
            decoupage={fil.decoupage}
            titresOfferts={fil.titresOfferts}
            titresDepart={v.titres}
            prixDepart={milieu != null ? Math.round(milieu * 100) / 100 : v.prix}
            reperes={reperes}
            jeVends={fil.jeVends}
          />
        ) : (
          <p className={styles.note}>{t("Dix tours ont eu lieu : il reste à accepter ou à décliner.")}</p>
        )}
        <form action={decliner}>
          {Object.entries(champs).map(([k, val]) => <input key={k} type="hidden" name={k} value={val} />)}
          <button className="btn" type="submit" disabled={decline}>{t("Décliner")}</button>
        </form>
      </div>
      {v.trop && <p className={styles.note}>{t("Cette offre porte sur plus que ce qui reste offert : elle doit se réduire.")}</p>}
      {reponse && !reponse.ok && <p className={styles.ko} role="alert">{t(reponse.error)}</p>}
      {refus && !refus.ok && <p className={styles.ko} role="alert">{t(refus.error)}</p>}
    </div>
  ) : (
    <p className={styles.etat} role="status">
      {v.etat === "ouverte"
        ? t("C'est à l'autre partie de répondre. Votre dernier prix vous engage encore {h}.", { h: heuresEnClair(t, v.heures) })
        : v.etat === "acceptee"
          ? t("Accord de principe conclu : 72 heures pour signer.")
          : v.cloture === "vendue"
            ? t("Le lot est vendu : cette offre est fermée.")
            : v.etat === "expiree"
              ? t("Le dernier tour a expiré : la négociation est close.")
              : v.etat === "retiree"
                ? t("L'annonce a été retirée.")
                : t("La négociation est close.")}
    </p>
  );

  return (
    <div className={styles.fil}>
      <div className={styles.tete}>
        <p className={styles.fiab}>{fiabiliteEnTexte(t, v.fiabilite)}</p>
        <div className={styles.strip}>
          <span>{t("Tour {n} sur {m}", { n: String(v.tour), m: String(v.tourMax) })}</span>
          <span>{dessus === "moi" ? t("À vous") : v.etat === "ouverte" ? t("À l'autre partie") : t("Close")}{v.etat === "ouverte" && v.heures != null ? ` · ${t("reste {h}", { h: heuresEnClair(t, v.heures) })}` : ""}</span>
        </div>
        <div className={styles.vues} role="group" aria-label={t("Vue du fil")}>
          {VUES.map((k) => <button key={k} type="button" aria-pressed={vue === k} onClick={() => choisir(k)}>{libelleDeLaVue[k]}</button>)}
        </div>
      </div>

      {vue === "cartes" && (
        <>
          <section className={styles.vive}>
            <h2 className={styles.etiquette}>{v.etat === "ouverte" && fil.tours.length > 1 ? (fil.tours[fil.tours.length - 1].auteur === "moi" ? t("Votre proposition") : t("{e} propose", { e: etiquetteEnClair(t, fil.etiquette) })) : t("Dernier tour")}</h2>
            <p className={styles.grand}>{prixEnClair(v.prix)}{v.rendement != null && <small>{t("rendement {r}", { r: prixEnClair(v.rendement) })}</small>}</p>
            {totaux}
          </section>
          {gestes}
          <section className={styles.anciens}>
            <h2 className={styles.etiquette}>{t("Tours précédents")}</h2>
            <ol>
              {[...fil.tours].reverse().slice(1).map((x) => (
                <li key={x.n}><span>{x.n === 0 ? "·" : x.n}</span><span>{nomDuTour(x.n, x.auteur)}</span><b>{prixEnClair(x.prix)}</b><span>{x.rendement != null ? prixEnClair(x.rendement) : ""}</span></li>
              ))}
            </ol>
          </section>
        </>
      )}

      {vue === "tableau" && (
        <>
          <div className={styles.defile}>
            <table className={styles.tableau}>
              <thead><tr><th>#</th><th>{t("De")}</th><th>{t("Prix")}</th><th>{t("Rend.")}</th><th>{t("Qté")}</th></tr></thead>
              <tbody>
                {[...fil.tours].reverse().map((x, i) => (
                  <tr key={x.n} aria-current={i === 0 ? "true" : undefined}>
                    <td>{x.n === 0 ? "·" : x.n}</td><td>{nomDuTour(x.n, x.auteur)}</td><td>{prixEnClair(x.prix)}</td><td>{x.rendement != null ? prixEnClair(x.rendement) : "—"}</td><td>{facialLisible(x.facial)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <section className={styles.totaux}>{totaux}</section>
          {gestes}
        </>
      )}

      {vue === "bulles" && (
        <>
          <ol className={styles.bulles}>
            {fil.tours.map((x, i) => (
              <li key={x.n} className={`${x.auteur === "moi" ? styles.moi : styles.autre}${x.n === 0 ? ` ${styles.annonce}` : ""}`} aria-current={i === fil.tours.length - 1 ? "true" : undefined}>
                <span className={styles.qui}>{nomDuTour(x.n, x.auteur)}{x.n > 0 ? ` · ${t("tour {n}", { n: String(x.n) })}` : ""}</span>
                <b>{prixEnClair(x.prix)}</b>
                <span className={styles.qui}>{facialLisible(x.facial)}{x.rendement != null ? ` · ${t("rend. {r}", { r: prixEnClair(x.rendement) })}` : ""}</span>
              </li>
            ))}
          </ol>
          {gestes}
        </>
      )}

      <p className={styles.note}>{t("Un prix proposé vous engage {h} heures. Aucun texte ne s'échange : on négocie le prix et la quantité.", { h: String(HEURES_D_UN_TOUR) })}</p>
      {fil.etat === "acceptee" && <Link className="btn primary" href="/place?vue=accords">{t("Voir mes accords")}</Link>}
    </div>
  );
}
