"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import { Sheet } from "@/components/mobile/Sheet";
import { Rubriques } from "@/components/mobile/Rubriques";
import { ReponseEnBlocs } from "@/components/ReponseEnBlocs";
import type { AideRow } from "@/lib/guide-index-shared";
import { lienReponse } from "@/app/info/aide/AideBrowser";
import { LienAvant } from "@/components/mobile/Glissement";
import styles from "@/app/info/aide/aide.module.css";

/**
 * CINQ QUESTIONS FERMÉES, ET LA RÉPONSE NE QUITTE PAS LA PAGE.
 *
 * La liste reste dessous, on referme d'un geste et on choisit la suivante.
 * Les réponses viennent de l'aide (`aideRows`) : cette pièce ne porte aucun
 * texte de réponse, seulement le choix des cinq et la feuille qui les lit.
 * Un lien mène à la page du chapitre quand on veut le reste.
 */
export function QuestionsDuJour({ rows }: { rows: AideRow[] }) {
  const t = useT();
  const [ouverte, setOuverte] = useState<AideRow | null>(null);
  if (rows.length === 0) return null;
  return (
    <section className={styles.groupe}>
      <h2>{t("Les 5 questions du jour")}</h2>
      <Rubriques items={rows.map((r) => ({ nom: r.q, aller: () => setOuverte(r) }))} />
      <Sheet open={ouverte !== null} onClose={() => setOuverte(null)} title={ouverte?.q ?? ""}>
        {ouverte && (
          <>
            <ReponseEnBlocs texte={ouverte.a} />
            <p>
              <LienAvant href={lienReponse(ouverte)}>{t("Voir tout le chapitre")}</LienAvant>
            </p>
          </>
        )}
      </Sheet>
    </section>
  );
}
