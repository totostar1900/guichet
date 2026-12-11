"use client";

import { useActionState, useState } from "react";
import { useT } from "@/i18n/client";
import { fluxDeLAnnonce } from "@/lib/domain/annonce-flux";
import { facialLisible } from "@/lib/domain/facial-lisible";
import { HEURES_D_UN_TOUR, PAS_DE_PRIX, type TitreDeclare } from "@/lib/domain/place-de-marche";
import { fmt } from "@/lib/format";
import { Sheet } from "@/components/mobile/Sheet";
import type { PlaceResult } from "./actions";
import { prixEnClair } from "./lecture";
import styles from "./Composeur.module.css";

/** Un prix qu'on peut poser d'un geste : le milieu, le prix de l'autre, le sien d'avant. */
export interface Repere {
  libelle: string;
  prix: number;
}

const auPas = (p: number): number => Math.round(Math.round(p / PAS_DE_PRIX) * PAS_DE_PRIX * 100) / 100;
const lire = (v: string): number => Number(v.replace(/[^\d.,]/g, "").replace(",", "."));

/**
 * LA FEUILLE QUI PART DU BAS, POUR PROPOSER OU CONTRE-PROPOSER (planche « Négociation sur la Place », 2A, 11 décembre 2026) : un prix qui avance par pas de 0,05, des repères d'un geste (le milieu, le prix de
 * l'autre, le sien d'avant), la quantité (tout, ou une partie quand le découpage est permis), puis ce que le tour vaut : le rendement, ce qu'on règle ou reçoit, la ligne « Frais ». Pas de texte libre. Le tour
 * ENGAGE son auteur 48 heures, et l'écran le dit avant l'envoi.
 */
export function Composeur({
  action,
  champs,
  declencheur,
  principal,
  titre,
  titreDeclare,
  aujourdhui,
  nominal,
  decoupage,
  titresOfferts,
  titresDepart,
  prixDepart,
  reperes,
  jeVends,
}: {
  action: (prev: PlaceResult | null, form: FormData) => Promise<PlaceResult>;
  champs: Record<string, string>;
  declencheur: string;
  principal?: boolean;
  titre: string;
  titreDeclare?: TitreDeclare;
  aujourdhui: string;
  nominal: number;
  decoupage: boolean;
  titresOfferts: number;
  titresDepart: number;
  prixDepart: number;
  reperes: Repere[];
  jeVends: boolean;
}) {
  const t = useT();
  const [etat, envoyer, enCours] = useActionState<PlaceResult | null, FormData>(action, null);
  const [ouvert, setOuvert] = useState(false);
  const [texte, setTexte] = useState(String(prixDepart).replace(".", ","));
  const [partie, setPartie] = useState(decoupage && titresDepart < titresOfferts);
  const [nb, setNb] = useState(String(titresDepart));
  const prix = lire(texte);
  const titres = decoupage && partie ? Math.min(Math.max(Math.round(lire(nb)) || 0, 0), titresOfferts) : titresOfferts;
  const pose = (p: number) => setTexte(String(Math.max(PAS_DE_PRIX, auPas(p))).replace(".", ","));
  const flux = titreDeclare && Number.isFinite(prix) && prix > 0 && titres >= 1 ? fluxDeLAnnonce(titreDeclare, titres, prix, aujourdhui) : undefined;
  const gagne = etat?.ok === true;
  return (
    <>
      <button type="button" className={principal ? "btn primary" : "btn"} onClick={() => setOuvert(true)}>{declencheur}</button>
      {gagne && <p className={styles.ok} role="status">{t(etat.message)}</p>}
      <Sheet open={ouvert && !gagne} onClose={() => setOuvert(false)} title={titre}>
        <form action={envoyer} className={styles.feuille}>
          {Object.entries(champs).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <input type="hidden" name="prix" value={Number.isFinite(prix) ? prix : ""} />
          <input type="hidden" name="facial" value={titres * nominal} />
          <div className={styles.pas}>
            <button type="button" className={styles.bouton} aria-label={t("Baisser le prix")} onClick={() => pose(prix - PAS_DE_PRIX)}>−</button>
            <label className={styles.valeur}>
              <span className={styles.cache}>{t("Prix (% du nominal)")}</span>
              <input inputMode="decimal" value={texte} onChange={(e) => setTexte(e.target.value)} onBlur={() => Number.isFinite(prix) && prix > 0 && pose(prix)} />
              <span aria-hidden="true">%</span>
            </label>
            <button type="button" className={styles.bouton} aria-label={t("Monter le prix")} onClick={() => pose(prix + PAS_DE_PRIX)}>+</button>
          </div>
          <div className={styles.reperes}>
            {reperes.map((r) => (
              <button key={r.libelle} type="button" className={styles.repere} aria-pressed={Math.abs(prix - r.prix) < 1e-9} onClick={() => pose(r.prix)}>
                {t(r.libelle)} · {prixEnClair(r.prix).replace(" %", "")}
              </button>
            ))}
          </div>
          <div className={styles.choix} role="group" aria-label={t("Quantité")}>
            <button type="button" aria-pressed={!partie || !decoupage} onClick={() => setPartie(false)}>{t("Tout")} · {facialLisible(titresOfferts * nominal)}</button>
            <button type="button" aria-pressed={decoupage && partie} disabled={!decoupage} onClick={() => setPartie(true)}>{t("Une partie")}</button>
          </div>
          {!decoupage && <p className={styles.note}>{t("L'annonceur n'a pas permis le découpage : tout ou rien.")}</p>}
          {decoupage && partie && (
            <label className={styles.champ}>
              <span>{t("Nombre de titres")}</span>
              <input inputMode="numeric" value={nb} onChange={(e) => setNb(e.target.value)} />
              <small>{t("Facial")} : <strong>{facialLisible(titres * nominal)} FCFA</strong></small>
            </label>
          )}
          <dl className={styles.lignes}>
            {flux?.rendement != null && <div><dt>{t("Rendement à ce prix")}</dt><dd>{prixEnClair(flux.rendement)}</dd></div>}
            {flux && <div><dt>{jeVends ? t("Vous recevez") : t("Vous réglez")}</dt><dd>{fmt(flux.aRegler)} FCFA</dd></div>}
            <div><dt>{t("Frais")}</dt><dd>{t("convenus avec la maison après l'accord")}</dd></div>
          </dl>
          {etat && !etat.ok && <p className={styles.ko} role="alert">{t(etat.error)}</p>}
          <button className="btn primary" type="submit" disabled={enCours}>{t("Envoyer · ferme {h} h", { h: String(HEURES_D_UN_TOUR) })}</button>
          <p className={styles.note}>{t("Un prix proposé vous engage jusqu'à son échéance : {h} heures. Si l'autre partie l'accepte, l'accord de principe est pris.", { h: String(HEURES_D_UN_TOUR) })}</p>
        </form>
      </Sheet>
    </>
  );
}
