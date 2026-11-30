"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useDates, useT } from "@/i18n/client";
import { cleDeLaPhrase, type EnClair } from "@/lib/domain/en-clair";
import { CHIFFRES, PHRASE, TITRES_DES_CURSEURS } from "@/lib/domain/en-clair-textes";
import { Sheet } from "./mobile/Sheet";
import styles from "./EnClair.module.css";

/* La feuille du « i » ne se charge qu'au premier toucher du lien : elle porte les textes de tous les services. */
const FeuilleDesInstruments = dynamic(() => import("./EnBrefInstruments").then((m) => m.FeuilleDesInstruments), { ssr: false });

/**
 * « EN CLAIR », UNE FENÊTRE (28 novembre 2026, le client : « la page en clair sera un popup avec sa croix et sa fermeture avec glissement bas, dans la tuile et dans la fiche ; dynamique, adaptée à la
 * ligne ; elle ne doit pas changer, bousculer ou déplacer le contenu actuel mais se rajouter de manière ordonnée »).
 *
 * Elle S'AJOUTE, elle ne s'insère pas : un bouton dans la rangée de l'extension d'une carte, un onglet à la fin de la bande de la fiche (et un bouton à côté de « Fiche PDF » sur grand écran, où la bande n'est pas
 * montrée). Rien d'autre ne bouge dans la page. La fenêtre est celle de la maison (centrée, croix, tirée vers le bas pour fermer) et lit la ligne : sa phrase, puis les chiffres de CETTE ligne, une carte par chiffre (30 novembre 2026, planche « Cinq retouches », 3.2A). Les trois rubriques générales
 * (gagner, récupérer, surveiller) sont dans le « i » : le lien du pied y mène.
 */
/** Une valeur faite de chiffres seuls : les trous se remplissent, rien à traduire. */
const remplir = (modele: string, p: Record<string, string>): string => modele.replace(/\{(\w+)\}/g, (_, k: string) => p[k] ?? "");

function Contenu({ e, titre, versLeI }: { e: EnClair; titre: string; versLeI: () => void }) {
  const t = useT();
  const { fmtDate } = useDates();
  /* Les dates arrivent en ISO : elles se disent dans la langue du lecteur. */
  const mots = (p: Record<string, string>) => (p.date ? { ...p, date: fmtDate(p.date, true) } : p);
  return (
    <div className={styles.fenetre}>
      <div className={styles.tete}>
        <p className={styles.ligneDeTitre}>{titre}</p>
        <p className={styles.phrase}>{t(PHRASE[cleDeLaPhrase(e)], e.params)}</p>
      </div>
      {e.chiffres.length > 0 && (
        <section className={styles.chiffres} aria-label={t(TITRES_DES_CURSEURS.chiffres)}>
          <h3>{t(TITRES_DES_CURSEURS.chiffres)}</h3>
          <ul>
            {e.chiffres.map((c) => (
              <li key={c.cle}>
                <span className={styles.libelle}>{t(CHIFFRES[c.cle].libelle, mots(c.params))}</span>
                <b className={styles.valeur}>{CHIFFRES[c.cle].nombre ? remplir(CHIFFRES[c.cle].nombre ?? "", mots(c.params)) : t(CHIFFRES[c.cle].valeur ?? "", mots(c.params))}</b>
                <span className={styles.texte}>{t(CHIFFRES[c.cle].texte, mots(c.params))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className={styles.pied}>
        {/* Gagner, récupérer, surveiller : dans le « i » (une rédaction par famille), pas ici. Le « i » n'est pas dans la barre d'une fiche : ce lien ouvre la même feuille, sur l'onglet de la famille. */}
        <button type="button" className={styles.lien} onClick={versLeI}>
          {t(TITRES_DES_CURSEURS.lienVersLeI)} →
        </button>
        <Link className={styles.lien} href="/info/risques">
          {t(TITRES_DES_CURSEURS.risques)} →
        </Link>
        <p className={styles.mention}>{t("Explication pédagogique : ni conseil, ni promesse de rendement.")}</p>
      </div>
    </div>
  );
}

/** Le bouton et sa fenêtre. `className` : la forme du bouton là où il se pose (rangée de l'extension, bande de la fiche, entête). */
export function EnClairBouton({ e, titre, className }: { e: EnClair; /** Le nom de la ligne, rappelé en tête de la fenêtre. */ titre: string; className?: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [leI, setLeI] = useState(false);
  const [onglet, setOnglet] = useState(e.onglet);
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)} aria-haspopup="dialog" data-coach="en-clair">
        {t("En clair")}
      </button>
      <Sheet open={ouvert} onClose={() => setOuvert(false)} title={t("En clair")} centre>
        <Contenu
          e={e}
          titre={titre}
          versLeI={() => {
            setOuvert(false);
            setLeI(true);
          }}
        />
      </Sheet>
      {leI && <FeuilleDesInstruments open onClose={() => setLeI(false)} onglet={onglet} setOnglet={setOnglet} />}
    </>
  );
}
