import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  accepter,
  annuler,
  auTourDe,
  contreProposer,
  decliner,
  expirerLesPropositions,
  fermerLesOffresDuLotVendu,
  fiabiliteDe,
  HEURES_D_UN_TOUR,
  prixAuPas,
  tourVivant,
  TOURS_MAX,
  type Proposition,
  bloquer,
  convenirDesFrais,
  creerUneAnnonce,
  echouer,
  expirerLesAccords,
  fraisDeLaPartie,
  facialDe,
  facialDeLAccord,
  fraisPermis,
  HEURES_D_UN_ACCORD,
  mettreAJourLesAnnonces,
  peutEtreSigne,
  prixDansLEcart,
  proposer,
  publier,
  quantiteOfferte,
  refuser,
  regler,
  signer,
  valeurDeLAccord,
  vuePublique,
  type Accord,
  type Annonce,
  type FourchetteDeFrais,
} from "@/lib/domain/place-de-marche";

/* LA PLACE DE MARCHÉ DE GRÉ À GRÉ (28 novembre 2026) : annonces anonymes, propositions de prix, accord de principe sous 72 h, ventes partielles, frais dans une fourchette, règlement dans l'ordre. */
const T0 = "2026-12-01T09:00:00.000Z";
/* Un nominal de 1 000 000 FCFA par titre, pour que les sommes de l'exemple tiennent dans la fourchette. */
const NOMINAL = 1_000_000;
const FOURCHETTE: FourchetteDeFrais = { pctMin: 0.2, pctMax: 0.6, plancher: 5_000, plafond: 200_000 };

const annoncePubliee = (o: Partial<Annonce> = {}): Annonce => {
  const c = creerUneAnnonce({ id: "a1", sens: "vend", offerId: "ota-1", porteur: "p-vendeur", quantite: 100, nominal: NOMINAL, decoupage: true, prix: 96, unite: "pct", le: T0 });
  if (!c.ok) throw new Error(c.erreur);
  const p = publier(c.annonce, "desk-1", T0);
  if (!p.ok) throw new Error(p.erreur);
  return { ...p.annonce, ...o };
};
const accordPour = (a: Annonce, quantite = 40, existants: Accord[] = []): Accord => {
  const pr = proposer(a, existants, { id: "pr1", porteur: "p-acheteur", quantite, prix: 95, le: T0 });
  if (!pr.ok) throw new Error(pr.erreur);
  const ac = accepter(a, existants, pr.proposition, "x1", T0);
  if (!ac.ok) throw new Error(ac.erreur);
  return ac.accord;
};
const avecFrais = (x: Accord): Accord => {
  const valeur = valeurDeLAccord(x);
  const f = { montant: 100_000, par: "desk-1", le: T0, motif: "convenu par téléphone" };
  const a = convenirDesFrais(x, "vendeur", f, valeur, FOURCHETTE);
  if (!a.ok) throw new Error(a.erreur);
  const b = convenirDesFrais(a.accord, "acheteur", { ...f, montant: 90_000 }, valeur, FOURCHETTE);
  if (!b.ok) throw new Error(b.erreur);
  return b.accord;
};

describe("l'annonce et sa modération", () => {
  it("elle naît en attente du desk, et la quantité est un entier d'au moins un titre", () => {
    const c = creerUneAnnonce({ id: "a", sens: "vend", offerId: "o", porteur: "p", quantite: 10, nominal: NOMINAL, decoupage: true, prix: 96, unite: "pct", le: T0 });
    expect(c.ok && c.annonce.etat).toBe("en_moderation");
    expect(creerUneAnnonce({ id: "a", sens: "vend", offerId: "o", porteur: "p", quantite: 0, nominal: NOMINAL, decoupage: true, prix: 96, unite: "pct", le: T0 }).ok).toBe(false);
    expect(creerUneAnnonce({ id: "a", sens: "vend", offerId: "o", porteur: "p", quantite: 1.5, nominal: NOMINAL, decoupage: true, prix: 96, unite: "pct", le: T0 }).ok).toBe(false);
    expect(creerUneAnnonce({ id: "a", sens: "vend", offerId: "o", porteur: "p", quantite: 1, nominal: NOMINAL, decoupage: true, prix: 0, unite: "pct", le: T0 }).ok).toBe(false);
  });
  it("le desk publie (trente jours) ou refuse avec un motif obligatoire", () => {
    const a = annoncePubliee();
    expect(a.etat).toBe("publiee");
    expect(Date.parse(a.expireLe!) - Date.parse(T0)).toBe(30 * 86_400_000);
    const c = creerUneAnnonce({ id: "b", sens: "achete", offerId: "o", porteur: "p", quantite: 5, nominal: NOMINAL, decoupage: true, prix: 90, unite: "pct", le: T0 });
    if (!c.ok) throw new Error();
    expect(refuser(c.annonce, "desk", T0, " ").ok).toBe(false);
    const r = refuser(c.annonce, "desk", T0, "ligne non admise");
    expect(r.ok && r.annonce.moderation?.motif).toBe("ligne non admise");
    expect(publier(a, "desk", T0).ok).toBe(false);
  });
  it("la vue publique ne porte jamais le porteur", () => {
    const v = vuePublique(annoncePubliee(), []);
    expect(JSON.stringify(v)).not.toMatch(/p-vendeur|porteur/);
    expect(v.titresOfferts).toBe(100);
  });
});

