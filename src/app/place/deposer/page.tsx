import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { mesTitresPourLAnnonce, parametres, peutParticiper, placeOuverte, reperesDuCatalogue } from "@/lib/place-donnees";
import { Glissement } from "@/components/mobile/Glissement";
import { FormulaireDAnnonce } from "./FormulaireDAnnonce";

export const dynamic = "force-dynamic";
export const metadata = { title: "Déposer une annonce" };

/**
 * LE DÉPÔT, SUR UN SEUL ÉCRAN (30 novembre 2026, planche « Cinq retouches », 1A) : le montant, le prix, le titre décrit (le Trésor émetteur, l'instrument, l'échéance, le taux) et les conditions, avec une barre de
 * synthèse qui mène à la page « Relire et confirmer » (`/place/deposer/relire`). Plus de liste déroulante, plus d'écrans en chaîne. Une annonce n'engage personne ; la maison la relit avant de la publier.
 * Chaque écran porte son titre : la page n'a pas d'en-tête commun.
 */
export default async function DeposerPage() {
  const s = await requireSession("/place/deposer");
  if (!placeOuverte() || !peutParticiper(s)) notFound();
  const t = await getT();
  const [mesTitres, reperes, reglages] = await Promise.all([mesTitresPourLAnnonce(s.userId), reperesDuCatalogue(), parametres()]);
  return (
    <Glissement>
      <div className="pile">
        <FormulaireDAnnonce mesTitres={mesTitres} reperes={reperes} facialMinimum={reglages.facialMinimum} aujourdhui={new Date().toISOString().slice(0, 10)} titrePage={t("Déposer une annonce")} />
      </div>
    </Glissement>
  );
}
