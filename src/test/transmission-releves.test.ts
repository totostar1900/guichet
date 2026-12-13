import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * LES RELEVÉS DU DOSSIER DE TRANSMISSION (calculs, desk, dette, données,
 * journal des décisions) GARDENT LEUR FORME.
 *
 * Écrits à la main (couches 2 et 4), ils ne se régénèrent pas : ce test garde
 * ce qui permet à un repreneur de s'y fier. Chaque fiche a un identifiant
 * unique, une ligne de certitude d'une étiquette connue et au moins un fichier
 * cité comme preuve ; aucun secret, aucune adresse e-mail, aucun chiffre de ce
 * que la maison perçoit de tiers (règle de la maison) n'y entre.
 */
const RACINE = path.resolve(__dirname, "../../docs/transmission");
const lire = (f: string) => fs.readFileSync(`${RACINE}/${f}`, "utf8");
const CERTITUDES = "IMPLÉMENTÉ|PARTIEL|SIMULÉ|HYPOTHÈSE|INCONNU";
const REPO = path.resolve(__dirname, "../..");
/** Une preuve est un fichier ou un dossier du dépôt qui existe (la ligne : `chemin:ligne` est tolérée). */
const preuveExiste = (corps: string) =>
  corps
    .split("\n")
    .filter((l) => /^(- )?\**Preuve/.test(l))
    .flatMap((l) => [...l.matchAll(/`([^`\s]+)`/g)].map((m) => m[1].replace(/:[\d,\-–]+$/, "")))
    .some((c) => !c.includes("*") && fs.existsSync(path.join(REPO, c)));

type Releve = { fichier: string; fiche: RegExp; certitude: RegExp };
const RELEVES: Releve[] = [
  { fichier: "existant/calculs.md", fiche: /^### (K-\d+)\b/, certitude: new RegExp(`^(- )?Certitude : \\[(${CERTITUDES})\\]`, "m") },
  { fichier: "existant/desk-A-L.md", fiche: /^## (DK-\d+)\b/, certitude: new RegExp(`^(- )?Certitude : \\[(${CERTITUDES})\\]`, "m") },
  { fichier: "existant/desk-M-Z.md", fiche: /^## (DM-\d+)\b/, certitude: new RegExp(`^(- )?Certitude : \\[(${CERTITUDES})\\]`, "m") },
  { fichier: "existant/dette.md", fiche: /^## (D-\d+)\b/, certitude: new RegExp(`^(- )?Certitude : \\[(${CERTITUDES})\\]`, "m") },
  { fichier: "decisions/journal.md", fiche: /^### (DEC-\d+)\b/, certitude: new RegExp(`^(- )?Certitude : \\[(DÉCIDÉ|PARTIEL|ENVISAGÉ|REVENU SUR|INCONNU)\\]`, "m") },
];
const TOUS = [...RELEVES.map((r) => r.fichier), "existant/donnees.md"];

const fiches = (r: Releve) =>
  lire(r.fichier)
    .split(/\n(?=#{2,3} )/)
    .map((b) => ({ b, m: r.fiche.exec(b) }))
    .filter((x) => x.m)
    .map((x) => ({ id: x.m![1], corps: x.b }));

describe("relevés du dossier de transmission", () => {
  for (const r of RELEVES) {
    describe(r.fichier, () => {
      const f = fiches(r);
      it("a des fiches, aux identifiants uniques", () => {
        expect(f.length).toBeGreaterThan(30);
        expect(new Set(f.map((x) => x.id)).size).toBe(f.length);
      });
      it("chaque fiche porte une certitude connue et cite un fichier qui existe", () => {
        expect(f.filter((x) => !r.certitude.test(x.corps)).map((x) => x.id)).toEqual([]);
        expect(f.filter((x) => !preuveExiste(x.corps)).map((x) => x.id)).toEqual([]);
      });
    });
  }

  it("le journal des décisions a ses sections de clôture", () => {
    const t = lire("decisions/journal.md");
    expect(t).toMatch(/^## .*[Cc]hronologie/m);
    expect(t).toMatch(/^## .*renvers/im);
    expect(t).toMatch(/^## .*ouvert/im);
    expect(t).toMatch(/^## .*pas relev/im);
  });

  it("le relevé des données dit ce qui est simulé et ce qui n'est pas relevé", () => {
    const t = lire("existant/donnees.md");
    expect(t).toMatch(/^## .*simul/im);
    expect(t).toMatch(/^## .*pas relev/im);
    expect(t).toMatch(/\[(RÉEL|SIMULÉ|DÉMO)\]/);
  });

  it("aucun secret, aucune adresse e-mail dans les relevés", () => {
    for (const f of TOUS) {
      const t = lire(f);
      expect(t, f).not.toMatch(/\beyJ[A-Za-z0-9_-]{20,}/);
      expect(t, f).not.toMatch(/\bsk-[A-Za-z0-9_-]{16,}/);
      expect(t, f).not.toMatch(/\bsb_(secret|publishable)_[A-Za-z0-9_-]{8,}/);
      expect(t, f).not.toMatch(/[A-Za-z0-9._-]+@[A-Za-z0-9-]+\.[a-z]{2,}/);
    }
  });

  it("ce que la maison perçoit de tiers n'est jamais chiffré dans les relevés", () => {
    for (const f of TOUS) {
      for (const l of lire(f).split("\n")) {
        if (/r[ée]trocession|commissionnement|part des droits|trailer/i.test(l)) {
          expect(l, `${f} : ${l.slice(0, 80)}`).not.toMatch(/\d+([.,]\d+)?\s?%/);
        }
      }
    }
  });
});
