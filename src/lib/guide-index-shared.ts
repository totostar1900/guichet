import type { SearchEntry } from "@/app/info/InfoSearch";

/** The shape of the Guide's index, safe on the client (the builder is server-only in guide-index.ts). */
export interface AideRow {
  chapter: string;
  chapterTitle: string;
  slug: string;
  q: string;
  a: string;
  /** « Voir aussi » : les questions voisines (`VOIR_AUSSI`), avec leur chapitre pour mener à leur page. */
  voir?: { chapter: string; slug: string; q: string }[];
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

/** LE JOUR DES CINQ QUESTIONS EST CELUI DU CAMEROUN (9 décembre 2026, choix du client) : la liste change à minuit à Douala (UTC+1), pas à 1 h du matin comme avec la date UTC. « sv-SE » écrit AAAA-MM-JJ. */
export const jourDuCameroun = (d: Date = new Date()): string => d.toLocaleDateString("sv-SE", { timeZone: "Africa/Douala" });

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
export const PARCOURS_COMPRENDRE: { titre: string; slugs: string[] }[] = [
  { titre: "Qu'est-ce qu'un placement ?", slugs: ["obligation-action-fonds-quelle-difference"] },
  { titre: "Le marché, en simple", slugs: ["qu-est-ce-que-la-bourse", "marche-primaire-marche-secondaire-quelle-difference", "qu-est-ce-que-la-place"] },
  { titre: "Où va mon argent ?", slugs: ["ou-va-mon-argent-et-qui-peut-y-toucher", "que-ne-me-demandera-t-on-jamais"] },
  { titre: "Ce que je peux perdre", slugs: ["quels-sont-les-principaux-risques", "puis-je-perdre-de-l-argent", "que-veut-dire-risque-de-perte-en-capital"] },
  { titre: "Par où commencer", slugs: ["comment-limiter-le-risque-quand-on-debute", "je-me-suis-deja-fait-arnaquer-par-ou-commencer"] },
];


/**
 * LES DOUBLONS DE L'AIDE (9 décembre 2026, planche « Aide », 3A ; l'administrateur relit les textes sensibles).
 *
 * Une question fondue dans une autre n'est pas perdue : son ancienne adresse (« /info/aide/<chapitre>#q-<question> ») est dans des messages et des favoris,
 * et mène à la question qui l'a absorbée. Une adresse que personne ne résout n'ouvre rien et ne dit pas qu'elle a échoué.
 */
export const RENVOIS: Record<string, { chapter: string; slug: string }> = {
  "qu-est-ce-que-la-place-de-marche": { chapter: "place", slug: "qu-est-ce-que-la-place" },
  "comment-faire-une-reclamation": { chapter: "si-ca-se-passe-mal", slug: "comment-reclamer" },
  "qui-me-repond": { chapter: "contact", slug: "comment-poser-une-question" },
  "combien-cela-coute-t-il": { chapter: "combien-ca-coute", slug: "que-vais-je-payer-au-total" },
  "que-montrent-les-graphiques-d-un-fonds": { chapter: "lignes", slug: "que-montrent-les-graphiques" },
  "puis-je-comparer-sur-une-meme-periode": { chapter: "lignes", slug: "que-montrent-les-graphiques" },
  "que-montrent-les-graphiques-du-comparateur": { chapter: "lignes", slug: "que-montrent-les-graphiques" },
  /* RETIRÉE LE 9 DÉCEMBRE 2026 (le client : « le risque de liquidité la capture déjà ») : la liquidité est dite dans « Quels sont les principaux risques ? » et développée dans « Et si je veux récupérer mon argent ? ». */
  "pourquoi-peu-de-lignes-s-echangent-elles": { chapter: "est-ce-risque", slug: "et-si-je-veux-recuperer-mon-argent" },
  /* RETIRÉE LE 9 DÉCEMBRE 2026 (le client : « retirer la mention des gains annoncés ») : son ancienne adresse mène à la question voisine sur les vérifications. */
  "quelqu-un-m-a-promis-un-gain-que-faire": { chapter: "est-ce-sur", slug: "comment-savoir-que-ce-n-est-pas-une-arnaque" },
  /* RENOMMÉE LE 9 DÉCEMBRE 2026 (la formule « risque de perte en capital » remplace l'ancienne partout) : l'ancienne adresse mène à la même question. */
  "que-veut-dire-capital-non-garanti": { chapter: "est-ce-risque", slug: "que-veut-dire-risque-de-perte-en-capital" },
};

/** Les questions qui se répondent sans se confondre : chacune renvoie aux autres, et aucun texte n'est retiré. */
const GROUPES_VOISINS: string[][] = [
  ["comment-limiter-le-risque-quand-on-debute", "par-ou-commencer-si-je-ne-connais-rien-au-marche"],
  ["ou-va-mon-argent-et-qui-peut-y-toucher", "ou-envoyer-l-argent", "comment-les-titres-et-l-argent-changent-ils-de-main"],
  ["et-si-je-veux-recuperer-mon-argent", "comment-vendre-mes-titres"],
  /* LES PRINCIPAUX RISQUES : la vue d'ensemble renvoie aux questions qui développent chacun (crédit, liquidité, perte en capital, marché, taux). */
  ["quels-sont-les-principaux-risques", "puis-je-perdre-de-l-argent", "que-se-passe-t-il-si-un-emetteur-ne-paie-pas", "et-si-je-veux-recuperer-mon-argent"],
  ["quels-sont-les-principaux-risques", "pourquoi-le-prix-d-un-titre-change-t-il", "pourquoi-un-taux-monte-t-il-et-que-change-t-il-pour-moi"],
  ["puis-je-commencer-sans-compte", "puis-je-declarer-une-intention-avant-que-mon-dossier-soit-ap"],
];
/* UNE QUESTION PEUT ÊTRE DANS DEUX GROUPES : ses voisines s'ajoutent, sans doublon, et la symétrie (chacune cite l'autre) tient d'elle-même. */
export const VOIR_AUSSI: Record<string, string[]> = GROUPES_VOISINS.reduce<Record<string, string[]>>((m, g) => {
  for (const s of g) m[s] = [...new Set([...(m[s] ?? []), ...g.filter((x) => x !== s)])];
  return m;
}, {});

/**
 * L'INDEX EN DEUX GROUPES (9 décembre 2026, planche « Aide », 1C) : les six chapitres rangés par inquiétude du client, puis les huit rangés par tâche, chacun sous son titre.
 * « Ce que Guichet fait pour vous » reste son propre chapitre (le client a refusé de le fondre dans « Est-ce sûr ? »), rangé avec les inquiétudes : c'est une promesse de la maison.
 */
export const GROUPES_DE_L_AIDE: { titre: string; ids: string[] }[] = [
  { titre: "Une inquiétude", ids: ["est-ce-sur", "est-ce-risque", "comment-ca-marche", "la-monnaie", "combien-ca-coute", "si-ca-se-passe-mal", "guichet"] },
  { titre: "Utiliser Guichet", ids: ["connexion", "compte", "lignes", "intentions", "reglement", "place", "contact"] },
];