describe("les propositions : un prix, une quantité, jamais de message", () => {
  it("nul ne répond à sa propre annonce", () => {
    expect(proposer(annoncePubliee(), [], { id: "p", porteur: "p-vendeur", quantite: 10, prix: 95, le: T0 }).ok).toBe(false);
  });
  it("la quantité est partielle permise, mais bornée par ce qui reste offert", () => {
    const a = annoncePubliee();
    expect(proposer(a, [], { id: "p", porteur: "x", quantite: 100, prix: 95, le: T0 }).ok).toBe(true);
    expect(proposer(a, [], { id: "p", porteur: "x", quantite: 101, prix: 95, le: T0 }).ok).toBe(false);
    const accord = accordPour(a, 40);
    expect(quantiteOfferte(a, [accord])).toBe(60);
    expect(proposer(a, [accord], { id: "p", porteur: "y", quantite: 61, prix: 95, le: T0 }).ok).toBe(false);
    expect(proposer(a, [accord], { id: "p", porteur: "y", quantite: 60, prix: 95, le: T0 }).ok).toBe(true);
  });
  it("une annonce expirée ou non publiée ne reçoit rien", () => {
    expect(proposer(annoncePubliee(), [], { id: "p", porteur: "x", quantite: 1, prix: 95, le: "2027-02-01T00:00:00.000Z" }).ok).toBe(false);
    expect(proposer(annoncePubliee({ etat: "en_moderation" }), [], { id: "p", porteur: "x", quantite: 1, prix: 95, le: T0 }).ok).toBe(false);
  });
  it("sans repère ni écart posé, le prix n'est pas encadré ; avec les deux, il l'est", () => {
    expect(prixDansLEcart(50, undefined, undefined)).toBe(true);
    expect(prixDansLEcart(50, 96, undefined)).toBe(true);
    expect(prixDansLEcart(50, undefined, 5)).toBe(true);
    expect(prixDansLEcart(94, 96, 5)).toBe(true);
    expect(prixDansLEcart(80, 96, 5)).toBe(false);
    expect(proposer(annoncePubliee(), [], { id: "p", porteur: "x", quantite: 1, prix: 80, le: T0 }, 96, 5).ok).toBe(false);
  });
});

describe("l'accord de principe : soixante-douze heures", () => {
  it("l'annonceur vendeur fait de l'annonceur le vendeur ; l'annonceur acheteur, l'acheteur", () => {
    const v = accordPour(annoncePubliee({ sens: "vend" }));
    expect([v.vendeur, v.acheteur]).toEqual(["p-vendeur", "p-acheteur"]);
    const a = annoncePubliee({ sens: "achete", porteur: "p-acheteur" });
    const pr = proposer(a, [], { id: "q", porteur: "p-vendeur", quantite: 10, prix: 95, le: T0 });
    if (!pr.ok) throw new Error();
    const ac = accepter(a, [], pr.proposition, "x2", T0);
    expect(ac.ok && [ac.accord.vendeur, ac.accord.acheteur]).toEqual(["p-vendeur", "p-acheteur"]);
  });
  it("il vit 72 heures, puis tombe, et la quantité retenue revient à l'annonce", () => {
    const a = annoncePubliee();
    const x = accordPour(a, 40);
    expect(HEURES_D_UN_ACCORD).toBe(72);
    expect(Date.parse(x.expireLe) - Date.parse(x.creeLe)).toBe(72 * 3_600_000);
    expect(expirerLesAccords([x], "2026-12-04T08:59:00.000Z")[0].etat).toBe("accord_de_principe");
    const apres = expirerLesAccords([x], "2026-12-04T09:01:00.000Z");
    expect(apres[0].etat).toBe("expire");
    expect(quantiteOfferte(a, apres)).toBe(100);
  });
  it("la valeur d'un accord : quantité × nominal × prix % pour une dette, quantité × prix pour une action", () => {
    expect(valeurDeLAccord({ quantite: 40, nominal: 10_000, prix: 95, unite: "pct" })).toBe(380_000);
    expect(valeurDeLAccord({ quantite: 20, nominal: 0, prix: 45_000, unite: "fcfa" })).toBe(900_000);
  });
});

