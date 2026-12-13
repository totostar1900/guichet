import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * LE LOT 5 DU DOSSIER DE TRANSMISSION GARDE SA FORME.
 *
 * Plan de recette, sécurité, exploitation, glossaire et points ouverts sont écrits
 * à la main et ne se régénèrent pas : ce test garde ce qui permet de s'y fier.
 * La recette couvre exactement les services du catalogue, avec l'écart à combler
 * du cahier de la cible ; la sécurité a ses constats et ses exigences reliés ;
 * les points ouverts n'ont pas d'identifiant en double et couvrent ceux que le
 * dossier cite ; aucun secret, aucune adresse e-mail réelle, aucun chiffre de ce
 * que la maison perçoit de tiers n'entre dans ces fichiers.
 */
const RACINE = path.resolve(__dirname, "../../docs/transmission");
const lire = (f: string) => fs.readFileSync(`${RACINE}/${f}`, "utf8");
const RECETTES = ["recette/informer-eduquer-outils.md", "recette/transactions.md", "recette/compte-relation-interne.md"];
const FICHIERS = [...RECETTES, "securite/securite.md", "exploitation/exploitation.md", "annexes/glossaire.md", "points-ouverts.md"];
const ECARTS = ["Reproduire", "Compléter", "Rendre réel", "À qualifier avec le propriétaire", "Reproduire, puis qualifier une part"];

const cahier = lire("cible/cahier.md");
const ecartDuCahier = new Map(
  [...cahier.matchAll(/^\| ([IEOTCRD]-\d+) \| ([^|]*)\| ([^|]*)\| ([^|]*)\| ([^|]*)\|$/gm)].map((m) => [m[1], m[4].trim()] as const),
);

