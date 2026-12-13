import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * LE CATALOGUE DES SERVICES DU DOSSIER DE TRANSMISSION RESTE UN CATALOGUE.
 *
 * Écrit à la main (couche 2 du dossier), il ne peut pas être régénéré : ce test
 * garde donc sa forme. Chaque service a un identifiant unique de l'une des sept
 * natures, une étiquette de certitude, au moins un fichier cité comme preuve, et
 * figure dans la synthèse ; la synthèse ne cite aucun service qui n'a pas de
 * fiche. Aucun secret, aucune adresse e-mail, aucun chiffre de ce que la maison
 * perçoit de tiers (règle de la maison) n'y entre.
 */
const DIR = path.resolve(__dirname, "../../docs/transmission/existant");
const FICHES = ["services-1-3-informer-eduquer-outils.md", "services-4-transactions.md", "services-5-7-compte-relation-interne.md"];
const lire = (f: string) => fs.readFileSync(`${DIR}/${f}`, "utf8");
const ETIQUETTE = /\[(IMPLÉMENTÉ|PARTIEL|SIMULÉ|HYPOTHÈSE|INCONNU)\]/;

const fiches = FICHES.flatMap((f) =>
  lire(f)
    .split(/\n(?=### )/)
    .map((b) => ({ b, m: /^### ([IEOTCRD])-(\d+)\b/.exec(b), f }))
    .filter((x) => x.m)
    .map((x) => ({ id: `${x.m![1]}-${x.m![2]}`, nature: x.m![1], corps: x.b, fichier: x.f })),
);
const synthese = lire("services.md");

describe("catalogue des services du dossier de transmission", () => {
  it("chaque identifiant est unique et les sept natures sont représentées", () => {
    const ids = fiches.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...new Set(fiches.map((x) => x.nature))].sort().join("")).toBe("CDEIORT".split("").sort().join(""));
  });

  it("chaque fiche porte une étiquette de certitude et cite au moins un fichier", () => {
    const sansEtiquette = fiches.filter((x) => !ETIQUETTE.test(x.corps)).map((x) => x.id);
    const sansPreuve = fiches.filter((x) => !/`[^`\s]*(src|supabase|docs|scripts)\/[^`]*`/.test(x.corps)).map((x) => x.id);
    expect(sansEtiquette).toEqual([]);
    expect(sansPreuve).toEqual([]);
  });

  it("la synthèse liste exactement les services des fiches", () => {
    const tableau = [...synthese.matchAll(/^\| ([IEOTCRD]-\d+) \|/gm)].map((m) => m[1]);
    expect([...tableau].sort()).toEqual(fiches.map((x) => x.id).sort());
  });

  it("aucun secret, aucune adresse e-mail dans les fichiers du catalogue", () => {
    for (const f of ["services.md", ...FICHES]) {
      const t = lire(f);
      expect(t, f).not.toMatch(/\beyJ[A-Za-z0-9_-]{20,}/);
      expect(t, f).not.toMatch(/\bsk-[A-Za-z0-9_-]{16,}/);
      expect(t, f).not.toMatch(/[A-Za-z0-9._-]+@[A-Za-z0-9-]+\.[a-z]{2,}/);
    }
  });

  it("ce que la maison perçoit de tiers n'est jamais chiffré dans le catalogue", () => {
    for (const f of ["services.md", ...FICHES]) {
      for (const l of lire(f).split("\n")) {
        if (/r[ée]trocession|commissionnement|part des droits|trailer/i.test(l)) {
          expect(l, `${f} : ${l.slice(0, 80)}`).not.toMatch(/\d+([.,]\d+)?\s?%/);
        }
      }
    }
  });
});
