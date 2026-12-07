import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { modeleDeDepot, mesTitresPourLAnnonce, parametres, peutAllerSurLaPlace, placeOuverte, reperesDuCatalogue } from "@/lib/place-donnees";
import { Glissement } from "@/components/mobile/Glissement";
import { enJourMoisAnnee, type Brouillon } from "./calcul";
import { FormulaireDAnnonce } from "./FormulaireDAnnonce";
import { grouper } from "./saisie";
import { tauxEnClair } from "@/lib/domain/place-de-marche";

export const dynamic = "force-dynamic";
export const metadata = { title: "Déposer une annonce" };

/**
 * LE DÉPÔT, SUR UN SEUL ÉCRAN (30 novembre 2026, planche « Cinq retouches », 1A) : le montant, le prix, le titre décrit (le Trésor émetteur, l'instrument, l'échéance, le taux) et les conditions, avec une barre de
 * synthèse qui mène à la page « Relire et confirmer » (`/place/deposer/relire`). Plus de liste déroulante, plus d'écrans en chaîne. Une annonce n'engage personne ; la maison la relit avant de la publier.
 * Chaque écran porte son titre : la page n'a pas d'en-tête commun.
 */
export default async function DeposerPage({ searchParams }: { searchParams: Promise<{ depuis?: string }> }) {
  const s = await requireSession("/place/deposer");
  if (!placeOuverte() || !peutAllerSurLaPlace(s)) notFound();
  const t = await getT();
  const [mesTitres, reperes, reglages, sp] = await Promise.all([mesTitresPourLAnnonce(s.userId), reperesDuCatalogue(), parametres(), searchParams]);
  /* « Redéposer » / « Dupliquer » (planche « Mes annonces », 3A) : le formulaire reprend l'annonce de l'annonceur, pour en changer le prix. */
  const m = sp.depuis ? await modeleDeDepot(s.userId, sp.depuis) : null;
  const modele: Brouillon | undefined = m
    ? { sens: m.sens, tresor: m.titre.tresor, instrument: m.titre.instrument, taux: tauxEnClair(m.titre.taux), date: enJourMoisAnnee(m.titre.echeance), remb: m.titre.remboursement ?? "", periodicite: m.titre.periodicite ?? 1, nominal: grouper(String(m.titre.nominal)), isin: m.titre.isin ?? "", nb: grouper(String(m.titres)), mt: grouper(String(m.titres * m.titre.nominal)), source: m.sens === "achete" ? "montant" : "titres", prix: tauxEnClair(m.prix), decoupage: m.decoupage }
    : undefined;
  return (
    <Glissement>
      <div className="pile">
        <FormulaireDAnnonce modele={modele} mesTitres={mesTitres} reperes={reperes} facialMinimum={reglages.facialMinimum} aujourdhui={new Date().toISOString().slice(0, 10)} titrePage={t("Déposer une annonce")} />
      </div>
    </Glissement>
  );
}
