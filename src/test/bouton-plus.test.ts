import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ACTIONS_DU_PLUS, GROUPES_DU_PLUS, actionsDuPlus } from "@/lib/actions-plus";

const lire = (f: string) => readFileSync(f, "utf8");

/**
 * LE BOUTON « + » (30 novembre 2026, planche « Annonce et bouton plus », 2.1 A et 2.2 A : un rond flottant bas à droite sur les racines, une feuille « Que voulez-vous faire ? » à groupes, les actions « retenu »).
 */
describe("le bouton « + »", () => {
  it("chaque action mène à une page qui existe, et appartient à un groupe de la feuille", () => {
    const groupes = new Set(GROUPES_DU_PLUS.map((g) => g.cle));
    for (const a of ACTIONS_DU_PLUS) {
      expect(groupes.has(a.groupe), `${a.cle} : groupe inconnu`).toBe(true);
      expect(existsSync(join("src/app", a.href, "page.tsx")), `${a.cle} : la page ${a.href} n'existe pas`).toBe(true);
    }
    expect(new Set(ACTIONS_DU_PLUS.map((a) => a.cle)).size, "deux actions portent la même clef").toBe(ACTIONS_DU_PLUS.length);
  });
  it("une action indisponible se tait : sans compte-titres complet, ni souscrire ni adjudication ; sans la place, pas d'annonce", () => {
    const toutes = actionsDuPlus({ titres: true, place: true }).map((a) => a.cle);
    expect(toutes).toEqual(expect.arrayContaining(["verser", "epargner", "prelever", "souscrire", "adjudication", "annonce", "conseiller"]));
    const sans = actionsDuPlus({ titres: false, place: false }).map((a) => a.cle);
    expect(sans).toEqual(["verser", "epargner", "prelever", "conseiller"]);
    expect(actionsDuPlus({ titres: true, place: false }).some((a) => a.cle === "annonce")).toBe(false);
  });
  it("aucun libellé d'urgence : c'est une porte, pas une incitation", () => {
    for (const a of ACTIONS_DU_PLUS) expect(`${a.libelle} ${a.indice}`, a.cle).not.toMatch(/vite|maintenant|dernière chance|ne ratez|profitez|!/i);
  });
  it("il ne paraît que sur une racine, pour un client connecté, hors desk ; la page lui fait de la place", () => {
    const m = lire("src/components/mobile/MobileShell.tsx");
    expect(m).toMatch(/\{!deskHost && signedIn && !desk && racine && <BoutonPlus attentes=\{attentes\} place=\{place\} titres=\{titres\} \/>\}/);
    const css = lire("src/components/mobile/BoutonPlus.module.css");
    expect(css).toMatch(/bottom: calc\(var\(--dock-h, 56px\) \+ 16px \+ env\(safe-area-inset-bottom, 0px\)\)/);
    expect(css, "le « + » doit disparaître quand la barre glisse hors de l'écran").toMatch(/html\[data-profondeur="page"\]\) \.fab/);
    expect(lire("src/components/BackToTop.module.css"), "« Haut de page » doit se poser au-dessus du « + »").toMatch(/html\[data-plus\]\) \.btn/);
    expect(lire("src/components/mobile/BoutonPlus.tsx")).toContain('document.documentElement.dataset.plus = "1"');
  });
  it("la feuille met « Ici, maintenant » en tête, puis les groupes, et chaque libellé passe par la traduction", () => {
    const c = lire("src/components/mobile/BoutonPlus.tsx");
    expect(c.indexOf('t("Ici, maintenant")')).toBeGreaterThan(0);
    expect(c.indexOf('t("Ici, maintenant")')).toBeLessThan(c.indexOf("GROUPES_DU_PLUS.map"));
    expect(c).toContain("t(a.libelle)");
    expect(c).toContain("t(a.indice)");
    expect(c).toContain("attentes.slice(0, 2)");
  });
  it("le gabarit lui donne ce qu'il faut : la place ouverte, le droit d'investir, les accords à signer comme attentes", () => {
    const l = lire("src/app/layout.tsx");
    expect(l).toContain("titres={Boolean(session && !deskUi && peutParticiper(session))}");
    expect(l).toContain("attentes={deskUi ? [] : [...attentes, ...attentesPlace]}");
  });
});

describe("le « + » est plus discret (30 novembre 2026, planche « Cinq retouches », 2A)", () => {
  it("44 px : la cible minimale de la maison, plus les 52 px d'avant ; « Haut de page » se pose 44 px + 12 px au-dessus", () => {
    const css = lire("src/components/mobile/BoutonPlus.module.css");
    expect(css).toMatch(/width: 44px;\s*height: 44px;/);
    expect(css).not.toMatch(/width: 52px/);
    expect(lire("src/components/BackToTop.module.css")).toMatch(/16px \+ 44px \+ 12px/);
  });
});
