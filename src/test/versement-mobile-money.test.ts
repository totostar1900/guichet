import { RACINE } from "./racine";
import { FAUX_NEXT_CACHE } from "./faux-next-cache";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fraisDuVersement, montantValide, normaliserNumero, numeroMasque, PAYS_OUVERTS } from "@/lib/domain/mobile-money";

/**
 * LE VERSEMENT PAR MOBILE MONEY (10 décembre 2026) : UN PAIEMENT QUI SE FINIT SUR LE TÉLÉPHONE, ET QUI NE CRÉDITE QU'UNE FOIS.
 *
 * L'avis d'un opérateur arrive deux fois, parfois dans le désordre, et personne du desk ne regarde : c'est la seule chose qui garde
 * la provision d'un client contre un double crédit. Ce fichier tient les règles de `domain/mobile-money.ts` et l'ordre des écritures
 * de `lib/mobile-money/versement.ts`, sur le dépôt en mémoire (qui porte les mêmes gardes que la base).
 */
vi.mock("@/lib/audit", () => ({ audit: async () => ({}) }));
vi.mock("@/lib/journal", () => ({ noter: async () => {} }));
vi.mock("@/lib/notify/mobile-money", () => ({ direLeVersement: async () => ({ sent: false }) }));
vi.mock("next/cache", () => FAUX_NEXT_CACHE);

const lire = (rel: string) => readFileSync(path.join(RACINE, rel), "utf8");
let rang = 0;
const client = () => `u-mm-${++rang}-${Math.random().toString(36).slice(2, 6)}`;
const cle = () => `cle-${++rang}-${Math.random().toString(36).slice(2, 10)}`;

describe("les règles du versement", () => {
  it("lit un numéro du Cameroun comme le client l'écrit, et refuse le reste", () => {
    expect(normaliserNumero("6 77 00 00 01")).toBe("237677000001");
    expect(normaliserNumero("+237 677 00 00 01")).toBe("237677000001");
    expect(normaliserNumero("00237677000001")).toBe("237677000001");
    expect(normaliserNumero("5 77 00 00 01")).toBeUndefined(); // un portable commence par 6
    expect(normaliserNumero("6 77 00 00")).toBeUndefined(); // trop court
    expect(normaliserNumero("677000001", "GA")).toBeUndefined(); // un pays qu'on n'a pas ouvert
  });

  it("ne montre jamais le numéro en entier", () => {
    const m = numeroMasque("237677000001");
    expect(m).not.toContain("677000001");
    expect(m).toContain("•");
  });

  it("n'ouvre que le Cameroun, avec Orange Money et MTN MoMo", () => {
    expect(Object.keys(PAYS_OUVERTS)).toEqual(["CM"]);
    expect(PAYS_OUVERTS.CM!.operateurs).toEqual(["orange", "mtn"]);
  });

  it("n'a aucun plafond de Guichet, et la maison porte les frais", () => {
    expect(montantValide(1)).toBe(true);
    expect(montantValide(50_000_000)).toBe(true);
    expect(montantValide(0)).toBe(false);
    expect(montantValide(12.5)).toBe(false);
    expect(fraisDuVersement(25_000)).toBe(0);
  });
});

