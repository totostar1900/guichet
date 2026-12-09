import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIRST_COURSE } from "@/data/lessons";

const lire = (f: string) => readFileSync(f, "utf8");

/**
 * LE « i » RASSEMBLE LES PREMIÈRES INFORMATIONS DE FORMATION, LA PÉRIODE RÉPOND (30 novembre 2026, planche « Le i et la période » : 1B + C, 2A, bandeau B1, 3A, arrêt après la première ouverture, pistes P1 P2 P5).
 */
describe("le « i » des instruments : lire une carte, les trois rubriques, aller plus loin", () => {
  const f = lire("src/components/EnBrefInstruments.tsx");
  it("dit dans l'ordre : le tableau, la carte à lire, les trois rubriques, le texte de l'onglet, puis « Aller plus loin »", () => {
    const ordre = ["<LireUneCarteDeLOnglet onglet={onglet} />", "<TroisRubriques onglet={onglet} />", "<CorpsDeBrief brief={BRIEF[onglet]} />", "<AllerPlusLoin />"].map((x) => f.indexOf(x));
    expect(ordre.every((i) => i > 0), "une section manque").toBe(true);
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
    expect(f.indexOf('role="table"')).toBeLessThan(ordre[0]);
  });
  it("chaque onglet a SA carte annotée : les trois pages n'ont pas la même carte", () => {
    expect(f).toMatch(/ANATOMIE: Record<Instrument, \(\) => React\.ReactElement> = \{ titres: AnatomieDeCarte, fonds: AnatomieDeFonds, adjudications: AnatomieDAdjudication \}/);
  });
  it("« Aller plus loin » compte trois portes au plus, et chacune mène à une page qui existe", () => {
    const portes = [...f.matchAll(/\["(\/info\/[a-z-]+)", "/g)].map((m) => m[1]);
    expect(portes).toEqual(["/info/investir", "/info/lire-une-ota", "/info/glossaire"]);
    expect(existsSync("src/app/info/investir/page.tsx")).toBe(true);
    expect(existsSync("src/app/info/glossaire/page.tsx")).toBe(true);
    expect(FIRST_COURSE[0].key, "le premier éclairage du parcours « Lire une ligne »").toBe("lire-une-ota");
  });
  it("le bandeau « Nouveau sur Investir ? » a quitté Investir : le « i » le remplace", () => {
    expect(lire("src/components/market/OngletsMarche.tsx")).not.toMatch(/<BandeauComprendre \/>/);
    expect(lire("src/app/Console.tsx")).toMatch(/<BandeauComprendre \/>/);
  });
});

describe("le « i » appelle jusqu'à sa première ouverture, la bulle des statuts avant lui", () => {
  const f = lire("src/components/EnBrefInstruments.tsx");
  const css = lire("src/components/EnBrefInstruments.module.css");
  it("l'anneau pulse deux fois à l'arrivée, puis toutes les 15 s, 4,5 s après la bulle des statuts", () => {
    expect(css).toMatch(/\.appelle::before \{[^}]*animation: appel-du-i 1\.6s ease-out 4\.5s 2, appel-du-i-rare 15s ease-out 12s infinite;/);
  });
  it("s'arrête dès que cet onglet a été ouvert, d'où qu'on l'ait ouvert, et le retient dans l'appareil", () => {
    expect(f).toMatch(/className=\{`\$\{className \?\? ""\} \$\{ouvert \? "" : styles\.appelle\}`\.trim\(\)\}/);
    expect(f).toMatch(/marquerOuvert\(ouvrirSur \?\? page\);/);
    expect(f).toMatch(/window\.localStorage\.setItem\(clefDeLOuverture\(p\), "1"\)/);
  });
  it("sous « réduire les animations », aucun mouvement : un point doré seul, sans toucher au filet de la barre (le ::after)", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{[^@]*\.appelle::before \{\s*animation: none;/);
    expect(css).not.toMatch(/\.appelle::after/);
  });
  it("la bulle des statuts respire tant qu'un statut n'est pas vu : 2,6 s toutes les 8 s", () => {
    expect(lire("src/components/statuts/Statuts.module.css")).toMatch(/animation: bulle-respire 8s ease-in-out infinite;/);
  });
});

describe("le « i » sur la fiche d'une ligne (P1) et sur la Place (P2)", () => {
  it("la fiche en a un, dans la barre, ouvert sur la famille de la ligne : la même feuille", () => {
    expect(lire("src/app/offres/[id]/FicheHead.tsx")).toMatch(/\{enClair && <IDeLaFiche onglet=\{enClair\.onglet\} \/>\}/);
    expect(lire("src/components/IDeLaFiche.tsx")).toMatch(/<EnBrefInstruments page=\{onglet\} ouvrirSur=\{onglet\}/);
  });
  it("la Place en a un, dans la barre de la seule page /place", () => {
    expect(lire("src/components/mobile/BarreDuHaut.tsx")).toMatch(/\{chemin === "\/place" && <EnBrefPlace className=/);
  });
  it("son texte ne dit jamais « commission » ni qui perçoit les frais : une seule ligne « Frais », et il est à faire relire par le juriste", () => {
    const p = lire("src/components/EnBrefPlace.tsx");
    expect(p).not.toMatch(/commission|perçoit|rétrocession/i);
    expect(p).toMatch(/À FAIRE RELIRE PAR LE JURISTE/);
    expect(p).toMatch(/Il existe un risque de perte en capital\./);
  });
});

describe("la période répond : les cases qui changent s'éclairent, les lignes glissent, une pastille le dit", () => {
  const a = lire("src/components/AnimerLaPeriode.tsx");
  it("compare les positions et les textes d'avant et d'après, quand le DOM s'est calmé", () => {
    expect(a).toMatch(/calme = window\.setTimeout\(\(\) => comparer\(avant\), 80\);/);
    expect(a).toMatch(/n\.animate\(\[\{ transform: `translateY\(\$\{dy\}px\)` \}, \{ transform: "none" \}\], \{ duration: 450/);
    expect(a).toMatch(/v\.classList\.add\("periode-change"\);/);
  });
  it("sous « réduire les animations », rien ne bouge ; la pastille, elle, reste et s'éteint seule en 2,2 s", () => {
    expect(a).toMatch(/if \(moinsDeMouvement\(\)\) return;/);
    expect(a).toMatch(/window\.setTimeout\(\(\) => setPastille\(null\), 2200\)/);
    expect(lire("src/components/AnimerLaPeriode.module.css")).toMatch(/\.pastille \{[^}]*pointer-events: none;/);
    expect(lire("src/app/globals.css")).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.periode-change \{\s*animation: none;/);
  });
  it("la pastille est annoncée aux lecteurs d'écran", () => {
    expect(a).toMatch(/<p key=\{pastille\.cle\} className=\{styles\.pastille\} role="status">/);
  });
  it("Titres et Fonds signalent le choix AVANT de poser la période, et déclarent leurs lignes et leurs cases", () => {
    const titres = lire("src/components/OfferBrowser.tsx");
    const fonds = lire("src/app/fonds/FundsBrowser.tsx");
    expect(titres.indexOf("signalerUnChangementDePeriode(p ?")).toBeLessThan(titres.indexOf("update({ periode: v === PERIODE_DE_LA_LISTE_PAR_DEFAUT"));
    expect(fonds.indexOf("signalerUnChangementDePeriode(noms[")).toBeLessThan(fonds.indexOf("update({ periode: v === FENETRE_PAR_DEFAUT ? undefined : v, perf: undefined });\n            }}"));
    expect(titres).toMatch(/<tr data-flip=\{o\.id\} className=/);
    expect(titres).toMatch(/<td className=\{`\$\{styles\.r\} num`\} data-variation>/);
    expect(lire("src/components/OfferCard.tsx")).toMatch(/<span data-variation className=\{`\$\{styles\.variation\}/);
    expect(fonds).toMatch(/<tr data-flip=\{r\.id\}>/);
    expect(lire("src/app/fonds/FundCard.tsx")).toMatch(/<div title=\{depuisQuand\(r, fenetre\)\} data-variation>/);
  });
});

describe("la rangée de Fonds est celle de Titres", () => {
  it("espace de 8 px et retour à la ligne : la période descend, le champ ne devient plus « Recherc »", () => {
    expect(lire("src/app/fonds/page.module.css")).toMatch(/\.barre \{[^}]*gap: 8px;[^}]*flex-wrap: wrap;/);
    expect(lire("src/components/OfferBrowser.module.css")).toMatch(/\.toolbar \{[^}]*gap: 8px;[^}]*flex-wrap: wrap;/);
  });
});
