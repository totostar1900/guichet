import type { ActeurId } from "@/lib/domain/parcours-argent";

/**
 * LES ICÔNES DES ACTEURS : géométriques, un trait de 1,5 px sur 24 px, sans couleur propre (planche « Parcours de l'argent », choix 1A · 2B · 3C · 4A).
 * Société de bourse : deux flèches inverses (elle reçoit et transmet) ; société de gestion : un camembert dont on détache une part ; le fonds : une pile de pièces ; BVMAC : une courbe de cours.
 * Le client avait préféré la pile de pièces et la courbe aux « mise en commun » et « chandeliers » recommandés : son choix se suit.
 */
const T = ({ d }: { d: string }) => <path d={d} />;

const DESSINS: Record<ActeurId, React.ReactNode> = {
  vous: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <T d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
    </>
  ),
  acheteur: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <T d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
      <T d="M19 4v4M17 6h4" />
    </>
  ),
  vendeur: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <T d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
    </>
  ),
  societe_bourse: (
    <>
      <T d="M4 8h14M14 4l4 4-4 4" />
      <T d="M20 16H6M10 12l-4 4 4 4" />
    </>
  ),
  svt: (
    <>
      <T d="M4 20h16" />
      <T d="M5 20V9l7-5 7 5v11" />
      <T d="M10 20v-6h4v6" />
    </>
  ),
  beac: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <T d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </>
  ),
  tresor: (
    <>
      <T d="M3 10 12 4l9 6" />
      <T d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
      <T d="M3 20h18" />
    </>
  ),
  depositaire: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <T d="M8 11V8a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.2" />
    </>
  ),
  gestion: (
    <>
      <T d="M11 13V4a9 9 0 1 0 9 9z" />
      <T d="M13 11V2a9 9 0 0 1 9 9z" />
    </>
  ),
  fonds: (
    <>
      <ellipse cx="12" cy="7" rx="7" ry="3" />
      <T d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
    </>
  ),
  bvmac: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <T d="M6 15l4-4 3 3 5-6" />
    </>
  ),
};

/** Deux acteurs que le parcours de l'argent ne nomme pas, mais que le Guide dessine : COSUMAF (la balance) et l'entreprise (l'immeuble). */
const SUPPL: Record<string, React.ReactNode> = {
  cosumaf: (
    <>
      <T d="M12 4v16M7 20h10M5 8h14" />
      <T d="M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z" />
    </>
  ),
  entreprise: (
    <>
      <T d="M3 20h18M5 20V4h9v16M14 9h5v11" />
      <T d="M8 8h3M8 12h3M8 16h3" />
    </>
  ),
};

/** Purpose Capital est la société de bourse ; le client est « vous » (décidé le 9 décembre 2026). */
const ALIAS: Record<string, ActeurId> = { guichet: "societe_bourse", client: "vous" };

/** Le dessin d'un acteur du Guide ou du parcours, sans cadre : le trait est posé par l'appelant. */
export function traitsDe(k: string): React.ReactNode {
  const id = ALIAS[k] ?? k;
  return SUPPL[id] ?? DESSINS[id as ActeurId];
}

export function IconeActeur({ acteur }: { acteur: ActeurId }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {DESSINS[acteur]}
    </svg>
  );
}
