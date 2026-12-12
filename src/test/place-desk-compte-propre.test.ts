import { afterEach, describe, expect, it } from "vitest";
import type { Session } from "@/lib/auth/types";
import { accepterUneProposition, annoncesPubliees, convenirLesFrais, deposerUneAnnonceDeclaree, deskPourCompteProprePermis, modererUneAnnonce, peutAllerSurLaPlace, repondre, retirerUneAnnonce } from "@/lib/place-donnees";

/* TEST-DESK (12 décembre 2026) : le desk négocie pour son compte propre ; fonction de test, retirable (voir le bloc dans place-donnees.ts). */
const mk = (userId: string, role: Session["role"]): Session => ({ userId, role, name: `Nom ${userId}`, email: `${userId}@exemple.test`, segment: "x", tier: 2, provider: "dev" }) as Session;
const desk = mk("desk-test-1", "desk");
const autreDesk = mk("desk-test-2", "desk");
const direction = mk("resp-test-1", "responsable");
const client = mk("u-client-dt", "client");
const ota = { tresor: "Cameroun" as const, instrument: "OTA" as const, echeance: "2031-02-14", taux: 7, remboursement: "in_fine" as const, nominal: 10_000 };

afterEach(() => {
  delete process.env.PLACE_DESK_COMPTE_PROPRE;
});

describe("le desk négocie pour son compte propre (mode test)", () => {
  it("ouvert en démonstration au desk et à la direction, jamais à un visiteur ; fermé en production sans l'interrupteur", () => {
    expect(deskPourCompteProprePermis(desk)).toBe(true);
    expect(deskPourCompteProprePermis(direction)).toBe(true);
    expect(peutAllerSurLaPlace(desk)).toBe(true);
    expect(deskPourCompteProprePermis(client), "un client n'a pas besoin du mode test").toBe(false);
    expect(deskPourCompteProprePermis(null)).toBe(false);
  });
  it("un membre du desk dépose et un client lui répond ; l'annonce est publique comme une autre et ne porte pas son nom", async () => {
    const depot = await deposerUneAnnonceDeclaree(desk, { sens: "vend", titre: ota, titres: 100, decoupage: false, prix: 95 });
    if (!depot.ok) throw new Error(depot.erreur);
    const v = (await annoncesPubliees(client.userId)).find((a) => a.id === depot.id)!;
    expect(v).toMatchObject({ mienne: false });
    expect(JSON.stringify(v)).not.toMatch(/desk-test-1|exemple\.test/);
    const rep = await repondre(client, depot.id, { facial: 1_000_000, prix: 94 });
    expect(rep.ok).toBe(true);
    const acc = await accepterUneProposition(desk, depot.id, rep.ok ? rep.id : "");
    expect(acc.ok, "le desk accepte comme un client").toBe(true);
  });
  it("il ne traite jamais, comme desk, ce dont il est partie ; un autre membre du desk le peut", async () => {
    const depot = await deposerUneAnnonceDeclaree(desk, { sens: "vend", titre: ota, titres: 50, decoupage: false, prix: 96 });
    if (!depot.ok) throw new Error(depot.erreur);
    const retrait = await retirerUneAnnonce(desk, depot.id, "test");
    expect(!retrait.ok && retrait.erreur).toMatch(/partie à cette opération/);
    const modere = await modererUneAnnonce(desk, depot.id, "refuser", "test");
    expect(!modere.ok && modere.erreur).toMatch(/partie à cette opération/);
    const rep = await repondre(client, depot.id, { facial: 500_000, prix: 95 });
    if (!rep.ok) throw new Error(rep.erreur);
    const acc = await accepterUneProposition(desk, depot.id, rep.id);
    expect(acc.ok).toBe(true);
    const frais = await convenirLesFrais(desk, "inexistant", "vendeur", { montant: 0, motif: "test" });
    expect(frais.ok, "un accord introuvable reste introuvable").toBe(false);
    const autre = await retirerUneAnnonce(autreDesk, depot.id, "test");
    expect(autre.ok || !/partie à cette opération/.test(autre.erreur), "un autre membre du desk traite l'annonce").toBe(true);
  });
  it("le desk ne répond pas à sa propre annonce, comme un client", async () => {
    const depot = await deposerUneAnnonceDeclaree(desk, { sens: "achete", titre: ota, titres: 10, decoupage: false, prix: 90 });
    if (!depot.ok) throw new Error(depot.erreur);
    const soi = await repondre(desk, depot.id, { facial: 100_000, prix: 90 });
    expect(soi.ok).toBe(false);
  });
});