describe("le versement, de la demande au crédit", () => {
  beforeEach(() => {
    vi.resetModules();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const demander = async (userId: string, over: Partial<{ saisie: string; amount: number; cle: string; operator: "orange" | "mtn"; pays: string }> = {}) => {
    const { demanderUnVersement } = await import("@/lib/mobile-money/versement");
    return demanderUnVersement({ userId, pays: "CM", operator: "mtn", saisie: "6 77 00 00 01", amount: 25_000, cle: cle(), ...over });
  };
  const provision = async (userId: string) => {
    const { repo } = await import("@/lib/data");
    return (await repo().listCash(userId)).filter((c) => c.kind === "provision");
  };

  it("crée une demande en attente, et la même clef retombe sur la même demande", async () => {
    const u = client();
    const k = cle();
    const a = await demander(u, { cle: k });
    const b = await demander(u, { cle: k });
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) {
      expect(a.versement.state).toBe("en_attente");
      expect(b.versement.id).toBe(a.versement.id);
      expect(a.versement.fee).toBe(0);
    }
  });

  it("refuse un numéro qui n'est pas un portable, un opérateur hors pays, un pays fermé", async () => {
    expect((await demander(client(), { saisie: "12345" })).ok).toBe(false);
    expect((await demander(client(), { pays: "GA" })).ok).toBe(false);
    expect((await demander(client(), { amount: 0 })).ok).toBe(false);
  });

  it("ne garde qu'une demande vivante à la fois : la seconde reprend la première", async () => {
    const u = client();
    const a = await demander(u);
    const b = await demander(u, { amount: 40_000 });
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) expect(b.versement.id).toBe(a.versement.id);
  });

  it("un avis « réglé » crédite la provision UNE fois, même rejoué trois fois", async () => {
    const u = client();
    const a = await demander(u);
    if (!a.ok) throw new Error(a.error);
    const { appliquerUnAvis } = await import("@/lib/mobile-money/versement");
    await Promise.all([1, 2, 3].map(() => appliquerUnAvis({ versementId: a.versement.id, etat: "regle" })));
    await appliquerUnAvis({ versementId: a.versement.id, etat: "regle" });
    const mouvements = await provision(u);
    expect(mouvements).toHaveLength(1);
    expect(mouvements[0]!.amount).toBe(25_000);
    expect(mouvements[0]!.label).toMatch(/MTN MoMo/);
    expect(mouvements[0]!.evidence).toMatch(/mobile money/);
  });

  it("un refus ne crédite rien, et un avis « réglé » tardif ne défait pas un refus", async () => {
    const u = client();
    const a = await demander(u);
    if (!a.ok) throw new Error(a.error);
    const { appliquerUnAvis } = await import("@/lib/mobile-money/versement");
    const r = await appliquerUnAvis({ versementId: a.versement.id, etat: "refuse", reason: "fonds insuffisants" });
    expect(r?.state).toBe("refuse");
    expect(r?.reason).toBe("fonds insuffisants");
    const tard = await appliquerUnAvis({ versementId: a.versement.id, etat: "regle" });
    expect(tard?.state).toBe("refuse");
    expect(await provision(u)).toHaveLength(0);
  });

  it("deux avis contradictoires reçus ensemble : un seul gagne, et la provision suit l'état final", async () => {
    const u = client();
    const a = await demander(u);
    if (!a.ok) throw new Error(a.error);
    const { appliquerUnAvis } = await import("@/lib/mobile-money/versement");
    const { repo } = await import("@/lib/data");
    await Promise.all([appliquerUnAvis({ versementId: a.versement.id, etat: "regle" }), appliquerUnAvis({ versementId: a.versement.id, etat: "refuse", reason: "expiré" })]);
    const final = await repo().getVersementMM(a.versement.id);
    const mouvements = await provision(u);
    expect(mouvements).toHaveLength(final?.state === "regle" ? 1 : 0);
    expect(final?.state === "regle" || final?.state === "refuse").toBe(true);
  });

  it("répare un versement réglé dont le crédit avait échoué, sans créditer deux fois", async () => {
    const u = client();
    const a = await demander(u);
    if (!a.ok) throw new Error(a.error);
    const { repo } = await import("@/lib/data");
    // L'état est passé à « réglé », puis le crédit n'a pas eu lieu (coupure entre les deux écritures).
    await repo().transiterVersementMM(a.versement.id, "en_attente", { state: "regle" });
    expect(await provision(u)).toHaveLength(0);
    const { appliquerUnAvis } = await import("@/lib/mobile-money/versement");
    await appliquerUnAvis({ versementId: a.versement.id, etat: "regle" });
    await appliquerUnAvis({ versementId: a.versement.id, etat: "regle" });
    expect(await provision(u)).toHaveLength(1);
  });

  it("un avis pour une demande inconnue ne touche rien", async () => {
    const { appliquerUnAvis } = await import("@/lib/mobile-money/versement");
    expect(await appliquerUnAvis({ providerRef: "inconnu-1", etat: "regle" })).toBeUndefined();
  });

  it("la simulation règle après quelques secondes, refuse un numéro qui finit par 0, et n'ouvre l'état qu'à son propriétaire", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T10:00:00Z"));
    const u = client();
    const ok = await demander(u, { saisie: "6 77 00 00 01" });
    const ko = await demander(client(), { saisie: "6 77 00 00 00" });
    if (!ok.ok || !ko.ok) throw new Error("demande refusée");
    const { etatDuVersement } = await import("@/lib/mobile-money/versement");
    expect((await etatDuVersement(ok.versement.id, u))?.state).toBe("en_attente");
    vi.setSystemTime(new Date("2026-12-10T10:00:10Z"));
    expect((await etatDuVersement(ok.versement.id, u))?.state).toBe("regle");
    expect(await provision(u)).toHaveLength(1);
    expect((await etatDuVersement(ko.versement.id, ko.versement.userId))?.state).toBe("refuse");
    expect(await etatDuVersement(ok.versement.id, client())).toBeUndefined();
  });
});

