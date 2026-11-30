"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import { Sheet } from "./mobile/Sheet";
import styles from "./LireUneCarte.module.css";

/**
 * « LIRE UNE CARTE » : UNE CARTE ANNOTÉE, QUATRE ZONES NUMÉROTÉES (28 novembre 2026, le client : « les novices ne savent pas comment lire les tuiles »).
 *
 * Une carte d'exemple (illustrative, jamais une ligne en vente) dont chaque zone porte un repère, puis la légende dans le même ordre. Elle sert deux fois : dans une fenêtre ouverte depuis
 * le bandeau « Nouveau sur Investir ? », et dans la page « Comprendre l'investissement ».
 */
export function AnatomieDeCarte() {
  const t = useT();
  const repere = (n: number) => (
    <i className={styles.repere} aria-hidden="true">
      {n}
    </i>
  );
  return (
    <div className={styles.anatomie}>
      <article className={styles.carte} aria-label={t("Exemple de carte")}>
        <div className={styles.tete}>
          <span className={styles.nom}>
            <b>{t("Obligation d'exemple 2030")}</b>
            <small>{t("exemple")}</small>
          </span>
          <span className={styles.etat}>
            {repere(1)}
            <span className="pill open">{t("Ouverte")}</span>
          </span>
        </div>
        <div className={styles.tete}>
          <span className={styles.chiffre}>
            {repere(2)}
            <b>6,4 %</b>
            <small>{t("rendement par an")}</small>
          </span>
        </div>
        <div className={styles.grille}>
          {repere(3)}
          <span>
            <small>{t("Échéance")}</small>
            <b>2030</b>
          </span>
          <span>
            <small>{t("Ticket minimum")}</small>
            <b>10 000 FCFA</b>
          </span>
        </div>
        <div className={styles.pied}>
          {repere(4)}
          <span>XX0000000000</span>
          <span className={styles.voir}>{t("Voir la fiche")} →</span>
        </div>
      </article>
      <ol className={styles.legende}>
        <li>
          <b>{t("L'état")}</b> {t("Ouverte, Clôturée ou Cotée. Avant la clôture, un compte à rebours.")}
        </li>
        <li>
          <b>{t("Le chiffre de tête")}</b> {t("Le rendement pour une obligation ; la variation du cours pour une action.")}
        </li>
        <li>
          <b>{t("La grille")}</b> {t("Échéance, ticket minimum, dividende, « cours inchangé depuis ».")}
        </li>
        <li>
          <b>{t("Le pied")}</b> {t("Le code ISIN, la clôture, et « Voir la fiche » pour tout le détail.")}
        </li>
      </ol>
      <p className={styles.geste}>{t("Touchez le chevron pour déplier la carte. Tirez-la vers la gauche pour contacter, déclarer une intention ou suivre la ligne.")}</p>
    </div>
  );
}


/**
 * « LIRE UNE CARTE » DANS LE « i » (30 novembre 2026, planche « Le i et la période », 2A : chaque onglet a SA carte, parce que les trois pages n'ont pas la même). Les mêmes styles, les mêmes repères que la carte des titres :
 * un exemple illustratif, jamais une ligne en vente, et la légende dans l'ordre des repères.
 */
