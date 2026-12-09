import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { AIDE } from "@/data/docs/aide";
import { aideRows } from "@/lib/guide-index";
import { BANQUE_RASSURER, PARCOURS_COMPRENDRE, cinqDuJour } from "@/lib/guide-index-shared";
import { QUESTIONS_DE_LA_VITRINE, tirerUneQuestion } from "@/lib/domain/vitrine-messages";

const ROOT = path.join(__dirname, "../..");
const lire = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const rows = aideRows("fr");
const banque = rows.filter((r) => (BANQUE_RASSURER as readonly string[]).includes(r.chapter));

/**
 * LE Q&A POUR RASSURER (7 décembre 2026, planche « Q&A pour rassurer » : 1C, 3A, 4B, « le statut » = l'accueil du visiteur, « français d'abord »).
 * Six chapitres rangés par peur du client, une question tirée au hasard sur la vitrine, cinq du jour tirées de la banque, un parcours de cinq minutes qui range sans écrire.
 */
describe("la banque de questions « par peur »", () => {
  it("compte six chapitres en tête de l'aide et au moins vingt-huit questions (trente avant le retrait du gain annoncé, 9 décembre 2026), chacune avec sa réponse", () => {
    expect(AIDE.chapters.slice(0, 6).map((c) => c.id)).toEqual([...BANQUE_RASSURER]);
    expect(banque.length, "la banque est trop courte").toBeGreaterThanOrEqual(28);
    for (const r of banque) {
      expect(r.q.trim().endsWith("?"), `« ${r.q} » n'est pas une question`).toBe(true);
      expect(r.a.trim().length, `« ${r.q} » n'a pas de vraie réponse`).toBeGreaterThan(60);
    }
  });
  it("garde le ton de ETALON § 10 : aucune capitale d'alerte, aucun point d'exclamation, « risque de perte en capital » en toutes lettres", () => {
    for (const r of banque) {
      expect(`${r.q} ${r.a}`, `« ${r.q} » alerte`).not.toMatch(/ATTENTION|DANGER|!/);
      expect(`${r.q} ${r.a}`, `« ${r.q} » promet`).not.toMatch(/sans risque|risque z[ée]ro|rendement assur|gain assur|100 ?%/i);
    }
    const perdre = rows.find((r) => r.slug === "puis-je-perdre-de-l-argent")!;
    expect(perdre.a).toMatch(/risque de perte en capital/i);
    expect(perdre.a).toMatch(/ne préjugent pas des performances futures/);
  });
  it("met la liquidité en tête de « Est-ce risqué ? », dans la vue d'ensemble des risques (9 décembre 2026 : la question à part est retirée)", () => {
    const premiere = banque.find((r) => r.chapter === "est-ce-risque")!;
    expect(premiere.slug).toBe("quels-sont-les-principaux-risques");
    expect(premiere.a.split("\n").filter(Boolean)[1], "la liquidité n'est plus le premier risque nommé").toMatch(/^Liquidité :/);
    expect(rows.find((r) => r.slug === "pourquoi-peu-de-lignes-s-echangent-elles"), "la question retirée est revenue").toBeUndefined();
  });
  it("dit « Frais » comme une seule ligne, sans « commission » ni destination (règle de la maison)", () => {
    for (const r of banque.filter((x) => x.chapter === "combien-ca-coute")) expect(`${r.q} ${r.a}`, `« ${r.q} » nomme une commission`).not.toMatch(/commission|rétrocession|perçu par|reversé/i);
    expect(rows.find((r) => r.slug === "que-vais-je-payer-au-total")!.a).toMatch(/« Frais »/);
  });
  it("ne demande jamais un code et ne nomme aucun concurrent", () => {
    for (const r of banque) expect(`${r.q} ${r.a}`).not.toMatch(/bamboo|revolut|yahoo|wise/i);
  });
});

describe("l'anglais attend la validation du français (« d oui »)", () => {
  it("compte ce qui reste à traduire : les réponses de la banque sont écrites en français seulement, et c'est dit", () => {
    const sansAnglais = AIDE.chapters.slice(0, 6).flatMap((c) => c.blocks).filter((b) => b.type === "table").flatMap((b) => (b.type === "table" ? b.rows : [])).filter((r) => r[1].en === r[1].fr);
    expect(sansAnglais.length, "la banque a changé de langue sans que le test le sache").toBe(banque.length);
  });
});