const fichesDeRecette = RECETTES.flatMap((f) =>
  lire(f)
    .split(/\n(?=### )/)
    .map((b) => ({ b, m: /^### RC-([IEOTCRD]-\d+)\b/.exec(b), f }))
    .filter((x) => x.m)
    .map((x) => ({ id: x.m![1], corps: x.b, fichier: x.f })),
);

describe("plan de recette", () => {
  it("couvre exactement les services du catalogue, une fois chacun", () => {
    const catalogue = [...ecartDuCahier.keys()];
    expect(catalogue.length).toBe(116);
    expect(fichesDeRecette.map((x) => x.id).sort()).toEqual([...catalogue].sort());
  });

  it("chaque fiche a ses étapes, son résultat attendu et sa preuve de recette", () => {
    const manque = (re: RegExp) => fichesDeRecette.filter((x) => !re.test(x.corps)).map((x) => x.id);
    expect(manque(/^- Étapes/m)).toEqual([]);
    expect(manque(/^- Résultat attendu/m)).toEqual([]);
    expect(manque(/^- Preuve de recette/m)).toEqual([]);
  });

  it("l'écart à combler de chaque fiche est celui du cahier de la cible", () => {
    const faux: string[] = [];
    for (const x of fichesDeRecette) {
      const ligne = /^- Écart à combler[^\n]*$/m.exec(x.corps)?.[0] ?? "";
      const attendu = ecartDuCahier.get(x.id)!;
      expect(ECARTS).toContain(attendu);
      if (!ligne.includes(attendu)) faux.push(x.id);
    }
    expect(faux).toEqual([]);
  });

  it("a ses parcours de bout en bout", () => {
    for (const f of RECETTES) expect(lire(f), f).toMatch(/^#{1,2} Parcours de bout en bout/m);
  });
});

describe("document de sécurité", () => {
  const s = lire("securite/securite.md");
  const ids = (re: RegExp) => [...s.matchAll(re)].map((m) => m[1]);

  it("a ses constats S et X, aux identifiants uniques", () => {
    const S = ids(/^\| \*\*(S-\d+)\*\*/gm);
    const X = ids(/^\| \*\*(X-\d+)\*\*/gm);
    expect(S.length).toBeGreaterThanOrEqual(30);
    expect(X.length).toBeGreaterThanOrEqual(15);
    expect(new Set(S).size).toBe(S.length);
    expect(new Set(X).size).toBe(X.length);
  });

  it("chaque exigence E ferme au moins un constat existant", () => {
    const S = new Set(ids(/^\| \*\*(S-\d+)\*\*/gm));
    const X = new Set(ids(/^\| \*\*(X-\d+)\*\*/gm));
    const E = ids(/^\| \*\*(E-\d+)\*\*/gm);
    expect(E.length).toBeGreaterThanOrEqual(20);
    expect(new Set(E).size).toBe(E.length);
    const table = s.split(/^### 9\.1/m)[1] ?? "";
    for (const e of E) {
      const ligne = new RegExp(`^\\| ${e} \\|([^\\n]*)$`, "m").exec(table)?.[1] ?? "";
      const refs = [...ligne.matchAll(/\b([SX]-\d+)\b/g)].map((m) => m[1]);
      expect(refs.length, `${e} sans constat`).toBeGreaterThan(0);
      for (const r of refs) expect(S.has(r) || X.has(r), `${e} → ${r}`).toBe(true);
    }
  });
});

describe("exploitation et glossaire", () => {
  it("l'exploitation a son runbook, sa liste de contrôle et ses limites", () => {
    const t = lire("exploitation/exploitation.md");
    expect(t).toMatch(/^## 8\. Runbook/m);
    expect(t).toMatch(/^## 10\. Avant l'ouverture/m);
    expect(t).toMatch(/^## 11\. Ce qui n'a pas été vérifié/m);
    expect(t).toMatch(/^### 6 bis\. Variables réellement posées/m);
  });

  it("le glossaire a au moins 60 entrées, chacune avec sa mention d'origine", () => {
    const entrees = lire("annexes/glossaire.md").split("\n").filter((l) => /^\d+\. \*\*/.test(l));
    expect(entrees.length).toBeGreaterThanOrEqual(60);
    expect(entrees.filter((l) => !/\[(DÉFINITION DU PRODUIT|EXPLICATION TIRÉE DU CODE|À FAIRE VALIDER PAR LA CONFORMITÉ)\]/.test(l))).toEqual([]);
  });
});

describe("points ouverts consolidés", () => {
  const p = lire("points-ouverts.md");
  const lignes = [...p.matchAll(/^\| (PO-\d+) \|/gm)].map((m) => m[1]);

  it("n'a aucun identifiant en double", () => {
    expect(lignes.length).toBeGreaterThanOrEqual(40);
    expect(new Set(lignes).size).toBe(lignes.length);
  });

  it("contient tout point que le plan du dossier ou le cahier cite", () => {
    const cites = new Set(
      ["README.md", "cible/cahier.md", "securite/securite.md", "exploitation/exploitation.md"].flatMap((f) => [...lire(f).matchAll(/\bPO-\d+\b/g)].map((m) => m[0])),
    );
    for (const c of cites) expect(lignes, c).toContain(c);
  });
});

describe("confidentialité des fichiers du lot 5", () => {
  it("aucun secret, aucune adresse e-mail réelle", () => {
    for (const f of FICHIERS) {
      const t = lire(f);
      expect(t, f).not.toMatch(/\beyJ[A-Za-z0-9_-]{20,}/);
      expect(t, f).not.toMatch(/\bsk-[A-Za-z0-9_-]{16,}/);
      expect(t, f).not.toMatch(/\bsb_(secret|publishable)_[A-Za-z0-9_-]{8,}/);
      const mails = [...t.matchAll(/[A-Za-z0-9._-]+@[A-Za-z0-9-]+\.[a-z]{2,}/g)].map((m) => m[0]);
      expect(mails.filter((m) => !m.endsWith(".invalid")), f).toEqual([]);
    }
  });

  it("ce que la maison perçoit de tiers n'est jamais chiffré", () => {
    // Fenêtre de 80 caractères autour du mot : une ligne de recette longue peut porter, plus loin, un rendement sans rapport.
    for (const f of FICHIERS) {
      const t = lire(f);
      for (const m of t.matchAll(/r[ée]trocession|commissionnement|part des droits|trailer/gi)) {
        const fenetre = t.slice(Math.max(0, m.index! - 80), m.index! + m[0].length + 80);
        expect(fenetre, `${f} : ${fenetre.replace(/\n/g, " ")}`).not.toMatch(/\d+([.,]\d+)?\s?%/);
      }
    }
  });
});
