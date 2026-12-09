"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { RENVOIS, type AideRow } from "@/lib/guide-index-shared";
import { Deplie } from "@/components/ui/Deplie";
import { ReponseEnBlocs } from "@/components/ReponseEnBlocs";
import styles from "./aide.module.css";

/**
 * UN CHAPITRE DE L'AIDE, SUR SA PAGE.
 *
 * Ses réponses s'ouvrent en place, comme avant — c'est la bonne forme pour une
 * question qu'on parcourt. Ce qui change est au-dessus : le chapitre n'est plus
 * un accordéon parmi huit sur une page d'index, il a son adresse. Une réponse
 * se partage donc par « /info/aide/<chapitre>#q-<question> », et la recherche
 * y mène directement, sans rien déplier.
 *
 * LA PREMIÈRE RÉPONSE S'OUVRE SEULE QUAND L'ADRESSE LA NOMME, et seulement
 * alors : arriver sur un chapitre ne doit pas ouvrir huit réponses, et arriver
 * sur une réponse ne doit pas obliger à la chercher des yeux.
 */
/** « Voir aussi » ne propose que les questions d'une AUTRE page : un lien qui ramène sur la page où l'on est n'apprend rien (9 décembre 2026). */
const autresPages = (voir: AideRow["voir"], chapitre: string) => (voir ?? []).filter((v) => v.chapter !== chapitre);

export function ChapitreBrowser({ id, rows }: { id: string; rows: AideRow[] }) {
  const t = useT();
  const router = useRouter();
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  useEffect(() => {
    const go = () => {
      const m = /^#q-(.+)$/.exec(window.location.hash);
      if (!m) return;
      const slug = decodeURIComponent(m[1]);
      /* Une question fondue dans une autre (`RENVOIS`) : son ancienne adresse mène à celle qui l'a absorbée. */
      const renvoi = RENVOIS[slug];
      if (renvoi && !document.getElementById(`q-${slug}`)) {
        router.replace(`/info/aide/${renvoi.chapter}#q-${renvoi.slug}`);
        return;
      }
      setOpenSlug(slug);
      window.setTimeout(() => document.getElementById(`q-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [router]);

  return (
    <div className={styles.chapitre}>
      {rows.map((r) => {
        const open = openSlug === r.slug;
        return (
          <div key={r.slug} id={`q-${r.slug}`} className={`${styles.qa} ${open ? styles.qaOpen : ""}`}>
            <button type="button" className={styles.qaHead} aria-expanded={open} onClick={() => setOpenSlug(open ? null : r.slug)}>
              <b>{r.q}</b>
              <span aria-hidden="true">{open ? "−" : "+"}</span>
            </button>
            <Deplie ouvert={open}>
              <div className={styles.qaBody}>
                <ReponseEnBlocs texte={r.a} />
                {autresPages(r.voir, id).length > 0 ? (
                  <p className={styles.voir}>
                    <span>{t("Voir aussi :")}</span>
                    {autresPages(r.voir, id).map((v) => (
                      <Link key={v.slug} href={`/info/aide/${v.chapter}#q-${v.slug}`}>
                        {v.q}
                      </Link>
                    ))}
                  </p>
                ) : null}
                <div className={styles.qaActions}>
                  {id === "connexion" && (
                    <Link className="btn sm primary" href="/connexion">
                      {t("Aller à la connexion")}
                    </Link>
                  )}
                  {id === "compte" && (
                    <Link className="btn sm primary" href="/ouvrir-un-compte">
                      {t("Ouvrir mon compte")}
                    </Link>
                  )}
                  {(id === "lignes" || id === "intentions") && (
                    <Link className="btn sm primary" href="/titres">
                      {t("Voir les lignes")}
                    </Link>
                  )}
                </div>
              </div>
            </Deplie>
          </div>
        );
      })}
    </div>
  );
}
