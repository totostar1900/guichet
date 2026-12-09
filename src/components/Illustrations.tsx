/**
 * The market's actors, drawn from squares, circles and triangles in the
 * app's colours. One image per actor, reused everywhere the actor is named:
 * the actors map of the parcours, a lesson's head, the section strip.
 * 120 × 90 each; the small sizes keep the same shapes.
 */
import { traitsDe } from "./parcours/IconesActeurs";

export type ActorKind = "beac" | "cosumaf" | "bvmac" | "tresor" | "svt" | "entreprise" | "gestion" | "depositaire" | "guichet" | "client";

export const ACTOR_LABEL: Record<ActorKind, string> = {
  beac: "BEAC",
  cosumaf: "COSUMAF",
  bvmac: "BVMAC",
  tresor: "Trésor public",
  svt: "SVT",
  entreprise: "Entreprise",
  gestion: "Société de gestion",
  depositaire: "Dépositaire",
  guichet: "Purpose Capital",
  client: "Vous",
};

/**
 * UNE SEULE FAMILLE D'ICÔNES POUR UN ACTEUR (9 décembre 2026, planche « Aide », 4A) : le trait de `IconesActeurs`, en or, partout où un acteur est nommé
 * (bande du Guide, éclairages, glossaire, schéma des leçons, parcours de l'argent). Les illustrations pleines n'existent plus.
 * La grille est celle de l'icône (24 × 24) ; le cadre reste en 4:3, comme avant, pour que les plaques des pages ne bougent pas.
 */
function Body({ kind }: { kind: ActorKind }) {
  return (
    <g fill="none" stroke="var(--gold)" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      {traitsDe(kind)}
    </g>
  );
}

/** One actor, as a standalone image. */
export function Actor({ kind, size = 96, title, dim }: { kind: ActorKind; size?: number; title?: string; dim?: boolean }) {
  return (
    <svg width={size} height={(size * 3) / 4} viewBox="-4 0 32 24" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={dim ? { opacity: 0.35 } : undefined}>
      <Body kind={kind} />
    </svg>
  );
}

/** The same drawing inside a bigger SVG, at a position and scale. */
export function ActorGlyph({ kind, x, y, scale = 0.6, dim }: { kind: ActorKind; x: number; y: number; scale?: number; dim?: boolean }) {
  return (
    <g transform={`translate(${x + 15 * scale} ${y}) scale(${scale * 3.75})`} opacity={dim ? 0.3 : 1}>
      <Body kind={kind} />
    </g>
  );
}

/** The shape of a section of the parcours. */
export function SectionShape({ shape, color, size = 22 }: { shape: "circle" | "squares" | "triangle" | "arrow" | "hexagon" | "diamond"; color: string; size?: number }) {
  const c = color;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
      {shape === "circle" && (
        <>
          <circle cx="12" cy="12" r="8" fill="none" stroke={c} strokeWidth="2" />
          <circle cx="12" cy="12" r="2.5" fill={c} />
        </>
      )}
      {shape === "squares" && (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" fill={c} />
          <rect x="13" y="3" width="8" height="8" rx="1.5" fill="none" stroke={c} strokeWidth="2" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" fill="none" stroke={c} strokeWidth="2" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" fill={c} />
        </>
      )}
      {shape === "triangle" && (
        <>
          <path d="M12 3 L21 20 L3 20 Z" fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" />
          <path d="M12 9 L12 14" stroke={c} strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="17" r="1.2" fill={c} />
        </>
      )}
      {shape === "arrow" && (
        <>
          <path d="M3 12 L17 12" stroke={c} strokeWidth="2" strokeLinecap="round" />
          <path d="M13 7 L18 12 L13 17" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="4" cy="12" r="2" fill={c} />
        </>
      )}
      {shape === "hexagon" && (
        <>
          <path d="M12 2.5 L20.5 7.25 L20.5 16.75 L12 21.5 L3.5 16.75 L3.5 7.25 Z" fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" />
          <path d="M8.5 12 L15.5 12 M12 8.5 L12 15.5" stroke={c} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {shape === "diamond" && (
        <>
          <path d="M12 2.5 L21.5 12 L12 21.5 L2.5 12 Z" fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" />
          <path d="M7 14 L10 10.5 L13 13 L17 8.5" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