describe("on parle en facial, et le découpage est un choix de l'annonceur", () => {
  it("le facial est le nominal total ; la vue publique le dit d'abord, avec le nombre de titres à côté", () => {
    expect(facialDe(50_000, 10_000)).toBe(500_000_000);
    const a = annoncePubliee({ quantite: 50_000, nominal: 10_000 });
    const v = vuePublique(a, []);
    expect(v).toMatchObject({ facial: 500_000_000, facialOffert: 500_000_000, titres: 50_000, titresOfferts: 50_000, decoupage: true });
  });
  it("le facial offert baisse de ce que retient un accord", () => {
    const a = annoncePubliee({ quantite: 50_000, nominal: 10_000 });
    const x = accordPour(a, 20_000);
    expect(facialDeLAccord(x)).toBe(200_000_000);
    expect(vuePublique(a, [x])).toMatchObject({ facialOffert: 300_000_000, titresOfferts: 30_000 });
  });
  it("découpage permis : une partie du facial s'échange ; non permis : tout ou rien", () => {
    const permis = annoncePubliee({ quantite: 100, decoupage: true });
    expect(proposer(permis, [], { id: "p", porteur: "x", quantite: 40, prix: 95, le: T0 }).ok).toBe(true);
    const ferme = annoncePubliee({ quantite: 100, decoupage: false });
    const refus = proposer(ferme, [], { id: "p", porteur: "x", quantite: 40, prix: 95, le: T0 });
    expect(refus.ok).toBe(false);
    expect(!refus.ok && refus.erreur).toMatch(/découpage n'est pas permis.*100 titre/);
    expect(proposer(ferme, [], { id: "p", porteur: "x", quantite: 100, prix: 95, le: T0 }).ok).toBe(true);
  });
  it("sans découpage, la totalité encore offerte est exigée même après un accord éteint", () => {
    const ferme = annoncePubliee({ quantite: 100, decoupage: false });
    const x = accordPour({ ...ferme, decoupage: true }, 100);
    expect(proposer(ferme, [{ ...x, etat: "expire" }], { id: "p", porteur: "y", quantite: 100, prix: 95, le: T0 }).ok).toBe(true);
  });
  it("le nominal est obligatoire", () => {
    expect(creerUneAnnonce({ id: "a", sens: "vend", offerId: "o", porteur: "p", quantite: 1, nominal: 0, decoupage: true, prix: 96, unite: "pct", le: T0 }).ok).toBe(false);
  });
});

describe("les frais, convenus par partie, dans la fourchette de la direction", () => {
  const x = () => accordPour(annoncePubliee(), 40);
  const valeur = 38_000_000;
  it("la fourchette tient compte du plancher et du plafond", () => {
    expect(fraisPermis(valeur, FOURCHETTE)).toEqual({ min: 76_000, max: 200_000 });
    expect(fraisPermis(100_000, FOURCHETTE)).toEqual({ min: 5_000, max: 5_000 });
    expect(fraisPermis(500_000_000, FOURCHETTE)).toEqual({ min: 200_000, max: 200_000 });
  });
  it("dans la fourchette, le motif suffit ; hors fourchette, la dérogation de la direction est nécessaire", () => {
    const f = { montant: 100_000, par: "desk-1", le: T0, motif: "convenu" };
    expect(convenirDesFrais(x(), "vendeur", f, valeur, FOURCHETTE).ok).toBe(true);
    expect(convenirDesFrais(x(), "vendeur", { ...f, montant: 2_000 }, valeur, FOURCHETTE).ok).toBe(false);
    expect(convenirDesFrais(x(), "vendeur", { ...f, montant: 300_000 }, valeur, FOURCHETTE).ok).toBe(false);
    const d = { par: "direction", le: T0, motif: "gros volume" };
    expect(convenirDesFrais(x(), "vendeur", { ...f, montant: 300_000, derogation: d }, valeur, FOURCHETTE).ok).toBe(true);
    expect(convenirDesFrais(x(), "vendeur", { ...f, montant: 300_000, derogation: { ...d, motif: "" } }, valeur, FOURCHETTE).ok).toBe(false);
  });
  it("un motif est toujours obligatoire", () => {
    expect(convenirDesFrais(x(), "vendeur", { montant: 100_000, par: "desk", le: T0, motif: "" }, valeur, FOURCHETTE).ok).toBe(false);
  });
  it("chaque partie ne lit que ses frais", () => {
    const a = avecFrais(x());
    expect(fraisDeLaPartie(a, "vendeur")).toBe(100_000);
    expect(fraisDeLaPartie(a, "acheteur")).toBe(90_000);
  });
});

describe("la signature et le règlement, dans l'ordre", () => {
  it("on ne signe pas sans les frais des deux parties, ni après les 72 heures", () => {
    const sans = accordPour(annoncePubliee());
    expect(peutEtreSigne(sans)).toBe(false);
    expect(signer(sans, "vendeur", T0).ok).toBe(false);
    const x = avecFrais(sans);
    expect(peutEtreSigne(x)).toBe(true);
    expect(signer(x, "vendeur", "2026-12-05T00:00:00.000Z").ok).toBe(false);
  });
  it("avec les deux signatures l'accord est signé ; une partie ne signe pas deux fois", () => {
    const x = avecFrais(accordPour(annoncePubliee()));
    const v = signer(x, "vendeur", T0);
    if (!v.ok) throw new Error(v.erreur);
    expect(v.accord.etat).toBe("accord_de_principe");
    expect(signer(v.accord, "vendeur", T0).ok).toBe(false);
    const a = signer(v.accord, "acheteur", T0);
    expect(a.ok && a.accord.etat).toBe("signe");
  });
  const signe = (): Accord => {
    const x = avecFrais(accordPour(annoncePubliee()));
    const v = signer(x, "vendeur", T0);
    const a = v.ok ? signer(v.accord, "acheteur", T0) : v;
    if (!a.ok) throw new Error(a.erreur);
    return a.accord;
  };
  it("rien n'est bloqué avant les deux signatures ; l'échange attend les fonds ET les titres", () => {
    const avant = avecFrais(accordPour(annoncePubliee()));
    expect(bloquer(avant, "fonds", T0).ok).toBe(false);
    const s = signe();
    expect(regler(s, T0).ok).toBe(false);
    const f = bloquer(s, "fonds", T0);
    if (!f.ok) throw new Error();
    expect(f.accord.etat).toBe("signe");
    expect(regler(f.accord, T0).ok).toBe(false);
    const t = bloquer(f.accord, "titres", T0, "INSTR-001");
    if (!t.ok) throw new Error();
    expect(t.accord.etat).toBe("bloque");
    const r = regler(t.accord, T0, "LIV-001");
    expect(r.ok && r.accord.etat).toBe("regle");
  });
  it("un échec débloque tout ; un accord de principe seul peut être annulé, un contrat non", () => {
    const s = signe();
    const f = bloquer(s, "fonds", T0);
    if (!f.ok) throw new Error();
    const e = echouer(f.accord);
    expect(e.ok && [e.accord.etat, e.accord.bloque]).toEqual(["echec", {}]);
    expect(annuler(s).ok).toBe(false);
    expect(annuler(accordPour(annoncePubliee())).ok).toBe(true);
  });
});

describe("la vie de l'annonce", () => {
  it("elle est conclue quand tout est réglé, expirée après sa durée sans accord vivant", () => {
    const a = annoncePubliee({ quantite: 40 });
    const x = avecFrais(accordPour(a, 40));
    const s = signer(x, "vendeur", T0);
    const s2 = s.ok ? signer(s.accord, "acheteur", T0) : s;
    if (!s2.ok) throw new Error();
    const b1 = bloquer(s2.accord, "fonds", T0);
    const b2 = b1.ok ? bloquer(b1.accord, "titres", T0, "INSTR-002") : b1;
    const r = b2.ok ? regler(b2.accord, T0, "LIV-002") : b2;
    if (!r.ok) throw new Error();
    expect(mettreAJourLesAnnonces([a], [r.accord], T0)[0].etat).toBe("conclue");
    expect(mettreAJourLesAnnonces([annoncePubliee()], [], "2027-02-01T00:00:00.000Z")[0].etat).toBe("expiree");
    const vivant = accordPour(annoncePubliee(), 10);
    expect(mettreAJourLesAnnonces([annoncePubliee()], [vivant], "2027-02-01T00:00:00.000Z")[0].etat).toBe("publiee");
  });
});

describe("le domaine ne dépend de rien", () => {
  it("aucune importation : il se lit du serveur comme du navigateur", () => {
    const d = readFileSync("src/lib/domain/place-de-marche.ts", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(d).not.toMatch(/^import /m);
  });
});

/* 28 novembre 2026 : le facial minimum d'un échange (solde permis) et l'écart au repère. */
describe("facial minimum et écart au repère", () => {
  const a = creerUneAnnonce({ id: "m1", sens: "vend", offerId: "o", porteur: "p-v", quantite: 100, nominal: 1_000_000, decoupage: true, prix: 95, unite: "pct", le: "2026-11-28T08:00:00Z" });
  if (!a.ok) throw new Error(a.erreur);
  const pub = publier(a.annonce, "desk", "2026-11-28T09:00:00Z");
  if (!pub.ok) throw new Error(pub.erreur);
  const ouverte = pub.annonce;
  const rep = (quantite: number, prix = 95) => proposer(ouverte, [], { id: "x", porteur: "p-a", quantite, prix, le: "2026-11-28T10:00:00Z" }, 95, 10, 5_000_000);

  it("une proposition sous le minimum est refusée, au minimum ou au-dessus elle passe", () => {
    expect(rep(4).ok).toBe(false);
    expect(rep(5).ok).toBe(true);
    expect(rep(100).ok).toBe(true);
  });
  it("solder ce qui reste est permis même sous le minimum", () => {
    const r = proposer(ouverte, [{ id: "ac", annonceId: "m1", propositionId: "p", offerId: "o", vendeur: "p-v", acheteur: "p-b", quantite: 98, nominal: 1_000_000, prix: 95, unite: "pct", etat: "accord_de_principe", creeLe: "2026-11-28T09:30:00Z", expireLe: "2026-12-01T09:30:00Z", frais: {}, signatures: {}, bloque: {} }], { id: "x", porteur: "p-a", quantite: 2, prix: 95, le: "2026-11-28T10:00:00Z" }, 95, 10, 5_000_000);
    expect(r.ok).toBe(true);
  });
  it("sans minimum posé, aucune contrainte de montant", () => {
    expect(proposer(ouverte, [], { id: "x", porteur: "p-a", quantite: 1, prix: 95, le: "2026-11-28T10:00:00Z" }, 95, 10, 0).ok).toBe(true);
  });
  it("un prix au-delà de l'écart permis au repère est refusé, dans l'écart il passe", () => {
    expect(rep(10, 106).ok).toBe(false);
    expect(rep(10, 104).ok).toBe(true);
    expect(rep(10, 85).ok).toBe(false);
  });
});

/* 28 novembre 2026, option B : les titres restent chez le teneur de compte ; chaque passage garde sa pièce. */
describe("les références du règlement", () => {
  const signe = (): Accord => ({ id: "r1", annonceId: "a", propositionId: "p", offerId: "o", vendeur: "v", acheteur: "b", quantite: 10, nominal: 1_000_000, prix: 95, unite: "pct", etat: "signe", creeLe: T0, expireLe: "2099-01-01T00:00:00Z", frais: {}, signatures: { vendeur: T0, acheteur: T0 }, bloque: {} });
  it("bloquer les titres exige le numéro de l'instruction de livraison, qui est gardé", () => {
    expect(bloquer(signe(), "titres", T0).ok).toBe(false);
    expect(bloquer(signe(), "titres", T0, "ab").ok).toBe(false);
    const r = bloquer(signe(), "titres", T0, "INSTR-9");
    expect(r.ok && r.accord.references?.titres).toBe("INSTR-9");
  });
  it("bloquer les fonds n'exige une référence que si le séquestre est exigé", () => {
    expect(bloquer(signe(), "fonds", T0).ok).toBe(true);
    expect(bloquer(signe(), "fonds", T0, "", true).ok).toBe(false);
    const r = bloquer(signe(), "fonds", T0, "VIR-77", true);
    expect(r.ok && r.accord.references?.fonds).toBe("VIR-77");
  });
  it("régler exige la confirmation de livraison, qui est gardée", () => {
    const f = bloquer(signe(), "fonds", T0);
    const t = f.ok ? bloquer(f.accord, "titres", T0, "INSTR-1") : f;
    if (!t.ok) throw new Error(t.erreur);
    expect(regler(t.accord, T0).ok).toBe(false);
    const r = regler(t.accord, T0, "LIV-5");
    expect(r.ok && r.accord.references).toMatchObject({ titres: "INSTR-1", livraison: "LIV-5" });
  });
});

/* 30 novembre 2026 : le titre décrit par l'annonceur (planche « Formulaire d'annonce »). */
import { TRESORS, dateEnClair, dureeRestante, erreurDIsin, libelleDuTitre, memeTitre, repereDuTitre, tauxEnClair, tresorDuPays, validerLeTitre, type TitreDeclare } from "@/lib/domain/place-de-marche";

describe("le titre décrit par l'annonceur", () => {
  const AUJ = "2026-11-30";
  const ota: TitreDeclare = { tresor: "Cameroun", instrument: "OTA", echeance: "2031-02-14", taux: 6.25, remboursement: "in_fine", nominal: 10_000, isin: "CM0000000014" };
  const bta: TitreDeclare = { tresor: "Gabon", instrument: "BTA", echeance: "2027-06-09", taux: 5.4, nominal: 1_000_000 };

  it("se nomme comme un communiqué : instrument, Trésor, taux, échéance", () => {
    expect(libelleDuTitre(ota)).toBe("OTA Cameroun 6,25 % · échéance 14 févr. 2031");
    expect(libelleDuTitre({ ...ota, tresor: "République centrafricaine", taux: 7 })).toBe("OTA Centrafrique 7 % · échéance 14 févr. 2031");
    expect(dateEnClair("2031-02-14")).toBe("14 févr. 2031");
    expect(tauxEnClair(5.4)).toBe("5,4");
  });
  it("a les six Trésors de la zone, avec le préfixe de leur ISIN", () => {
    expect(TRESORS.map((t) => t.isin)).toEqual(["CM", "CG", "GA", "GQ", "CF", "TD"]);
    expect(tresorDuPays("République centrafricaine")).toBe("République centrafricaine");
    expect(tresorDuPays("Guinée Équatoriale")).toBe("Guinée équatoriale");
    expect(tresorDuPays("Maroc")).toBeUndefined();
  });
  it("un OTA et un BTA bien formés passent ; le BTA n'a pas de mode de remboursement", () => {
    expect(validerLeTitre(ota, AUJ).ok).toBe(true);
    expect(validerLeTitre(bta, AUJ).ok).toBe(true);
    expect(validerLeTitre({ ...bta, remboursement: "in_fine" }, AUJ).ok).toBe(false);
    expect(validerLeTitre({ ...ota, remboursement: undefined }, AUJ).ok).toBe(false);
  });
  it("refuse, à l'endroit du champ : taux hors de 0 à 30 %, échéance passée, nominal nul, ISIN mal formé ou d'un autre Trésor", () => {
    const e = (t: TitreDeclare) => {
      const r = validerLeTitre(t, AUJ);
      return r.ok ? "" : r.erreur;
    };
    expect(e({ ...ota, taux: 65 })).toMatch(/0 à 30/);
    expect(e({ ...ota, echeance: "2025-02-14" })).toMatch(/passée/);
    expect(e({ ...ota, echeance: "14/02/2031" })).toMatch(/jour, mois, année/);
    expect(e({ ...ota, nominal: 0 })).toMatch(/nominale/);
    expect(e({ ...ota, isin: "CM12" })).toMatch(/12 signes/);
    expect(e({ ...ota, isin: "GA0000000014" })).toMatch(/commence par CM/);
    expect(erreurDIsin("", "Cameroun")).toBeUndefined();
  });
  it("dit le temps qui reste avant l'échéance, et rien quand la date est passée", () => {
    expect(dureeRestante("2031-02-14", AUJ)).toEqual({ ans: 4, mois: 2 });
    expect(dureeRestante("2027-06-09", AUJ)).toEqual({ ans: 0, mois: 6 });
    expect(dureeRestante("2025-01-01", AUJ)).toBeUndefined();
    expect(dureeRestante("n'importe quoi", AUJ)).toBeUndefined();
  });
  it("une annonce décrite se crée sans ligne du catalogue, sans numéro de compte", () => {
    const base = { id: "t1", sens: "vend" as const, titre: ota, porteur: "p-v", quantite: 50_000, nominal: 1, decoupage: true, prix: 98.5, unite: "pct" as const, le: `${AUJ}T08:00:00Z` };
    const ok = creerUneAnnonce({ ...base });
    expect(ok.ok && ok.annonce.nominal).toBe(10_000);
    expect(ok.ok && ok.annonce.offerId).toBeUndefined();
    expect(creerUneAnnonce({ ...base, sens: "achete" }).ok).toBe(true);
    expect(creerUneAnnonce({ ...base, titre: undefined }).ok).toBe(false);
  });
  it("la vue publique porte le titre décrit et jamais le teneur de compte", () => {
    const c = creerUneAnnonce({ id: "t2", sens: "vend", titre: ota, teneur: "Banque Alpha · compte 0123", porteur: "p-v", quantite: 100, nominal: 1, decoupage: false, prix: 98, unite: "pct", le: `${AUJ}T08:00:00Z` });
    if (!c.ok) throw new Error(c.erreur);
    const v = vuePublique(c.annonce, []);
    expect(v.titre?.tresor).toBe("Cameroun");
    expect(JSON.stringify(v)).not.toMatch(/Banque Alpha|0123|p-v/);
  });
  it("reconnaît une ligne du catalogue par l'ISIN, ou par le Trésor, l'instrument et l'échéance ; le repère suit", () => {
    expect(memeTitre(ota, { isin: "CM0000000014" })).toBe(true);
    expect(memeTitre(ota, { countryName: "Cameroun", kind: "OTA", maturityOn: "2031-02-14" })).toBe(true);
    expect(memeTitre(ota, { countryName: "Gabon", kind: "OTA", maturityOn: "2031-02-14" })).toBe(false);
    expect(memeTitre(ota, { countryName: "Cameroun", kind: "BTA", maturityOn: "2031-02-14" })).toBe(false);
    const reperes = [{ tresor: "Cameroun" as const, instrument: "OTA" as const, echeance: "2031-02-14", repere: 98 }];
    expect(repereDuTitre(ota, reperes)).toBe(98);
    expect(repereDuTitre(bta, reperes)).toBeUndefined();
  });
});


/* LA NÉGOCIATION PAR TOURS (11 décembre 2026) : une ligne de dette se discute en prix et en quantité ; chaque tour engage son auteur 48 h ; dix tours au plus ; accepter le tour vivant donne l'accord de principe. */
describe("la négociation par tours", () => {
  const T1 = (h: number): string => new Date(Date.parse(T0) + h * 3_600_000).toISOString();
  const ouverte = (a = annoncePubliee({ decoupage: false, quantite: 200, nominal: 1_000_000 })): { a: Annonce; p: Proposition } => {
    const r = proposer(a, [], { id: "n1", porteur: "p-acheteur", quantite: 200, prix: 92, le: T0 });
    if (!r.ok) throw new Error(r.erreur);
    return { a, p: r.proposition };
  };
  const contre = (a: Annonce, p: Proposition, par: "annonceur" | "repondant", prix: number, h: number, quantite = 200): Proposition => {
    const r = contreProposer(a, [], p, par, { quantite, prix, le: T1(h) });
    if (!r.ok) throw new Error(r.erreur);
    return r.proposition;
  };

  it("une annonce reste en ligne tant qu'une négociation y est ouverte, et expire quand elle tombe (11 décembre 2026)", () => {
    const a = annoncePubliee({ decoupage: false, quantite: 200, nominal: 1_000_000 });
    const r = proposer(a, [], { id: "n9", porteur: "p-acheteur", quantite: 200, prix: 92, le: T1(24 * 29) });
    if (!r.ok) throw new Error(r.erreur);
    const tard = r.proposition;
    expect(a.expireLe && Date.parse(a.expireLe)).toBeLessThan(Date.parse(T1(24 * 30 + 12)));
    expect(mettreAJourLesAnnonces([a], [], T1(24 * 30 + 12), [tard])[0].etat, "passé le terme, la négociation garde l'annonce").toBe("publiee");
    expect(mettreAJourLesAnnonces([a], [], T1(24 * 30 + 12), [])[0].etat, "sans négociation, elle expire").toBe("expiree");
    expect(mettreAJourLesAnnonces([a], [], T1(24 * 33), [tard])[0].etat, "le dernier tour tombé, l'annonce expire").toBe("expiree");
    expect(mettreAJourLesAnnonces([a], [], T1(24 * 30 + 12), [{ ...tard, etat: "refusee" }])[0].etat, "une négociation close ne la garde pas").toBe("expiree");
  });
  it("la première proposition d'une ligne de dette est un tour de 48 h qui engage son auteur", () => {
    const { p } = ouverte();
    expect(p.tours).toHaveLength(1);
    expect(p.tours?.[0]).toMatchObject({ n: 1, auteur: "repondant", prix: 92 });
    expect(Date.parse(p.tours?.[0].valableJusquau ?? "") - Date.parse(T0)).toBe(HEURES_D_UN_TOUR * 3_600_000);
  });
  it("une ligne qui n'est pas de la dette ne se négocie pas : un seul geste, comme avant", () => {
    const action = annoncePubliee({ unite: "fcfa", prix: 5000 });
    const r = proposer(action, [], { id: "n", porteur: "x", quantite: 1, prix: 4900, le: T0 });
    expect(r.ok && r.proposition.tours).toBeUndefined();
    const { proposition } = r as { proposition: Proposition };
    expect(contreProposer(action, [], proposition, "annonceur", { quantite: 1, prix: 4950, le: T0 }).ok).toBe(false);
  });
  it("le prix avance par pas de 0,05", () => {
    expect(prixAuPas(93.5)).toBe(true);
    expect(prixAuPas(93.05)).toBe(true);
    expect(prixAuPas(93.04)).toBe(false);
    expect(proposer(annoncePubliee(), [], { id: "n", porteur: "x", quantite: 1, prix: 93.04, le: T0 }).ok).toBe(false);
  });
  it("à chacun son tour : l'annonceur répond au répondant, puis le répondant à l'annonceur, jamais deux fois de suite", () => {
    const { a, p } = ouverte();
    expect(auTourDe(p)).toBe("annonceur");
    const refus = contreProposer(a, [], p, "repondant", { quantite: 200, prix: 93, le: T1(1) });
    expect(refus.ok ? "" : refus.erreur).toMatch(/pas votre tour/);
    const p2 = contre(a, p, "annonceur", 94, 2);
    expect(auTourDe(p2)).toBe("repondant");
    expect(contreProposer(a, [], p2, "annonceur", { quantite: 200, prix: 93.9, le: T1(3) }).ok).toBe(false);
    const p3 = contre(a, p2, "repondant", 93.5, 4);
    expect(tourVivant(p3)).toMatchObject({ n: 3, auteur: "repondant", prix: 93.5 });
    expect(p3.prix).toBe(93.5);
  });
  it("une contre-proposition engage 48 h puis le tour échoit : on ne peut plus l'accepter ni y répondre", () => {
    const { a, p } = ouverte();
    expect(accepter(a, [], p, "x", T1(47)).ok).toBe(true);
    const tard = accepter(a, [], p, "x", T1(49));
    expect(tard.ok ? "" : tard.erreur).toMatch(/expiré/);
    expect(contreProposer(a, [], p, "annonceur", { quantite: 200, prix: 93, le: T1(49) }).ok).toBe(false);
    expect(expirerLesPropositions([p], T1(49))[0].etat).toBe("expiree");
    expect(expirerLesPropositions([p], T1(47))[0].etat).toBe("ouverte");
  });
  it("dix tours au plus : au dixième il reste à accepter ou à décliner", () => {
    const { a, p: p1 } = ouverte();
    let p = p1;
    for (let n = 2; n <= TOURS_MAX; n++) p = contre(a, p, n % 2 === 0 ? "annonceur" : "repondant", 92 + n * 0.05, n);
    expect(p.tours).toHaveLength(TOURS_MAX);
    const onze = contreProposer(a, [], p, auTourDe(p), { quantite: 200, prix: 93.9, le: T1(11) });
    expect(onze.ok ? "" : onze.erreur).toMatch(/Dix tours/);
    expect(accepter(a, [], p, "x", T1(11), auTourDe(p)).ok).toBe(true);
  });
  it("seule la partie à qui le tour est adressé l'accepte : le répondant accepte la contre-proposition de l'annonceur, pas sa propre offre", () => {
    const { a, p } = ouverte();
    expect(accepter(a, [], p, "x", T1(1), "repondant").ok).toBe(false);
    const p2 = contre(a, p, "annonceur", 94, 2);
    expect(accepter(a, [], p2, "x", T1(3), "annonceur").ok).toBe(false);
    const ok = accepter(a, [], p2, "x", T1(3), "repondant");
    expect(ok.ok && ok.accord.prix).toBe(94);
    expect(ok.ok && ok.accord.acheteur).toBe("p-acheteur");
  });
  it("la quantité se négocie aussi, dans ce que l'annonce offre et son découpage", () => {
    const a = annoncePubliee({ decoupage: true, quantite: 200, nominal: 1_000_000 });
    const r = proposer(a, [], { id: "n", porteur: "p-acheteur", quantite: 200, prix: 92, le: T0 });
    if (!r.ok) throw new Error(r.erreur);
    const moins = contre(a, r.proposition, "annonceur", 94, 1, 120);
    expect(moins.quantite).toBe(120);
    expect(contreProposer(a, [], moins, "repondant", { quantite: 500, prix: 93, le: T1(2) }).ok).toBe(false);
    const toutOuRien = ouverte().a;
    const refus = contreProposer(toutOuRien, [], ouverte(toutOuRien).p, "annonceur", { quantite: 100, prix: 94, le: T1(1) });
    expect(refus.ok ? "" : refus.erreur).toMatch(/découpage/);
  });
  it("décliner clôt la négociation", () => {
    const { p } = ouverte();
    const d = decliner(p);
    expect(d.ok && d.proposition.etat).toBe("refusee");
    expect(decliner({ ...p, etat: "acceptee" }).ok).toBe(false);
  });
  it("quand le lot est pris, les autres offres se ferment « vendu » ; tant qu'il en reste, elles restent ouvertes", () => {
    const a = annoncePubliee({ decoupage: true, quantite: 200, nominal: 1_000_000 });
    const mk = (id: string, q: number, porteur: string): Proposition => {
      const r = proposer(a, [], { id, porteur, quantite: q, prix: 93, le: T0 });
      if (!r.ok) throw new Error(r.erreur);
      return r.proposition;
    };
    const [x, y, z] = [mk("x", 200, "b1"), mk("y", 120, "b2"), mk("z", 200, "b3")];
    const pris = accepter(a, [], x, "acc1", T1(1));
    if (!pris.ok) throw new Error(pris.erreur);
    const ferme = fermerLesOffresDuLotVendu(a, [pris.accord], [x, y, z], "x");
    expect(ferme.map((p) => p.id).sort()).toEqual(["y", "z"]);
    expect(ferme.every((p) => p.cloture === "vendue" && p.etat === "expiree")).toBe(true);
    const partiel = accepter(a, [], y, "acc2", T1(1));
    if (!partiel.ok) throw new Error(partiel.erreur);
    expect(fermerLesOffresDuLotVendu(a, [partiel.accord], [x, y, z], "y")).toEqual([]);
  });
  it("la tenue d'un porteur : réglés, et abandons (tombé sans sa signature quand l'autre avait signé)", () => {
    const base = { annonceId: "a", propositionId: "p", nominal: 1, prix: 95, unite: "pct" as const, creeLe: T0, expireLe: T0, frais: {}, bloque: {}, quantite: 1 };
    const accords: Accord[] = [
      { ...base, id: "1", vendeur: "v", acheteur: "u", etat: "regle", signatures: { vendeur: T0, acheteur: T0 } },
      { ...base, id: "2", vendeur: "v", acheteur: "u", etat: "regle", signatures: { vendeur: T0, acheteur: T0 } },
      { ...base, id: "3", vendeur: "v", acheteur: "u", etat: "expire", signatures: { vendeur: T0 } },
      { ...base, id: "4", vendeur: "v", acheteur: "u", etat: "expire", signatures: {} },
      { ...base, id: "5", vendeur: "w", acheteur: "u", etat: "regle", signatures: { vendeur: T0, acheteur: T0 } },
      /* Les deux ont signé : jamais l'abandon de l'un ou de l'autre, même si l'état est tombé. */
      { ...base, id: "6", vendeur: "v", acheteur: "u", etat: "expire", signatures: { vendeur: T0, acheteur: T0 } },
    ];
    expect(fiabiliteDe("v", accords)).toEqual({ regles: 2, abandons: 0 });
    expect(fiabiliteDe("u", accords)).toEqual({ regles: 3, abandons: 1 });
    expect(fiabiliteDe("z", accords)).toEqual({ regles: 0, abandons: 0 });
  });
});
