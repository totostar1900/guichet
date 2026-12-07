"use client";

import { useDates, useT } from "@/i18n/client";
import { fmt } from "@/lib/format";
import type { FluxDeLAnnonce as Flux } from "@/lib/domain/annonce-flux";
import styles from "./FluxDeLAnnonce.module.css";

/**
 * CE QUE LE TITRE VERSE : LE GRAPHIQUE ET LE TABLEAU DES FLUX D'UNE ANNONCE (7 décembre 2026, planche « Annonces du secondaire », 4B). Même bloc à la saisie, à la relecture et sur la page publique de l'annonce.
 *
 * LES MOIS VIDES SONT RENDUS, À ZÉRO, comme l'échéancier de la maison (`echeancier.ts`) : douze colonnes serrées laisseraient croire à douze versements quand il n'y en a que deux. Au-delà de deux ans, les colonnes sont des années. Les barres sont EMPILÉES (coupon / capital) parce que le capital écrase les coupons : la hauteur dit le total, l'étiquette sous l'axe dit chaque versement, et le tableau dessous donne tout en chiffres.
 *
 * CE SONT DES ÉCHÉANCES, PAS DES ENCAISSEMENTS : la maison connaît la date où l'émetteur doit payer, pas l'arrivée sur le compte. Un amortissement supposé en parts égales se dit.
 */
const mois = (j: string): string => j.slice(0, 7);

function colonnes(v: Flux["versements"], depuis: string) {
  const dernier = v[v.length - 1]?.date ?? depuis;
  const mensuel = (Number(dernier.slice(0, 4)) - Number(depuis.slice(0, 4))) * 12 + Number(dernier.slice(5, 7)) - Number(depuis.slice(5, 7)) <= 24;
  const cle = (j: string) => (mensuel ? mois(j) : j.slice(0, 4));
  const cles: string[] = [];
  let a = Number(depuis.slice(0, 4));
  let m = Number(depuis.slice(5, 7));
  const fin = cle(dernier);
  for (let k = 0; k < 400; k++) {
    const c = mensuel ? `${a}-${String(m).padStart(2, "0")}` : String(a);
    cles.push(c);
    if (c >= fin) break;
    if (mensuel) {
      m += 1;
      if (m > 12) {
        m = 1;
        a += 1;
      }
    } else a += 1;
  }
  return cles.map((c) => {
    const dans = v.filter((x) => cle(x.date) === c);
    return { cle: c, coupon: dans.reduce((s, x) => s + x.coupon, 0), capital: dans.reduce((s, x) => s + x.capital, 0) };
  });
}

export function FluxDeLAnnonce({ flux, aujourdhui }: { flux: Flux; aujourdhui: string }) {
  const t = useT();
  const { fmtDate } = useDates();
  const cols = colonnes(flux.versements, aujourdhui.slice(0, 10));
  const haut = Math.max(...cols.map((c) => c.coupon + c.capital), 1);
  const total = flux.versements.reduce((s, x) => s + x.coupon + x.capital, 0);
  const sansCoupon = flux.versements.every((x) => x.coupon === 0);
  return (
    <section className={styles.bloc} aria-label={t("Ce que le titre verse")}>
      <h3 className={styles.titre}>{t("Ce que le titre verse")}</h3>
      <div className={styles.carte}>
        <div className={styles.barres} role="img" aria-label={t("Versements du titre : {n} au total", { n: `${fmt(total)} FCFA` })}>
          {cols.map((c) => (
            <span key={c.cle} className={styles.col} title={c.coupon + c.capital ? `${c.cle} : ${fmt(c.coupon + c.capital)} FCFA` : undefined}>
              <i style={{ height: `${(c.coupon / haut) * 100}%`, minHeight: c.coupon ? 3 : 0 }} />
              <b style={{ height: `${(c.capital / haut) * 100}%` }} />
            </span>
          ))}
        </div>
        <div className={styles.axe}>
          <span>{fmtDate(flux.versements[0].date)}</span>
          <span>{fmtDate(flux.versements[flux.versements.length - 1].date)} : {fmt(flux.versements[flux.versements.length - 1].coupon + flux.versements[flux.versements.length - 1].capital)} FCFA</span>
        </div>
        <div className={styles.legende}>
          {!sansCoupon && <span>{t("Coupon")}</span>}
          <span>{t("Capital")}</span>
        </div>
        <details className={styles.detail}>
          <summary>{t("Voir le détail des versements")}</summary>
          <table>
            <thead>
              <tr>
                <th>{t("Date")}</th>
                <th>{t("Coupon")}</th>
                <th>{t("Capital")}</th>
                <th>{t("Total")}</th>
              </tr>
            </thead>
            <tbody>
              {flux.versements.map((x) => (
                <tr key={x.date}>
                  <td>{fmtDate(x.date)}</td>
                  <td>{x.coupon ? fmt(x.coupon) : "—"}</td>
                  <td>{x.capital ? fmt(x.capital) : "—"}</td>
                  <td>{fmt(x.coupon + x.capital)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <b>{t("Total")}</b>
                </td>
                <td>
                  <b>{fmt(flux.versements.reduce((s, x) => s + x.coupon, 0))}</b>
                </td>
                <td>
                  <b>{fmt(flux.versements.reduce((s, x) => s + x.capital, 0))}</b>
                </td>
                <td>
                  <b>{fmt(total)}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </details>
        <p className={styles.note}>{t("Ce sont des échéances : la maison connaît la date où l'émetteur doit payer, pas l'arrivée sur le compte.")}</p>
        {flux.supposition && <p className={styles.note}>{t("Amortissement supposé en parts égales à chaque échéance : le tableau du Trésor fait foi.")}</p>}
      </div>
    </section>
  );
}
