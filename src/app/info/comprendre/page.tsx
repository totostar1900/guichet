import Link from "next/link";
import { getLang, getT } from "@/i18n/server";
import { aideRows } from "@/lib/guide-index";
import { PARCOURS_COMPRENDRE } from "@/lib/guide-index-shared";
import { EnTete } from "@/components/EnTete";
import { Glissement } from "@/components/mobile/Glissement";
import { ParcoursDeLArgent } from "@/components/parcours/ParcoursDeLArgent";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

/** The tab and the phone header read this title: in the reader's language. */
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Comprendre en cinq minutes") };
}

/**
 * CINQ MINUTES POUR COMPRENDRE (7 décembre 2026, planche « Q&A pour rassurer », 1C).
 *
 * Un parcours pour qui ne sait pas où commencer : cinq étapes, lues dans l'ordre. IL N'ÉCRIT RIEN : chaque étape range des questions de l'Aide, par adresse (`PARCOURS_COMPRENDRE`), et la réponse affichée est celle de l'Aide, mot pour mot. Une réponse écrite deux fois se corrige une fois.
 *
 * LE TON SUIT ETALON § 10 : le geste avant la menace, « le capital n'est pas garanti » en toutes lettres (il vient de la réponse elle-même), et UN SEUL lien vers le texte opposable, « Risques et limites », au pied.
 * Une question qui manque à l'Aide n'est pas écrite ici : l'étape la saute, et une étape vide se tait.
 */
export default async function ComprendrePage() {
  const [t, lang] = await Promise.all([getT(), getLang()]);
  const rows = aideRows(lang);
  const etapes = PARCOURS_COMPRENDRE.map((e) => ({ ...e, questions: e.slugs.map((s) => rows.find((r) => r.slug === s)).filter((r): r is NonNullable<typeof r> => Boolean(r)) })).filter((e) => e.questions.length > 0);
  return (
    <Glissement>
      <div className="pile">
        <EnTete surTitre={t("Aide")} titre={t("Comprendre en cinq minutes")} phrase={t("Cinq étapes, à lire dans l'ordre ou par question. Rien ne presse.")} />
        <div className="chapitres">
          {etapes.map((e, i) => (
            <section key={e.titre} className={styles.etape}>
              <h2 className={styles.titre}>
                {i + 1} · {e.titre}
                <span className={styles.minutes}> · {e.minutes} min</span>
              </h2>
              {e.questions.map((q) => (
                <div key={q.slug} className={styles.question}>
                  <h3>{q.q}</h3>
                  <p>{q.a}</p>
                </div>
              ))}
            </section>
          ))}
        </div>
        {/* LE CHEMIN DE VOTRE ARGENT (planche « Parcours de l'argent », B) : quatre trajets, une direction à la fois. */}
        <section className={styles.etape}>
          <h2 className={styles.titre}>{t("Le chemin de votre argent")}</h2>
          <p className={styles.pied}>{t("Pour chaque opération : où part votre argent, puis ce qui vous revient.")}</p>
          <ParcoursDeLArgent />
        </section>
        <p className={styles.pied}>
          <Link href="/info/aide">{t("Toutes les questions")}</Link>
          {" · "}
          <Link href="/info/risques">{t("Risques et limites")}</Link>
        </p>
      </div>
    </Glissement>
  );
}
