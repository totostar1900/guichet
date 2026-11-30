import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lire = (f: string) => readFileSync(f, "utf8");

/**
 * LE TRAIT DE FERMETURE (30 novembre 2026, planche « Cinq retouches », 4A : « toute fenêtre qui peut se fermer par glissement bas aura le petit trait au milieu de la marge supérieure »). Un seul composant (`Sheet`)
 * porte toutes ces fenêtres : feuille du bas, fenêtre centrée, page pleine. Le trait est posé DANS la marge du haut de la tête, il ne pousse rien.
 */
describe("le trait de fermeture des fenêtres glissantes", () => {
  const css = lire("src/components/mobile/Sheet.module.css");
  it("est posé dans la marge du haut, au milieu, sans pousser le titre : la tête ne grandit pas", () => {
    expect(css).toMatch(/\.grab \{\s*display: block;\s*position: absolute;\s*top: 6px;\s*left: 50%;/);
    expect(css).toMatch(/\.head \{[^}]*position: relative;/);
    expect(css).not.toMatch(/\.grab \{[^}]*margin: 0 auto 10px/);
  });
  it("paraît sur la fenêtre centrée et sur la page pleine, qui se ferment toutes en tirant vers le bas", () => {
    expect(css).not.toMatch(/\.sheet\.centre \.grab \{\s*display: none/);
    expect(css).not.toMatch(/\.plein \.grab \{\s*display: none/);
    expect(css).not.toMatch(/\.tall \.grab \{\s*display: none/);
  });
  it("manque seulement à celle qui tombe du haut, qui se ferme vers le haut", () => {
    expect(css).toMatch(/\.dockUnder \.grab \{\s*display: none/);
  });
  it("le geste, lui, est bien celui de tout le composant : tirer vers le bas ferme, centrée et pleine page comprises", () => {
    const s = lire("src/components/mobile/Sheet.tsx");
    expect(s).toContain("onTouchStart={onTouchStart}");
    expect(s).toMatch(/relacherLaFeuille\(box\.current, g, \{ haut: dock === "under", centre: Boolean\(centre\)/);
    expect(s).toMatch(/<div className=\{styles\.grab\} \/>/);
  });
});
