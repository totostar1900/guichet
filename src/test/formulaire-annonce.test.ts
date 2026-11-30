import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BROUILLON_VIDE, calculer, enIso, masquerLaDate, type Brouillon } from "@/app/place/deposer/calcul";
import { brouillonDe } from "@/app/place/deposer/brouillon";

const lire = (f: string) => readFileSync(f, "utf8");
const AUJOURDHUI = "2026-11-30";
const complet: Brouillon = { ...BROUILLON_VIDE, tresor: "République centrafricaine", instrument: "OTA", remb: "in_fine", taux: "6,5", date: "14/02/2028", nominal: "10000", nb: "500", source: "titres", prix: "97,5" };

/**
 * LE FORMULAIRE D'ANNONCE (30 novembre 2026, planche « Cinq retouches », 1A) : un seul écran de saisie, une page « Relire et confirmer » à part ; le montant ou le nombre de titres, l'autre se calcule ; aucune liste
 * déroulante ; le brouillon vit dans l'onglet.
 */
describe("le calcul d'une annonce : le montant ou le nombre de titres, l'autre se déduit du nominal", () => {
  it("on tape le nombre de titres : 500 titres de 10 000 FCFA font 5 000 000 FCFA de facial, et 4 875 000 FCFA à 97,5 %", () => {
    const c = calculer(complet, [], AUJOURDHUI);
    expect(c.nbTitres).toBe(500);
    expect(c.facial).toBe(5_000_000);
    expect(c.valeur).toBe(4_875_000);
    expect(c.pret).toBe(true);
  });
  it("on tape le montant : 5 000 000 FCFA de facial font 500 titres de 10 000 FCFA", () => {
    const c = calculer({ ...complet, source: "montant", mt: "5 000 000", nb: "" }, [], AUJOURDHUI);
    expect(c.nbTitres).toBe(500);
    expect(c.facial).toBe(5_000_000);
  });
  it("un montant qui n'est pas un multiple du nominal est refusé avec sa raison, jamais arrondi en silence", () => {
    const c = calculer({ ...complet, source: "montant", mt: "5 005 000", nb: "" }, [], AUJOURDHUI);
    expect(c.eMultiple).toEqual({ nominal: 10_000 });
    expect(c.nbTitres).toBe(0);
    expect(c.manque).toContain("montant");
    expect(c.pret).toBe(false);
  });
  it("sans nominal, ni l'un ni l'autre ne se calcule", () => {
    const c = calculer({ ...complet, nominal: "", source: "montant", mt: "5000000", nb: "" }, [], AUJOURDHUI);
    expect(c.nbTitres).toBe(0);
    expect(c.facial).toBe(0);
  });
  it("l'écran dit ce qui reste ; aucun numéro de compte n'est demandé, ni au vendeur ni à l'acheteur", () => {
    expect(calculer(complet, [], AUJOURDHUI).pret).toBe(true);
    expect(calculer({ ...complet, sens: "achete" }, [], AUJOURDHUI).pret).toBe(true);
    expect(calculer({ ...complet, prix: "" }, [], AUJOURDHUI).manque).toEqual(["prix"]);
    expect(calculer(BROUILLON_VIDE, [], AUJOURDHUI).manque).toEqual(["montant", "prix", "titre"]);
  });
  it("la date se masque au fil de la frappe et se range en ISO", () => {
    expect(masquerLaDate("14022031")).toBe("14/02/2031");
    expect(enIso("14/02/2031")).toBe("2031-02-14");
  });
  it("un brouillon abîmé ou absent ne casse rien", () => {
    expect(brouillonDe(null)).toBeNull();
    expect(brouillonDe("{pas du json")).toBeNull();
    expect(brouillonDe(JSON.stringify({ nb: "12" }))?.sens).toBe("vend");
  });
});

