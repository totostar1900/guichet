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
 * LES CINQ QUESTIONS DU JOUR, TIRÉES CHAQUE JOUR DANS LA BANQUE (7 décembre 2026, planche « Q&A pour rassurer », 4B).
 *
 * Elles étaient cinq questions fixes. Elles sont maintenant cinq questions tirées des six chapitres « par peur » (`BANQUE_RASSURER`), STABLES DANS LA JOURNÉE : revenir sur la page donne les mêmes cinq, parce qu'une réponse introuvable la seconde fois nourrit le doute chez qui a déjà été trompé. La première est toujours une question de sécurité (« Est-ce sûr ? »). Le jour est une date AAAA-MM-JJ ; le hasard en vient (graine), jamais de `Math.random` ici. Les réponses sont celles de l'Aide, jamais recopiées.
 */
export const BANQUE_RASSURER = ["est-ce-sur", "est-ce-risque", "comment-ca-marche", "la-monnaie", "combien-ca-coute", "si-ca-se-passe-mal"] as const;

/** Une graine de 32 bits tirée d'un texte, puis un générateur [0, 1[ (mulberry32). */
export function hasardDuJour(jour: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < jour.length; i++) h = Math.imul(h ^ jour.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cinq questions du jour : une de sécurité d'abord, quatre autres des cinq autres chapitres, dans l'ordre tiré. */
export function cinqDuJour(rows: AideRow[], jour: string): AideRow[] {
  const h = hasardDuJour(jour);
  const pick = <T,>(xs: T[]) => xs[Math.min(xs.length - 1, Math.floor(h() * xs.length))];
  const securite = rows.filter((r) => r.chapter === "est-ce-sur");
  const autres = rows.filter((r) => (BANQUE_RASSURER as readonly string[]).includes(r.chapter) && r.chapter !== "est-ce-sur");
  if (securite.length === 0) return [];
  const premiere = pick(securite);
  const reste = [...autres];
  const out = [premiere];
  while (out.length < 5 && reste.length > 0) {
    const r = pick(reste);
    reste.splice(reste.indexOf(r), 1);
    out.push(r);
  }
  return out;
}

/** LE PARCOURS DE CINQ MINUTES (planche 1C) : cinq étapes qui RANGENT des questions de l'Aide par adresse ; il n'écrit aucune réponse. */
export const PARCOURS_COMPRENDRE: { titre: string; minutes: number; slugs: string[] }[] = [
  { titre: "Qu'est-ce qu'un placement ?", minutes: 2, slugs: ["obligation-action-fonds-quelle-difference"] },
  { titre: "Le marché, en simple", minutes: 2, slugs: ["qu-est-ce-que-la-bourse", "marche-primaire-marche-secondaire-quelle-difference", "qu-est-ce-que-la-place-de-marche"] },
  { titre: "Où va mon argent ?", minutes: 1, slugs: ["ou-va-mon-argent-et-qui-peut-y-toucher", "que-ne-me-demandera-t-on-jamais"] },
  { titre: "Ce que je peux perdre", minutes: 2, slugs: ["pourquoi-peu-de-lignes-s-echangent-elles", "puis-je-perdre-de-l-argent", "que-veut-dire-capital-non-garanti"] },
  { titre: "Par où commencer", minutes: 1, slugs: ["comment-limiter-le-risque-quand-on-debute", "je-me-suis-deja-fait-arnaquer-par-ou-commencer"] },
];
