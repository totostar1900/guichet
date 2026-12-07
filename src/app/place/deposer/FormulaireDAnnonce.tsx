"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { EnTete } from "@/components/EnTete";
import { fmt } from "@/lib/format";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { FluxDeLAnnonce } from "@/components/FluxDeLAnnonce";
import { LIBELLE_DE_LA_PERIODICITE, LIBELLE_DU_REMBOURSEMENT, TRESORS, libelleDuTitre, tauxEnClair, type Repere } from "@/lib/domain/place-de-marche";
import type { MonTitre } from "@/lib/place-donnees";
import { grouper, saisirUnNombre } from "./saisie";
import { brouillonDe, ecrireLeBrouillon, lireLeBrut, lireLeBrutDuServeur, sAbonner } from "./brouillon";
import { BROUILLON_VIDE, calculer, enJourMoisAnnee, masquerLaDate, type Brouillon, type Manque } from "./calcul";
import styles from "./page.module.css";

/**
 * LE DÉPÔT D'UNE ANNONCE, SUR UN SEUL ÉCRAN (30 novembre 2026, planche « Cinq retouches », 1A : « les montants sont primordiaux ; le client rentre le montant ou le nombre de titres ; une vue globale sur le même
 * écran avec des sections dédiées »). Quatre sections : le montant, le prix, le titre, les conditions. Une barre collante en bas dit le facial et la valeur de l'échange pendant la saisie, et mène à la page
 * « Relire et confirmer » (`/place/deposer/relire`). Le brouillon vit dans l'onglet : le retour de la relecture retrouve tout.
 *
 * Le titre se décrit comme sur le communiqué d'un Trésor : on touche le Trésor et l'instrument, on tape l'échéance et le taux. Aucune liste déroulante. Un vendeur qui détient déjà des lignes au Guichet les
 * voit en tête (« Mes titres ») : un toucher préremplit, montants compris, modifiable.
 */
type Props = { mesTitres: MonTitre[]; reperes: Repere[]; facialMinimum: number; aujourdhui: string; titrePage: string };

export function FormulaireDAnnonce(props: Props) {
  /* Le brouillon se lit dans l'onglet : le serveur n'en a pas, la saisie repart donc de lui une fois l'écran monté. */
  const brut = useSyncExternalStore(sAbonner, lireLeBrut, lireLeBrutDuServeur);
  return <Saisie key={brut ? "reprise" : "neuf"} {...props} initial={brouillonDe(brut) ?? BROUILLON_VIDE} />;
}

const LIBELLE_DU_MANQUE: Record<Manque, string> = { montant: "le montant", prix: "le prix", titre: "le titre" };

