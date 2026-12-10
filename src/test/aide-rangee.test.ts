import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { AIDE } from "@/data/docs/aide";
import { aideRows } from "@/lib/guide-index";
import { GROUPES_DE_L_AIDE, RENVOIS, VOIR_AUSSI, jourDuCameroun } from "@/lib/guide-index-shared";
import { AIDE_PAGES } from "@/lib/nav-groups";
import { estPublic } from "@/lib/porte";
import { ACTOR_LABEL, type ActorKind } from "@/components/Illustrations";

const ROOT = path.join(__dirname, "../..");
const lire = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const rows = aideRows("fr");

/**
 * L'AIDE RANGÉE (9 décembre 2026, planche « Aide » : 1C, 2A, 3A, 4A).
 *
 * L'audit avait trouvé quatorze tuiles de deux logiques mêlées, dix rubriques à plat, des questions qui se répondent et deux familles d'icônes pour les mêmes
 * acteurs. Ce qu'on garde ici : chaque chapitre est dans UN groupe, chaque question fondue dans une autre laisse son adresse, chaque voisine existe, et un
 * acteur n'a plus qu'un dessin.
 */
describe("l'index de l'Aide : deux groupes, une rangée par chapitre", () => {
  it("range chacun des chapitres dans un groupe, et un seul", () => {
    const ids = GROUPES_DE_L_AIDE.flatMap((g) => g.ids);
    expect([...ids].sort(), "un chapitre est sans groupe, ou dans deux").toEqual(AIDE.chapters.map((c) => c.id).sort());
    expect(GROUPES_DE_L_AIDE.map((g) => g.titre)).toEqual(["Une inquiétude", "Utiliser Guichet"]);
  });

  it("garde « Ce que Guichet fait pour vous » comme chapitre à part (refus du client de le fondre)", () => {
    expect(GROUPES_DE_L_AIDE[0].ids, "le chapitre a été fondu dans « Est-ce sûr ? »").toContain("guichet");
  });

  it("donne une icône propre à chacun, et plus un « ! » répété", () => {
    const src = lire("src/app/info/aide/icones.tsx");
    for (const c of AIDE.chapters) expect(src, `le chapitre « ${c.id} » n'a pas d'icône`).toMatch(new RegExp(`"?${c.id}"?: `));
    const aide = lire("src/app/info/aide/AideBrowser.tsx");
    expect(aide, "l'index redessine un « ! » par chapitre").not.toContain("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16h.01");
    expect(aide).toContain("GROUPES_DE_L_AIDE.map");
  });
});

describe("les questions fondues dans une autre laissent leur adresse", () => {
  it("ne laisse aucune question absorbée dans la liste, et mène chacune à une question qui existe", () => {
    for (const [ancien, cible] of Object.entries(RENVOIS)) {
      expect(rows.find((r) => r.slug === ancien), `« ${ancien} » existe encore : le renvoi est mort`).toBeUndefined();
      const r = rows.find((x) => x.slug === cible.slug);
      expect(r, `« ${ancien} » mène à « ${cible.slug} », qui n'existe pas`).toBeDefined();
      expect(r?.chapter, `« ${cible.slug} » n'est pas dans le chapitre « ${cible.chapter} »`).toBe(cible.chapter);
    }
    expect(Object.keys(RENVOIS), "non-vacuité").toHaveLength(10);
  });

  it("lit ces renvois dans l'index et dans la page d'un chapitre", () => {
    expect(lire("src/app/info/aide/AideBrowser.tsx")).toMatch(/else if \(RENVOIS\[slug\]\)/);
    expect(lire("src/app/info/aide/ChapitreBrowser.tsx")).toMatch(/const renvoi = RENVOIS\[slug\];/);
  });

  it("n'a plus les doublons relevés, et garde la question qui les absorbe", () => {
    const qs = rows.map((r) => r.q);
    for (const absente of ["Qu'est-ce que la Place de marché ?", "Comment faire une réclamation ?", "Qui me répond ?", "Combien cela coûte-t-il ?", "Que montrent les graphiques d'un fonds ?", "Puis-je comparer sur une même période ?", "Que montrent les graphiques du comparateur ?"]) {
      expect(qs, `« ${absente} » est revenue`).not.toContain(absente);
    }
    for (const gardee of ["Qu'est-ce que la Place ?", "Comment réclamer ?", "Comment poser une question ?", "Que vais-je payer, au total ?", "Que montrent les graphiques ?"]) {
      expect(qs, `« ${gardee} » a disparu`).toContain(gardee);
    }
  });

  it("ne perd rien de ce que disaient les questions fondues", () => {
    const a = (slug: string) => rows.find((r) => r.slug === slug)?.a ?? "";
    expect(a("comment-reclamer"), "la référence concernée a disparu").toContain("avec la référence concernée");
    expect(a("comment-poser-une-question"), "« Qui me répond ? » a disparu").toContain("français ou en anglais");
    expect(a("que-vais-je-payer-au-total"), "la ligne du contrat de la Place a disparu").toContain("Sur la Place de marché");
    const g = a("que-montrent-les-graphiques");
    for (const mot of ["Cinq lectures des mêmes VL", "Pour comparer sur une même période", "Dans le comparateur"]) expect(g, `« ${mot} » a disparu`).toContain(mot);
  });
});

