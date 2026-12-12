import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { fmt, fmtDate } from "@/lib/format";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { FluxDeLAnnonce } from "@/components/FluxDeLAnnonce";
import { fluxDeLAnnonce } from "@/lib/domain/annonce-flux";
import { LIBELLE_DE_LA_PERIODICITE, LIBELLE_DU_REMBOURSEMENT, dateEnClair, tauxEnClair } from "@/lib/domain/place-de-marche";
import { annoncesPubliees, maNegociation, peutAllerSurLaPlace, peutVoirLaPlace, placeOuverte, propositionsRecues } from "@/lib/place-donnees";
import { Glissement } from "@/components/mobile/Glissement";
import { EnTete } from "@/components/EnTete";
import Link from "next/link";
import { etiquetteEnClair, fiabiliteEnTexte, heuresEnClair, prixEnClair } from "../lecture";
import { Reponse } from "./Reponse";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Annonce" };

/** Une annonce : deux gestes pour répondre (accepter le prix, proposer un autre prix) ; l'annonceur lit les propositions, sans nom, et en accepte une. */
export default async function AnnoncePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireSession(`/place/${id}`);
  if (!placeOuverte() || !peutVoirLaPlace(s)) notFound();
  const t = await getT();
  const a = (await annoncesPubliees(s.userId)).find((x) => x.id === id);
  if (!a) notFound();
  const recues = a.mienne ? await propositionsRecues(s, id) : null;
  const miens = !a.mienne && peutAllerSurLaPlace(s) ? await maNegociation(s.userId, id) : null;
  const iso = new Date().toISOString();
  const prix = a.unite === "pct" ? `${a.prix.toLocaleString("fr-FR")} %` : `${fmt(a.prix)} FCFA`;
  return (
    <Glissement>
      <div className="pile">
        <EnTete titre={a.nom} phrase={`${a.sens === "vend" ? t("À vendre") : t("Recherché")} · ${fmtDate(a.deposeeLe)}`} />
        <section className={styles.resume}>
          <strong className={styles.facial}>{facialLisible(a.facialOffert)} FCFA</strong>
          {a.sens === "vend" && <span>{fmt(a.titresOfferts)} {t("titres")} · {a.decoupage ? t("découpage permis") : t("tout ou rien")}</span>}
          <span className={styles.prix}>{prix}</span>
        </section>
        {a.titre && (
          <dl className={styles.detail}>
            <div><dt>{t("Trésor émetteur")}</dt><dd>{a.titre.tresor}</dd></div>
            <div><dt>{t("Instrument")}</dt><dd>{a.titre.instrument}</dd></div>
            <div><dt>{a.sens === "achete" ? t("Maturité") : t("Échéance")}</dt><dd>{dateEnClair(a.titre.echeance)}</dd></div>
            <div><dt>{a.titre.instrument === "BTA" ? t("Taux d'intérêt précompté") : t("Taux facial")}</dt><dd>{tauxEnClair(a.titre.taux)} %</dd></div>
            {a.titre.remboursement && <div><dt>{t("Remboursement")}</dt><dd>{t(LIBELLE_DU_REMBOURSEMENT[a.titre.remboursement])}</dd></div>}
            {a.titre.periodicite && <div><dt>{t("Coupons")}</dt><dd>{t(LIBELLE_DE_LA_PERIODICITE[a.titre.periodicite])}</dd></div>}
            {a.sens === "vend" && <div><dt>{t("Valeur nominale")}</dt><dd>{fmt(a.titre.nominal)} FCFA</dd></div>}
            {a.titre.isin && <div><dt>ISIN</dt><dd>{a.titre.isin}</dd></div>}
          </dl>
        )}
        {a.titre && a.unite === "pct" && (() => {
          const jour = iso.slice(0, 10);
          const flux = fluxDeLAnnonce(a.titre, a.titresOfferts, a.prix, jour);
          return flux ? <FluxDeLAnnonce flux={flux} aujourdhui={jour} /> : null;
        })()}
        {a.mienne ? (
          <section className={styles.recues}>
            <h2>{t("Propositions reçues")}</h2>
            {!recues || recues.liste.length === 0 ? (
              <p className={styles.vide}>{t("Aucune proposition pour le moment.")}</p>
            ) : (
              <ul>
                {recues.liste.map((p, i) => {
                  const ouverte = p.etat === "ouverte";
                  const aVous = ouverte && p.auTourDe === "moi";
                  const bientot = ouverte && p.heures != null && p.heures <= 12;
                  const clos = p.cloture === "vendue" ? t("Vendu") : p.etat === "acceptee" ? t("Acceptée : accord de principe pour 72 h") : p.etat === "refusee" ? t("Refusée") : p.etat === "retiree" ? t("Retirée") : t("Tombée");
                  const corps = (
                    <>
                      <span className={styles.rang}>
                        <strong>{etiquetteEnClair(t, p.etiquette)}</strong>
                        {ouverte && i === 0 && <em className={styles.pastille}>{t("Meilleur prix")}</em>}
                        {aVous && <em className={styles.pastilleOr}>{t("À vous")}</em>}
                        {bientot && <em className={styles.pastille}>{t("Expire bientôt")}</em>}
                        {p.trop && <em className={styles.pastille}>{t("À réduire")}</em>}
                      </span>
                      <span className={styles.chiffres}>
                        <b>{a.unite === "pct" ? prixEnClair(p.prix) : `${fmt(p.prix)} FCFA`}</b>
                        {p.rendement != null && <span>{t("rendement {r}", { r: prixEnClair(p.rendement) })}</span>}
                        <span>{facialLisible(p.facial)} FCFA</span>
                      </span>
                      <span className={styles.meta}>
                        {ouverte ? `${t("Tour {n} sur {m}", { n: String(p.tour), m: String(p.tourMax) })}${p.heures != null ? ` · ${t("reste {h}", { h: heuresEnClair(t, p.heures) })}` : ""}` : clos}
                      </span>
                      <span className={styles.meta}>{fiabiliteEnTexte(t, p.fiabilite)}</span>
                    </>
                  );
                  return (
                    <li key={p.id} className={styles.proposition}>
                      {p.negociable || ouverte ? <Link className={styles.offre} href={`/place/${a.id}/fil/${p.id}`}>{corps}</Link> : <div className={styles.offre}>{corps}</div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : !peutAllerSurLaPlace(s) ? (
          <p className={styles.vide}>{t("Aperçu du desk : vous lisez la Place comme un client, sans pouvoir déposer ni répondre.")}</p>
        ) : miens ? (
          <Link className={styles.offre} href={`/place/${a.id}/fil/${miens.id}`}>
            <span className={styles.rang}><strong>{t("Votre négociation")}</strong>{miens.auTourDe === "moi" && <em className={styles.pastilleOr}>{t("À vous")}</em>}</span>
            <span className={styles.chiffres}><b>{prixEnClair(miens.prix)}</b></span>
            <span className={styles.meta}>{miens.heures != null ? t("reste {h}", { h: heuresEnClair(t, miens.heures) }) : ""}</span>
          </Link>
        ) : (
          <Reponse annonceId={a.id} prix={a.prix} unite={a.unite} decoupage={a.decoupage} titresOfferts={a.titresOfferts} nominal={a.facial / a.titres} {...(a.titre ? { titreDeclare: a.titre } : {})} aujourdhui={iso.slice(0, 10)} jeVends={a.sens === "achete"} />
        )}
      </div>
    </Glissement>
  );
}
