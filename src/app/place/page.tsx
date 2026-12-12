import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { fmt, fmtDate } from "@/lib/format";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { annoncesPubliees, mesAccords, mesAnnonces, peutAllerSurLaPlace, peutVoirLaPlace, placeOuverte, propositionsATraiter } from "@/lib/place-donnees";
import { PastilleEtat } from "@/components/PastilleEtat";
import { Glissement } from "@/components/mobile/Glissement";
import { EnTete } from "@/components/EnTete";
import { EffacerLeBrouillon } from "./deposer/EffacerLeBrouillon";
import { MesAnnonces } from "./MesAnnonces";
import styles from "./page.module.css";

const ETAT: Record<string, string> = { accord_de_principe: "Accord de principe", signe: "Signé", bloque: "Fonds et titres bloqués", regle: "Réglé", expire: "Tombé", annule: "Annulé", echec: "Échec du règlement" };

export const dynamic = "force-dynamic";
export const metadata = { title: "Place de marché" };

/**
 * LA PLACE DE MARCHÉ (28 novembre 2026, planche 1A) : une carte par annonce, le facial en gras avec le nombre de titres, le découpage dit, le prix. Anonyme : aucune identité n'est lue ici.
 * Fermée par défaut en production (`PLACE_DE_MARCHE=on`), jamais liée à la navigation tant que la conformité n'a pas rendu ses textes.
 */
export default async function PlacePage({ searchParams }: { searchParams: Promise<{ depose?: string; vue?: string }> }) {
  const s = await requireSession("/place");
  if (!placeOuverte() || !peutVoirLaPlace(s)) notFound();
  /* L'aperçu du desk : la liste seule, sans geste. */
  const apercu = !peutAllerSurLaPlace(s);
  const t = await getT();
  const [liste, sp, accords, miennes, aTraiter] = await Promise.all([annoncesPubliees(s.userId), searchParams, mesAccords(s.userId), mesAnnonces(s.userId), propositionsATraiter(s.userId)]);
  const mes = sp.vue === "mes" && !apercu;
  const autres = liste.filter((a) => !a.mienne);
  return (
    <Glissement>
      <div className="pile">
        <EnTete titre={t("Place de marché")} phrase={t("Des titres du Trésor non cotés, de gré à gré : vous déposez, on vous propose un prix, Purpose arrange l'échange.")} />
        {sp.depose && <EffacerLeBrouillon />}
        {sp.depose && <p className={styles.ok}>{t("Annonce publiée. La maison la lit ensuite et peut la retirer, avec un motif.")}</p>}
        {apercu ? (
          <p className={styles.vide}>{t("Aperçu du desk : vous lisez la Place comme un client, sans pouvoir déposer ni répondre.")}</p>
        ) : (
          <div>
            <Link className="btn" href="/place/deposer">
              {t("Déposer une annonce")}
            </Link>
          </div>
        )}
        {!apercu && <nav className={styles.onglets} aria-label={t("Place de marché")}>
          <Link className={styles.onglet} href="/place" aria-current={mes ? undefined : "page"}>
            {t("Le marché")}
          </Link>
          <Link className={styles.onglet} href="/place?vue=mes" aria-current={mes ? "page" : undefined}>
            {t("Mes annonces")}
            {aTraiter.length > 0 && <PastilleEtat ton="attention">{aTraiter.length}</PastilleEtat>}
          </Link>
        </nav>}
        {accords.length > 0 && (
          <section className={styles.accords}>
            <h2>{t("Mes accords")}</h2>
            <ul className={styles.liste}>
              {accords.map((x) => (
                <li key={x.id}>
                  <Link className={styles.carte} href={`/place/accord/${x.id}`}>
                    <span className={styles.sens}>{x.role === "vendeur" ? t("Je vends") : t("J'achète")}</span>
                    <strong className={styles.facial}>{facialLisible(x.facial)} FCFA</strong>
                    <span className={styles.titre}>{x.titre}</span>
                    <span className={styles.meta}>{ETAT[x.etat] ? t(ETAT[x.etat]) : x.etat}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {mes ? (
          <MesAnnonces annonces={miennes} aTraiter={aTraiter} />
        ) : autres.length === 0 ? (
          <p className={styles.vide}>{t("Aucune annonce publiée pour le moment.")}</p>
        ) : (
          <ul className={styles.liste}>
            {autres.map((a) => (
              <li key={a.id}>
                <Link className={styles.carte} href={`/place/${a.id}`}>
                  <span className={styles.sens}>{a.sens === "vend" ? t("À vendre") : t("Recherché")}</span>
                  <strong className={styles.facial}>{facialLisible(a.facialOffert)} FCFA</strong>
                  <span className={styles.titre}>{a.nom}</span>
                  <span className={styles.meta}>
                    {a.sens === "vend" ? `${fmt(a.titresOfferts)} ${t("titres")} · ${a.decoupage ? t("découpage permis") : t("tout ou rien")}` : ""}
                  </span>
                  <span className={styles.prix}>
                    {a.unite === "pct" ? `${a.prix.toLocaleString("fr-FR")} %` : `${fmt(a.prix)} FCFA`}
                  </span>
                  <span className={styles.meta}>{fmtDate(a.deposeeLe)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Glissement>
  );
}
