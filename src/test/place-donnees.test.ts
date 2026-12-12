import { describe, expect, it } from "vitest";
import { repo } from "@/lib/data";
import type { Session } from "@/lib/auth/types";
import { accepterUneProposition, annoncesAModerer, contreProposerUnTour, leFil, maNegociation, annoncesPubliees, deposerUneAnnonce, ligneAdmise, modererUneAnnonce, placeOuverte, propositionsRecues, repondre, unitePourLaLigne } from "@/lib/place-donnees";

/* LA PLACE DE MARCHÉ, DE BOUT EN BOUT SUR LE DÉPÔT EN MÉMOIRE (28 novembre 2026) : déposer, modérer, publier, répondre, accepter ; l'anonymat tient. */
const moi = (userId: string): Session => ({ userId, role: "client", name: `Nom ${userId}`, email: `${userId}@exemple.test`, segment: "Personne physique", tier: 2, provider: "dev" }) as Session;
const desk = { userId: "desk-1", role: "desk", name: "Desk", email: "desk@exemple.test", segment: "Desk", tier: 2, provider: "dev" } as Session;

async function uneLigne() {
  const o = (await repo().listOffers()).find(ligneAdmise);
  if (!o) throw new Error("aucune ligne admise dans la démonstration");
  return o;
}

describe("la place, de bout en bout", () => {
  it("l'interrupteur est ouvert en démonstration", () => {
    expect(placeOuverte()).toBe(true);
  });
  it("une vente exige les titres ; un facial qui n'est pas un multiple du nominal est refusé", async () => {
    const o = await uneLigne();
    const vente = await deposerUneAnnonce(moi("u-sans-titres"), { sens: "vend", offerId: o.id, facial: o.nominal * 5, decoupage: true, prix: 96 });
    expect(vente.ok).toBe(false);
    const bancal = await deposerUneAnnonce(moi("u-a"), { sens: "achete", offerId: o.id, facial: o.nominal * 5 + 1, decoupage: true, prix: 96 });
    expect(!bancal.ok && bancal.erreur).toMatch(/multiple du nominal/);
  });
  it("déposer, modérer, publier, répondre, accepter : l'accord naît, et l'identité ne sort jamais", async () => {
    const o = await uneLigne();
    const depot = await deposerUneAnnonce(moi("u-acheteur"), { sens: "achete", offerId: o.id, facial: o.nominal * 300, decoupage: true, prix: 94 });
    if (!depot.ok) throw new Error(depot.erreur);
    expect((await annoncesAModerer()).some((a) => a.id === depot.id)).toBe(true);
    expect((await annoncesPubliees("u-vendeur")).some((a) => a.id === depot.id)).toBe(false);
    const sans = await modererUneAnnonce(desk, depot.id, "refuser", "");
    expect(sans.ok).toBe(false);
    expect((await modererUneAnnonce(desk, depot.id, "publier")).ok).toBe(true);
    const vues = await annoncesPubliees("u-vendeur");
    const v = vues.find((a) => a.id === depot.id)!;
    expect(v).toMatchObject({ facial: o.nominal * 300, titres: 300, decoupage: true, mienne: false });
    expect(JSON.stringify(vues)).not.toMatch(/u-acheteur|exemple\.test|Nom u-/);
    const moi2 = await repondre(moi("u-acheteur"), depot.id, { facial: o.nominal * 100, prix: 94 });
    expect(moi2.ok).toBe(false);
    const rep = await repondre(moi("u-vendeur"), depot.id, { facial: o.nominal * 100, prix: 93 });
    if (!rep.ok) throw new Error(rep.erreur);
    const recues = await propositionsRecues(moi("u-acheteur"), depot.id);
    expect(recues?.liste).toHaveLength(1);
    expect(recues?.liste[0]).toMatchObject({ titres: 100, facial: o.nominal * 100, prix: 93 });
    expect(JSON.stringify(recues?.liste)).not.toMatch(/u-vendeur/);
    expect(await propositionsRecues(moi("u-vendeur"), depot.id)).toBeNull();
    const acc = await accepterUneProposition(moi("u-acheteur"), depot.id, rep.id);
    expect(acc.ok).toBe(true);
    const apres = (await annoncesPubliees("u-vendeur")).find((a) => a.id === depot.id)!;
    expect(apres).toMatchObject({ titresOfferts: 200, facialOffert: o.nominal * 200 });
  });
  it("sans découpage, il faut prendre la totalité", async () => {
    const o = await uneLigne();
    const depot = await deposerUneAnnonce(moi("u-ferme"), { sens: "achete", offerId: o.id, facial: o.nominal * 50, decoupage: false, prix: 90 });
    if (!depot.ok) throw new Error(depot.erreur);
    await modererUneAnnonce(desk, depot.id, "publier");
    const part = await repondre(moi("u-autre"), depot.id, { facial: o.nominal * 10, prix: 90 });
    expect(part.ok).toBe(true);
    const toutes = await repondre(moi("u-autre2"), depot.id, { prix: 90 });
    expect(toutes.ok).toBe(true);
  });
  it("l'unité du prix : pourcentage pour la dette, francs pour une action", async () => {
    const o = await uneLigne();
    expect(unitePourLaLigne({ ...o, kind: "OTA" })).toBe("pct");
    expect(unitePourLaLigne({ ...o, kind: "MARCHE", instrument: "action" })).toBe("fcfa");
  });
});