describe("ce que la base et les écrans tiennent", () => {
  it("la base refuse un second versement de même clef ou de même référence, et ne règle que par écriture conditionnelle", () => {
    const sql = lire("supabase/migrations/0138_versements_mobile_money.sql");
    expect(sql).toMatch(/idempotency_key text not null unique/);
    expect(sql).toMatch(/provider_ref\s+text unique/);
    expect(sql).toMatch(/enable row level security/);
    expect(lire("src/lib/data/supabase.ts")).toMatch(/update\(row\)\.eq\("id", id\)\.eq\("state", de\)/);
  });

  it("l'avis est signé avant toute lecture, et le crédit n'écrit pas la provision hors du mouvement « provision »", () => {
    const route = lire("src/app/api/mobile-money/avis/route.ts");
    expect(route.indexOf("lireAvis(req)")).toBeGreaterThan(-1);
    expect(route.indexOf("lireAvis(req)")).toBeLessThan(route.indexOf("appliquerUnAvis(avis)"));
    expect(lire("src/lib/mobile-money/versement.ts")).toMatch(/kind: "provision"/);
  });

  it("la tuile « mobile money » est la première de « Verser », et fermée sans passerelle", () => {
    const g = lire("src/app/moi/argent/Gestes.tsx");
    expect(g.indexOf("/moi/mobile-money")).toBeGreaterThan(-1);
    expect(g.indexOf("/moi/mobile-money")).toBeLessThan(g.indexOf("/moi/provision/alimenter/virement"));
    expect(g).toMatch(/mobileMoney && \(/);
    expect(lire("src/app/moi/mobile-money/page.tsx")).toMatch(/!mobileMoneyOuvert\(\)\) redirect\("\/moi\/argent"\)/);
  });

  it("le formulaire montre UNE ligne « Frais », jamais qui les perçoit", () => {
    const f = lire("src/app/moi/mobile-money/FormulaireMM.tsx");
    expect((f.match(/t\("Frais"\)/g) ?? []).length).toBe(1);
    for (const mot of [/commission/i, /rétrocession/i, /agrégateur/i, /cantonnement/i]) expect(f).not.toMatch(mot);
  });

  it("aucune clef de contrat dans le dépôt : la passerelle les lit du serveur", () => {
    const p = lire("src/lib/mobile-money/passerelle.ts");
    expect(p).not.toMatch(/(api[_-]?key|secret|token)\s*[:=]\s*["'][A-Za-z0-9]{8,}/i);
  });
});
