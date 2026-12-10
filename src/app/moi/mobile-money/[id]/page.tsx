import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { DELAI_DE_VALIDATION_S, numeroMasque } from "@/lib/domain/mobile-money";
import { etatDuVersement } from "@/lib/mobile-money/versement";
import { Glissement } from "@/components/mobile/Glissement";
import { EnTete } from "@/components/EnTete";
import { SuiviMM } from "./SuiviMM";
import styles from "../page.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Mon versement") };
}

/** L'ATTENTE, PUIS LA FIN (planche, 4A et 5) : la page reste, et se met à jour toute seule quand l'opérateur répond. */
export default async function VersementPage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getT();
  const { id } = await params;
  const s = await requireSession(`/moi/mobile-money/${id}`);
  const v = await etatDuVersement(id, s.userId);
  if (!v) notFound();
  return (
    <Glissement>
      <div className={styles.wrap}>
        <EnTete surTitre={t("Mon argent chez nous")} titre={t("Mon versement")} />
        <SuiviMM id={v.id} state={v.state} amount={v.amount} operator={v.operator} numero={numeroMasque(v.msisdn)} creeLe={v.createdAt} delai={DELAI_DE_VALIDATION_S} />
      </div>
    </Glissement>
  );
}
