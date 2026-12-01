/**
 * L'ENVELOPPE DOUCE DU TITRE D'UNE SECTION (30 novembre 2026, planche « Enveloppe douce », 2A : une tuile arrondie, teintée à 14 % de l'accent, avec une icône au trait fin avant le titre). Même langage que la pastille de la page active dans la barre du bas (1A).
 *
 * L'ICÔNE SE DIT PAR LE TITRE FRANÇAIS de la section : une seule table, ici, pour la fiche, le « i » et la Place ; un titre inconnu prend l'icône de page générique. La tuile lit « --gold » et « --gold-ink », que la famille de la page redit (bleu sur le Marché) : elle suit l'accent, sans or écrit en dur.
 * Pas de hook : le composant se rend aussi bien dans une page serveur que dans une feuille.
 */
const TRACES: Record<string, string> = {
  courbe: "M3 17c3-8 6 2 9-4s6-4 9-9",
  grille: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  batiment: "M5 21V5l8-2v18M13 9h6v12M8 8v.5M8 12v.5M8 16v.5",
  cartes: "M3 8h14v11H3zM7 8V5h14v11h-4",
  bouclier: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  carte: "M4 5h16v14H4zM4 10h16M8 15h4",
  tendance: "M3 17l6-6 4 4 8-8M15 7h6v6",
  horloge: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
  oeil: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z",
  fleche: "M5 12h14M13 6l6 6-6 6",
  echange: "M7 7h13l-3-3M17 17H4l3 3",
  liste: "M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5",
  pieces: "M12 4c4 0 7 1.3 7 3s-3 3-7 3-7-1.3-7-3 3-3 7-3zM5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5",
  calendrier: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  balance: "M12 4v16M5 8h14M5 8l-3 7h6zM19 8l-3 7h6zM8 20h8",
  barres: "M5 20V10M12 20V4M19 20v-7",
  pourcent: "M6 18L18 6M7.5 8a1.5 1.5 0 100-.01M16.5 18a1.5 1.5 0 100-.01",
  personnes: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.5 3-5 6-5s6 1.5 6 5M17 6a2.5 2.5 0 010 5M19 15c1.5.6 2.5 2 2.5 4",
};

/** Le titre français de la section, l'icône qui l'accompagne. */
const ICONE_DU_TITRE: Record<string, NomDIcone> = {
  "Cours": "courbe", "Évolution": "courbe", "Chiffres clés": "grille", "Dividendes versés": "pieces", "Dividende par action": "pieces", "Séances": "calendrier", "Contre l'indice": "balance",
  "Cotation et règlement": "echange", "L'émetteur": "batiment", "Société de gestion": "batiment", "Autres sociétés de gestion": "batiment", "Ses autres lignes à Guichet": "cartes", "Autres fonds de cette société": "cartes",
  "Lignes similaires": "cartes", "Performance financière": "barres", "Marge et rentabilité": "pourcent", "Bilan et capitaux propres": "balance", "Actionnaires": "personnes", "Pour investir sereinement": "bouclier",
  "Lire une carte": "carte", "Ce que je peux gagner": "tendance", "Quand je récupère mon argent": "horloge", "Ce qu'il faut surveiller": "oeil", "Aller plus loin": "fleche",
  "Ce que c'est": "echange", "Comment ça se passe": "liste",
};

export type NomDIcone = keyof typeof TRACES;
/** À appeler avec le titre FRANÇAIS, avant sa traduction : « Chiffres clés » donne la grille, en français comme en anglais. */
export const iconeDuTitre = (titreFrancais: string): NomDIcone => ICONE_DU_TITRE[titreFrancais] ?? "carte";

/** La tuile et son icône. `petite` : 24 px, pour un titre en capitales de la taille d'une étiquette (le « i », la Place). */
export function EnveloppeDeTitre({ icone, petite = false }: { icone: NomDIcone; petite?: boolean }) {
  return (
    <span className={`enveloppe-de-titre${petite ? " enveloppe-petite" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={TRACES[icone]} />
      </svg>
    </span>
  );
}
