import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pasDesRepères } from "@/components/CompareCharts";

const lire = (f: string) => readFileSync(f, "utf8");
const sansNotes = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");

/**
 * LES GRAPHES DE FLUX (21 novembre 2026, audit : bulles hors champ, dates superposées, titres invisibles, légende qui nommait un dividende absent).
 */
describe("les repères de date du calendrier des flux", () => {
  it("le pas s'élargit quand la place manque, du mois à vingt ans", () => {
    expect(pasDesRepères(300, 6)).toBe(2);
    expect(pasDesRepères(300, 12)).toBe(1);
    expect(pasDesRepères(900, 5)).toBe(6);
    expect(pasDesRepères(1_800, 5)).toBe(12);
    expect(pasDesRepères(20_000, 4)).toBeGreaterThanOrEqual(120);
    expect(pasDesRepères(10, 2)).toBe(1);
  });
  it("le nombre de repères tient toujours dans la place", () => {
    for (const jours of [30, 200, 400, 800, 1_500, 3_000, 6_000, 12_000]) for (const place of [2, 3, 4, 5, 8, 11]) {
      const pas = pasDesRepères(jours, place);
      expect(Math.ceil(Math.max(1, jours / 30.4) / pas), `${jours} j sur ${place} places`).toBeLessThanOrEqual(place);
    }
  });
});

describe("le calendrier des flux", () => {
  const src = sansNotes(lire("src/components/CompareCharts.tsx"));
  const css = sansNotes(lire("src/components/CompareCharts.module.css"));
  it("le titre d'une ligne suit le thème (il était marine sur marine, invisible en sombre)", () => {
    expect(css).toMatch(/svg \.calLabel \{\s*fill: currentColor;/);
    expect(css).not.toMatch(/calLabel\.a \{\s*fill: var\(--navy\)/);
  });
  it("les barres de chaque ligne suivent aussi le thème (la première était marine sur marine en sombre)", () => {
    expect(css).toMatch(/svg \.inFill \{\s*fill: currentColor;\s*stroke: none;/);
    expect(css).not.toMatch(/\.inFill\.a \{\s*fill: var\(--navy\)/);
    expect(css).not.toMatch(/\.inFill\.b \{\s*fill: #2a8a9a/);
  });
  it("la bulle ne sort pas du cadre : bornée en largeur, son centre est borné des deux côtés", () => {
    expect(src).toMatch(/left: `clamp\(110px, \$\{\(x\(h\.date\) \/ W\) \* 100\}%, calc\(100% - 110px\)\)`/);
    expect(css).toMatch(/\.calTip \{[^}]*max-width: 220px;/);
  });
  it("les premiers et derniers repères s'ancrent dans le cadre au lieu de déborder", () => {
    expect(src).toMatch(/textAnchor=\{x\(d\) < padL \+ 32 \? "start" : x\(d\) > W - 36 \? "end" : "middle"\}/);
  });
  it("la légende ne dit que ce qui est dessiné", () => {
    expect(src).toMatch(/legende\.out && \(/);
    expect(src).toMatch(/legende\.revient\.length > 0 && \(/);
    expect(src).toMatch(/legende\.incertain && \(/);
    expect(src, "la légende nomme encore un dividende en dur").not.toMatch(/<span>\s*<i className=\{styles\.maybeKey\}>■<\/i> \{t\("attendu, pas promis \(dividende\)"\)\}/);
    expect(src).toMatch(/incertainSeulementDividende \? "attendu, pas promis \(dividende\)" : "attendu, pas promis"/);
  });
});

describe("plus aucun « Comment lire » (10 décembre 2026, le client : « retire aussi les autres »)", () => {
  it("la comparaison n'a plus de « i » Comment lire, ni la fiche d'une société ses encadrés", () => {
    expect(sansNotes(lire("src/components/CompareCharts.tsx"))).not.toMatch(/Comment lire|<Info /);
    expect(sansNotes(lire("src/app/societes/[mnemo]/SocieteBody.tsx"))).not.toMatch(/Comment lire|periodComment/);
  });
  it("la note de l'indice n'a plus de lien « Comment lire l'indice »", () => {
    expect(sansNotes(lire("src/app/indice/note/[trimestre]/page.tsx"))).not.toMatch(/href="\/info\/indice-bvmac"/);
  });
  it("la note de l'indice (page et PDF) n'a plus de section « Comment lire l'indice », et la suite est renumérotée", () => {
    for (const f of ["src/app/indice/note/[trimestre]/page.tsx", "src/lib/documents/pdf/quarter-templates.tsx"]) {
      expect(sansNotes(lire(f)), f).not.toMatch(/Comment lire l(&apos;|')indice|id="mesure"|Un repère, pas un portefeuille/);
    }
    expect(lire("src/app/indice/note/[trimestre]/page.tsx")).toMatch(/<span className=\{styles\.n\}>06<\/span> \{t\("Pour aller plus loin"\)\}/);
    expect(lire("src/lib/documents/pdf/quarter-templates.tsx")).toMatch(/6\. Pour aller plus loin/);
  });
  it("le titre « Comment lire la variation » est retiré, la mise en garde sur le passé reste", () => {
    const src = lire("src/components/EnBrefInstruments.tsx");
    expect(src).not.toMatch(/Comment lire la variation/);
    expect(src).toMatch(/ne préjuge pas des performances futures/);
  });
});

describe("le Guide n'a plus de cadre « Comment lire » (10 décembre 2026, le client : « retirer tous les cadres »)", () => {
  it("les quatre schémas des éclairages n'en portent plus, ni la règle de style, ni leurs phrases traduites", () => {
    const lire = (f: string) => readFileSync(f, "utf8");
    expect(lire("src/components/lessons/Diagrams.tsx")).not.toMatch(/styles\.how|Comment lire/);
    expect(lire("src/components/lessons/Diagrams.module.css")).not.toMatch(/^\.how\b/m);
    expect(lire("src/i18n/en-parcours.ts")).not.toMatch(/six étapes, trois couleurs|du plus calme au plus mobile, dans le sens des aiguilles|rouge, ce que vous payez ; bleu|de gauche à droite, le chemin d'un titre/);
  });
});
