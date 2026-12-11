import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { Glissement } from "@/components/mobile/Glissement";
import { EnTete } from "@/components/EnTete";
import { leFil, peutAllerSurLaPlace, placeOuverte, annonces } from "@/lib/place-donnees";
import { Fil } from "./Fil";

export const dynamic = "force-dynamic";
export const metadata = { title: "Négociation" };

/** Le fil d'une négociation, lu par l'une de ses deux parties seulement : un tiers, y compris le desk, n'y entre pas. */
export default async function FilPage({ params }: { params: Promise<{ id: string; pid: string }> }) {
  const { id, pid } = await params;
  const s = await requireSession(`/place/${id}/fil/${pid}`);
  if (!placeOuverte() || !peutAllerSurLaPlace(s)) notFound();
  const fil = await leFil(s, id, pid);
  if (!fil) notFound();
  const t = await getT();
  const titre = (await annonces()).find((a) => a.id === id)?.titre;
  return (
    <Glissement>
      <div className="pile">
        <EnTete titre={t("Négociation")} phrase={fil.nom} />
        <Fil fil={fil} {...(titre ? { titreDeclare: titre } : {})} aujourdhui={new Date().toISOString()} />
      </div>
    </Glissement>
  );
}
