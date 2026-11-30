import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lire = (f: string) => readFileSync(f, "utf8");

/**
 * LE FORMULAIRE D'ANNONCE (30 novembre 2026, planche « Formulaire d'annonce », toutes les recommandations) : trois écrans, le titre se décrit, aucune liste déroulante.
 */
describe("le formulaire d'annonce de la Place", () => {
  const f = lire("src/app/place/deposer/FormulaireDAnnonce.tsx");
  it("n'a plus de liste déroulante : le Trésor et l'instrument se touchent, la date et le taux se tapent", () => {
    expect(f).not.toMatch(/<select|components\/ui\/Select|<Select/);
    expect(f).toMatch(/aria-pressed=\{tresor === x\.pays\}/);
    expect(f).toMatch(/aria-pressed=\{instrument === x\}/);
    expect(f).toMatch(/onChange=\{\(e\) => setDate\(masquerLaDate\(e\.target\.value\)\)\}/);
  });
  it("a trois écrans, chacun avec son en-tête commun", () => {
    for (const n of [1, 2, 3]) expect(f).toContain(`Étape ${n} sur 3`);
    expect(f.match(/<EnTete /g)?.length).toBe(3);
  });
  it("suit l'instrument : le taux d'un BTA est précompté, et il n'a pas de choix de remboursement", () => {
    expect(f).toContain('instrument === "BTA" ? t("Taux d\'intérêt précompté (%)") : t("Taux facial (% par an)")');
    expect(f).toContain('instrument === "OTA" && (');
  });
  it("dit le facial en direct, la valeur de l'échange et le repère ; un vendeur donne son teneur de compte", () => {
    expect(f).toContain("facialDe(nbTitres, titre.nominal)");
    expect(f).toContain("repereDuTitre(valide.titre, reperes)");
    expect(f).toMatch(/sens === "achete" \|\| teneur\.trim\(\)\.length >= 3/);
    expect(f).toContain("la maison seule le lit");
  });
  it("propose « Mes titres » seulement à qui en détient, et ne l'impose pas", () => {
    expect(f).toContain("mesTitres.length > 0");
    expect(f).toMatch(/onClick=\{\(\) => preremplir\(m\)\}/);
  });
  it("l'action serveur passe par le titre décrit, jamais par une ligne choisie, et le teneur n'entre pas au journal", () => {
    const a = lire("src/app/place/actions.ts");
    expect(a).toMatch(/await deposerUneAnnonceDeclaree\(s, \{/);
    expect(a).not.toContain("offerId");
    const s = lire("src/lib/place-donnees.ts");
    const debut = s.indexOf("export async function deposerUneAnnonceDeclaree");
    const corps = s.slice(debut, s.indexOf("export interface MonTitre", debut));
    expect(corps).toContain('await audit("place.annonce_deposee"');
    expect(corps.slice(corps.indexOf("await audit(")), "le teneur de compte est entré au journal").not.toMatch(/teneur/);
  });
});