function Saisie({ mesTitres, reperes, facialMinimum, aujourdhui, titrePage, initial }: Props & { initial: Brouillon }) {
  const t = useT();
  const router = useRouter();
  const [b, setB] = useState<Brouillon>(initial);
  const maj = (p: Partial<Brouillon>) => setB((x) => ({ ...x, ...p }));
  useEffect(() => ecrireLeBrouillon(b), [b]);

  const c = calculer(b, reperes, aujourdhui);
  const { valide } = c;
  const detenu = valide.ok ? mesTitres.find((m) => m.titre.tresor === valide.titre.tresor && m.titre.instrument === valide.titre.instrument && m.titre.echeance === valide.titre.echeance)?.detenus : undefined;
  /* Le champ qu'on n'a pas tapé montre ce qu'on en déduit. */
  const montantAffiche = b.source === "montant" ? b.mt : c.facial > 0 ? grouper(String(c.facial)) : "";
  const titresAffiches = b.source === "titres" ? b.nb : c.nbTitres > 0 ? grouper(String(c.nbTitres)) : "";

  const preremplir = (m: MonTitre) =>
    setB((x) => ({ ...x, tresor: m.titre.tresor, instrument: m.titre.instrument, taux: tauxEnClair(m.titre.taux), date: enJourMoisAnnee(m.titre.echeance), nominal: grouper(String(m.titre.nominal)), isin: m.titre.isin ?? "", remb: "in_fine", periodicite: 1, nb: grouper(String(m.detenus)), source: "titres" }));

  const section = (n: number, nom: string) => (
    <h2 className={styles.rubrique}>
      <span className={styles.numero} aria-hidden="true">
        {n}
      </span>
      {nom}
    </h2>
  );

  return (
    <div className={styles.ecran}>
      <div className={styles.form}>
        <EnTete titre={titrePage} phrase={t("Décrivez le titre comme sur le communiqué du Trésor ou sur votre relevé. Une annonce n'engage personne.")} />
        {mesTitres.length > 0 && (
          <div className={styles.mes}>
            <span className={styles.etat}>{t("Mes titres")}</span>
            {mesTitres.map((m) => (
              <button type="button" key={m.offerId} className={styles.monTitre} onClick={() => preremplir(m)}>
                <span>
                  {libelleDuTitre({ ...m.titre })}
                  <br />
                  <small>
                    {fmt(m.detenus)} {t("titres")}
                  </small>
                </span>
                <span>{t("Préremplir")}</span>
              </button>
            ))}
          </div>
        )}
        <div className={styles.segment} role="group" aria-label={t("Sens")}>
          <button type="button" aria-pressed={b.sens === "vend"} onClick={() => maj({ sens: "vend" })}>
            {t("Je vends")}
          </button>
          <button type="button" aria-pressed={b.sens === "achete"} onClick={() => maj({ sens: "achete" })}>
            {t("Je cherche")}
          </button>
        </div>

        <section className={styles.section} aria-label={t("Le titre")}>
          {section(1, t("Le titre"))}
          <fieldset className={styles.champ}>
            <legend>{t("Trésor émetteur")}</legend>
            <div className={styles.pastilles}>
              {TRESORS.map((x) => (
                <button type="button" key={x.pays} className={styles.pastille} aria-pressed={b.tresor === x.pays} onClick={() => maj({ tresor: x.pays })}>
                  {t(x.court)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className={styles.champ}>
            <legend>{t("Instrument")}</legend>
            <div className={styles.pastilles}>
              {(["OTA", "BTA"] as const).map((x) => (
                <button type="button" key={x} className={styles.pastille} aria-pressed={b.instrument === x} onClick={() => maj(x === "BTA" ? { instrument: x, remb: "" } : { instrument: x, remb: b.remb || "in_fine" })}>
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={styles.deux}>
            <label className={styles.champ}>
              <span>{b.instrument === "BTA" ? t("Taux d'intérêt précompté (%)") : t("Taux facial (% par an)")}</span>
              <input inputMode="decimal" value={b.taux} onChange={(e) => maj({ taux: e.target.value })} aria-invalid={Boolean(c.eTaux)} />
            </label>
            <label className={styles.champ}>
              <span>{t("Échéance")}</span>
              <input inputMode="numeric" placeholder={t("jj/mm/aaaa")} value={b.date} onChange={(e) => maj({ date: masquerLaDate(e.target.value) })} aria-invalid={Boolean(c.eDate)} />
            </label>
          </div>
          {c.eTaux && <p className={styles.erreur}>{t(c.eTaux)}</p>}
          {c.eDate && <p className={styles.erreur}>{t(c.eDate)}</p>}
          {c.duree && (
            <p className={styles.aide}>
              {t("Il reste")} <b>{c.duree.ans > 0 ? `${c.duree.ans} ${c.duree.ans > 1 ? t("ans") : t("an")}` : ""}{c.duree.ans > 0 && c.duree.mois > 0 ? ` ${t("et")} ` : ""}{c.duree.mois > 0 || c.duree.ans === 0 ? `${c.duree.mois} ${t("mois")}` : ""}</b> {t("avant l'échéance.")}
            </p>
          )}
          {b.instrument === "OTA" && (
            <fieldset className={styles.champ}>
              <legend>{t("Remboursement")}</legend>
              <div className={styles.pastilles}>
                {(["in_fine", "amortissable"] as const).map((x) => (
                  <button type="button" key={x} className={styles.pastille} aria-pressed={(b.remb || "in_fine") === x} onClick={() => maj({ remb: x })}>
                    {t(LIBELLE_DU_REMBOURSEMENT[x])}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {b.instrument === "OTA" && (
            <fieldset className={styles.champ}>
              <legend>{t("Coupons")}</legend>
              <div className={styles.pastilles}>
                {([1, 2, 4] as const).map((x) => (
                  <button type="button" key={x} className={styles.pastille} aria-pressed={b.periodicite === x} onClick={() => maj({ periodicite: x })}>
                    {t(LIBELLE_DE_LA_PERIODICITE[x])}
                  </button>
                ))}
              </div>
              <small>{t("Les dates des coupons se déduisent de l'échéance.")}</small>
            </fieldset>
          )}
          {b.instrument === "BTA" && <p className={styles.aide}>{t("Un bon se rembourse à l'échéance : pas de choix de remboursement, et le taux est celui du communiqué.")}</p>}
          <label className={styles.champ}>
            <span>
              {t("Code de l'émission ou ISIN")} <small>({t("facultatif")})</small>
            </span>
            <input value={b.isin} onChange={(e) => maj({ isin: e.target.value.toUpperCase() })} placeholder="CM0000000000" aria-invalid={Boolean(c.eIsin)} />
          </label>
          {c.eIsin && <p className={styles.erreur}>{t(c.eIsin)}</p>}
        </section>
        <section className={styles.section} aria-label={t("Le montant")}>
          {section(2, t("Le montant"))}
          <label className={styles.champ}>
            <span>{t("Valeur d'un titre (FCFA)")}</span>
            <input inputMode="numeric" value={b.nominal} onChange={(e) => saisirUnNombre(e, (v) => maj({ nominal: v }))} />
          </label>
          <div className={styles.deux}>
            <label className={styles.champ}>
              <span>{t("Montant (facial, FCFA)")}</span>
              <input inputMode="numeric" value={montantAffiche} onChange={(e) => saisirUnNombre(e, (v) => maj({ mt: v, source: "montant" }))} aria-invalid={Boolean(c.eMultiple)} />
            </label>
            <label className={styles.champ}>
              <span>
                {b.sens === "vend" ? t("ou nombre de titres") : t("ou nombre de titres recherchés")} {b.source === "montant" && c.nbTitres > 0 && <small>({t("calculé")})</small>}
              </span>
              <input inputMode="numeric" value={titresAffiches} onChange={(e) => saisirUnNombre(e, (v) => maj({ nb: v, source: "titres" }))} />
            </label>
          </div>
          {c.eMultiple && <p className={styles.erreur}>{t("Le montant doit être un multiple de la valeur d'un titre ({n} FCFA).", { n: fmt(c.eMultiple.nominal) })}</p>}
          {detenu != null && b.sens === "vend" && c.nbTitres > detenu && (
            <p className={styles.avis}>{t("Vous détenez {n} titres de cette ligne au Guichet : votre annonce en porte davantage.", { n: fmt(detenu) })}</p>
          )}
        </section>
        <section className={styles.section} aria-label={t("Le prix")}>
          {section(3, t("Le prix"))}
          <label className={styles.champ}>
            <span>{b.sens === "vend" ? t("Prix (% du nominal)") : t("Prix maximum (% du nominal)")}</span>
            <input inputMode="decimal" value={b.prix} onChange={(e) => maj({ prix: e.target.value })} />
          </label>
          {c.valeur > 0 && (
            <div className={styles.valeur}>
              <span>{t("Valeur de l'échange")}</span>
              <b>{fmt(c.valeur)} FCFA</b>
            </div>
          )}
          {c.flux?.couru && (
            <>
              <div className={styles.valeur}>
                <span>{t("Coupon couru")} <small>({t("{n} jours, calculé", { n: String(c.flux.couru.jours) })})</small></span>
                <b>+ {fmt(c.flux.couru.total)} FCFA</b>
              </div>
              <div className={styles.valeur}>
                <span>{t("À régler par l'acheteur")}</span>
                <b>{fmt(c.flux.aRegler)} FCFA</b>
              </div>
              <p className={styles.aide}>{t("Calculé au jour de l'annonce, recalculé à la date de règlement : le coupon court jusqu'au règlement.")}</p>
            </>
          )}
          {c.flux?.rendement != null && (
            <p className={styles.aide}>
              {t("Rendement à ce prix")} : <b>{tauxEnClair(Math.round(c.flux.rendement * 100) / 100)} %</b> {t("par an, brut, coupon couru compris. Un calcul, pas une promesse.")}
            </p>
          )}
          {c.repere != null ? (
            <p className={styles.aide}>
              {t("Repère du marché pour ce titre")} : <b>{tauxEnClair(c.repere)} %</b>
              {c.ecart != null && (
                <>
                  {" · "}
                  {t("votre prix s'en écarte de")} {c.ecart > 0 ? "+" : ""}
                  {tauxEnClair(Math.round(c.ecart * 10) / 10)} %
                </>
              )}
              .
            </p>
          ) : (
            <p className={styles.aide}>{valide.ok ? t("Pas de prix de repère connu pour ce titre : la maison jugera votre prix.") : t("Le repère du marché s'affiche dès que le titre est décrit.")}</p>
          )}
        </section>

        {c.flux && (
          <section className={styles.section} aria-label={t("Ce que le titre verse")}>
            <FluxDeLAnnonce flux={c.flux} aujourdhui={aujourdhui} />
          </section>
        )}
        <section className={styles.section} aria-label={t("Les conditions")}>
          {section(4, t("Les conditions"))}
          <label className={styles.interrupteur}>
            <input type="checkbox" checked={b.decoupage} onChange={(e) => maj({ decoupage: e.target.checked })} />
            <span>
              {b.sens === "vend"
                ? t("On peut m'en prendre une partie, à partir de {m} de facial.", { m: `${facialLisible(facialMinimum)} FCFA` })
                : t("On peut m'en vendre une partie, à partir de {m} de facial.", { m: `${facialLisible(facialMinimum)} FCFA` })}
            </span>
          </label>
        </section>
      </div>

      {/* LA BARRE DE SYNTHÈSE : les deux chiffres qui comptent ne quittent pas l'écran pendant la saisie. */}
      <div className={styles.synthese}>
        <div className={styles.chiffresDeSynthese}>
          <span className={styles.etat}>{t("Facial · valeur")}</span>
          <b>
            {c.facial > 0 ? fmt(c.facial) : "—"} · {c.valeur > 0 ? fmt(c.valeur) : "—"}
          </b>
          {!c.pret && <small>{t("Reste : {x}", { x: c.manque.map((m) => t(LIBELLE_DU_MANQUE[m])).join(", ") })}</small>}
          {!c.pret && c.manque.includes("titre") && c.detail && <small>{t(c.detail)}</small>}
        </div>
        <button type="button" className="btn primary" disabled={!c.pret} onClick={() => router.push("/place/deposer/relire")}>
          {t("Relire mon annonce")}
        </button>
      </div>
    </div>
  );
}
