import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { mesTitresPourLAnnonce, parametres, peutParticiper, placeOuverte, reperesDuCatalogue } from "@/lib/place-donnees";
import { Glissement } from "@/components/mobile/Glissement";
import { FormulaireDAnnonce } from "./FormulaireDAnnonce";

export const dynamic = "force-dynamic";
export const metadata = { title: "Déposer une annonce" };

/**
 * LE DÉPÔT, EN TROIS ÉCRANS (30 novembre 2026, planche « Formulaire d'annonce », toutes les recommandations) : le titre se décrit (le Trésor émetteur, l'instrument, l'échéance, le taux, le nominal),
 * puis l'annonce (le sens, le nombre de titres, le prix, le découpage, le teneur de compte), puis l'aperçu. Plus de liste déroulante. Une annonce n'engage personne ; la maison la relit avant de la publier.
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
