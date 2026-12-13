import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { produire } from "../../scripts/transmission.mjs";

/**
 * LA RÉFÉRENCE DU DOSSIER DE TRANSMISSION NE PEUT PAS ÊTRE PÉRIMÉE.
 *
 * `docs/transmission/reference/` est écrite par `npm run transmission` depuis le
 * code (écrans, routes, actions, tables, variables, tâches). Un dossier remis à
 * une agence qui annonce un écran disparu, ou tait une table nouvelle, est pire
 * que pas de dossier : l'agence s'y fie. Ce test relit le code, régénère, et
 * refuse tout écart avec les fichiers du dépôt. Il se règle par la commande,
 * jamais à la main.
 */
const RACINE = path.resolve(__dirname, "../..");
const DIR = `${RACINE}/docs/transmission/reference`;
const sorties: Map<string, string> = produire();

describe("référence générée du dossier de transmission", () => {
  it("chaque fichier du dépôt est ce que le code produit aujourd'hui", () => {
    const perimes = [...sorties].filter(([nom, contenu]) => !fs.existsSync(`${DIR}/${nom}`) || fs.readFileSync(`${DIR}/${nom}`, "utf8") !== contenu).map(([nom]) => nom);
    expect(perimes, "lancer « npm run transmission » puis relire le diff").toEqual([]);
  });

  it("aucun fichier du dossier n'est resté sans générateur", () => {
    const orphelins = fs.readdirSync(DIR).filter((f) => !sorties.has(f));
    expect(orphelins).toEqual([]);
  });

  it("les six jeux de la couche 1 existent et ne sont pas vides", () => {
    for (const n of ["ecrans.md", "routes.md", "actions.md", "tables.md", "variables.md", "taches-planifiees.md"]) {
      expect(sorties.get(n)?.length ?? 0, n).toBeGreaterThan(500);
    }
  });

  it("chaque écran du dépôt est listé (une page ajoutée entre dans la référence)", () => {
    const pages: string[] = [];
    const marche = (d: string) => {
      for (const e of fs.readdirSync(d)) {
        const p = `${d}/${e}`;
        if (fs.statSync(p).isDirectory()) marche(p);
        else if (e === "page.tsx") pages.push(path.relative(RACINE, p).replace(/\\/g, "/"));
      }
    };
    marche(`${RACINE}/src/app`);
    const ecrans = sorties.get("ecrans.md")!;
    const absentes = pages.filter((p) => !/\/@|\/\(\./.test(p) && !ecrans.includes(`\`${p}\``));
    expect(absentes).toEqual([]);
  });

  it("chaque tâche de vercel.json est listée avec son horaire", () => {
    const crons: { path: string; schedule: string }[] = JSON.parse(fs.readFileSync(`${RACINE}/vercel.json`, "utf8")).crons;
    const t = sorties.get("taches-planifiees.md")!;
    for (const c of crons) expect(t, c.path).toContain(`\`${c.schedule}\``);
  });

  it("aucune VALEUR de variable, aucun secret, n'est écrit dans la référence", () => {
    const tout = [...sorties.values()].join("\n");
    const exemple = fs.readFileSync(`${RACINE}/.env.example`, "utf8").split(/\r?\n/);
    for (const l of exemple) {
      const m = /^([A-Z0-9_]+)=(.+)$/.exec(l);
      if (m) {
        expect(tout, `la valeur de ${m[1]}`).not.toContain(`${m[1]}=${m[2]}`);
      }
    }
    expect(tout).not.toMatch(/\beyJ[A-Za-z0-9_-]{20,}/); // jeton signé
    expect(tout).not.toMatch(/\bsk-[A-Za-z0-9_-]{16,}/); // clé d'API
    expect(tout).not.toMatch(/-----BEGIN [A-Z ]*PRIVATE KEY/);
  });
});
