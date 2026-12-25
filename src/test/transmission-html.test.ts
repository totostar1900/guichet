import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// The HTML dossier is built from an explicit plan in build.py: a new markdown
// file in docs/transmission must be added to it, or it would silently be missing.
const RACINE = join(process.cwd(), "docs", "transmission");

function mds(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? mds(p) : n.endsWith(".md") ? [relative(RACINE, p)] : [];
  });
}

// Left out on purpose: the generated reference folder's own index (the rail lists its six files).
const VOLONTAIREMENT_ABSENTS = ["reference/README.md"];

describe("dossier HTML : le plan couvre tous les fichiers", () => {
  const plan = readFileSync(join(process.cwd(), "scripts/dossier-html/build.py"), "utf8");
  const dansLePlan = [...plan.matchAll(/\("[\w-]+", "([^"]+\.md)", /g)].map((m) => m[1]);

  it("chaque .md de docs/transmission figure dans PLAN", () => {
    const manquants = mds(RACINE).filter((f) => !dansLePlan.includes(f) && !VOLONTAIREMENT_ABSENTS.includes(f));
    expect(manquants).toEqual([]);
  });
  it("chaque entrée de PLAN existe", () => {
    const inconnus = dansLePlan.filter((f) => !mds(RACINE).includes(f));
    expect(inconnus).toEqual([]);
  });
  it("le fichier produit reste hors du dépôt versionné", () => {
    expect(readFileSync(join(process.cwd(), ".gitignore"), "utf8")).toMatch(/^\.mesure\/$/m);
  });
});

describe("dossier HTML : les schémas", () => {
  const dossier = join(RACINE, "annexes", "schemas");
  const svgs = readdirSync(dossier).filter((n) => n.endsWith(".svg"));
  const textes = mds(RACINE).map((f) => readFileSync(join(RACINE, f), "utf8")).join("\n");

  it("chaque image d'un document existe", () => {
    const cites = [...textes.matchAll(/!\[[^\]]*\]\(schemas\/([\w-]+\.svg)\)/g)].map((m) => m[1]);
    expect(cites.filter((n) => !svgs.includes(n))).toEqual([]);
  });
  it("chaque schéma est cité par un document", () => {
    expect(svgs.filter((n) => !textes.includes(`schemas/${n}`))).toEqual([]);
  });
  it("un schéma s'ouvre seul : les couleurs ont une valeur de repli", () => {
    for (const n of svgs) {
      const svg = readFileSync(join(dossier, n), "utf8");
      expect(svg.match(/var\(--sv-[\w-]+\)/g) ?? [], n).toEqual([]);
    }
  });
});
