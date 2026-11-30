"use client";

import { EnBrefInstruments, type Instrument } from "@/components/EnBrefInstruments";
import styles from "./IDeLaFiche.module.css";

/**
 * LE « i » DE LA FICHE D'UNE LIGNE (30 novembre 2026, planche « Le i et la période », P1 : « la fiche n'a pas de "i" ; le novice qui arrive d'une recherche n'y passe jamais »). La même feuille que celle des pages Titres, Fonds et Adjudications,
 * ouverte sur l'onglet de la famille de la ligne : une fenêtre, un texte. Il s'arrête d'appeler dès que cet onglet a été ouvert, d'où qu'on l'ait ouvert.
 */
export function IDeLaFiche({ onglet }: { onglet: Instrument }) {
  return <EnBrefInstruments page={onglet} ouvrirSur={onglet} className={styles.i} />;
}