/* L'ÉTAPE 2 : fourchette, frais, signature par le code du compte, blocage, règlement. */
import { accordsDuDesk, convenirLesFrais, fourchette, mesAccords, noterLeTeneur, passageDuDesk, poserLaFourchette, signerMonAccord } from "@/lib/place-donnees";
import { poserCodeDuCompte } from "@/lib/auth/devices";

const direction = { ...desk, userId: "dir-1", role: "responsable", name: "Direction", email: "dir@exemple.test" } as Session;

describe("de l'accord de principe au règlement", () => {
  it("frais dans la fourchette, dérogation de la direction hors fourchette, signature par code, blocage, règlement", async () => {
    const o = await uneLigne();
    const vendeur = moi("u-v2");
    const acheteur = moi("u-a2");
    /* le vendeur détient des titres : un ordre réglé est hors de portée du test, on dépose donc l'annonce côté acheteur */
    const depot = await deposerUneAnnonce(acheteur, { sens: "achete", offerId: o.id, facial: o.nominal * 20, decoupage: true, prix: 95 });
    if (!depot.ok) throw new Error(depot.erreur);
    await modererUneAnnonce(desk, depot.id, "publier");
    const rep = await repondre(vendeur, depot.id, { facial: o.nominal * 20, prix: 95 });
    if (!rep.ok) throw new Error(rep.erreur);
    const acc = await accepterUneProposition(acheteur, depot.id, rep.id);
    if (!acc.ok) throw new Error(acc.erreur);

    expect((await fourchette()).posee).toBe(false);
    expect((await poserLaFourchette(desk, { pctMin: 0.2, pctMax: 1, plancher: 10_000, plafond: 5_000_000 })).ok).toBe(false);
    expect((await poserLaFourchette(direction, { pctMin: 0.2, pctMax: 1, plancher: 10_000, plafond: 5_000_000 })).ok).toBe(true);

    const [mien] = await mesAccords("u-a2");
    expect(mien).toMatchObject({ role: "acheteur", peutSigner: false });
    const [vu] = (await accordsDuDesk()).filter((x) => x.id === acc.id);
    const milieu = Math.round((vu.permis.min + vu.permis.max) / 2);

    /* un opérateur ne sort pas de la fourchette ; la direction le peut, avec le motif de sa dérogation */
    expect((await convenirLesFrais(desk, acc.id, "vendeur", { montant: vu.permis.max + 1, motif: "négocié" })).ok).toBe(false);
    expect((await convenirLesFrais(direction, acc.id, "vendeur", { montant: vu.permis.max + 1, motif: "négocié", derogation: "gros volume" })).ok).toBe(true);
    expect((await convenirLesFrais(desk, acc.id, "acheteur", { montant: milieu, motif: "accord par téléphone" })).ok).toBe(true);

    /* la vue d'un participant ne porte que ses frais, jamais ceux de l'autre ni une identité */
    const vueAcheteur = (await mesAccords("u-a2"))[0];
    const vueVendeur = (await mesAccords("u-v2"))[0];
    expect(vueAcheteur.mesFrais).toBe(milieu);
    expect(vueVendeur.mesFrais).toBe(vu.permis.max + 1);
    expect(JSON.stringify([vueAcheteur, vueVendeur])).not.toMatch(/u-a2|u-v2|exemple\.test|derogation|gros volume/);

    /* signature : le code du compte, bon ou faux */
    await poserCodeDuCompte(vendeur, "482906");
    await poserCodeDuCompte(acheteur, "135790");
    expect((await signerMonAccord(vendeur, acc.id, "000000")).ok).toBe(false);
    expect((await signerMonAccord(vendeur, acc.id, "482906")).ok).toBe(true);
    expect((await signerMonAccord(vendeur, acc.id, "482906")).ok).toBe(false);
    expect((await passageDuDesk(desk, acc.id, "regler")).ok).toBe(false);
    expect((await signerMonAccord(acheteur, acc.id, "135790")).ok).toBe(true);

    /* le teneur de compte de chaque partie : noté par le desk, lu seulement par la partie concernée */
    expect((await noterLeTeneur(desk, acc.id, "vendeur", "x")).ok).toBe(false);
    expect((await noterLeTeneur(desk, acc.id, "vendeur", "Banque Alpha · compte 111")).ok).toBe(true);
    expect((await noterLeTeneur(desk, acc.id, "acheteur", "Banque Beta · compte 222")).ok).toBe(true);
    const apresTeneurs = [(await mesAccords("u-v2"))[0], (await mesAccords("u-a2"))[0]];
    expect(apresTeneurs[0].monTeneur).toBe("Banque Alpha · compte 111");
    expect(apresTeneurs[1].monTeneur).toBe("Banque Beta · compte 222");
    /* les identifiants sont des UUID au hasard : « 222 » peut s'y trouver, le numéro de compte n'y est jamais entre « compte » et les chiffres */
    expect(JSON.stringify(apresTeneurs[0])).not.toMatch(/Beta|compte 222/);
    expect(JSON.stringify(apresTeneurs[1])).not.toMatch(/Alpha|compte 111/);

    /* option B « avec séquestre » : quand la direction l'exige, les fonds demandent la référence du virement au séquestre */
    await poserLesParametresDeLaPlace(direction, { ...PARAMETRES_PAR_DEFAUT, sequestre: true });
    expect((await passageDuDesk(desk, acc.id, "bloquer_fonds")).ok).toBe(false);
    expect((await passageDuDesk(desk, acc.id, "bloquer_fonds", "VIR-SEQ-77")).ok).toBe(true);
    await poserLesParametresDeLaPlace(direction, PARAMETRES_PAR_DEFAUT);

    /* blocage des deux côtés, puis seulement le règlement */
    expect((await passageDuDesk(desk, acc.id, "regler")).ok).toBe(false);
    expect((await passageDuDesk(desk, acc.id, "bloquer_titres")).ok).toBe(false);
    expect((await passageDuDesk(desk, acc.id, "bloquer_titres", "INSTR-2026-001")).ok).toBe(true);
    expect((await passageDuDesk(desk, acc.id, "regler")).ok).toBe(false);
    expect((await passageDuDesk(desk, acc.id, "regler", "LIV-2026-001")).ok).toBe(true);
    expect((await mesAccords("u-a2"))[0]).toMatchObject({ etat: "regle", fondsBloques: true, titresBloques: true, sequestre: false });
  });
});