describe("le formulaire d'annonce de la Place : un seul écran", () => {
  const f = lire("src/app/place/deposer/FormulaireDAnnonce.tsx");
  it("n'a plus de liste déroulante : le Trésor et l'instrument se touchent, la date et le taux se tapent", () => {
    expect(f).not.toMatch(/<select|components\/ui\/Select|<Select/);
    expect(f).toMatch(/aria-pressed=\{b\.tresor === x\.pays\}/);
    expect(f).toMatch(/aria-pressed=\{b\.instrument === x\}/);
    expect(f).toMatch(/onChange=\{\(e\) => maj\(\{ date: masquerLaDate\(e\.target\.value\) \}\)\}/);
  });
  it("tient sur un écran : quatre sections (le titre d'abord, puis le montant, le prix, les conditions), un seul en-tête commun, plus d'étapes", () => {
    const ordre = ["section(1, t(\"Le titre\"))", "section(2, t(\"Le montant\"))", "section(3, t(\"Le prix\"))", "section(4, t(\"Les conditions\"))"].map((x) => f.indexOf(x));
    expect(ordre.every((i) => i > 0), "une section manque").toBe(true);
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
    expect(f.match(/<EnTete /g)?.length).toBe(1);
    expect(f).not.toMatch(/Étape \d sur 3|setEtape/);
  });
  it("la valeur d'un titre est en tête de la section du montant, AU-DESSUS du montant facial et du nombre de titres", () => {
    const iVal = f.indexOf('t("Valeur d\'un titre (FCFA)")');
    expect(iVal).toBeGreaterThan(f.indexOf('section(2, t("Le montant"))'));
    expect(iVal).toBeLessThan(f.indexOf('t("Montant (facial, FCFA)")'));
    expect(iVal).toBeLessThan(f.indexOf('t("ou nombre de titres")'));
  });
  it("le montant et le nombre de titres sont deux champs liés : taper l'un règle `source`, l'autre se calcule", () => {
    expect(f).toMatch(/maj\(\{ mt: e\.target\.value, source: "montant" \}\)/);
    expect(f).toMatch(/maj\(\{ nb: e\.target\.value, source: "titres" \}\)/);
  });
  it("une barre collante dit le facial et la valeur de l'échange, et mène à la page de relecture", () => {
    expect(f).toContain("styles.synthese");
    expect(f).toContain('router.push("/place/deposer/relire")');
    expect(lire("src/app/place/deposer/page.module.css")).toMatch(/\.synthese \{[^}]*position: sticky;[^}]*bottom: 0;/);
  });
  it("suit l'instrument : le taux d'un BTA est précompté, et il n'a pas de choix de remboursement", () => {
    expect(f).toContain('b.instrument === "BTA" ? t("Taux d\'intérêt précompté (%)") : t("Taux facial (% par an)")');
    expect(f).toContain('b.instrument === "OTA" && (');
  });
  it("dit la valeur de l'échange et le repère ; aucun numéro de compte n'est demandé (le paiement et la livraison sont initiés par les parties)", () => {
    expect(f).toMatch(/\{c\.valeur > 0 && \(\s*<div className=\{styles\.valeur\}>/);
    expect(f).toContain("c.repere != null");
    expect(f, "un numéro de compte est demandé").not.toMatch(/Votre teneur de compte|b\.teneur|maj\(\{ teneur/);
    expect(lire("src/app/place/deposer/calcul.ts")).toContain("repereDuTitre(valide.titre, reperes)");
  });
  it("propose « Mes titres » seulement à qui en détient, préremplit montants compris, et ne l'impose pas", () => {
    expect(f).toContain("mesTitres.length > 0");
    expect(f).toMatch(/onClick=\{\(\) => preremplir\(m\)\}/);
    expect(f).toMatch(/nb: String\(m\.detenus\), source: "titres"/);
  });
  it("le brouillon se garde dans l'onglet, jamais envoyé avant « Déposer l'annonce », et s'efface une fois l'annonce déposée", () => {
    expect(f).toContain("ecrireLeBrouillon(b)");
    expect(lire("src/app/place/deposer/brouillon.ts")).toMatch(/return sessionStorage\.getItem\(CLEF\)/);
    expect(lire("src/app/place/page.tsx")).toMatch(/\{sp\.depose && <EffacerLeBrouillon \/>\}/);
  });
});

describe("la page « Relire et confirmer »", () => {
  const r = lire("src/app/place/deposer/relire/RelireUneAnnonce.tsx");
  it("est une vraie page, avec l'en-tête commun et un retour vers la saisie", () => {
    expect(lire("src/app/place/deposer/relire/page.tsx")).toMatch(/<RelireUneAnnonce reperes=/);
    expect(r).toMatch(/<EnTete retour=\{retour\}/);
    expect(r).toContain('href: "/place/deposer"');
  });
  it("dit le facial en gros puis la valeur de l'échange, sans aucun numéro de compte", () => {
    expect(r.indexOf("styles.facial")).toBeLessThan(r.indexOf("Valeur de l'échange"));
    expect(r).not.toMatch(/teneur/i);
  });
  it("n'envoie rien avant « Déposer l'annonce », par l'action serveur existante, sans ligne choisie", () => {
    expect(r).toContain("useActionState<PlaceResult | null, FormData>(deposer, null)");
    for (const champ of ["sens", "tresor", "instrument", "echeance", "taux", "remboursement", "nominal", "isin", "titres", "prix", "decoupage", "arrangeur"]) expect(r, champ).toContain(`name="${champ}"`);
    expect(r).not.toContain("offerId");
  });
  it("l'action serveur passe par le titre décrit, jamais par une ligne choisie, et le teneur n'entre pas au journal", () => {
    const a = lire("src/app/place/actions.ts");
    expect(a).toMatch(/await deposerUneAnnonceDeclaree\(s, \{/);
    expect(a).not.toContain("offerId");
    const s = lire("src/lib/place-donnees.ts");
    const debut = s.indexOf("export async function deposerUneAnnonceDeclaree");
    const corps = s.slice(debut, s.indexOf("export interface MonTitre", debut));
    expect(corps).toContain('await audit("place.annonce_deposee"');
    expect(corps.slice(corps.indexOf("await audit(")), "le teneur de compte est entré au journal").not.toMatch(/teneur/);
  });
});