export function AnatomieDeFonds() {
  const t = useT();
  const repere = (n: number) => (
    <i className={styles.repere} aria-hidden="true">
      {n}
    </i>
  );
  return (
    <div className={styles.anatomie}>
      <article className={styles.carte} aria-label={t("Exemple de carte")}>
        <div className={styles.tete}>
          <span className={styles.nom}>
            <b>{t("Fonds d'exemple")}</b>
            <small>{t("exemple")}</small>
          </span>
          <span className={styles.etat}>
            {repere(1)}
            <span className="pill open">{t("Souscription ouverte")}</span>
          </span>
        </div>
        <div className={styles.chiffre}>
          {repere(2)}
          <small>{t("Monétaire · VL hebdomadaire")}</small>
        </div>
        <div className={styles.grille}>
          {repere(3)}
          <span>
            <small>{t("Depuis le 1er janv.")}</small>
            <b>—</b>
          </span>
          <span>
            <small>{t("12 mois")}</small>
            <b>—</b>
          </span>
          <span>
            <small>{t("Depuis l'origine")}</small>
            <b>+8,2 %</b>
          </span>
          <span>
            <small>{t("VL")}</small>
            <b>10 820</b>
          </span>
        </div>
        <div className={styles.pied}>
          {repere(4)}
          <span>{t("Dépositaire d'exemple")}</span>
          <span className={styles.voir}>
            {repere(5)} {t("Voir la fiche")} →
          </span>
        </div>
      </article>
      <ol className={styles.legende}>
        <li>
          <b>{t("L'état")}</b> {t("Souscription ouverte ou fermée : peut-on acheter des parts aujourd'hui.")}
        </li>
        <li>
          <b>{t("La catégorie")}</b> {t("Monétaire, obligataire, diversifié ou actions, et le rythme de calcul de la valeur liquidative.")}
        </li>
        <li>
          <b>{t("Quatre chiffres")}</b> {t("Depuis janvier, la période choisie, depuis l'origine, la valeur liquidative. Un tiret dit « historique trop court », jamais zéro.")}
        </li>
        <li>
          <b>{t("Le dépositaire")}</b> {t("Il garde les actifs du fonds.")}
        </li>
        <li>
          <b>{t("La fiche")}</b> {t("Tout le détail : documents, société de gestion, historique.")}
        </li>
      </ol>
    </div>
  );
}

export function AnatomieDAdjudication() {
  const t = useT();
  const repere = (n: number) => (
    <i className={styles.repere} aria-hidden="true">
      {n}
    </i>
  );
  return (
    <div className={styles.anatomie}>
      <article className={styles.carte} aria-label={t("Exemple de carte")}>
        <div className={styles.tete}>
          <span className={styles.nom}>
            <b>
              {repere(1)} {t("OTA 6,25 % · 5 ans")}
            </b>
            <small>{t("exemple")}</small>
          </span>
        </div>
        <div className={styles.grille}>
          {repere(2)}
          <span>
            <small>{t("Trésor d'exemple")}</small>
            <b>{t("dépôt 11 déc. 12 h")}</b>
          </span>
        </div>
        <div className={styles.chiffre}>
          {repere(3)}
          <b>7,00 %</b>
          <small>{t("si servi à 97 %")}</small>
        </div>
        <div className={styles.pied}>
          {repere(4)}
          <span>{t("La phrase du desk sur cette séance")}</span>
        </div>
      </article>
      <ol className={styles.legende}>
        <li>
          <b>{t("Le titre")}</b> {t("Le type (OTA ou BTA) et la durée de la séance.")}
        </li>
        <li>
          <b>{t("L'émetteur et le dépôt")}</b> {t("Le Trésor qui emprunte, et la date et l'heure limite pour déposer un ordre.")}
        </li>
        <li>
          <b>{t("Le taux")}</b> {t("Le taux actuariel que vous obtiendriez si l'ordre était servi au prix indiqué. Le prix final est fixé par la séance : le chiffre est une proposition, pas une promesse.")}
        </li>
        <li>
          <b>{t("La phrase du desk")}</b> {t("Pourquoi le desk la met en avant : sa durée, ce qu'elle apporte.")}
        </li>
      </ol>
    </div>
  );
}

/** Le bouton et sa fenêtre : la carte annotée, au milieu de l'écran, comme les autres bulles de la maison. */
export function LireUneCarte({ className }: { className?: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)} aria-haspopup="dialog">
        {t("Lire une carte")}
      </button>
      <Sheet open={ouvert} onClose={() => setOuvert(false)} title={t("Lire une carte")} centre>
        <AnatomieDeCarte />
      </Sheet>
    </>
  );
}
