import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { parametres, peutAllerSurLaPlace, placeOuverte, reperesDuCatalogue } from "@/lib/place-donnees";
import { Glissement } from "@/components/mobile/Glissement";
import { RelireUneAnnonce } from "./RelireUneAnnonce";

export const dynamic = "force-dynamic";
export const metadata = { title: "Relire et confirmer" };

/**
 * « RELIRE ET CONFIRMER », UNE PAGE À PART (30 novembre 2026, planche « Cinq retouches », 1A : la saisie tient sur un écran, la relecture est dédiée). Elle lit le brouillon gardé dans l'onglet par l'écran de saisie ;
 * rien n'est envoyé avant « Déposer l'annonce ». Les montants dominent : le facial en gros, la valeur de l'échange dessous.
 */
export default async function RelirePage() {
  const s = await requireSession("/place/deposer");
  if (!placeOuverte() || !peutAllerSurLaPlace(s)) notFound();
  const t = await getT();
  const [reperes, reglages] = await Promise.all([reperesDuCatalogue(), parametres()]);
  return (
    <Glissement>
      <div className="pile">
        <RelireUneAnnonce reperes={reperes} facialMinimum={reglages.facialMinimum} aujourdhui={new Date().toISOString().slice(0, 10)} titrePage={t("Votre annonce, telle qu'on la lira")} />
      </div>
    </Glissement>
  );
}