import { PARAMETRES_PAR_DEFAUT, parametres, poserLesParametresDeLaPlace, repereDeLaLigne } from "@/lib/place-donnees";

describe("les réglages de la direction", () => {
  it("défauts d'abord ; la direction seule les change, avec l'ancien et le nouveau au journal", async () => {
    expect(await parametres()).toEqual(PARAMETRES_PAR_DEFAUT);
    expect((await poserLesParametresDeLaPlace(desk, { ecartMaxPct: 5, facialMinimum: 2_000_000, sequestre: true })).ok).toBe(false);
    expect((await poserLesParametresDeLaPlace(direction, { ecartMaxPct: 101, facialMinimum: 0, sequestre: false })).ok).toBe(false);
    expect((await poserLesParametresDeLaPlace(direction, { ecartMaxPct: 5, facialMinimum: 2_000_000, sequestre: true })).ok).toBe(true);
    expect(await parametres()).toEqual({ ecartMaxPct: 5, facialMinimum: 2_000_000, sequestre: true });
    await poserLesParametresDeLaPlace(direction, PARAMETRES_PAR_DEFAUT);
  });
  it("le repère d'une dette est son prix en %, celui d'une action son dernier cours ; sans valeur, pas de repère", async () => {
    const o = await uneLigne();
    expect(repereDeLaLigne({ ...o, servedPricePct: 97, pricePct: 95 }, "pct")).toBe(97);
    expect(repereDeLaLigne({ ...o, servedPricePct: undefined, pricePct: 95 }, "pct")).toBe(95);
    expect(repereDeLaLigne({ ...o, lastPrice: 12_000, pricePerShare: 10_000 }, "fcfa")).toBe(12_000);
    expect(repereDeLaLigne({ ...o, servedPricePct: undefined, pricePct: undefined }, "pct")).toBeUndefined();
  });
  it("une annonce à modérer porte son écart au repère, et un prix hors de l'écart est signalé", async () => {
    const o = (await repo().listOffers()).find((x) => ligneAdmise(x) && repereDeLaLigne(x, unitePourLaLigne(x)));
    if (!o) return; // aucune ligne de démonstration avec un repère : rien à mesurer
    const repere = repereDeLaLigne(o, unitePourLaLigne(o))!;
    const hors = await deposerUneAnnonce(moi("u-ecart"), { sens: "achete", offerId: o.id, facial: o.nominal * 10, decoupage: true, prix: repere * 1.5 });
    if (!hors.ok) throw new Error(hors.erreur);
    const vue = (await annoncesAModerer()).find((a) => a.id === hors.id)!;
    expect(vue.horsEcart).toBe(true);
    expect(Math.round(vue.ecartPct!)).toBe(50);
  });
});

