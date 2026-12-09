import type { ReactNode } from "react";

/**
 * UNE ICÔNE PAR CHAPITRE DE L'AIDE (9 décembre 2026, planche « Aide », 1C) : le trait des acteurs (24 px, 1,5 px, `currentColor`), un dessin propre à chacun.
 * Huit tuiles sur quatorze portaient le même « ! » : une icône répétée ne désigne plus rien. Le chapitre « Ce que Guichet fait pour vous » prend le relais
 * de la société de bourse, puisque Purpose Capital l'est (même dessin que dans les schémas).
 */
const TRAITS: Record<string, ReactNode> = {
  "est-ce-sur": (
    <>
      <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  "est-ce-risque": (
    <>
      <path d="M4 16a8 8 0 1 1 16 0" />
      <path d="M12 16l4-5" />
      <circle cx="12" cy="16" r="1" />
    </>
  ),
  "comment-ca-marche": (
    <>
      <circle cx="6" cy="6" r="2.2" />
      <circle cx="18" cy="12" r="2.2" />
      <circle cx="6" cy="18" r="2.2" />
      <path d="M8 7l8 4M8 17l8-4" />
    </>
  ),
  "la-monnaie": (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7v10M9.5 10h5M9.5 14h5" />
    </>
  ),
  "combien-ca-coute": (
    <>
      <path d="M4 4h8l8 8-8 8-8-8z" />
      <circle cx="8.5" cy="8.5" r="1" />
    </>
  ),
  "si-ca-se-passe-mal": (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M6.3 6.3l3.2 3.2M17.7 6.3l-3.2 3.2M6.3 17.7l3.2-3.2M17.7 17.7l-3.2-3.2" />
    </>
  ),
  guichet: (
    <>
      <path d="M4 8h14M14 4l4 4-4 4" />
      <path d="M20 16H6M10 12l-4 4 4 4" />
    </>
  ),
  connexion: (
    <>
      <circle cx="8" cy="14" r="3.5" />
      <path d="M10.5 11.5L19 3M16 6l3 3" />
    </>
  ),
  compte: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" />
    </>
  ),
  lignes: <path d="M4 6h16M4 12h10M4 18h13" />,
  intentions: <path d="M5 12h14M13 6l6 6-6 6" />,
  reglement: (
    <>
      <path d="M7 3h8l4 4v14H7z" />
      <path d="M15 3v4h4M10 12h6M10 16h6" />
    </>
  ),
  place: <path d="M4 10l1-5h14l1 5M5 10v9h14v-9M9 19v-5h6v5" />,
  contact: <path d="M4 5h16v11H9l-5 4z" />,
};

export function IconeChapitre({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {TRAITS[id] ?? TRAITS.guichet}
    </svg>
  );
}
