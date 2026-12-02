import type { SearchEntry } from "@/app/info/InfoSearch";

/** The shape of the Guide's index, safe on the client (the builder is server-only in guide-index.ts). */
export interface AideRow {
  chapter: string;
  chapterTitle: string;
  slug: string;
  q: string;
  a: string;
}
export interface LessonSummary {
  key: string;
  title: string;
  section?: string;
  order: number;
  minutes: number;
}
export interface GuideIndex {
  entries: SearchEntry[];
  aide: AideRow[];
  lessons: LessonSummary[];
  sections: { key: string; order: number; title: string; color: string }[];
}
/** The three questions clients ask most, by slug (the menu shows them first). */
export const TOP_QUESTIONS = ["je-n-ai-pas-recu-le-code", "pourquoi-un-code-whatsapp-avant-d-envoyer", "un-fonds-s-achete-a-quel-prix"];

/**
 * LES CINQ QUESTIONS DU JOUR, par adresse : passer un ordre, ce qu'on paie,
 * quand on récupère son argent, où en est le dossier, ce qu'on risque.
 * Elles s'ouvrent en feuille sur la page Aide, sans la quitter (principe lu
 * dans une application de courtage, 2 décembre 2026). Les réponses sont celles
 * de l'aide, jamais recopiées : une réponse écrite deux fois se corrige une fois.
 * Le risque (liquidité d'abord) est la réponse de la Place, ETALON § 10.
 */
export const QUESTIONS_DU_JOUR = [
  "quelle-difference-entre-appetit-et-prise-ferme",
  "un-fonds-s-achete-a-quel-prix",
  "comment-vendre-mes-titres",
  "ou-en-est-mon-dossier",
  "que-dois-je-savoir-avant-de-vendre-ou-d-acheter",
];
