import Link from "next/link";
import { hrefDeLecture } from "@/lib/lecture";
import { LineIdentity } from "@/components/LineIdentity";
import { HorizonMark } from "@/components/HorizonMark";
import { WatchButton } from "@/components/WatchButton";
import { AlertesDeLaLigne, type SeuilProps } from "@/components/AlertesDeLaLigne";
import { DansLaBarre } from "@/components/mobile/DansLaBarre";
import { LineMenu } from "@/components/mobile/LineMenu";
import type { DisplayStatus, Offer } from "@/lib/domain/types";
import type { OfferSummary } from "@/lib/domain/summary";
import { familySegment, offerFamily, SEGMENT_LABEL, statusLabel } from "@/lib/domain/status";
import { cadenceDuSuivi } from "@/lib/domain/sections";
import { getT } from "@/i18n/server";
import { enClairDe } from "@/lib/domain/en-clair";
import { EnClairBouton } from "@/components/EnClair";
import { IDeLaFiche } from "@/components/IDeLaFiche";
import styles from "./page.module.css";

/**
 * Le haut d'une fiche : le segment, le nom de la ligne, son état, ses boutons.
 *
 * Il vivait dans la page, et la fiche voisine qui glisse sous le doigt ne le
 * rendait donc pas : on voyait les chiffres commencer tout en haut, puis le nom
 * apparaître au relâchement et pousser le reste vers le bas. Écrit une fois,
 * les deux le rendent pareil.
 *
 * La rangée de boutons en fait partie, et pour la même raison : sans elle, la
 * voisine était plus courte d'une ligne, et « ··· » comme « Comment lire cette
 * fiche ? » arrivaient au relâchement en décalant tout.
 *
 * En aperçu, les boutons sont là mais ne font rien. La vignette ne reçoit ni
 * clic ni doigt, et rien de ce qu'ils portent n'est propre au lecteur : ni
 * l'étoile, ni le repère d'horizon, qui se montrent dans leur état neutre. La
 * visite guidée, elle, doit être tenue : deux exemplaires écouteraient le même
 * signal de rejeu et pourraient s'ouvrir tout seuls, d'où son mode inerte.
 */
export async function FicheHead({
  o,
  s,
  st,
  horizon,
  watching = false,
  signedIn = false,
  voisine = false,
  alertes,
}: {
  o: Offer;
  s: OfferSummary;
  st: DisplayStatus;
  horizon?: { level?: "ok" | "warn"; text?: string; hasProfile: boolean };
  watching?: boolean;
  signedIn?: boolean;
  /** L'aperçu d'une fiche voisine (la vignette du pager) : ses boutons ne vont jamais dans la barre du haut. */
  voisine?: boolean;
  /** Les alertes de la ligne, lues par la page : la série d'une séance, ou le seuil d'un chiffre. */
  alertes?: { serie?: { label: string; suivie: boolean } | null; seuil?: SeuilProps | null };
}) {
  /* LA MÊME CADENCE QUE LES CARTES (7 novembre 2026) : une séance se rappelle chaque jour jusqu'à sa clôture, une ligne cotée à chaque mouvement. La fiche la disait toujours « à chaque mouvement ». */
  const cadence = cadenceDuSuivi(o);
  const t = await getT();
  const enClair = enClairDe(o);
  return (
    <div className={styles.head}>
      <div className={styles.crumb}>
        {t(SEGMENT_LABEL[familySegment(offerFamily(o))])}
        {o.isExample && <span className="tag-ex">{t("exemple")}</span>}
      </div>
      <div className={styles.headRow}>
        <LineIdentity o={o} s={s} size="xl" as="h1" />
        <div className={styles.headActions}>
          <span className={`pill ${st}`}>
            {t(statusLabel(o, st))}
          </span>
          {/* Les trois ronds ne se quittent pas.

              Le repère tient dans un rond : sa forme d'alerte prenait deux
              lignes dans l'en-tête, et il ne paraissait pas du tout à qui
              n'a pas de profil, donc rien ne disait qu'il en manquait un.
              L'étoile et « ··· » sont de la même famille, et le téléphone les
              séparait du repère d'une ligne. Groupés, ils passent ensemble à
              la ligne suivante quand le cachet ne leur laisse plus la place,
              au lieu de se couper en deux. */}
          <div className={styles.headIcons}>
            <HorizonMark level={horizon?.level} text={horizon?.text} hasProfile={horizon?.hasProfile ?? false} />
            {/* SUR TÉLÉPHONE, LE SUIVI VIT DANS LA BARRE DU HAUT (10 novembre 2026) : le bouton propre à la page. */}
            {voisine ? (
              <WatchButton offerId={o.id} initial={watching} signedIn={signedIn} cadence={cadence} />
            ) : (
              <DansLaBarre>
                {enClair && <IDeLaFiche onglet={enClair.onglet} />}
                <AlertesDeLaLigne offerId={o.id} signedIn={signedIn} serie={alertes?.serie} seuil={alertes?.seuil} />
                <WatchButton offerId={o.id} initial={watching} signedIn={signedIn} cadence={cadence} />
              </DansLaBarre>
            )}
            <LineMenu line={{ id: o.id, title: o.title, isin: o.isin, sub: `${s.subtitle} · ${s.hero} ${s.heroUnit ?? ""}`.trim() }} watching={watching} cadence={cadence} onFiche={false} pdf />
          </div>
          <div className={styles.headBtns}>
            <Link className={`btn sm ${styles.pdfBtn}`} href={hrefDeLecture(`/offres/${o.id}/fiche`, { titre: `${t("Fiche")} ${o.title}`, de: `/offres/${o.id}` })}>
              {t("Fiche PDF")}
            </Link>
            {/* « EN CLAIR » SUR GRAND ÉCRAN (28 novembre 2026) : la bande d'onglets n'y est pas montrée, le bouton rejoint « Fiche PDF ». Sur téléphone, c'est l'onglet de la bande. */}
            {enClair && <EnClairBouton e={enClair} titre={o.title} className={`btn sm ${styles.enClairBureau}`} />}
          </div>
        </div>
      </div>
    </div>
  );
}