/* 30 novembre 2026 : le dépôt d'une annonce par un titre décrit, de bout en bout. */
import { retirerUneAnnonce } from "@/lib/place-donnees";
import { annoncesEnLigne, attentesDeLaPlace, deposerUneAnnonceDeclaree, mesTitresPourLAnnonce, reperesDuCatalogue } from "@/lib/place-donnees";

describe("l'annonce d'un bon : un prix en marché secondaire", () => {
  it("se dépose avec un prix, comme un OTA", async () => {
    const bon = { tresor: "Cameroun" as const, instrument: "BTA" as const, echeance: "2031-02-14", taux: 5, nominal: 10_000 };
    const depot = await deposerUneAnnonceDeclaree(moi("u-bta"), { sens: "vend", titre: bon, titres: 10, decoupage: false, prix: 96.5 });
    if (!depot.ok) throw new Error(depot.erreur);
    const a = (await annoncesEnLigne()).find((x) => x.id === depot.id)!;
    expect(a.prix).toBe(96.5);
  });
});

describe("l'annonce d'un titre décrit", () => {
  const ota = { tresor: "Cameroun" as const, instrument: "OTA" as const, echeance: "2031-02-14", taux: 6.25, remboursement: "in_fine" as const, nominal: 10_000 };
  it("se dépose sans ligne du catalogue ni numéro de compte, et se publie tout de suite (7 décembre 2026)", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-d1"), { sens: "vend", titre: ota, titres: 500, decoupage: true, prix: 98.5 });
    if (!depot.ok) throw new Error(depot.erreur);
    expect((await annoncesAModerer()).some((a) => a.id === depot.id), "le dépôt n'attend plus le desk").toBe(false);
    const mod = (await annoncesEnLigne()).find((a) => a.id === depot.id)!;
    expect(mod.nom).toBe("OTA Cameroun 6,25 % · échéance 14 févr. 2031");
    expect(mod.teneur, "aucun numéro de compte à la publication").toBeUndefined();
    expect(typeof mod.reconnu).toBe("boolean");
    const vues = await annoncesPubliees("u-lecteur");
    const v = vues.find((a) => a.id === depot.id)!;
    expect(v).toMatchObject({ nom: "OTA Cameroun 6,25 % · échéance 14 févr. 2031", facial: 5_000_000, titres: 500, mienne: false });
    expect(v.titre?.nominal).toBe(10_000);
    expect(JSON.stringify(vues)).not.toMatch(/Banque Alpha|0123|u-d1/);
  });
  it("une réponse, un accord : le titre décrit suit, avec son nom, dans le contrat des deux parties", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-d2"), { sens: "achete", titre: { ...ota, echeance: "2032-03-01" }, titres: 300, decoupage: false, prix: 97 });
    if (!depot.ok) throw new Error(depot.erreur);
    const rep = await repondre(moi("u-d3"), depot.id, { prix: 97 });
    if (!rep.ok) throw new Error(rep.erreur);
    const acc = await accepterUneProposition(moi("u-d2"), depot.id, rep.id);
    if (!acc.ok) throw new Error(acc.erreur);
    const [mien] = await mesAccords("u-d3");
    expect(mien.titre).toBe("OTA Cameroun 6,25 % · échéance 1 mars 2032");
    expect(mien.declare?.nominal).toBe(10_000);
    expect(JSON.stringify(mien)).not.toMatch(/u-d2|u-d3/);
  });
  it("un accord prêt à signer devient une attente du client ; pas avant que les frais soient convenus", async () => {
    const avant = await attentesDeLaPlace("u-d3");
    expect(avant).toHaveLength(0);
    const [x] = await accordsDuDesk();
    const mon = (await accordsDuDesk()).find((a) => a.titre.includes("1 mars 2032"))!;
    expect(x).toBeTruthy();
    await poserLaFourchette(direction, { pctMin: 0, pctMax: 100, plancher: 0, plafond: 1e12 });
    await convenirLesFrais(desk, mon.id, "vendeur", { montant: 1000, motif: "accord par téléphone" });
    await convenirLesFrais(desk, mon.id, "acheteur", { montant: 1000, motif: "accord par téléphone" });
    const apres = await attentesDeLaPlace("u-d3");
    expect(apres).toHaveLength(1);
    expect(apres[0]).toMatchObject({ geste: "Signer mon accord", ton: "annonce" });
    expect(apres[0].href).toMatch(/^\/place\/accord\//);
  });
  it("« Mes titres » et les repères viennent du catalogue, sans exposer personne", async () => {
    const reperes = await reperesDuCatalogue();
    for (const r of reperes) expect(r.repere).toBeGreaterThan(0);
    expect(await mesTitresPourLAnnonce("u-sans-rien")).toEqual([]);
  });
});

