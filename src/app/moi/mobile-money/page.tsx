import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getT } from "@/i18n/server";
import { fraisDuVersement, OPERATEURS, PAYS_OUVERTS, PAYS_PAR_DEFAUT } from "@/lib/domain/mobile-money";
import { mobileMoneyOuvert } from "@/lib/mobile-money/passerelle";
import { Glissement } from "@/components/mobile/Glissement";
import { EnTete } from "@/components/EnTete";
import { FormulaireMM } from "./FormulaireMM";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Par mobile money") };
}

/**
 * VERSER PAR MOBILE MONEY (10 décembre 2026) : la quatrième porte de « Verser », la première. Fermée (redirection vers « Mon argent »)
 * tant qu'aucune passerelle n'est prête : une page qui promettrait un versement qu'aucun agrégateur ne porte ne vaudrait rien.
 */
export default async function MobileMoneyPage() {
  const t = await getT();
  const s = await requireSession("/moi/mobile-money");
  if (s.role !== "client" || !mobileMoneyOuvert()) redirect("/moi/argent");
  const pays = PAYS_OUVERTS[PAYS_PAR_DEFAUT]!;
  return (
    <Glissement>
      <div className={styles.wrap}>
        <EnTete surTitre={t("Mon argent chez nous")} titre={t("Par mobile money")} phrase={t("Depuis votre téléphone, en quelques secondes. Vous validez avec votre code secret chez votre opérateur.")} />
        <FormulaireMM pays={pays.nom} indicatif={pays.indicatif} operateurs={pays.operateurs.map((code) => ({ code, nom: OPERATEURS[code].nom }))} frais={fraisDuVersement(0)} />
      </div>
    </Glissement>
  );
}
