import { describe, expect, it } from "vitest";
import { fluxDeLAnnonce } from "@/lib/domain/annonce-flux";
import { validerLeTitre, type TitreDeclare } from "@/lib/domain/place-de-marche";

const ota: TitreDeclare = { tresor: "République centrafricaine", instrument: "OTA", echeance: "2028-02-14", taux: 6.5, nominal: 10_000, remboursement: "in_fine" };

describe("ce qu'un titre annoncé verse et ce que l'acheteur règle (7 décembre 2026, planche « Annonces du secondaire »)", () => {
  it("un OTA in fine annuel : un coupon par an, le capital au bout, le coupon couru de la planche", () => {
    const f = fluxDeLAnnonce(ota, 500, 97, "2026-12-07")!;
    expect(f.versements).toEqual([
      { date: "2027-02-14", coupon: 325_000, capital: 0 },
      { date: "2028-02-14", coupon: 325_000, capital: 5_000_000 },
    ]);
    expect(f.couru).toMatchObject({ jours: 296, total: 263_562 });
    expect(f.valeur).toBe(4_850_000);
    expect(f.aRegler, "le prix net plus le coupon couru").toBe(4_850_000 + 263_562);
    expect(f.supposition).toBe(false);
  });
  it("la périodicité change les flux : semestriel, deux coupons par an", () => {
    const f = fluxDeLAnnonce({ ...ota, periodicite: 2 }, 500, 97, "2026-12-07")!;
    expect(f.versements.length, "février 2027, août 2027, février 2028").toBe(3);
    expect(f.versements[0].coupon).toBe(162_500);
    expect(f.versements.reduce((s, x) => s + x.capital, 0)).toBe(5_000_000);
  });
  it("un amortissable est supposé en parts égales, et la page le dit", () => {
    const f = fluxDeLAnnonce({ ...ota, echeance: "2029-03-01", remboursement: "amortissable", periodicite: 2, taux: 6 }, 100, 98, "2026-12-07")!;
    expect(f.supposition).toBe(true);
    expect(f.versements.map((x) => x.capital)).toEqual([200_000, 200_000, 200_000, 200_000, 200_000]);
  });
  it("un bon n'a ni coupon ni coupon couru : un seul flux, le nominal à l'échéance", () => {
    const f = fluxDeLAnnonce({ tresor: "Cameroun", instrument: "BTA", echeance: "2027-06-01", taux: 5, nominal: 1_000_000 }, 10, 96.5, "2026-12-07")!;
    expect(f.versements).toEqual([{ date: "2027-06-01", coupon: 0, capital: 10_000_000 }]);
    expect(f.couru).toBeUndefined();
    expect(f.aRegler).toBe(9_650_000);
  });
  it("rien tant que le prix ou le nombre de titres manque", () => {
    expect(fluxDeLAnnonce(ota, 0, 97, "2026-12-07")).toBeUndefined();
    expect(fluxDeLAnnonce(ota, 10, 0, "2026-12-07")).toBeUndefined();
  });
  it("la périodicité est annuelle, semestrielle ou trimestrielle, et un bon n'en a pas", () => {
    expect(validerLeTitre({ ...ota, periodicite: 4 }, "2026-12-07").ok).toBe(true);
    expect(validerLeTitre({ ...ota, periodicite: 3 as never }, "2026-12-07").ok).toBe(false);
    expect(validerLeTitre({ tresor: "Cameroun", instrument: "BTA", echeance: "2027-06-01", taux: 5, nominal: 1_000_000, periodicite: 1 }, "2026-12-07").ok).toBe(false);
  });
});