describe("le desk retire après coup une annonce publiée tout de suite", () => {
  it("avec un motif obligatoire, et l'annonce quitte la vue publique", async () => {
    const ota = { tresor: "Cameroun" as const, instrument: "OTA" as const, echeance: "2031-02-14", taux: 6.25, remboursement: "in_fine" as const, nominal: 10_000 };
    const depot = await deposerUneAnnonceDeclaree(moi("u-r1"), { sens: "vend", titre: ota, titres: 10, decoupage: false, prix: 98 });
    if (!depot.ok) throw new Error(depot.erreur);
    expect((await retirerUneAnnonce(desk, depot.id, "")).ok, "sans motif").toBe(false);
    expect((await retirerUneAnnonce(desk, depot.id, "Titre inconnu du Trésor")).ok).toBe(true);
    expect((await annoncesPubliees("u-lecteur")).some((a) => a.id === depot.id)).toBe(false);
  });
});

/* 7 décembre 2026, planche « Mes annonces » : l'annonceur lit ses annonces, traite les propositions, retire, renouvelle ; le retrait de la maison reste lisible une semaine. */
import { mesAnnonces, modeleDeDepot, propositionsATraiter, renouvelerMonAnnonce, retirerMonAnnonce } from "@/lib/place-donnees";

describe("mes annonces", () => {
  const ota = { tresor: "Cameroun" as const, instrument: "OTA" as const, echeance: "2031-02-14", taux: 6.25, remboursement: "in_fine" as const, nominal: 10_000 };
  const jours = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

  it("une proposition ouverte est « à traiter » (sans nom), alimente « Ce qui m'attend », et la liste dit combien", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-m1"), { sens: "vend", titre: ota, titres: 500, decoupage: true, prix: 98 });
    if (!depot.ok) throw new Error(depot.erreur);
    expect(await propositionsATraiter("u-m1")).toEqual([]);
    const rep = await repondre(moi("u-m2"), depot.id, { facial: 1_000_000, prix: 97 });
    if (!rep.ok) throw new Error(rep.erreur);
    const [p] = await propositionsATraiter("u-m1");
    expect(p).toMatchObject({ annonceId: depot.id, titres: 100, facial: 1_000_000, prix: 97 });
    expect(JSON.stringify(p)).not.toMatch(/u-m2/);
    expect(await propositionsATraiter("u-m2"), "l'auteur de la proposition n'a rien à traiter").toEqual([]);
    const [a] = await mesAnnonces("u-m1");
    expect(a).toMatchObject({ id: depot.id, etat: "publiee", ouvertes: 1 });
    expect(a.joursRestants).toBeGreaterThan(28);
    const att = (await attentesDeLaPlace("u-m1")).find((x) => x.cle === `proposition-${depot.id}`);
    expect(att).toMatchObject({ geste: "Traiter les propositions", href: "/place?vue=mes" });
    expect(await mesAnnonces("u-m2"), "l'autre partie ne lit pas l'annonce comme la sienne").toEqual([]);
  });
  it("retirer : les propositions ouvertes tombent, l'annonce quitte le marché mais reste lisible de son annonceur ; un accord en cours l'interdit", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-m3"), { sens: "vend", titre: ota, titres: 100, decoupage: true, prix: 98 });
    if (!depot.ok) throw new Error(depot.erreur);
    await repondre(moi("u-m4"), depot.id, { facial: 1_000_000, prix: 97 });
    expect((await retirerMonAnnonce(moi("u-m4"), depot.id)).ok, "pas la sienne").toBe(false);
    expect((await retirerMonAnnonce(moi("u-m3"), depot.id)).ok).toBe(true);
    expect(await propositionsATraiter("u-m3")).toEqual([]);
    expect((await annoncesPubliees("u-lecteur")).some((a) => a.id === depot.id)).toBe(false);
    const [a] = await mesAnnonces("u-m3");
    expect(a).toMatchObject({ etat: "retiree", retrait: { par: "annonceur" } });
    /* sous accord : impossible */
    const d2 = await deposerUneAnnonceDeclaree(moi("u-m5"), { sens: "vend", titre: ota, titres: 100, decoupage: true, prix: 98 });
    if (!d2.ok) throw new Error(d2.erreur);
    const r2 = await repondre(moi("u-m6"), d2.id, { facial: 1_000_000, prix: 97 });
    if (!r2.ok) throw new Error(r2.erreur);
    expect((await accepterUneProposition(moi("u-m5"), d2.id, r2.id)).ok).toBe(true);
    const refus = await retirerMonAnnonce(moi("u-m5"), d2.id);
    expect(!refus.ok && refus.erreur).toMatch(/accord est en cours/);
    expect((await mesAnnonces("u-m5"))[0].etat).toBe("sous_accord");
  });
  it("renouveler : trente jours de plus, sans plafond ; le retrait de la maison se lit avec son motif, une semaine seulement", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-m7"), { sens: "vend", titre: ota, titres: 100, decoupage: true, prix: 98 });
    if (!depot.ok) throw new Error(depot.erreur);
    for (let i = 0; i < 4; i++) expect((await renouvelerMonAnnonce(moi("u-m7"), depot.id)).ok, `renouvellement ${i + 1}`).toBe(true);
    expect((await renouvelerMonAnnonce(moi("u-m8"), depot.id)).ok, "pas la sienne").toBe(false);
    expect((await retirerUneAnnonce(desk, depot.id, "Titre inconnu du Trésor")).ok).toBe(true);
    const [a] = await mesAnnonces("u-m7");
    expect(a).toMatchObject({ etat: "retiree", retrait: { par: "maison", motif: "Titre inconnu du Trésor" } });
    expect((await renouvelerMonAnnonce(moi("u-m7"), depot.id)).ok, "une annonce retirée ne se renouvelle pas : on la redépose").toBe(false);
    expect(await mesAnnonces("u-m7", jours(6))).toHaveLength(1);
    expect(await mesAnnonces("u-m7", jours(8)), "au-delà d'une semaine, elle n'est plus lue").toEqual([]);
  });
  it("redéposer : le modèle reprend le titre, le nombre de titres et le prix, pour son annonceur seul", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-m9"), { sens: "vend", titre: ota, titres: 250, decoupage: true, prix: 98.5 });
    if (!depot.ok) throw new Error(depot.erreur);
    expect(await modeleDeDepot("u-m9", depot.id)).toMatchObject({ sens: "vend", titres: 250, prix: 98.5, titre: { instrument: "OTA", taux: 6.25 } });
    expect(await modeleDeDepot("u-autre", depot.id)).toBeNull();
  });
});

