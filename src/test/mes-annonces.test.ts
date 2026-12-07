import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../..");
const lire = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* 7 décembre 2026, planche « Mes annonces » : 1B deux onglets, 2A l'état et le restant, 3A retirer · renouveler · redéposer (jamais modifier en place), 4A « À traiter » en tête ; et les retouches du dépôt. */
describe("Mes annonces", () => {
  const page = lire("src/app/place/page.tsx");
  const mes = lire("src/app/place/MesAnnonces.tsx");
  const gestes = lire("src/app/place/GestesDeMonAnnonce.tsx");
  it("la Place a deux onglets, « Le marché » et « Mes annonces », et le marché ne montre plus mes annonces", () => {
    expect(page).toContain('href="/place?vue=mes"');
    expect(page).toContain('t("Le marché")');
    expect(page).toMatch(/liste\.filter\(\(a\) => !a\.mienne\)/);
  });
  it("« À traiter » vient avant la liste, et accepte ou refuse sur place, sans nom", () => {
    expect(mes.indexOf('t("À traiter")')).toBeLessThan(mes.indexOf('aria-label={t("Mes annonces")}'));
    expect(mes).toContain("<form action={accepterAction}>");
    expect(mes).toContain("<form action={refuserAction}>");
    expect(mes).not.toMatch(/porteur|vendeur|acheteur/);
  });
  it("l'annonceur retire (avec confirmation), renouvelle, redépose : aucune modification en place", () => {
    expect(gestes).toContain("<form action={retirerMonAnnonceAction}");
    expect(gestes).toContain("<form action={renouvelerMonAnnonceAction}>");
    expect(gestes).toContain("/place/deposer?depuis=");
    expect(gestes).toMatch(/setConfirme\(true\)/);
    expect(gestes + mes).not.toMatch(/Modifier le prix|modifierMonAnnonce/);
  });
  it("le motif du retrait de la maison se lit sur la ligne", () => {
    expect(mes).toMatch(/retrait\?\.par === "maison" && a\.retrait\.motif/);
  });
  it("une annonce d'achat se lit en maturité et en montant, sans nombre de titres ni valeur du titre", () => {
    const fiche = lire("src/app/place/[id]/page.tsx");
    expect(fiche).toContain('a.sens === "achete" ? t("Maturité") : t("Échéance")');
    expect(fiche).toMatch(/a\.sens === "vend" && <div><dt>\{t\("Valeur nominale"\)/);
    expect(lire("src/lib/place-donnees.ts")).toContain('x.sens === "achete" ? "maturité"');
  });
});

describe("le dépôt, retouches du 7 décembre 2026", () => {
  const relire = lire("src/app/place/deposer/relire/RelireUneAnnonce.tsx");
  it("plus d'obligation d'arrangeur : ni case, ni champ, ni refus côté serveur", () => {
    expect(relire).not.toMatch(/arrangeur|arrange l'échange/);
    expect(lire("src/app/place/actions.ts")).not.toContain("arrangeur");
  });
  it("« Modifier » est un bouton à côté de « Déposer l'annonce », et non un lien souligné", () => {
    expect(relire).toMatch(/<Link className="btn" href="\/place\/deposer">\s*\{t\("Modifier"\)\}/);
    expect(relire.indexOf('t("Modifier")')).toBeLessThan(relire.indexOf('t("Déposer l\'annonce")'));
    expect(relire).not.toContain("styles.lien");
  });
  it("le rendement est une tuile à part, le chiffre dominant, à la saisie et à la relecture", () => {
    expect(lire("src/components/RendementDeLAnnonce.module.css")).toMatch(/\.chiffre \{[^}]*font-size: var\(--t-8\)/);
    expect(relire).toContain("<RendementDeLAnnonce");
    expect(lire("src/app/place/deposer/FormulaireDAnnonce.tsx")).toContain("<RendementDeLAnnonce");
  });
  it("le graphique des flux a ses axes : montants à gauche, dates dessous, et une phrase de lecture", () => {
    const f = lire("src/components/FluxDeLAnnonce.tsx");
    expect(f).toMatch(/styles\.axeY\b/);
    expect(f).toMatch(/styles\.axeX\b/);
    expect(f).toMatch(/styles\.lecture\b/);
    expect(f).toContain("court(haut / 2)");
  });
});
