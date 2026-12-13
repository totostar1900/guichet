import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * LE CAHIER DE LA CIBLE COUVRE TOUT LE CATALOGUE, SANS RIEN DIRE DE CONFIDENTIEL.
 *
 * Le propriétaire a décidé (13 décembre 2026) que les 116 services sont tous dans
 * le périmètre, avec les mêmes délais : le tableau du cahier liste donc
 * exactement les services de la synthèse du catalogue, chacun avec son écart à
 * combler. Les cinq services d'abord « après » y sont marqués. Aucun secret,
 * aucune adresse e-mail, aucun chiffre de ce que la maison perçoit de tiers.
 */
const RACINE = path.resolve(__dirname, "../../docs/transmission");
const lire = (f: string) => fs.readFileSync(`${RACINE}/${f}`, "utf8");
const cahier = lire("cible/cahier.md");
const ECARTS = ["Reproduire", "Compléter", "Rendre réel", "À qualifier avec le propriétaire", "Reproduire, puis qualifier une part"];

const lignes = [...cahier.matchAll(/^\| ([IEOTCRD]-\d+) \| ([^|]*)\| ([^|]*)\| ([^|]*)\| ([^|]*)\|$/gm)].map((m) => ({
  id: m[1],
  service: m[2].trim(),
  ecart: m[4].trim(),
}));

describe("cahier de la cible", () => {
  it("liste exactement les services du catalogue, une fois chacun", () => {
    const catalogue = [...lire("existant/services.md").matchAll(/^\| ([IEOTCRD]-\d+) \|/gm)].map((m) => m[1]);
    expect(catalogue.length).toBe(116);
    expect(lignes.map((l) => l.id).sort()).toEqual([...catalogue].sort());
  });

  it("chaque service a un écart à combler connu", () => {
    expect(lignes.filter((l) => !ECARTS.includes(l.ecart)).map((l) => l.id)).toEqual([]);
  });

  it("les services d'abord « après » sont marqués comme entrés dans le périmètre", () => {
    const marques = lignes.filter((l) => /désormais dans le périmètre/.test(l.service)).map((l) => l.id).sort();
    expect(marques).toEqual(["C-14", "D-13", "O-11", "R-05", "T-06", "T-10"]);
  });

  it("a ses sections et nomme ses questions ouvertes", () => {
    for (const t of ["Ce que l'agence doit faire", "La vision", "Le périmètre", "Les partenaires", "Les règles de la maison", "Le calendrier", "Hors périmètre", "Questions ouvertes"]) {
      expect(cahier, t).toMatch(new RegExp(`^## \\d+\\. ${t}`, "m"));
    }
  });

  it("aucun secret, aucune adresse e-mail, aucun chiffre de ce que la maison perçoit de tiers", () => {
    expect(cahier).not.toMatch(/\beyJ[A-Za-z0-9_-]{20,}/);
    expect(cahier).not.toMatch(/[A-Za-z0-9._-]+@[A-Za-z0-9-]+\.[a-z]{2,}/);
    for (const l of cahier.split("\n")) {
      if (/r[ée]trocession|commissionnement|part des droits|trailer/i.test(l)) expect(l, l.slice(0, 80)).not.toMatch(/\d+([.,]\d+)?\s?%/);
    }
  });
});
