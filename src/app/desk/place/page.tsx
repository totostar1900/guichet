import Link from "next/link";
import { DeskNav } from "@/components/DeskNav";
import { requireDesk } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { fmt, fmtDate } from "@/lib/format";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { LIBELLE_DU_REMBOURSEMENT, dateEnClair, tauxEnClair } from "@/lib/domain/place-de-marche";
import { annoncesAModerer } from "@/lib/place-donnees";
import { moderer } from "./actions";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Place de marché" };

/** Modération des annonces (planche 6A, premier écran) : le desk lit le facial, le prix et le sens ; jamais l'identité du déposant n'est affichée. */
export default async function DeskPlacePage() {
  await requireDesk("/desk/place");
  const t = await getT();
  const liste = await annoncesAModerer();
  return (
    <div className={styles.page}>
      <DeskNav current="/desk/place" />
      <header>
        <h1>{t("Place de marché : modération")}</h1>
        <p>{t("Une annonce n'est publiée qu'après relecture. Un refus s'écrit avec son motif.")}</p>
        <Link href="/desk/place/accords">{t("Accords en cours")}</Link>
        <Link href="/place">{t("Voir la place de marché côté client")}</Link>
      </header>
      {liste.length === 0 ? (
        <p className={styles.vide}>{t("Aucune annonce à relire.")}</p>
      ) : (
        <ul className={styles.liste}>
          {liste.map((a) => (
            <li key={a.id} className={styles.ligne}>
              <span>
                <strong>{a.nom}</strong> · {a.sens === "vend" ? t("vend") : t("cherche")} · {facialLisible(a.quantite * a.nominal)} FCFA · {fmt(a.quantite)} {t("titres")} · {a.decoupage ? t("découpage permis") : t("tout ou rien")} · {a.prix.toLocaleString("fr-FR")} {a.unite === "pct" ? "%" : "FCFA"} · {fmtDate(a.deposeeLe)}
                {a.ecartPct != null && <> · <span className={a.horsEcart ? styles.hors : undefined}>{t("écart au repère")} {a.ecartPct > 0 ? "+" : ""}{a.ecartPct.toFixed(1)} %{a.horsEcart ? ` · ${t("hors de l'écart permis")}` : ""}</span></>}
              </span>
              {a.titre && (
                <span className={styles.meta}>
                  {t("Titre déclaré")} : {a.titre.tresor} · {a.titre.instrument} · {t("échéance")} {dateEnClair(a.titre.echeance)} · {a.titre.instrument === "BTA" ? t("taux précompté") : t("taux facial")} {tauxEnClair(a.titre.taux)} %{a.titre.remboursement ? ` · ${t(LIBELLE_DU_REMBOURSEMENT[a.titre.remboursement])}` : ""} · {t("nominal")} {fmt(a.titre.nominal)} FCFA{a.titre.isin ? ` · ISIN ${a.titre.isin}` : ""}
                </span>
              )}
              {a.teneur && (
                <span className={styles.meta}>
                  <b className={styles.prive}>{t("Pour la maison seule")}</b> · {t("Teneur du vendeur")} : {a.teneur}
                </span>
              )}
              <span className={a.reconnu && !a.sansRepere ? styles.meta : styles.hors}>
                {a.reconnu ? t("Titre reconnu au catalogue.") : t("Titre hors catalogue.")} {a.sansRepere ? t("Sans repère de prix : l'écart n'est pas contrôlé.") : ""} {a.sens === "vend" ? t("À vérifier : la détention des titres auprès du teneur.") : ""}
              </span>
              <form action={moderer} className={styles.gestes}>
                <input type="hidden" name="id" value={a.id} />
                <input name="motif" placeholder={t("Motif (obligatoire pour un refus)")} />
                <button className="btn primary sm" name="decision" value="publier" type="submit">{t("Publier")}</button>
                <button className="btn sm" name="decision" value="refuser" type="submit">{t("Refuser")}</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
