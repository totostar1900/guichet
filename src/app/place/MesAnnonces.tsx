import Link from "next/link";
import { getT } from "@/i18n/server";
import { fmt, fmtDate } from "@/lib/format";
import { joursEnMots } from "@/lib/domain/echeances";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { PastilleEtat } from "@/components/PastilleEtat";
import type { AnnonceDeMoi, PropositionATraiter } from "@/lib/place-donnees";
import { accepterAction, refuserAction } from "./actions";
import { GestesDeMonAnnonce } from "./GestesDeMonAnnonce";
import styles from "./MesAnnonces.module.css";

const prixDe = (x: { prix: number; unite: "pct" | "fcfa" }) => (x.unite === "pct" ? `${x.prix.toLocaleString("fr-FR")} %` : `${fmt(x.prix)} FCFA`);

/**
 * MES ANNONCES (7 décembre 2026, planche « Mes annonces » : 1B deux onglets, 2A l'état, le restant, les propositions et l'échéance, 3A retirer · renouveler · redéposer, 4A « À traiter » en tête). L'annonceur lit ici ce qui
 * l'attend, et traite une proposition sans ouvrir l'annonce. Jamais le nom de l'autre partie. Une annonce retirée ou expirée reste lisible une semaine, avec le motif quand c'est la maison qui l'a retirée.
 */
export async function MesAnnonces({ annonces, aTraiter }: { annonces: AnnonceDeMoi[]; aTraiter: PropositionATraiter[] }) {
  const t = await getT();
  if (annonces.length === 0) return <p className={styles.vide}>{t("Vous n'avez aucune annonce pour le moment. Déposez-en une : elle est en ligne tout de suite.")}</p>;
  return (
    <>
      {aTraiter.length > 0 && (
        <section className={styles.bloc} aria-label={t("À traiter")}>
          <h2>
            {t("À traiter")} <PastilleEtat ton="attention">{aTraiter.length}</PastilleEtat>
          </h2>
          <ul className={styles.liste}>
            {aTraiter.map((p) => (
              <li key={p.id} className={`${styles.ligne} ${styles.proposition}`}>
                <span>
                  <b>{facialLisible(p.facial)} FCFA</b>
                  {p.sens === "vend" ? ` · ${fmt(p.titres)} ${t("titres")}` : ""} · <b>{prixDe(p)}</b>
                </span>
                <span className={styles.meta}>
                  {t("sur")} {p.annonce} · {fmtDate(p.le)}
                </span>
                <span className={styles.gestes}>
                  <form action={accepterAction}>
                    <input type="hidden" name="annonceId" value={p.annonceId} />
                    <input type="hidden" name="propositionId" value={p.id} />
                    <button className="btn primary sm" type="submit">
                      {t("Accepter")}
                    </button>
                  </form>
                  <form action={refuserAction}>
                    <input type="hidden" name="annonceId" value={p.annonceId} />
                    <input type="hidden" name="propositionId" value={p.id} />
                    <button className="btn sm" type="submit">
                      {t("Refuser")}
                    </button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={styles.bloc} aria-label={t("Mes annonces")}>
        <h2>{t("Mes annonces")}</h2>
        <ul className={styles.liste}>
          {annonces.map((a) => {
            const achat = a.sens === "achete";
            return (
              <li key={a.id} className={styles.ligne}>
                <Link className={styles.lien} href={`/place/${a.id}`}>
                  <span className={styles.tete}>
                    <span>{achat ? t("Recherché") : t("À vendre")}</span>
                    {a.etat === "publiee" && a.ouvertes > 0 ? (
                      <PastilleEtat ton="attention">{a.ouvertes === 1 ? t("1 proposition") : t("{n} propositions", { n: String(a.ouvertes) })}</PastilleEtat>
                    ) : a.etat === "sous_accord" ? (
                      <PastilleEtat ton="bon">{a.accord ? t("Accord · {h} h", { h: String(a.accord.heures) }) : t("Sous accord")}</PastilleEtat>
                    ) : a.etat === "expiree" ? (
                      <PastilleEtat ton="neutre">{t("Expirée")}</PastilleEtat>
                    ) : a.etat === "retiree" ? (
                      <PastilleEtat ton="neutre">{a.retrait?.par === "maison" ? t("Retirée par la maison") : t("Retirée par vous")}</PastilleEtat>
                    ) : (
                      <PastilleEtat ton="neutre">{t("En ligne")}</PastilleEtat>
                    )}
                  </span>
                  <strong className={styles.facial}>{facialLisible(a.facialOffert > 0 ? a.facialOffert : a.facial)} FCFA</strong>
                  <span className={styles.nom}>{a.nom}</span>
                  <span className={styles.meta}>
                    {achat ? "" : `${fmt(a.titresOfferts)} ${t("titres")} · `}
                    {prixDe(a)}
                    {a.etat === "publiee" && a.joursRestants != null ? ` · ${t("expire")} ${t(joursEnMots(a.joursRestants).key, joursEnMots(a.joursRestants).params)}` : ""}
                    {a.etat === "expiree" && a.expireLe ? ` · ${t("expirée le {d}", { d: fmtDate(a.expireLe) })}` : ""}
                  </span>
                </Link>
                {a.etat === "retiree" && a.retrait?.par === "maison" && a.retrait.motif && <p className={styles.motif}>« {a.retrait.motif} »</p>}
                {a.etat === "sous_accord" && a.accord && (
                  <Link className={styles.horloge} href={`/place/accord/${a.accord.id}`}>
                    {t("Accord en cours : il reste {h} h pour signer.", { h: String(a.accord.heures) })}
                  </Link>
                )}
                <GestesDeMonAnnonce id={a.id} ouvertes={a.ouvertes} etat={a.etat} peutRedeposer={Boolean(a.titre)} />
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
