import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** La négociation sur la Place, côté écran (planche du 11 décembre 2026 : fil en trois vues, feuille 2A, tableau 3A, parcours 4A). Lecture du code, pas du rendu. */
const lire = (f: string): string => readFileSync(`src/app/place/${f}`, "utf8");
const fil = lire("[id]/fil/[pid]/Fil.tsx");
const composeur = lire("Composeur.tsx");
const annonce = lire("[id]/page.tsx");
const reponse = lire("[id]/Reponse.tsx");

describe("la négociation sur la Place, à l'écran", () => {
  it("le fil offre trois vues au choix, retenues sur l'appareil", () => {
    expect(fil).toMatch(/VUES: Vue\[\] = \["cartes", "tableau", "bulles"\]/);
    expect(fil).toContain('vue === "cartes"');
    expect(fil).toContain('vue === "tableau"');
    expect(fil).toContain('vue === "bulles"');
    expect(fil).toContain("localStorage.setItem(CLE");
    expect(fil).toContain("useSyncExternalStore");
  });

  it("aucun texte libre : ni zone de texte, ni champ de message", () => {
    for (const src of [fil, composeur, reponse]) {
      expect(src).not.toMatch(/<textarea/i);
      expect(src).not.toMatch(/name="(message|texte|commentaire)"/);
    }
  });

  it("la ligne « Frais » est écrite sans montant ni mot « commission »", () => {
    for (const src of [fil, composeur]) {
      expect(src).toContain('t("Frais")');
      expect(src).toContain("convenus avec la maison après l'accord");
      expect(src).not.toMatch(/commission|rétrocession/i);
    }
  });

  it("le parcours de l'auteur se lit sur le tableau de l'annonceur et dans le fil", () => {
    expect(annonce).toContain("fiabiliteEnTexte(t, p.fiabilite)");
    expect(fil).toContain("fiabiliteEnTexte(t, v.fiabilite)");
  });

  it("le tableau classe les offres et signale la meilleure, celle qui expire, celle à réduire", () => {
    expect(annonce).toContain('i === 0 && <em className={styles.pastille}>{t("Meilleur prix")}');
    expect(annonce).toContain('t("Expire bientôt")');
    expect(annonce).toContain('t("À réduire")');
    expect(annonce).toContain("`/place/${a.id}/fil/${p.id}`");
  });

  it("les trois gestes d'un tour sont câblés : accepter, contre-proposer, décliner", () => {
    expect(fil).toContain("useActionState<PlaceResult | null, FormData>(accepterLeTourAction");
    expect(fil).toContain("useActionState<PlaceResult | null, FormData>(declinerLeTourAction");
    expect(fil).toContain("action={contreProposerAction}");
  });

  it("la feuille de proposition annonce l'engagement avant l'envoi et avance par pas", () => {
    expect(composeur).toMatch(/Envoyer · ferme \{h\} h", \{ h: String\(HEURES_D_UN_TOUR\)/);
    expect(composeur).toContain("pose(prix - PAS_DE_PRIX)");
    expect(composeur).toContain("pose(prix + PAS_DE_PRIX)");
    expect(composeur).toContain("Un prix proposé vous engage jusqu'à son échéance");
  });

  it("un répondant déjà en négociation retrouve son fil au lieu d'un second formulaire", () => {
    expect(annonce).toContain("maNegociation(s.userId, id)");
    expect(annonce).toContain("/fil/${miens.id}");
    expect(reponse).toContain("<Composeur");
  });
});