describe("l'écran « une question, une réponse » de la vitrine", () => {
  it("tire dans onze questions de l'aide, toutes présentes, et le hasard injecté décide", () => {
    expect(QUESTIONS_DE_LA_VITRINE.length).toBe(11);
    for (const s of QUESTIONS_DE_LA_VITRINE) expect(rows.some((r) => r.slug === s), `« ${s} » n'est plus dans l'aide`).toBe(true);
    expect(tirerUneQuestion(() => 0)).toBe(QUESTIONS_DE_LA_VITRINE[0]);
    expect(tirerUneQuestion(() => 0.9999)).toBe(QUESTIONS_DE_LA_VITRINE[10]);
  });
  it("tient les règles de la vitrine : aucun chiffre, aucun « sûr », « assuré » ou « sans risque » ; garanti, gain, taux, rendement seulement niés", () => {
    for (const s of QUESTIONS_DE_LA_VITRINE) {
      const r = rows.find((x) => x.slug === s)!;
      expect(r.a, `« ${r.q} » porte un chiffre`).not.toMatch(/\d/);
      expect(`${r.q} ${r.a}`, `« ${r.q} » promet`).not.toMatch(/\b(sûr(?:e|s|es)?|assur\w*|sans risque|sécuris\w*)\b/i);
      for (const phrase of `${r.q}. ${r.a}`.split(/[.?!]/)) {
        if (/\b(garanti\w*|gains?|taux|rendements?|profit\w*)\b/i.test(phrase)) expect(phrase, `« ${phrase.trim()} » (${r.q}) emploie le mot sans le nier`).toMatch(/\b(pas|jamais|rien|ne|n'|aucun)\b/i);
      }
    }
  });
  it("l'écran se lit dans l'aide, sans bouton « suivante », et se tait si la question manque", () => {
    const src = lire("src/app/Accueil.tsx").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(src).toMatch(/aideRows\(lang\)\.find\(\(r\) => r\.slug === tirerUneQuestion\(\)\)/);
    expect(src).toMatch(/\{laQuestion && \(/);
    expect(src, "un bouton « suivante » est revenu").not.toMatch(/autre question|suivante/i);
  });
});

describe("les cinq questions du jour", () => {
  const jour = "2026-12-07";
  it("sont cinq, la première de sécurité, sans doublon, toutes de la banque", () => {
    const c = cinqDuJour(rows, jour);
    expect(c.length).toBe(5);
    expect(c[0].chapter).toBe("est-ce-sur");
    expect(new Set(c.map((r) => r.slug)).size).toBe(5);
    for (const r of c) expect((BANQUE_RASSURER as readonly string[]).includes(r.chapter)).toBe(true);
  });
  it("sont stables dans la journée et changent d'un jour à l'autre", () => {
    expect(cinqDuJour(rows, jour).map((r) => r.slug)).toEqual(cinqDuJour(rows, jour).map((r) => r.slug));
    const jours = Array.from({ length: 10 }, (_, i) => cinqDuJour(rows, `2026-12-${String(8 + i).padStart(2, "0")}`).map((r) => r.slug).join("|"));
    expect(new Set(jours).size, "les cinq du jour ne changent jamais").toBeGreaterThan(5);
  });
  it("la page ne tire pas au hasard à chaque ouverture", () => {
    const src = lire("src/app/aide/page.tsx");
    expect(src, "le tirage doit suivre le jour du Cameroun, pas un hasard par ouverture").toMatch(/cinqDuJour\(rows, jourDuCameroun\(\)\)/);
    expect(src).not.toMatch(/Math\.random/);
  });
});

describe("le parcours de cinq minutes", () => {
  it("range cinq étapes de questions qui existent, et n'écrit aucune réponse", () => {
    expect(PARCOURS_COMPRENDRE.length).toBe(5);
    for (const e of PARCOURS_COMPRENDRE) for (const s of e.slugs) expect(rows.some((r) => r.slug === s), `« ${s} » (${e.titre}) n'est pas dans l'aide`).toBe(true);
    const page = lire("src/app/info/comprendre/page.tsx").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(page, "la page lit les réponses dans l'aide").toMatch(/aideRows\(lang\)/);
    expect(page, "un seul lien vers le texte opposable").toMatch(/href="\/info\/risques"/);
    expect((page.match(/href="\/info\/risques"/g) ?? []).length).toBe(1);
  });
  it("est une porte de l'Aide et figure au plan du site", () => {
    expect(lire("src/app/aide/page.tsx")).toMatch(/href: "\/info\/comprendre"/);
    expect(lire("src/app/sitemap.ts")).toContain('"/info/comprendre"');
  });
});
