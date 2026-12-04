import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { estPublic } from "@/lib/porte";

/* LA PAGE DE LANCEMENT (4 décembre 2026) : l'icône s'ouvre sur un fichier statique qui s'affiche tout de suite, puis ouvre « / ». */
const lire = (f: string) => readFileSync(f, "utf8");

describe("la page de lancement de l'application installée", () => {
  const html = lire("public/lancement.html");
  it("est le lancement du manifeste, et l'identité de l'application reste « / »", () => {
    const m = manifest();
    expect(m.start_url).toBe("/lancement.html");
    expect(m.id).toBe("/");
    expect(existsSync("public/lancement.html")).toBe(true);
  });
  it("est statique : rien d'externe, aucun fichier de l'application, aucune feuille liée", () => {
    expect(html).not.toMatch(/<link[^>]+rel=["']stylesheet/);
    expect(html).not.toMatch(/\/_next\//);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<script[^>]+src=/);
  });
  it("ouvre « / » sans laisser de trace dans l'historique, et dit la lenteur au bout de 8 s avec un bouton Réessayer", () => {
    expect(html).toMatch(/location\.replace\("\/"\)/);
    expect(html).toMatch(/8000/);
    expect(html).toMatch(/Réessayer/);
    expect(html).toMatch(/Votre compte n'est pas touché/);
  });
  it("passe la porte sans compte, et le mandataire ne la traite pas (aucun aller-retour vers Supabase)", () => {
    expect(estPublic("/lancement.html")).toBe(true);
    expect(lire("src/proxy.ts")).toMatch(/svg\|png\|jpg\|ico\|css\|js\|html\)\$/);
  });
});
