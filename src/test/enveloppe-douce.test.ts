import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { iconeDuTitre } from "@/components/EnveloppeDeTitre";

const lire = (f: string) => readFileSync(f, "utf8");

/**
 * L'ENVELOPPE DOUCE (30 novembre 2026, planche « Enveloppe douce », 1A et 2A : « le surlignage de l'icône de la page dans l'application Claude, un habillage discret de l'icône » ; le même sur les titres de section de la fiche, du « i » et de la Place).
 */
describe("la page active de la barre du bas : une pastille douce derrière l'icône (1A)", () => {
  const css = lire("src/components/mobile/MobileShell.module.css");
  it("52 × 28 px, la couleur de l'onglet actif à 16 % (donc l'accent de la famille), qui se pose avec un rebond de 0,45 s", () => {
    expect(css).toMatch(/\.icon::before \{[^}]*width: 52px;[^}]*height: 28px;[^}]*border-radius: 14px;/);
    expect(css).toMatch(/\.tabs a\[aria-current="page"\] \.icon::before,\s*\.tabs button\[aria-current="page"\] \.icon::before \{\s*background: color-mix\(in srgb, currentColor 16%, transparent\);\s*animation: enveloppe-de-la-page 0\.45s ease both;/);
  });
  it("le trait de 2 px du bord haut a disparu", () => {
    expect(css).not.toMatch(/aria-current="page"\]::after/);
  });
  it("sous « réduire les animations », la pastille est là mais ne bouge pas", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.tabs a\[aria-current="page"\] \.icon::before,\s*\.tabs button\[aria-current="page"\] \.icon::before \{\s*animation: none;/);
  });
});

describe("le titre d'une section : une tuile douce avec son icône (2A)", () => {
  it("la tuile lit l'accent de la famille (« --gold », « --gold-ink »), jamais un or écrit en dur", () => {
    const g = lire("src/app/globals.css");
    const debut = g.indexOf(".enveloppe-de-titre {");
    const bloc = g.slice(debut, g.indexOf(".titre-avec-enveloppe {", debut));
    expect(bloc).toMatch(/background: color-mix\(in srgb, var\(--gold\) 14%, transparent\);/);
    expect(bloc).toMatch(/color: var\(--gold-ink\);/);
    expect(bloc, "un or écrit en dur").not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
  it("chaque section de la fiche d'une action et d'un fonds a une icône, dite par son titre FRANÇAIS (donc la même en anglais)", () => {
    for (const f of ["FicheAction", "FicheFonds"]) {
      const s = lire(`src/app/offres/[id]/${f}.tsx`);
      const titres = [...s.matchAll(/<Bloc pane="[a-z]+" titre=\{t\("([^"]+)"\)\} icone=\{iconeDuTitre\("\1"\)\}/g)].map((m) => m[1]);
      const nus = (s.match(/<Bloc pane=/g) ?? []).length;
      expect(titres.length, `${f} : un Bloc n'a pas son icône`).toBe(nus);
      for (const titre of titres) expect(iconeDuTitre(titre), `« ${titre} » prend l'icône générique : ajoutez-le à la table`).not.toBe("carte");
    }
  });
  it("le « i », la Place et le titre des lignes similaires en ont aussi, en petite taille pour les étiquettes en capitales", () => {
    expect(lire("src/components/EnBrefInstruments.tsx")).toMatch(/<EnveloppeDeTitre icone=\{iconeDuTitre\(titre\)\} petite \/>/);
    expect(lire("src/components/EnBrefPlace.tsx").match(/<EnveloppeDeTitre icone=\{iconeDuTitre\("[^"]+"\)\} petite \/>/g)?.length).toBe(4);
    expect(lire("src/app/offres/[id]/LignesSimilaires.tsx")).toMatch(/icone=\{iconeDuTitre\("Lignes similaires"\)\}/);
    expect(lire("src/app/offres/[id]/PiedDeFiche.tsx")).toMatch(/<EnveloppeDeTitre icone=\{iconeDuTitre\("Pour investir sereinement"\)\} \/>/);
  });
  it("les titres du « i » et de la Place ont chacun leur icône propre", () => {
    for (const t of ["Lire une carte", "Ce que je peux gagner", "Quand je récupère mon argent", "Ce qu'il faut surveiller", "Aller plus loin", "Ce que c'est", "Comment ça se passe"]) expect(iconeDuTitre(t), t).toBeDefined();
    expect(new Set(["Ce que je peux gagner", "Quand je récupère mon argent", "Ce qu'il faut surveiller"].map(iconeDuTitre)).size).toBe(3);
  });
});
