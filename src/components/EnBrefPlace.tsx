"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { Sheet } from "@/components/mobile/Sheet";
import { BoutonBrief } from "@/components/EnBref";
import { EnveloppeDeTitre, iconeDuTitre } from "@/components/EnveloppeDeTitre";
import styles from "./EnBrefInstruments.module.css";

/**
 * LE « i » DE LA PLACE DE MARCHÉ (30 novembre 2026, planche « Le i et la période », P2 : « le client y arrive sans rien savoir : annonce, proposition, accord sous 72 h »). Même feuille pleine page que les « instruments en bref », même cadence
 * d'appel (il s'arrête à la première ouverture). Ce qu'il dit est ce que dit déjà l'aide, mot pour mot sur les engagements : ce texte est À FAIRE RELIRE PAR LE JURISTE avec le contrat d'échange avant toute modification.
 * Une seule ligne « Frais », sans dire à qui elle revient.
 */
const CLEF = "guichet:i-ouvert:place";
const abonnes = new Set<() => void>();
let enMemoire = false;
const sAbonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};
const dejaOuvert = (): boolean => {
  if (enMemoire) return true;
  try {
    return window.localStorage.getItem(CLEF) === "1";
  } catch {
    return false;
  }
};
const marquerOuvert = () => {
  enMemoire = true;
  try {
    window.localStorage.setItem(CLEF, "1");
  } catch {
    /* rappellera à la prochaine visite */
  }
  abonnes.forEach((f) => f());
};

export function EnBrefPlace({ className }: { className?: string }) {
  const t = useT();
  const [ouvrir, setOuvrir] = useState(false);
  const ouvert = useSyncExternalStore(sAbonner, dejaOuvert, () => true);
  const titre = t("La Place en bref");
  const etapes = [
    "L'annonce : vous décrivez le titre et vous donnez le montant et le prix. Elle est publiée tout de suite, sans votre nom ; la maison la lit ensuite et peut la retirer.",
    "Les propositions : on répond à une annonce par un prix. Il n'y a pas de messagerie.",
    "L'accord de principe : quand une proposition est acceptée, il vaut 72 heures. La maison vous appelle pour convenir de vos frais, une seule ligne, que vous lisez avant de signer.",
    "Le contrat : vous le lisez, puis vous le signez avec votre code à six chiffres. Passé 72 heures sans les deux signatures, l'accord tombe.",
    "Le règlement : vos titres restent chez votre teneur de compte. Le paiement des fonds et la livraison des titres sont initiés par chacune des parties ; l'échange est réglé quand la livraison est confirmée.",
  ];
  return (
    <>
      <BoutonBrief
        titre={titre}
        coach="enbref-place"
        onClick={() => {
          setOuvrir(true);
          marquerOuvert();
        }}
        className={`${className ?? ""} ${ouvert ? "" : styles.appelle}`.trim()}
      />
      <Sheet open={ouvrir} onClose={() => setOuvrir(false)} title={titre} plein>
        <div className={styles.rubriques} data-i-place>
          <section className={styles.rubrique}>
            <h3 className="titre-avec-enveloppe">
              <EnveloppeDeTitre icone={iconeDuTitre("Ce que c'est")} petite />
              {t("Ce que c'est")}
            </h3>
            <p>{t("Un lieu où des clients déposent une annonce pour vendre ou acheter des titres non cotés du Trésor, et reçoivent des propositions de prix. Purpose arrange l'échange : elle rapproche les deux parties et les suit jusqu'au règlement. Personne ne voit qui vous êtes.")}</p>
          </section>
          <section className={styles.rubrique}>
            <h3 className="titre-avec-enveloppe">
              <EnveloppeDeTitre icone={iconeDuTitre("Comment ça se passe")} petite />
              {t("Comment ça se passe")}
            </h3>
            <ol className={styles.etapes}>
              {etapes.map((e) => (
                <li key={e}>{t(e)}</li>
              ))}
            </ol>
          </section>
          <section className={styles.rubrique}>
            <h3 className="titre-avec-enveloppe">
              <EnveloppeDeTitre icone={iconeDuTitre("Ce qu'il faut surveiller")} petite />
              {t("Ce qu'il faut surveiller")}
            </h3>
            <p>{t("Peu de titres non cotés s'échangent : prévoyez un délai, une annonce peut ne recevoir aucune proposition, et aucun prix n'est garanti. Il existe un risque de perte en capital.")}</p>
            <Link className={styles.lien} href="/info/risques#risques">
              {t("Tout savoir sur les risques et les limites")} →
            </Link>
          </section>
          <section className={styles.rubrique}>
            <h3 className="titre-avec-enveloppe">
              <EnveloppeDeTitre icone={iconeDuTitre("Aller plus loin")} petite />
              {t("Aller plus loin")}
            </h3>
            <ul className={styles.portes}>
              <li>
                <Link href="/info/aide/place" className={styles.porte}>
                  <span>
                    <b>{t("Les questions sur la Place")}</b>
                    <small>{t("Qui peut participer, répondre, en prendre une partie, ce que cela coûte.")}</small>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
              <li>
                <Link href="/info/glossaire" className={styles.porte}>
                  <span>
                    <b>{t("Les mots de Guichet")}</b>
                    <small>{t("Le vocabulaire du marché, défini une fois.")}</small>
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </Sheet>
    </>
  );
}
