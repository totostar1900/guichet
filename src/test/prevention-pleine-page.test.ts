import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lire = (f: string) => readFileSync(f, "utf8");
const tsx = lire("src/components/PreventionFraude.tsx");
const css = lire("src/components/PreventionFraude.module.css");

describe("« Ce que Guichet ne fera jamais » : une page entière qu'on valide (7 décembre 2026, 1A · 2A · 3A)", () => {
  it("n'est plus une feuille qu'on ferme : aucune croix, aucun tiré, aucun Échap", () => {
    expect(tsx, "elle repasse par la feuille fermable").not.toMatch(/from "\.\/mobile\/Sheet"/);
    expect(tsx).toMatch(/useVerrouDeDefilement\(ouverte\)/);
    expect(tsx, "un Échap ou un toucher à côté la ferme").not.toMatch(/Escape|onKeyDown|onClose/);
  });
  it("la porte n'a qu'une sortie, « Valider », grisé tant que la case n'est pas cochée", () => {
    expect(tsx).toMatch(/disabled=\{!lu\}/);
    expect(tsx).toMatch(/!lecture && \(\s*<div className=\{styles\.pied\}/);
  });
  it("une fois validée, la lecture a sa flèche de retour et le jour de validation, sans case", () => {
    expect(tsx).toMatch(/lecture \? \(\s*<button type="button" className=\{styles\.retour\}/);
    expect(tsx).toContain("Validé le {date} sur cet appareil.");
    expect(tsx).toMatch(/localStorage\.setItem\(CLE, aujourdhui\(\)\)/);
  });
  it("trois cartes aérées sur les jetons de tuile, séparées par --tuiles-gap", () => {
    expect(css).toMatch(/\.page \{[^}]*position: fixed;[^}]*inset: 0/);
    expect(css).toMatch(/\.points \{[^}]*gap: var\(--tuiles-gap\)/);
    expect(css).toMatch(/\.point \{[^}]*background: var\(--tuile-fond\)[^}]*border-radius: var\(--tuile-rayon\)/);
  });
  it("le texte des trois points est inchangé", () => {
    for (const m of ["Vous demander un code.", "Vous demander un virement ailleurs.", "Vous presser.", "Au moindre doute, ne répondez pas : écrivez-nous depuis la fiche ou l'Aide. Nous vérifions avec vous."]) expect(tsx).toContain(m);
  });
});