describe("les questions voisines se renvoient l'une à l'autre", () => {
  it("n'en cite que d'existantes, et chacune cite l'autre", () => {
    for (const [slug, voisines] of Object.entries(VOIR_AUSSI)) {
      expect(rows.find((r) => r.slug === slug), `« ${slug} » n'existe pas`).toBeDefined();
      for (const v of voisines) {
        expect(rows.find((r) => r.slug === v), `« ${slug} » renvoie à « ${v} », qui n'existe pas`).toBeDefined();
        expect(VOIR_AUSSI[v], `le renvoi de « ${slug} » vers « ${v} » ne revient pas`).toContain(slug);
      }
    }
    expect(Object.keys(VOIR_AUSSI), "non-vacuité").toHaveLength(14);
  });

  it("rend le « Voir aussi » sous la réponse", () => {
    const r = rows.find((x) => x.slug === "ou-envoyer-l-argent");
    expect(r?.voir?.map((v) => v.slug).sort()).toEqual(["comment-les-titres-et-l-argent-changent-ils-de-main", "ou-va-mon-argent-et-qui-peut-y-toucher"]);
    expect(lire("src/app/info/aide/ChapitreBrowser.tsx")).toContain('t("Voir aussi :")');
  });
});

describe("le siège « Aide » : une seule page, les sous-pages ne sont pas listées à part", () => {
  it("range les rubriques sous deux titres, après les questions", () => {
    const page = lire("src/app/aide/page.tsx");
    for (const titre of ["Apprendre", "Le cadre"]) expect(page, `le groupe « ${titre} » a disparu`).toMatch(new RegExp("<h2>\\{" + "t\\(\"" + titre + "\"\\)\\}</h2>"));
  });

  it("ne liste plus à part les deux pages que le parcours absorbe", () => {
    const sous = AIDE_PAGES.filter((p) => p.sousDe === "parcours").map((p) => p.key);
    expect(sous.sort(), "les éclairages et « Comprendre l'investissement » ne sont plus sous le parcours").toEqual(["eclairages", "investir"]);
    expect(lire("src/app/aide/page.tsx"), "le siège ne lit plus `sousDe`").toContain("!x!.sousDe");
  });
});

describe("un acteur n'a plus qu'un dessin : le trait", () => {
  it("dessine chacun des dix acteurs par `traitsDe`, plus par une illustration pleine", () => {
    const src = lire("src/components/Illustrations.tsx");
    expect(src).toContain("traitsDe(kind)");
    expect(src, "les illustrations pleines sont revenues").not.toMatch(/<circle cx="60" cy="20" r="13"/);
    for (const k of Object.keys(ACTOR_LABEL) as ActorKind[]) {
      const traits = lire("src/components/parcours/IconesActeurs.tsx");
      const nom = k === "guichet" ? "societe_bourse" : k === "client" ? "vous" : k;
      expect(traits, `l'acteur « ${k} » n'a pas de dessin au trait`).toMatch(new RegExp(`\\b${nom}: \\(`));
    }
  });
});

