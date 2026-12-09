import { CoachMarks } from "@/components/mobile/CoachMarks";
import { Rubriques } from "@/components/mobile/Rubriques";
import { PUBLIC_DOCS } from "@/data/docs";
import { getLang, getT } from "@/i18n/server";
import { getSession } from "@/lib/auth";
import { COMPANY } from "@/lib/config";
import { fmtDate } from "@/lib/format";
import { aideRows } from "@/lib/guide-index";
import { cinqDuJour, jourDuCameroun } from "@/lib/guide-index-shared";
import { AIDE_PAGES } from "@/lib/nav-groups";
import docStyles from "@/components/docs/Document.module.css";
import aide from "../info/aide/aide.module.css";
import { AideBrowser } from "../info/aide/AideBrowser";
import { GuideBar } from "../info/GuideBar";
import { EnTete } from "@/components/EnTete";
import { Glissement } from "@/components/mobile/Glissement";
import { PreventionFraude } from "@/components/PreventionFraude";
import { QuestionsDuJour } from "./QuestionsDuJour";

export const dynamic = "force-dynamic";

/** The tab and the phone header read this title: in the reader's language. */
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Aide") };
}

/**
 * UNE SEULE PAGE D'AIDE (9 décembre 2026, planche « Aide fusionnée » : 1A · 2A · 3A).
 *
 * « /aide » (le siège de la barre du bas) et « /info/aide » (l'index des questions) se répétaient : la ligne « Questions courantes » du siège menait à l'index, et les cinq
 * questions du jour menaient aux mêmes chapitres. Elles sont une page, À L'ADRESSE DU SIÈGE, ouverte à tous : « /info/aide » y renvoie, et les chapitres gardent
 * leur adresse (« /info/aide/<chapitre> »), parce que des liens partagés et des favoris y pointent.
 *
 * L'ORDRE : la recherche, les cinq questions du jour, « Ce que Guichet ne fera jamais » (lisible aussi par le visiteur : c'est d'abord utile à qui n'a pas encore de compte),
 * les deux groupes de chapitres, puis « Apprendre » et « Le cadre ». « REVOIR » EST RETIRÉ POUR TOUT LE MONDE (décision du client) : la présentation de trente secondes
 * n'a donc plus de porte ici.
 *
 * ELLE NE REDIT RIEN : les rubriques sont lues dans `AIDE_PAGES` (le rail de l'écran large lit la même table), et une page qui n'est qu'une sous-page d'une rubrique
 * (`sousDe`) n'est pas listée à part. « Nous contacter » est une page de compte : elle n'est offerte qu'à qui est connecté, le visiteur a le bouton WhatsApp du bas de page.
 */
export default async function AidePage() {
  const [t, lang, session] = await Promise.all([getT(), getLang(), getSession()]);
  const doc = PUBLIC_DOCS[0];
  if (!doc) return null;
  const rows = aideRows(lang);
  const chapters = doc.chapters.map((c) => ({
    id: c.id,
    title: c.title[lang],
    promesse: c.promesse?.[lang],
    rows: rows.filter((r) => r.chapter === c.id),
  }));
  const duJour = cinqDuJour(rows, jourDuCameroun());
  const wa = `https://wa.me/${COMPANY.phone.replace(/\D/g, "")}?text=${encodeURIComponent(t("Bonjour, j'ai une question sur Guichet…"))}`;
  /* Les rubriques du rail, lues dans la même table (`AIDE_PAGES`), rangées par groupe. Une sous-page d'une rubrique n'est pas listée à part. */
  const toutes = AIDE_PAGES.map((p) => ({ key: p.key, sousDe: p.sousDe, href: p.href, nom: t(p.label), quoi: t(p.hint) }));
  const rubriques = (clefs: string[]) => clefs.map((k) => toutes.find((x) => x.key === k)).filter((x): x is NonNullable<typeof x> => Boolean(x) && !x!.sousDe).map(({ href, nom, quoi }) => ({ href, nom, quoi }));
  return (
    <Glissement>
      <article className={`pile ${docStyles.doc}`}>
        {/* LA LIGNE « MIS À JOUR » EST SOUS LE TITRE, pas à vingt-huit pixels de lui : elle le légende. Les deux forment UN enfant de la pile. */}
        <div className={docStyles.enteteSource}>
          <EnTete surTitre={t("Aide")} titre={t("Vos questions, nos réponses")} />
          <p className={docStyles.source}>{`${t("Mis à jour le")} ${fmtDate(doc.checkedOn)}`}</p>
        </div>
        <AideBrowser
          chapters={chapters}
          wa={wa}
          avant={
            <>
              <QuestionsDuJour rows={duJour} />
              {/* DANS UN GROUPE COMME LES AUTRES : sans lui, la rangée héritait du retrait de la classe du document (22 px) et sortait de l'alignement (9 décembre 2026). */}
              <section className={aide.groupe}>
                <PreventionFraude ligne />
              </section>
            </>
          }
          apres={
            <>
              <section className={aide.groupe}>
                <h2>{t("Apprendre")}</h2>
                <Rubriques
                  items={[
                    /* LE PARCOURS DE CINQ MINUTES (planche « Q&A pour rassurer », 1C) : il range des questions de l'Aide, il n'écrit rien. */
                    { href: "/info/comprendre", nom: t("Comprendre en cinq minutes"), quoi: t("Cinq étapes, des mots simples, rien ne presse.") },
                    ...rubriques(["parcours", "simulateur", "glossaire"]),
                  ]}
                />
              </section>
              <section className={aide.groupe}>
                <h2>{t("Le cadre")}</h2>
                <Rubriques
                  items={[
                    ...rubriques(["risques"]),
                    ...(session ? rubriques(["contact"]) : []),
                    /* LES MENTIONS NE SONT PAS DANS LA TABLE DU RAIL, et c'est voulu : elles se lisent une fois, à l'ouverture du compte, et un rail qu'on parcourt chaque jour n'a pas à les porter.
                       CETTE LIGNE N'EST PLUS UNE COMMODITÉ, C'EST UN CHEMIN : le pied réglementaire ne paraît qu'à qui n'est PAS entré (« !onDeskHost && !session » dans layout.tsx),
                       parce que cent treize pixels d'agrément fermaient chaque écran d'un client. Pour un client connecté, cette ligne-ci est l'un des rares endroits nommés où l'agrément
                       COSUMAF, l'adresse du siège et le contrôleur se trouvent. La retirer au motif que le pied les porte reviendrait à les retirer tout court. */
                    { href: "/info/mentions", nom: t("Mentions légales"), quoi: t("Qui est Purpose Capital, sous quel agrément, et qui le contrôle.") },
                  ]}
                />
              </section>
            </>
          }
        />
        <GuideBar pos={{ label: t("Aide") }} />
        <CoachMarks
          id="aide"
          stops={[
            { target: "aide-page", title: t("La question d'abord"), text: t("Tapez un mot ou une phrase : seules les réponses qui le contiennent restent, et chacune mène à sa page. Les cinq questions du jour sont juste dessous.") },
            { target: "aide-nav", title: t("Ou un sujet"), text: t("Quatorze sujets, chacun sur sa page : une réponse s'y ouvre en place, avec le bouton qui va avec et une façon de nous dire si elle a aidé.") },
            { target: "aide-contact", title: t("Quand ça ne suffit pas"), text: t("Le bouton « Information » de chaque fiche ouvre WhatsApp ; un robot répond aux questions simples, un conseiller prend le relais. Pour une réclamation, écrivez-nous avec la référence concernée.") },
          ]}
        />
      </article>
    </Glissement>
  );
}
