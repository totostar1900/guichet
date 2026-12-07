import type { TermKey } from "@/lib/glossary";

/**
 * LE PARCOURS DE L'ARGENT (7 décembre 2026, planche « Parcours de l'argent » : icônes 1A · 2B · 3C · 4A, parcours B).
 *
 * Quatre trajets : souscrire une OTA ou un BTA au primaire, participer à un FCP, acheter une action cotée, revendre un titre avant l'échéance. Chacun a DEUX directions, lues SÉPARÉMENT (le client : « les deux directions sont entremêlées ») : « L'argent part » et « Ce qui revient », chacune de haut en bas, jamais une flèche qui remonte. Un interrupteur passe de l'une à l'autre (choix B).
 *
 * LES ACTEURS SONT CEUX QUE LA MAISON CITE DÉJÀ (leçons du parcours CEMAC, glossaire, Place de marché) ; chaque acteur renvoie à son mot du glossaire (`terme`) : une définition, écrite une fois. Aucun délai n'est écrit (« T+3, en général » est celui des leçons).
 * LA RÈGLE DES FRAIS TIENT : le parcours dit le chemin de l'argent et des titres du client, JAMAIS ce que la maison reçoit d'un partenaire ni une décomposition de frais ; le client lit une seule ligne, « Frais », ailleurs (`parcours-argent.test.ts`).
 * FRANÇAIS D'ABORD (« d oui ») : aucun anglais tant que la direction n'a pas validé le français.
 *
 * `aConfirmer` dit ce que les leçons ne disent pas encore (le rôle de la BEAC dans le règlement, le dépositaire d'une OTA, le règlement de la revente, les étapes intermédiaires du retour des titres). Il n'est PAS affiché au client : c'est la liste que la direction et la conformité doivent trancher avant la mise en ligne, et un test la compte.
 */
export type ActeurId = "vous" | "societe_bourse" | "svt" | "beac" | "tresor" | "depositaire" | "gestion" | "fonds" | "bvmac" | "acheteur" | "vendeur";

/** Le mot du glossaire qui définit l'acteur (une seule définition) ; « vous », l'acheteur et le vendeur n'en ont pas. */
export const TERME_DE: Partial<Record<ActeurId, TermKey>> = {
  societe_bourse: "societe_bourse",
  svt: "svt",
  beac: "beac",
  tresor: "tresor",
  depositaire: "depositaire",
  gestion: "gestion",
  fonds: "opcvm",
  bvmac: "bvmac",
};

export interface EtapeDuParcours {
  acteur: ActeurId;
  nom: string;
  /** Ce que cet acteur fait pour vous, en quelques mots. */
  sous: string;
}
export interface SensDuParcours {
  etapes: EtapeDuParcours[];
  /** Ce qui passe d'une étape à la suivante : une de moins que d'étapes. */
  liens: string[];
}
export interface ParcoursDeLArgent {
  id: "ota-bta" | "fcp" | "action" | "revente";
  titre: string;
  aller: SensDuParcours;
  retour: SensDuParcours;
  aConfirmer: string[];
}

const e = (acteur: ActeurId, nom: string, sous: string): EtapeDuParcours => ({ acteur, nom, sous });

export const PARCOURS_DE_L_ARGENT: ParcoursDeLArgent[] = [
  {
    id: "ota-bta",
    titre: "Souscrire une OTA ou un BTA",
    aller: {
      etapes: [e("vous", "Vous", "votre ordre"), e("societe_bourse", "Société de bourse", "Purpose Capital"), e("svt", "SVT", "banque agréée"), e("beac", "BEAC", "marché des titres publics"), e("tresor", "Trésor", "émetteur")],
      liens: ["ordre confirmé avec vous", "ordres regroupés", "offre à l'adjudication", "fonds servis"],
    },
    retour: {
      etapes: [e("tresor", "Trésor", "émetteur"), e("beac", "BEAC", "marché des titres publics"), e("svt", "SVT", "banque agréée"), e("societe_bourse", "Société de bourse", "Purpose Capital"), e("vous", "Vous", "votre compte")],
      liens: ["résultat publié", "titres attribués", "titres reversés", "titres à votre nom · avis"],
    },
    aConfirmer: ["le rôle de la BEAC dans le règlement", "le dépositaire où sont inscrits les titres", "les étapes intermédiaires du retour des titres (BEAC, SVT, société de bourse)"],
  },
  {
    id: "fcp",
    titre: "Participer à un FCP",
    aller: {
      etapes: [e("vous", "Vous", "souscription de parts"), e("societe_bourse", "Société de bourse", "distributeur"), e("gestion", "Société de gestion", "valeur liquidative"), e("depositaire", "Dépositaire", "garde les actifs"), e("fonds", "Le fonds", "plusieurs lignes")],
      liens: ["souscription confirmée", "ordre transmis", "à la prochaine VL", "actifs achetés"],
    },
    retour: {
      etapes: [e("fonds", "Le fonds", "plusieurs lignes"), e("depositaire", "Dépositaire", "registre des porteurs"), e("gestion", "Société de gestion", "valeur liquidative"), e("societe_bourse", "Société de bourse", "distributeur"), e("vous", "Vous", "votre compte")],
      liens: ["parts créées", "registre mis à jour", "avis d'exécution", "parts à votre nom · revenus · rachat"],
    },
    aConfirmer: ["la date de valeur d'une souscription", "le délai de paiement d'un rachat, propre à chaque fonds"],
  },
  {
    id: "action",
    titre: "Acheter une action cotée",
    aller: {
      etapes: [e("vous", "Vous", "ordre d'achat"), e("societe_bourse", "Société de bourse", "transmet en séance"), e("bvmac", "BVMAC", "rencontre des ordres"), e("depositaire", "Dépositaire", "règlement contre livraison")],
      liens: ["ordre confirmé", "exécuté en séance", "règlement, en général T+3"],
    },
    retour: {
      etapes: [e("bvmac", "BVMAC", "séance"), e("depositaire", "Dépositaire", "registre des titres"), e("societe_bourse", "Société de bourse", "Purpose Capital"), e("vous", "Vous", "votre compte")],
      liens: ["titres livrés", "inscrits à votre nom", "avis d'exécution"],
    },
    aConfirmer: ["qui règle quoi à la BVMAC", "le circuit d'un dividende jusqu'à vous"],
  },
  {
    id: "revente",
    titre: "Revendre un titre avant l'échéance",
    aller: {
      etapes: [e("acheteur", "Acheteur", "propose, puis règle"), e("societe_bourse", "Société de bourse", "modère, met en relation"), e("depositaire", "Teneur de compte", "livre contre paiement"), e("vendeur", "Vendeur", "reçoit le produit")],
      liens: ["accord de principe", "règlement du prix", "paiement au vendeur"],
    },
    retour: {
      etapes: [e("vendeur", "Vendeur", "annonce ses titres"), e("depositaire", "Teneur de compte", "livre contre paiement"), e("societe_bourse", "Société de bourse", "modère, met en relation"), e("acheteur", "Acheteur", "titres à son nom")],
      liens: ["titres cédés", "titres livrés", "avis aux deux parties"],
    },
    aConfirmer: ["le circuit du règlement (registre de la maison, teneur de compte tiers ou séquestre : à faire valider par la conformité)", "le rôle éventuel de la BEAC ou d'un SVT dans la revente"],
  },
];
