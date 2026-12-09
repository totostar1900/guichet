import { enBlocs } from "@/lib/aide-blocs";
import styles from "./ReponseEnBlocs.module.css";

/**
 * UNE RÉPONSE DE L'AIDE, EN BLOCS À TITRE (9 décembre 2026, planche « Réponses de l'aide », option B). Les textes ne changent pas : voir `aide-blocs.ts`. Une réponse sans intitulé reste un paragraphe, comme avant.
 */
export function ReponseEnBlocs({ texte }: { texte: string }) {
  const blocs = enBlocs(texte);
  if (!blocs.some((b) => b.titre)) return <p className={styles.seul}>{texte}</p>;
  return (
    <div className={styles.blocs}>
      {blocs.map((b, i) => (
        <section key={i} className={styles.bloc}>
          {b.titre && <h4>{b.titre}</h4>}
          <p>{b.titre ? b.texte.charAt(0).toUpperCase() + b.texte.slice(1) : b.texte}</p>
        </section>
      ))}
    </div>
  );
}