describe("l'aide est UNE page, à l'adresse du siège, ouverte à tous (9 décembre 2026, planche « Aide fusionnée »)", () => {
  const tout = (dir: string): string[] => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tout(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

  it("laisse entrer le visiteur sur « /aide » comme sur chaque chapitre", () => {
    expect(estPublic("/aide"), "« /aide » est derrière la porte").toBe(true);
    expect(estPublic("/info/aide/est-ce-sur"), "un chapitre est derrière la porte").toBe(true);
    expect(lire("src/app/robots.ts"), "robots.txt n'autorise pas « /aide »").toContain('"/aide$"');
  });

  it("renvoie l'ancienne adresse de l'index vers la nouvelle, pour de bon", () => {
    expect(lire("next.config.ts")).toMatch(/source: "\/info\/aide", destination: "\/aide", permanent: true/);
    expect(fs.existsSync(path.join(ROOT, "src/app/info/aide/page.tsx")), "une page est revenue à l'ancienne adresse : elle masquerait la redirection").toBe(false);
  });

  it("ne garde plus aucun lien vers l'ancien index, ni sa ligne dans le siège", () => {
    const reste = tout("src").filter((f) => /\.(tsx?|css)$/.test(f) && !f.startsWith("src/test/") && !f.endsWith("info/aide/page.tsx")).filter((f) => /href[=:]\s*[{"`]*"?\/info\/aide["`}]/.test(lire(f)) || /href: "\/info\/aide"/.test(lire(f)));
    expect(reste, "un lien mène encore à l'ancien index").toEqual([]);
    expect(AIDE_PAGES.map((p) => p.href), "le siège liste encore l'index qu'il est devenu").not.toContain("/info/aide");
  });

  it("n'offre plus « Revoir » à personne", () => {
    expect(lire("src/components/menu/Pieces.tsx"), "le menu des rejouables est revenu").not.toContain("MenuRejouables");
    expect(lire("src/app/aide/page.tsx"), "« Revoir » est revenu sur la page").not.toMatch(/Revoir|MenuRejouables|Trente secondes/);
  });

  it("montre « Ce que Guichet ne fera jamais » au visiteur, et « Nous contacter » au seul client connecté", () => {
    const page = lire("src/app/aide/page.tsx");
    expect(page).toMatch(/<section className=\{aide\.groupe\}>\s*<PreventionFraude ligne \/>/);
    expect(page, "« Nous contacter » est offert hors session").toMatch(/session \? rubriques\(\["contact"\]\)/);
  });
});

describe("la page d'aide : mêmes rangées partout, et le jour des cinq questions est celui du Cameroun (9 décembre 2026)", () => {
  it("change de jour à minuit à Douala, pas à minuit UTC", () => {
    expect(jourDuCameroun(new Date("2026-12-09T22:59:00Z")), "avant minuit local").toBe("2026-12-09");
    expect(jourDuCameroun(new Date("2026-12-09T23:01:00Z")), "après minuit local").toBe("2026-12-10");
    expect(lire("src/app/aide/page.tsx")).toContain("cinqDuJour(rows, jourDuCameroun())");
  });

  it("neutralise le retrait que la classe du document donne aux listes de la page", () => {
    expect(lire("src/app/info/aide/aide.module.css")).toMatch(/\.groupe ul\[class\] \{[^}]*padding-left: 0;/);
  });
});

describe("ce que l'aide dit vrai, du ton aux partenaires (9 décembre 2026, planche « Aide, le ton »)", () => {
  const a = (slug: string) => rows.find((r) => r.slug === slug)?.a ?? "";
  const source = () => lire("src/data/docs/aide.ts");

  it("développe les principaux risques : liquidité, marché, taux, crédit, règlement, fiscalité, chacun avec la question qui le détaille", () => {
    const v = a("quels-sont-les-principaux-risques");
    for (const mot of ["Liquidité :", "Marché :", "Taux :", "Crédit (ou émetteur) :", "Règlement et calendrier :", "Fiscalité :", "risque de perte en capital"]) expect(v, `« ${mot} » a disparu de la vue d'ensemble`).toContain(mot);
    expect(VOIR_AUSSI["quels-sont-les-principaux-risques"], "la vue d'ensemble ne renvoie plus aux questions qui détaillent").toEqual(expect.arrayContaining(["que-se-passe-t-il-si-un-emetteur-ne-paie-pas", "et-si-je-veux-recuperer-mon-argent", "pourquoi-le-prix-d-un-titre-change-t-il", "pourquoi-un-taux-monte-t-il-et-que-change-t-il-pour-moi"]));
    expect(a("et-si-je-veux-recuperer-mon-argent"), "la liquidité n'est plus développée là où on récupère son argent").toContain("risque de liquidité");
    expect(a("que-se-passe-t-il-si-un-emetteur-ne-paie-pas"), "le crédit n'est plus nommé").toContain("risque de crédit");
  });

  it("répond à « Puis-je perdre de l'argent ? » en trois repères, la mention en toutes lettres", () => {
    const p = a("puis-je-perdre-de-l-argent");
    expect(p).toMatch(/^En bref : il existe un risque de perte en capital\.\nCe que vous pouvez faire : [^\n]+\nCe qui peut arriver : /);
    expect(p).toContain("ne préjugent pas des performances futures");
  });

  it("dit que les agréments des sociétés sont listés sur le site de la COSUMAF, là où l'on vérifie", () => {
    for (const slug of ["qui-est-derriere-guichet", "comment-savoir-que-ce-n-est-pas-une-arnaque", "comment-verifier-l-agrement"]) expect(a(slug), `« ${slug} » ne cite plus la liste de la COSUMAF`).toContain("Les agréments des sociétés sont listés sur le site de la COSUMAF");
  });

  it("ne dit plus que Guichet ne débite jamais : un prélèvement que le client a autorisé existe", () => {
    for (const f of ["src/data/docs/aide.ts", "src/data/lessons-parcours.ts", "src/i18n/en-parcours.ts"]) expect(lire(f), `« ne débite jamais » est revenu dans ${f}`).not.toMatch(/ne débite jamais|never debits|It never debits/);
    expect(a("puis-je-etre-debite-sans-l-avoir-accepte"), "le mandat de prélèvement n'est plus dit").toMatch(/mandat de prélèvement[^]*révoquer/);
    expect(a("ou-va-mon-argent-et-qui-peut-y-toucher")).toContain("un prélèvement n'a lieu que si vous avez signé un mandat");
  });

  it("la page /aide n'a plus de Guide flottant : il se chevauchait avec les autres pastilles (9 décembre 2026) ; les chapitres le gardent", () => {
    expect(lire("src/app/aide/page.tsx")).not.toMatch(/GuideBar/);
    expect(lire("src/app/info/aide/[chapitre]/page.tsx")).toMatch(/GuideBar/);
  });
  it("les retouches du 9 décembre : plus de phrase « Une question ? … un sujet », plus de gain annoncé, « Voir aussi » seulement vers une autre page", () => {
    expect(lire("src/app/info/aide/AideBrowser.tsx")).not.toMatch(/choisissez un sujet/);
    expect(rows.some((r) => /promis un gain|promettre de gain|gain d'avance/i.test(`${r.q} ${r.a}`)), "un gain annoncé est revenu dans l'aide").toBe(false);
    expect(RENVOIS["quelqu-un-m-a-promis-un-gain-que-faire"]).toEqual({ chapter: "est-ce-sur", slug: "comment-savoir-que-ce-n-est-pas-une-arnaque" });
    expect(rows.some((r) => r.slug === RENVOIS["quelqu-un-m-a-promis-un-gain-que-faire"].slug)).toBe(true);
    const c = lire("src/app/info/aide/ChapitreBrowser.tsx");
    expect(c, "« Voir aussi » propose encore la page où l'on est").toMatch(/filter\(\(v\) => v\.chapter !== chapitre\)/);
    expect(c).not.toMatch(/r\.voir\.map/);
  });
  it("dit « risque de perte en capital » partout, jamais « capital non garanti » (9 décembre 2026), et l'ancienne adresse de la question mène à la nouvelle", () => {
    const vieux = /capital non garanti|capital (investi )?n'est pas garanti|capital is not guaranteed|guaranteed capital|capital invested is not guaranteed/i;
    const fautifs: string[] = [];
    const marche = (d: string) => {
      for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
        const p = `${d}/${e.name}`;
        if (e.isDirectory()) { if (p !== "src/test") marche(p); }
        else if (/\.(ts|tsx)$/.test(e.name) && vieux.test(lire(p))) fautifs.push(p);
      }
    };
    marche("src");
    expect(fautifs, "l'ancienne formule est revenue").toEqual([]);
    expect(RENVOIS["que-veut-dire-capital-non-garanti"]).toEqual({ chapter: "est-ce-risque", slug: "que-veut-dire-risque-de-perte-en-capital" });
    expect(rows.some((r) => r.slug === "que-veut-dire-risque-de-perte-en-capital")).toBe(true);
  });
  it("ne dit plus que Guichet est le service ou la plateforme de Purpose Capital : il s'entoure de partenaires, dont elle, partout (aide, mentions, à propos, fonctionnement)", () => {
    for (const f of ["src/data/docs/aide.ts", "src/data/docs/fonctionnement.ts", "src/data/legal.ts", "src/data/services-risques.ts", "src/app/a-propos/page.tsx", "src/i18n/en-pages.ts"]) {
      expect(lire(f), `${f} : Guichet est redit « service », « comptoir » ou « plateforme » de Purpose Capital`).not.toMatch(/service en ligne de Purpose|son service en ligne|comptoir en ligne de Purpose|nom de la plateforme par laquelle|Purpose Capital's online counter|online service of Purpose|is its online service|online counter of Purpose/);
    }
    expect(a("qui-est-derriere-guichet")).toContain("s'entoure de partenaires pour servir au mieux ses clients, dont Purpose Capital");
    expect(source()).toContain("surrounds itself with partners to serve its clients as well as possible, including Purpose Capital");
  });
});

describe("une réponse en blocs à titre (9 décembre 2026, planche « Réponses de l'aide », option B, les 74 réponses, intitulés inchangés)", () => {
  it("découpe les réponses à intitulés et laisse les autres intactes", async () => {
    const { enBlocs, INTITULES } = await import("@/lib/aide-blocs");
    const r = enBlocs(rows.find((x) => x.slug === "quels-sont-les-principaux-risques")!.a);
    expect(r.filter((b) => b.titre).map((b) => b.titre)).toEqual(["Liquidité", "Marché", "Taux", "Crédit (ou émetteur)", "Règlement et calendrier", "Fiscalité"]);
    expect(r[0].titre, "l'introduction reste un bloc sans titre, en tête").toBeUndefined();
    expect(enBlocs(rows.find((x) => x.slug === "puis-je-perdre-de-l-argent")!.a).map((b) => b.titre)).toEqual(["En bref", "Ce que vous pouvez faire", "Ce qui peut arriver"]);
    expect(enBlocs("Deux gestes : accepter ou proposer.").every((b) => !b.titre), "une phrase à deux-points n'est pas un titre").toBe(true);
    expect(enBlocs("C'est le risque de liquidité : vendre prend du temps.\n\nSuite.")).toHaveLength(2);
    expect(INTITULES.length).toBe(9);
    // aucun mot n'est perdu : les blocs rendent le texte
    for (const x of rows) {
      const rendu = enBlocs(x.a).map((b) => `${b.titre ?? ""} ${b.texte}`).join(" ").replace(/\s+/g, " ").replace(/ :/g, ":").trim();
      expect(rendu.replace(/[\s:\u00a0]/g, ""), `« ${x.q} » a perdu du texte`).toBe(x.a.replace(/[\s:\u00a0]/g, ""));
    }
  });
  it("les trois pages qui lisent une réponse la rendent en blocs", () => {
    for (const f of ["src/app/info/aide/ChapitreBrowser.tsx", "src/app/aide/QuestionsDuJour.tsx", "src/app/info/comprendre/page.tsx"]) expect(lire(f), f).toMatch(/<ReponseEnBlocs texte=/);
    expect(lire("src/components/ReponseEnBlocs.tsx"), "le texte sous un titre ne commence plus par une capitale").toMatch(/b\.texte\.charAt\(0\)\.toUpperCase\(\)/);
    const css = lire("src/components/ReponseEnBlocs.module.css");
    expect(css, "l'air entre blocs n'est plus le jeton").toMatch(/gap: var\(--bloc-gap\)/);
    expect(css).toMatch(/\.bloc \+ \.bloc \{[^}]*border-top: 1px solid var\(--line\)/);
    expect(css, "le titre n'est plus en petites capitales dorées").toMatch(/text-transform: uppercase;\s*color: var\(--gold-ink\)/);
  });
});

describe("le simulateur et l'aide, épurés (10 décembre 2026, le client : « supprimer »)", () => {
  it("le simulateur n'a plus ni mention d'outil pédagogique, ni phrase sur les offres, ni lien « À quoi sert le simulateur ? » ; l'aide n'a plus « Mis à jour le »", () => {
    const sim = lire("src/app/info/simulateur/page.tsx");
    expect(sim).not.toMatch(/Outil pédagogique|faites varier, regardez|replayLabel|À quoi sert le simulateur/);
    expect(sim, "la mention d'avertissement est gardée (le client : « en gardant la phrase »)").toContain("Résultats bruts, avant fiscalité, convention Exact/Exact. Ne constitue ni une offre ni un conseil.");
    expect(lire("src/lib/guide-index.ts")).not.toMatch(/faites varier, regardez/);
    expect(lire("src/app/aide/page.tsx")).not.toMatch(/Mis à jour le/);
  });
});
