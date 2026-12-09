/**
 * UNE RÉPONSE DE L'AIDE EN BLOCS (9 décembre 2026, planche « Réponses de l'aide », option B ; portée : les 74 réponses, intitulés inchangés).
 *
 * Les textes ne changent pas : une réponse est un texte à lignes (`\n`) et paragraphes (`\n\n`). Une ligne qui commence par un intitulé de la liste, suivi de « : » (« Liquidité : … », « En bref : … »), devient un bloc à titre ; le reste est un bloc sans titre. Une réponse sans intitulé donne un seul bloc par paragraphe, comme avant.
 * Un intitulé est UN MOT DE LA LISTE `INTITULES`, jamais deviné : une phrase qui contient « : » (« Deux gestes : … », « C'est le risque de liquidité : … ») serait sinon coupée en titre et en reste. Un intitulé nouveau s'ajoute à la liste, avec sa version anglaise.
 */
export const INTITULES = ["En bref", "Ce que vous pouvez faire", "Ce qui peut arriver", "Liquidité", "Marché", "Taux", "Crédit (ou émetteur)", "Règlement et calendrier", "Fiscalité"] as const;

export type BlocDeReponse = { titre?: string; texte: string };

const echappe = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const INTITULE = new RegExp(`^(${INTITULES.map(echappe).join("|")})[\\s\\u00a0]:[\\s\\u00a0]+(\\S[\\s\\S]*)$`);

export function enBlocs(reponse: string): BlocDeReponse[] {
  const blocs: BlocDeReponse[] = [];
  for (const paragraphe of reponse.split(/\n{2,}/)) {
    let premiere = true;
    for (const ligne of paragraphe.split("\n")) {
      if (!ligne.trim()) continue;
      const m = INTITULE.exec(ligne);
      const dernier = blocs[blocs.length - 1];
      if (m) blocs.push({ titre: m[1], texte: m[2] });
      else if (!premiere && dernier) dernier.texte += `\n${ligne}`;
      else blocs.push({ texte: ligne });
      premiere = false;
    }
  }
  return blocs;
}