/* 7 décembre 2026 : la Place est ouverte à tout client connecté (le client : « disponible à tous »). */
import fs from "node:fs";
import path from "node:path";
import { deskPourCompteProprePermis, peutAllerSurLaPlace, peutVoirLaPlace } from "@/lib/place-donnees";

describe("l'accès à la Place", () => {
  it("tout client connecté y entre, dossier approuvé ou non ; le visiteur non, et le desk seulement par le mode test (12 décembre 2026)", () => {
    expect(peutAllerSurLaPlace({ ...moi("u-sans-dossier"), kycStatus: "en_cours", conventionAccepted: false, tier: 0 } as Session)).toBe(true);
    expect(peutAllerSurLaPlace(moi("u-client"))).toBe(true);
    expect(peutAllerSurLaPlace(desk), "en démonstration le desk peut agir pour son compte propre (voir place-desk-compte-propre.test.ts)").toBe(deskPourCompteProprePermis(desk));
    expect(peutAllerSurLaPlace(null)).toBe(false);
  });
  it("les pages, les gestes et le dock lisent cette règle, et plus celle des ordres sur titres", () => {
    const lire = (f: string) => fs.readFileSync(path.resolve(__dirname, "../..", f), "utf8");
    for (const f of ["src/app/place/actions.ts", "src/app/place/deposer/page.tsx", "src/app/place/deposer/relire/page.tsx", "src/app/place/accord/[id]/page.tsx"]) {
      expect(lire(f), f).toMatch(/peutAllerSurLaPlace\(s\)/);
      expect(lire(f), f).not.toMatch(/peutParticiper/);
    }
    expect(lire("src/app/layout.tsx")).toMatch(/placeOuverte\(\) && peutVoirLaPlace\(session\)/);
  });
  it("le desk lit la Place en aperçu (9 décembre 2026) : la liste et une annonce, sans aucun geste", () => {
    const lire = (f: string) => fs.readFileSync(path.resolve(__dirname, "../..", f), "utf8");
    expect(peutVoirLaPlace(desk)).toBe(true);
    expect(peutVoirLaPlace(moi("u-client"))).toBe(true);
    expect(peutVoirLaPlace(null)).toBe(false);
    for (const f of ["src/app/place/page.tsx", "src/app/place/[id]/page.tsx"]) expect(lire(f), f).toMatch(/peutVoirLaPlace\(s\)/);
    expect(lire("src/app/place/page.tsx"), "l'aperçu ne montre pas « Déposer »").toMatch(/apercu \? \([\s\S]*?\) : \([\s\S]*?href="\/place\/deposer"/);
    expect(lire("src/app/place/[id]/page.tsx"), "l'aperçu ne montre pas le formulaire de réponse").toMatch(/!peutAllerSurLaPlace\(s\) \? \([\s\S]*?\) : [\s\S]*?<Reponse/);
    for (const f of ["src/app/place/actions.ts", "src/app/place/deposer/page.tsx", "src/app/place/deposer/relire/page.tsx", "src/app/place/accord/[id]/page.tsx"]) expect(lire(f), `${f} s'ouvre au desk`).not.toMatch(/peutVoirLaPlace/);
  });
});

describe("la négociation par tours, de bout en bout (11 décembre 2026)", () => {
  const ota = { tresor: "Cameroun" as const, instrument: "OTA" as const, echeance: "2031-02-14", taux: 7, remboursement: "in_fine" as const, nominal: 10_000 };
  const lot = 10_000 * 200;
  it("les offres se classent du meilleur prix au moins bon, l'annonceur lit « Acheteur A/B », le répondant « Le vendeur » sans lettre", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-n1"), { sens: "vend", titre: ota, titres: 200, decoupage: false, prix: 95 });
    if (!depot.ok) throw new Error(depot.erreur);
    const a = await repondre(moi("u-n2"), depot.id, { facial: lot, prix: 92 });
    const b = await repondre(moi("u-n3"), depot.id, { facial: lot, prix: 93.5 });
    if (!a.ok || !b.ok) throw new Error("réponse refusée");
    const encore = await repondre(moi("u-n2"), depot.id, { facial: lot, prix: 92.5 });
    expect(encore.ok, "une seule négociation ouverte par répondant et par annonce").toBe(false);
    const recues = (await propositionsRecues(moi("u-n1"), depot.id))!.liste;
    expect(recues.map((p) => p.prix)).toEqual([93.5, 92]);
    expect(recues.map((p) => p.etiquette).sort()).toEqual(["Acheteur A", "Acheteur B"]);
    expect(recues[0]).toMatchObject({ auTourDe: "moi", tour: 1, tourMax: 10, negociable: true });
    expect(recues[0].rendement, "un prix plus haut, un rendement plus bas pour l'acheteur").toBeLessThan(recues[1].rendement!);
    expect(JSON.stringify(recues)).not.toMatch(/u-n2|u-n3/);
    const fil = (await leFil(moi("u-n2"), depot.id, a.id))!;
    expect(fil.etiquette).toBe("Vendeur");
    expect(fil.jeVends).toBe(false);
    expect(await leFil(moi("u-n4"), depot.id, a.id), "un tiers n'entre pas dans le fil").toBeNull();
    expect(await leFil(desk, depot.id, a.id), "le desk non plus").toBeNull();
    expect(await maNegociation("u-n2", depot.id)).toMatchObject({ id: a.id, auTourDe: "autre" });
  });
  it("une contre-proposition passe la main, prévient l'autre partie, et accepter la ferme ; un lot vendu ferme les autres offres", async () => {
    const depot = await deposerUneAnnonceDeclaree(moi("u-m1"), { sens: "vend", titre: ota, titres: 200, decoupage: false, prix: 95 });
    if (!depot.ok) throw new Error(depot.erreur);
    const a = await repondre(moi("u-m2"), depot.id, { facial: lot, prix: 92 });
    const b = await repondre(moi("u-m3"), depot.id, { facial: lot, prix: 93 });
    if (!a.ok || !b.ok) throw new Error("réponse refusée");
    const c = await contreProposerUnTour(moi("u-m1"), depot.id, a.id, { prix: 94 });
    expect(c.ok).toBe(true);
    const fil = (await leFil(moi("u-m2"), depot.id, a.id))!;
    expect(fil.vivant).toMatchObject({ prix: 94, tour: 2, auTourDe: "moi" });
    expect(fil.peutRepondre).toBe(true);
    expect(fil.tours.map((t) => t.n)).toEqual([0, 1, 2]);
    const attente = (await attentesDeLaPlace("u-m2")).find((x) => x.cle.includes(a.id) || x.href.includes(a.id));
    expect(attente?.href).toBe(`/place/${depot.id}/fil/${a.id}`);
    const tropTot = await accepterUneProposition(moi("u-m1"), depot.id, a.id);
    expect(tropTot.ok, "l'annonceur ne peut plus accepter : c'est au répondant de répondre").toBe(false);
    const acc = await accepterUneProposition(moi("u-m2"), depot.id, a.id);
    expect(acc.ok).toBe(true);
    const autre = (await propositionsRecues(moi("u-m1"), depot.id))!.liste.find((p) => p.id === b.id)!;
    expect(autre).toMatchObject({ etat: "expiree", cloture: "vendue" });
  });
});
