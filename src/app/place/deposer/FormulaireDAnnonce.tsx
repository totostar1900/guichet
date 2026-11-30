"use client";

import { useActionState, useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { EnTete } from "@/components/EnTete";
import { fmt } from "@/lib/format";
import { facialLisible } from "@/lib/domain/facial-lisible";
import {
  LIBELLE_DU_REMBOURSEMENT,
  TRESORS,
  dureeRestante,
  erreurDEcheance,
  erreurDIsin,
  erreurDeTaux,
  facialDe,
  libelleDuTitre,
  repereDuTitre,
  tauxEnClair,
  validerLeTitre,
  type InstrumentDuTresor,
  type Remboursement,
  type Repere,
  type Sens,
  type TitreDeclare,
  type Tresor,
} from "@/lib/domain/place-de-marche";
import type { MonTitre } from "@/lib/place-donnees";
import { deposer, type PlaceResult } from "../actions";
import styles from "./page.module.css";

const nombre = (v: string): number => Number(v.replace(/[^\d.,]/g, "").replace(",", "."));
/** « 14022031 » devient « 14/02/2031 » au fil de la frappe. */
const masquerLaDate = (v: string): string => {
  const c = v.replace(/\D/g, "").slice(0, 8);
  return c.length > 4 ? `${c.slice(0, 2)}/${c.slice(2, 4)}/${c.slice(4)}` : c.length > 2 ? `${c.slice(0, 2)}/${c.slice(2)}` : c;
};
const enIso = (v: string): string => (v.length === 10 ? `${v.slice(6)}-${v.slice(3, 5)}-${v.slice(0, 2)}` : "");
const enJourMoisAnnee = (iso: string): string => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/**
 * LE DÉPÔT D'UNE ANNONCE, EN TROIS ÉCRANS (30 novembre 2026, planche « Formulaire d'annonce »). Le titre se décrit comme sur le communiqué d'un Trésor : on touche le Trésor et l'instrument, on tape l'échéance,
 * le taux, le nominal. Aucune liste déroulante. Un vendeur qui détient déjà des lignes au Guichet les voit en tête (« Mes titres ») : un toucher préremplit l'écran, modifiable.
 */
export function FormulaireDAnnonce({ mesTitres, reperes, facialMinimum, aujourdhui, titrePage }: { mesTitres: MonTitre[]; reperes: Repere[]; facialMinimum: number; aujourdhui: string; titrePage: string }) {
  const t = useT();
  const [etat, action, enCours] = useActionState<PlaceResult | null, FormData>(deposer, null);
  const [etape, setEtape] = useState<1 | 2 | 3>(1);
  const [tresor, setTresor] = useState<Tresor | "">("");
  const [instrument, setInstrument] = useState<InstrumentDuTresor | "">("");
  const [taux, setTaux] = useState("");
  const [date, setDate] = useState("");
  const [remb, setRemb] = useState<Remboursement | "">("");
  const [nominal, setNominal] = useState("");
  const [isin, setIsin] = useState("");
  const [sens, setSens] = useState<Sens>("vend");
  const [nb, setNb] = useState("");
  const [prix, setPrix] = useState("");
  const [decoupage, setDecoupage] = useState(false);
  const [teneur, setTeneur] = useState("");
  const [arrangeur, setArrangeur] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [etape]);

  const iso = enIso(date);
  const titre: TitreDeclare | null =
    tresor && instrument ? { tresor, instrument, echeance: iso, taux: nombre(taux), nominal: nombre(nominal), ...(instrument === "OTA" && remb ? { remboursement: remb } : {}), ...(isin.trim() ? { isin } : {}) } : null;
  const valide = titre ? validerLeTitre(titre, aujourdhui) : { ok: false as const, erreur: "" };
  const eTaux = taux !== "" ? erreurDeTaux(nombre(taux)) : undefined;
  const eDate = date.length === 10 ? erreurDEcheance(iso, aujourdhui) : undefined;
  const eIsin = erreurDIsin(isin, tresor);
  const duree = date.length === 10 && !eDate ? dureeRestante(iso, aujourdhui) : undefined;
  const nbTitres = Math.floor(nombre(nb));
  const prixNum = nombre(prix);
  const facial = titre && nbTitres >= 1 ? facialDe(nbTitres, titre.nominal) : 0;
  const repere = valide.ok ? repereDuTitre(valide.titre, reperes) : undefined;
  const ecart = repere && prixNum > 0 ? ((prixNum - repere) / repere) * 100 : undefined;
  const detenu = valide.ok ? mesTitres.find((m) => m.titre.tresor === valide.titre.tresor && m.titre.instrument === valide.titre.instrument && m.titre.echeance === valide.titre.echeance)?.detenus : undefined;
  const ecran2 = nbTitres >= 1 && prixNum > 0 && (sens === "achete" || teneur.trim().length >= 3);

  const preremplir = (m: MonTitre) => {
    setTresor(m.titre.tresor);
    setInstrument(m.titre.instrument);
    setTaux(tauxEnClair(m.titre.taux));
    setDate(enJourMoisAnnee(m.titre.echeance));
    setNominal(String(m.titre.nominal));
    setIsin(m.titre.isin ?? "");
    setRemb("");
  };

  const barre = (n: 1 | 2 | 3) => (
    <div className={styles.etapes} aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <b key={i} className={i <= n ? styles.on : undefined} />
      ))}
    </div>
  );

  if (etape === 1) {
    return (
      <div className={styles.form}>
        {barre(1)}
        <EnTete surTitre={t("Étape 1 sur 3")} titre={titrePage} phrase={t("Décrivez le titre comme sur le communiqué du Trésor ou sur votre relevé. Une annonce n'engage personne.")} />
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
        <fieldset className={styles.champ}>
          <legend>{t("Trésor émetteur")}</legend>
          <div className={styles.pastilles}>
            {TRESORS.map((x) => (
              <button type="button" key={x.pays} className={styles.pastille} aria-pressed={tresor === x.pays} onClick={() => setTresor(x.pays)}>
                {t(x.court)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className={styles.champ}>
          <legend>{t("Instrument")}</legend>
          <div className={styles.pastilles}>
            {(["OTA", "BTA"] as const).map((x) => (
              <button
                type="button"
                key={x}
                className={styles.pastille}
                aria-pressed={instrument === x}
                onClick={() => {
                  setInstrument(x);
                  if (x === "BTA") setRemb("");
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </fieldset>
        <div className={styles.deux}>
          <label className={styles.champ}>
            <span>{instrument === "BTA" ? t("Taux d'intérêt précompté (%)") : t("Taux facial (% par an)")}</span>
            <input inputMode="decimal" value={taux} onChange={(e) => setTaux(e.target.value)} aria-invalid={Boolean(eTaux)} />
          </label>
          <label className={styles.champ}>
            <span>{t("Échéance")}</span>
            <input inputMode="numeric" placeholder={t("jj/mm/aaaa")} value={date} onChange={(e) => setDate(masquerLaDate(e.target.value))} aria-invalid={Boolean(eDate)} />
          </label>
        </div>
        {eTaux && <p className={styles.erreur}>{t(eTaux)}</p>}
        {eDate && <p className={styles.erreur}>{t(eDate)}</p>}
        {duree && (
          <p className={styles.aide}>
            {t("Il reste")} <b>{duree.ans > 0 ? `${duree.ans} ${duree.ans > 1 ? t("ans") : t("an")}` : ""}{duree.ans > 0 && duree.mois > 0 ? ` ${t("et")} ` : ""}{duree.mois > 0 || duree.ans === 0 ? `${duree.mois} ${t("mois")}` : ""}</b> {t("avant l'échéance.")}
          </p>
        )}
        {instrument === "OTA" && (
          <fieldset className={styles.champ}>
            <legend>{t("Remboursement")}</legend>
            <div className={styles.pastilles}>
              {(["in_fine", "amortissable"] as const).map((x) => (
                <button type="button" key={x} className={styles.pastille} aria-pressed={remb === x} onClick={() => setRemb(x)}>
                  {t(LIBELLE_DU_REMBOURSEMENT[x])}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {instrument === "BTA" && <p className={styles.aide}>{t("Un bon se rembourse à l'échéance : pas de choix de remboursement, et le taux est celui du communiqué.")}</p>}
        <label className={styles.champ}>
          <span>{t("Valeur nominale d'un titre (FCFA)")}</span>
          <input inputMode="numeric" value={nominal} onChange={(e) => setNominal(e.target.value)} />
        </label>
        <label className={styles.champ}>
          <span>
            {t("Code de l'émission ou ISIN")} <small>({t("facultatif")})</small>
          </span>
          <input value={isin} onChange={(e) => setIsin(e.target.value.toUpperCase())} placeholder="CM0000000000" aria-invalid={Boolean(eIsin)} />
        </label>
        {eIsin && <p className={styles.erreur}>{t(eIsin)}</p>}
        <button type="button" className="btn primary" disabled={!valide.ok} onClick={() => setEtape(2)}>
          {t("Suivant")}
        </button>
      </div>
    );
  }

  if (etape === 2 && valide.ok) {
    const nom = libelleDuTitre(valide.titre);
    return (
      <div className={styles.form}>
        {barre(2)}
        <EnTete surTitre={t("Étape 2 sur 3")} titre={t("Votre annonce")} phrase={nom} />
        <div className={styles.segment} role="group" aria-label={t("Sens")}>
          <button type="button" aria-pressed={sens === "vend"} onClick={() => setSens("vend")}>
            {t("Je vends")}
          </button>
          <button type="button" aria-pressed={sens === "achete"} onClick={() => setSens("achete")}>
            {t("Je cherche")}
          </button>
        </div>
        <label className={styles.champ}>
          <span>{sens === "vend" ? t("Nombre de titres") : t("Nombre de titres recherchés")}</span>
          <input inputMode="numeric" value={nb} onChange={(e) => setNb(e.target.value)} />
        </label>
        {facial > 0 && (
          <span className={styles.facial}>
            {t("Facial")} {facialLisible(facial)} FCFA
          </span>
        )}
        {detenu != null && sens === "vend" && nbTitres > detenu && (
          <p className={styles.avis}>
            {t("Vous détenez {n} titres de cette ligne au Guichet : votre annonce en porte davantage. La maison le vérifiera auprès de votre teneur de compte.", { n: fmt(detenu) })}
          </p>
        )}
        <label className={styles.champ}>
          <span>{sens === "vend" ? t("Prix (% du nominal)") : t("Prix maximum (% du nominal)")}</span>
          <input inputMode="decimal" value={prix} onChange={(e) => setPrix(e.target.value)} />
        </label>
        {facial > 0 && prixNum > 0 && (
          <div className={styles.valeur}>
            <span>{t("Valeur de l'échange")}</span>
            <b>{fmt((facial * prixNum) / 100)} FCFA</b>
          </div>
        )}
        {repere != null ? (
          <p className={styles.aide}>
            {t("Repère du marché pour ce titre")} : <b>{tauxEnClair(repere)} %</b>
            {ecart != null && (
              <>
                {" · "}
                {t("votre prix s'en écarte de")} {ecart > 0 ? "+" : ""}
                {tauxEnClair(Math.round(ecart * 10) / 10)} %
              </>
            )}
            .
          </p>
        ) : (
          <p className={styles.aide}>{t("Pas de prix de repère connu pour ce titre : la maison jugera votre prix.")}</p>
        )}
        <label className={styles.interrupteur}>
          <input type="checkbox" checked={decoupage} onChange={(e) => setDecoupage(e.target.checked)} />
          <span>{sens === "vend" ? t("On peut m'en prendre une partie, à partir de {m} de facial.", { m: `${facialLisible(facialMinimum)} FCFA` }) : t("On peut m'en vendre une partie, à partir de {m} de facial.", { m: `${facialLisible(facialMinimum)} FCFA` })}</span>
        </label>
        <label className={styles.champ}>
          <span>
            {t("Votre teneur de compte")} {sens === "achete" && <small>({t("facultatif")})</small>} <span className={styles.prive}>· {t("la maison seule le lit")}</span>
          </span>
          <input value={teneur} onChange={(e) => setTeneur(e.target.value)} placeholder={sens === "vend" ? t("Nom et numéro de compte") : t("Où livrer les titres")} />
        </label>
        {sens === "vend" && <p className={styles.aide}>{t("La maison vérifie auprès de lui que vous détenez ces titres, avant de publier.")}</p>}
        <button type="button" className="btn primary" disabled={!ecran2} onClick={() => setEtape(3)}>
          {t("Voir l'aperçu")}
        </button>
        <button type="button" className={styles.lien} onClick={() => setEtape(1)}>
          {t("Modifier le titre")}
        </button>
      </div>
    );
  }

  if (etape === 3 && valide.ok) {
    const nom = libelleDuTitre(valide.titre);
    const unite = `${tauxEnClair(prixNum)} %`;
    return (
      <form action={action} className={styles.form}>
        {barre(3)}
        <EnTete surTitre={t("Étape 3 sur 3")} titre={t("Votre annonce, telle qu'on la lira")} />
        <div className={styles.carte}>
          <span className={styles.sens}>{sens === "vend" ? t("À vendre") : t("Recherché")}</span>
          <strong className={styles.facial}>{facialLisible(facial)} FCFA</strong>
          <span className={styles.prix}>{unite}</span>
          <span className={styles.nom}>
            {nom}
            {valide.titre.remboursement ? ` · ${t(LIBELLE_DU_REMBOURSEMENT[valide.titre.remboursement])}` : ""}
          </span>
          <span className={styles.meta}>
            {fmt(nbTitres)} {t("titres de")} {fmt(valide.titre.nominal)} FCFA · {decoupage ? t("découpage permis") : t("tout ou rien")}
          </span>
        </div>
        <p className={styles.phrase}>{t("Sans votre nom : personne ne verra qui vous êtes. La maison la relit avant de la publier ; vous pouvez ne pas être publié, et un motif vous est alors donné.")}</p>
        {teneur.trim() && (
          <div className={styles.bloc}>
            <span className={styles.prive}>{t("Pour la maison seule")}</span>
            <span>
              {t("Teneur de compte")} : {teneur}
            </span>
          </div>
        )}
        <label className={styles.interrupteur}>
          <input type="checkbox" name="arrangeur" checked={arrangeur} onChange={(e) => setArrangeur(e.target.checked)} />
          <span>{t("J'accepte que Purpose arrange l'échange si une proposition est acceptée.")}</span>
        </label>
        <input type="hidden" name="sens" value={sens} />
        <input type="hidden" name="tresor" value={valide.titre.tresor} />
        <input type="hidden" name="instrument" value={valide.titre.instrument} />
        <input type="hidden" name="echeance" value={valide.titre.echeance} />
        <input type="hidden" name="taux" value={valide.titre.taux} />
        <input type="hidden" name="remboursement" value={valide.titre.remboursement ?? ""} />
        <input type="hidden" name="nominal" value={valide.titre.nominal} />
        <input type="hidden" name="isin" value={valide.titre.isin ?? ""} />
        <input type="hidden" name="titres" value={nbTitres} />
        <input type="hidden" name="prix" value={prixNum} />
        {decoupage && <input type="hidden" name="decoupage" value="on" />}
        <input type="hidden" name="teneur" value={teneur} />
        <div className={styles.pied}>
          <button className="btn primary" type="submit" disabled={enCours}>
            {t("Déposer l'annonce")}
          </button>
          {etat && !etat.ok && (
            <p className={styles.erreur} role="alert">
              {t(etat.error)}
            </p>
          )}
          <button type="button" className={styles.lien} onClick={() => setEtape(2)}>
            {t("Modifier")}
          </button>
        </div>
      </form>
    );
  }

  /* Un retour à l'écran 1 quand le titre n'est plus valide (le client a modifié un champ puis reculé). */
  return (
    <div className={styles.form}>
      <button type="button" className="btn" onClick={() => setEtape(1)}>
        {t("Revenir au titre")}
      </button>
    </div>
  );
}
