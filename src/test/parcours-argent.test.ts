import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PARCOURS_DE_L_ARGENT, TERME_DE } from "@/lib/domain/parcours-argent";
import { GLOSSARY } from "@/lib/glossary";

const ROOT = path.join(__dirname, "../..");
const lire = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const sansNotes = (src: string) => src.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const composant = sansNotes(lire("src/components/parcours/ParcoursDeLArgent.tsx"));
const icones = sansNotes(lire("src/components/parcours/IconesActeurs.tsx"));
const css = lire("src/components/parcours/ParcoursDeLArgent.module.css");

/**
 * LE PARCOURS DE L'ARGENT (7 décembre 2026, planche « Parcours de l'argent » : icônes 1A · 2B · 3C · 4A, parcours B).
 * Quatre trajets, deux directions lues l'une après l'autre (jamais mêlées), des acteurs que la maison cite déjà, et rien sur ce que la maison reçoit.
 */
describe("les données du parcours", () => {
  it("compte quatre trajets, chacun avec un lien de moins que d'étapes dans chaque direction", () => {
    expect(PARCOURS_DE_L_ARGENT.map((p) => p.id)).toEqual(["ota-bta", "fcp", "action", "revente"]);
    for (const p of PARCOURS_DE_L_ARGENT) for (const sens of [p.aller, p.retour]) {
      expect(sens.etapes.length, `« ${p.titre} » n'a pas deux étapes`).toBeGreaterThanOrEqual(2);
      expect(sens.liens.length, `« ${p.titre} » : un lien de moins que d'étapes`).toBe(sens.etapes.length - 1);
    }
  });
  it("lit le retour d'une souscription depuis l'émetteur, de haut en bas : il ne remonte jamais", () => {
    expect(PARCOURS_DE_L_ARGENT.find((p) => p.id === "ota-bta")!.retour.etapes[0].acteur).toBe("tresor");
    expect(PARCOURS_DE_L_ARGENT.find((p) => p.id === "fcp")!.retour.etapes[0].acteur).toBe("fonds");
    expect(JSON.stringify(PARCOURS_DE_L_ARGENT)).not.toMatch(/↑|remonte/);
  });
  it("renvoie chaque acteur qui en a un à son mot du glossaire, sans le redéfinir", () => {
    for (const [acteur, terme] of Object.entries(TERME_DE)) expect(GLOSSARY[terme!], `« ${acteur} » → « ${terme} » n'est pas au glossaire`).toBeTruthy();
    expect(composant).toMatch(/<Info term=\{terme\} subtle \/>/);
  });
  it("ne dit rien de ce que la maison reçoit (règle des frais), ne nomme aucun concurrent et n'invente aucun délai", () => {
    const texte = JSON.stringify(PARCOURS_DE_L_ARGENT.map(({ aConfirmer: _a, ...p }) => p));
    expect(texte).not.toMatch(/commission|rétrocession|frais|perçu|marge/i);
    expect(texte).not.toMatch(/bamboo|revolut|yahoo|wise/i);
    expect(texte).not.toMatch(/\b\d+\s?(jours?|heures?|h|min|semaines?)\b/i);
  });
  it("garde pour la direction ce qu'elle doit trancher : au moins une ligne par trajet, jamais affichée au client", () => {
    for (const p of PARCOURS_DE_L_ARGENT) expect(p.aConfirmer.length, `« ${p.titre} » ne dit pas ce qu'il reste à confirmer`).toBeGreaterThan(0);
    expect(composant, "le « à confirmer » est affiché au client").not.toMatch(/aConfirmer/);
  });
  it("ne porte aucun anglais : le français se valide d'abord (« d oui »)", () => {
    expect(sansNotes(lire("src/lib/domain/parcours-argent.ts"))).not.toMatch(/\ben:/);
  });
});

describe("les icônes retenues", () => {
  it("société de bourse : les deux flèches inverses (1A)", () => expect(icones).toContain("M4 8h14M14 4l4 4-4 4"));
  it("société de gestion : un camembert dont une part est détachée (2B)", () => {
    expect(icones).toContain("M11 13V4a9 9 0 1 0 9 9z");
    expect(icones).toContain("M13 11V2a9 9 0 0 1 9 9z");
  });
  it("le fonds : une pile de pièces (3C), et plus le camembert qui servait déjà à la gestion", () => {
    expect(icones).toMatch(/fonds: \(\s*<>\s*<ellipse/);
    expect(icones).not.toMatch(/fonds: \(\s*<>\s*<T d="M12 3v9h9"/);
  });
  it("BVMAC : la courbe de cours (4A)", () => expect(icones).toMatch(/bvmac: \([\s\S]*?M6 15l4-4 3 3 5-6/));
  it("est géométrique : un trait de 1,5 px sur 24 px, la couleur du texte", () => {
    expect(icones).toMatch(/viewBox="0 0 24 24"[\s\S]*stroke="currentColor" strokeWidth="1\.5"/);
    expect(icones).not.toMatch(/#[0-9a-fA-F]{3,6}/);
  });
});

describe("l'écran : une direction à la fois", () => {
  it("part de l'aller, lit la direction choisie et la change par un interrupteur à deux boutons", () => {
    expect(composant).toMatch(/useState<Sens>\("aller"\)/);
    expect(composant).toMatch(/const s = p\[sens\];/);
    expect(composant).toMatch(/aria-pressed=\{sens === "aller"\}[\s\S]*aria-pressed=\{sens === "retour"\}/);
  });
  it("ne dessine jamais les deux directions ensemble", () => {
    expect(composant).not.toMatch(/p\.aller[\s\S]*p\.retour/);
    expect(composant).not.toMatch(/p\.retour[\s\S]*p\.aller/);
  });
  it("trace le trait à chaque changement de sens, et laisse le dessin entier si l'on demande moins de mouvement", () => {
    expect(composant).toMatch(/<ol className=\{styles\.chaine\} key=\{sens\}>/);
    expect(css).toMatch(/\.trait\s*\{[^}]*animation: tracer/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.trait\s*\{\s*animation: none/);
  });
  it("lit des jetons, jamais une couleur en dur : l'or pour l'aller, l'information pour le retour", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).toMatch(/--sens: var\(--gold\)/);
    expect(css).toMatch(/\[data-sens="retour"\]\s*\{\s*--sens: var\(--info\)/);
  });
  it("a des cibles de 44 px au moins pour l'interrupteur et se lit dans « Comprendre en cinq minutes »", () => {
    expect(css).toMatch(/\.interrupteur button\s*\{[^}]*min-height: 44px/);
    expect(sansNotes(lire("src/app/info/comprendre/page.tsx"))).toMatch(/<ParcoursDeLArgent \/>/);
  });
});
