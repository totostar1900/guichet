"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { GAGNER, RECUPERER, RISQUER, TITRES_DES_CURSEURS } from "@/lib/domain/en-clair-textes";
import type { FamilleEnClair } from "@/lib/domain/en-clair";
import { useT } from "@/i18n/client";
import { Sheet } from "@/components/mobile/Sheet";
import { BoutonBrief, CorpsDeBrief } from "@/components/EnBref";
import { AnatomieDAdjudication, AnatomieDeCarte, AnatomieDeFonds } from "@/components/LireUneCarte";
import { EnveloppeDeTitre, iconeDuTitre } from "@/components/EnveloppeDeTitre";
import styles from "./EnBrefInstruments.module.css";

/**
 * LE « i » DES TROIS PAGES D'INSTRUMENTS : UNE FEUILLE, TROIS ONGLETS (4 novembre 2026, choix 1B + 2A de la planche).
 *
 * Titres, Fonds et Adjudications avaient chacun leur « en bref », ouvert depuis le « i » de leur page. Le bouton de la barre du haut n'est
 * plus à côté d'un titre : il ouvre une seule feuille, sur l'onglet de la page où l'on est, et on lit les deux autres sans la quitter.
 *
 * 1B — UN TABLEAU « EN UN COUP D'ŒIL » EN TÊTE : prix, délai, rendement des trois instruments, la colonne de l'onglet ouvert en or. Ce
 * sont des lignes déjà vraies dans l'application (un cours à la cote, la valeur liquidative d'un fonds, le prix d'une adjudication) :
 * elles ne promettent rien de plus que les pages.
 *
 * 2A — LES ONGLETS NE FONT QUE LIRE. Aucun lien « aller aux titres » : les cartes du haut de Trade sont le seul chemin pour changer de page.
 */
export type Instrument = "titres" | "fonds" | "adjudications";

const BRIEF: Record<Instrument, string> = { titres: "cote", fonds: "fonds", adjudications: "adjudications" };
const NOM: Record<Instrument, string> = { titres: "Titres", fonds: "Fonds", adjudications: "Adjudications" };
const LIGNES: { quoi: string; vals: Record<Instrument, string> }[] = [
  { quoi: "Prix", vals: { titres: "un cours", fonds: "la valeur liquidative", adjudications: "le prix d'adjudication" } },
  { quoi: "Délai", vals: { titres: "en séance, en continu", fonds: "à la prochaine valeur liquidative", adjudications: "à la clôture du dépôt" } },
  { quoi: "Rendement", vals: { titres: "dividende ou coupon", fonds: "variation de la valeur liquidative", adjudications: "taux actuariel de l'adjudication" } },
];

/**
 * « LIRE UNE CARTE » ET « ALLER PLUS LOIN » (30 novembre 2026, planche « Le i et la période », 2A et P5 : le « i » rassemble les premières informations de formation). Chaque onglet a SA carte annotée : les trois pages n'ont pas la même.
 * « Aller plus loin » est en pied de feuille : au plus trois portes, vers ce qui est déjà écrit ailleurs.
 */
const ANATOMIE: Record<Instrument, () => React.ReactElement> = { titres: AnatomieDeCarte, fonds: AnatomieDeFonds, adjudications: AnatomieDAdjudication };

function LireUneCarteDeLOnglet({ onglet }: { onglet: Instrument }) {
  const t = useT();
  const Carte = ANATOMIE[onglet];
  return (
    <section className={styles.rubrique} data-lire-une-carte={onglet}>
      <h3 className="titre-avec-enveloppe">
        <EnveloppeDeTitre icone={iconeDuTitre("Lire une carte")} petite />
        {t("Lire une carte")}
      </h3>
      <Carte />
    </section>
  );
}

function AllerPlusLoin() {
  const t = useT();
  const portes: [string, string, string][] = [
    ["/info/investir", "Comprendre l'investissement", "Ce que l'on peut acheter, comment lire une carte, comment se passe un ordre."],
    ["/info/lire-une-ota", "Lire une ligne en trente secondes", "Huit éclairages de deux à trois minutes pour comprendre une fiche."],
    ["/info/glossaire", "Les mots de Guichet", "Le vocabulaire du marché, défini une fois."],
  ];
  return (
    <section className={styles.rubrique} data-aller-plus-loin>
      <h3 className="titre-avec-enveloppe">
        <EnveloppeDeTitre icone={iconeDuTitre("Aller plus loin")} petite />
        {t("Aller plus loin")}
      </h3>
      <ul className={styles.portes}>
        {portes.map(([href, titre, phrase]) => (
          <li key={href}>
            <Link href={href} className={styles.porte}>
              <span>
                <b>{t(titre)}</b>
                <small>{t(phrase)}</small>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * LES TROIS RUBRIQUES, EN TÊTE DE L'ONGLET (30 novembre 2026, planche « Cinq retouches », 3.1A, le client : « le "i" est général ; il embarque ce que je peux gagner, quand je récupère, les risques, reformulés en moins
 * négatif »). Elles étaient dans « En clair », écrites par famille donc identiques pour toutes les lignes d'une famille : elles ne reflétaient pas la ligne. Elles sont ici, une fois par famille, avec les mêmes
 * mots (`en-clair-textes.ts`). « En clair » garde ce qui est propre à la ligne : sa phrase et ses chiffres.
 *
 * Un onglet porte une ou deux lectures : les titres (une action, une obligation cotée), les adjudications (une obligation du Trésor, un bon du Trésor), les fonds (une seule : pas de sous-titre).
 */
const LECTURES: Record<Instrument, { famille: FamilleEnClair; nom: string }[]> = {
  titres: [
    { famille: "action", nom: "Une action" },
    { famille: "dette", nom: "Une obligation cotée" },
  ],
  fonds: [{ famille: "fonds", nom: "Un fonds" }],
  adjudications: [
    { famille: "dette", nom: "Une obligation du Trésor (OTA)" },
    { famille: "bon", nom: "Un bon du Trésor (BTA)" },
  ],
};

function TroisRubriques({ onglet }: { onglet: Instrument }) {
  const t = useT();
  const lectures = LECTURES[onglet];
  return (
    <div className={styles.rubriques} data-rubriques={onglet}>
      {lectures.map(({ famille, nom }) => (
        <div key={famille} className={styles.lecture}>
          {lectures.length > 1 && <b className={styles.nomDeLecture}>{t(nom)}</b>}
          {(
            [
              ["gagner", TITRES_DES_CURSEURS.gagner, GAGNER[famille]],
              ["recuperer", TITRES_DES_CURSEURS.recuperer, RECUPERER[famille]],
              ["surveiller", TITRES_DES_CURSEURS.risquer, RISQUER[famille]],
            ] as const
          ).map(([cle, titre, texte]) => (
            <section key={cle} className={styles.rubrique}>
              <h3 className="titre-avec-enveloppe">
                <EnveloppeDeTitre icone={iconeDuTitre(titre)} petite />
                {t(titre)}
              </h3>
              <p>{t(texte)}</p>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * LA VARIATION AFFICHÉE ET CE QU'IL EST BON DE SAVOIR (6 novembre 2026, choix 4·1) : la variation d'une action est une performance passée ; la liquidité vient en
 * premier parce que c'est le trait de ce marché. Le ton est celui d'un repère, pas d'une alerte. UN SEUL LIEN, vers la page « Risques et limites » (le texte
 * opposable) : la leçon « Les quatre risques » y est déjà citée, deux liens dans une feuille courte feraient du bruit.
 */
function VariationEtRisques() {
  const t = useT();
  return (
    <>
      {/* ACTION ET OBLIGATION COTÉE NE SE LISENT PAS PAREIL (12 novembre 2026) : deux objets sur la même liste, deux chiffres qui ne veulent pas dire la même chose. Le dernier point dit pourquoi une ligne peut n'avoir aucun rendement : on n'écrit pas un chiffre faux. */}
      <section className={styles.ajout}>
        <h3>{t("Actions et obligations cotées : deux lectures")}</h3>
        <ul>
          <li>
            <b>{t("Une action.")}</b> {t("Vous détenez une part d'une société. Son cours est en FCFA ; le chiffre de tête est la variation du cours, le cours est dessous. Le rendement est le dividende de la dernière année rapporté au cours : il dépend des résultats et se vote chaque année. Il n'y a pas d'échéance.")}
          </li>
          <li>
            <b>{t("Une obligation cotée.")}</b> {t("Vous prêtez à un émetteur, qui verse un coupon et rembourse le nominal à l'échéance. Son cours est en pourcentage du nominal : 100 % veut dire « au pair ». Le rendement est le taux actuariel, ce que vous gagnez au cours du jour si vous la gardez jusqu'à l'échéance, coupons compris : il diffère du coupon dès que le cours n'est pas à 100 %. La variation du cours compte moins, puisque le prix se rapproche de 100 % à mesure que l'échéance approche.")}
          </li>
          <li>
            <b>{t("Pas de rendement affiché ?")}</b> {t("Une action sans dividende connu, une obligation déjà remboursée, ou dont on ne connaît que l'année d'échéance et qui arrive à terme dans l'année : le chiffre serait faux, alors la ligne n'en montre pas.")}
          </li>
        </ul>
      </section>
      <section className={styles.ajout}>
        <h3>{t("Comment lire la variation")}</h3>
        <p>{t("La variation d'une action est celle de son cours sur trois mois, hors dividendes. Elle décrit le passé : elle ne préjuge pas des performances futures.")}</p>
      </section>
      <section className={styles.ajout}>
        <h3>{t("Pour investir sereinement")}</h3>
        {/* LE NOMBRE D'ABORD (principe lu chez un courtier, 2 décembre 2026) : on annonce trois points, puis chacun en gras ; la liquidité reste la première (ETALON § 10). */}
        <p>{t("Trois points à garder en tête, le premier d'abord.")}</p>
        <ul>
          <li>
            <b>{t("Liquidité.")}</b> {t("Peu d'actions s'échangent à chaque séance : prévoyez un délai pour revendre, et gardez en tête que le prix de vente peut différer du dernier cours. L'âge du cours est affiché sur chaque carte.")}
          </li>
          <li>
            <b>{t("Prix.")}</b> {t("Un cours évolue avec le marché, dans les deux sens ; il existe un risque de perte en capital.")}
          </li>
          <li>
            <b>{t("Dividende.")}</b> {t("Il dépend des résultats de la société et se vote chaque année : un dividende passé n'est pas une promesse.")}
          </li>
        </ul>
        <p>{t("Un repère simple : n'investissez que ce que vous pouvez conserver, et répartissez entre plusieurs sociétés.")}</p>
        <Link className={styles.lien} href="/info/risques#risques">
          {t("Tout savoir sur les risques et les limites")} →
        </Link>
      </section>
    </>
  );
}

/**
 * LA FEUILLE, SANS SON BOUTON : le « i » de la barre du haut l'ouvre, et le lien de « En clair » aussi (la fiche d'une ligne n'a pas de « i » dans sa barre). Un seul composant, l'onglet est choisi par
 * l'appelant.
 */
export function FeuilleDesInstruments({ open, onClose, onglet, setOnglet }: { open: boolean; onClose: () => void; onglet: Instrument; setOnglet: (o: Instrument) => void }) {
  const t = useT();
  const ordre: Instrument[] = ["titres", "fonds", "adjudications"];
  const titre = t("Les instruments en bref");
  /* LES ONGLETS SE PARCOURENT AU DOIGT (7 novembre 2026) : un glissement horizontal d'au moins 60 px, plus large que haut, passe à l'onglet voisin (vers la gauche : le suivant). Un geste vertical reste un défilement. */
  const depart = useRef<{ x: number; y: number } | null>(null);
  const glisser = (dx: number, dy: number) => {
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = ordre.indexOf(onglet) + (dx < 0 ? 1 : -1);
    if (i >= 0 && i < ordre.length) setOnglet(ordre[i]);
  };
  return (
    <Sheet open={open} onClose={onClose} title={titre} plein tabs={ordre.map((k) => ({ key: k, label: t(NOM[k]), on: k === onglet, pick: () => setOnglet(k) }))}>
      <div
        className={styles.glisse}
        onTouchStart={(e) => (depart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const d = depart.current;
          depart.current = null;
          if (d) glisser(e.changedTouches[0].clientX - d.x, e.changedTouches[0].clientY - d.y);
        }}
      >
        <div className={styles.glance} role="table" aria-label={t("En un coup d'œil")}>
          <span role="row" className={styles.ligne}>
            <span role="columnheader" />
            {ordre.map((k) => (
              <b key={k} role="columnheader" className={k === onglet ? styles.ici : undefined}>
                {t(NOM[k])}
              </b>
            ))}
          </span>
          {LIGNES.map((l) => (
            <span key={l.quoi} role="row" className={styles.ligne}>
              <span role="rowheader" className={styles.quoi}>
                {t(l.quoi)}
              </span>
              {ordre.map((k) => (
                <span key={k} role="cell" className={k === onglet ? styles.ici : undefined}>
                  {t(l.vals[k])}
                </span>
              ))}
            </span>
          ))}
        </div>
        <div className={styles.rubriques}>
          <LireUneCarteDeLOnglet onglet={onglet} />
        </div>
        <TroisRubriques onglet={onglet} />
        <CorpsDeBrief brief={BRIEF[onglet]} />
        {onglet === "titres" && <VariationEtRisques />}
        <div className={styles.rubriques} style={{ marginTop: "var(--sections-gap)" }}>
          <AllerPlusLoin />
        </div>
      </div>
    </Sheet>
  );
}

/**
 * LE « i » APPELLE JUSQU'À SA PREMIÈRE OUVERTURE (30 novembre 2026, planche « Le i et la période », 3A, « arrêt après première ouverture : oui »). Une icône qui bouge pour toujours devient du bruit : l'anneau pulse tant que le client n'a pas ouvert
 * le « i » de CET onglet (Titres lu, Fonds pas encore : c'est Fonds qui continue d'appeler). L'état est celui de l'appareil ; côté serveur il est « déjà ouvert », donc rien ne bouge avant l'hydratation.
 */
const clefDeLOuverture = (p: Instrument) => `guichet:i-ouvert:${p}`;
const ouvertsEnMemoire = new Set<Instrument>();
const abonnes = new Set<() => void>();
const sAbonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};
function dejaOuvert(p: Instrument): boolean {
  if (ouvertsEnMemoire.has(p)) return true;
  try {
    return window.localStorage.getItem(clefDeLOuverture(p)) === "1";
  } catch {
    return false;
  }
}
function marquerOuvert(p: Instrument) {
  ouvertsEnMemoire.add(p);
  try {
    window.localStorage.setItem(clefDeLOuverture(p), "1");
  } catch {
    /* sans stockage, il rappellera à la prochaine visite : rien d'autre à faire */
  }
  abonnes.forEach((f) => f());
}

export function EnBrefInstruments({ page, className, ouvrirSur }: { page: Instrument; className?: string; /** L'onglet à ouvrir quand ce n'est pas celui de la page (le « i » de la fiche d'une ligne s'ouvre sur la famille de la ligne). */ ouvrirSur?: Instrument }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [onglet, setOnglet] = useState<Instrument>(ouvrirSur ?? page);
  const ouvert = useSyncExternalStore(sAbonner, () => dejaOuvert(ouvrirSur ?? page), () => true);
  return (
    <>
      <BoutonBrief
        titre={t("Les instruments en bref")}
        coach={`enbref-${BRIEF[page]}`}
        onClick={() => {
          setOnglet(ouvrirSur ?? page);
          setOpen(true);
          marquerOuvert(ouvrirSur ?? page);
        }}
        className={`${className ?? ""} ${ouvert ? "" : styles.appelle}`.trim()}
      />
      <FeuilleDesInstruments open={open} onClose={() => setOpen(false)} onglet={onglet} setOnglet={setOnglet} />
    </>
  );
}
