/**
 * LES ACTIONS DU BOUTON « + » (30 novembre 2026, planche « Annonce et bouton plus », 2.2 A et 2.3 : les actions « retenu »).
 *
 * Le « + » est le raccourci des gestes de CRÉATION : verser, épargner, prélever, souscrire, répondre à une adjudication, déposer une annonce, écrire au conseiller. Ce n'est pas un second menu : la page
 * des services d'« Activité » reste la référence, et chaque action ici mène à une page qui existe déjà. Une action est déclarée UNE FOIS, ici ; un test garde que sa page existe et qu'aucune n'est écrite
 * à la main ailleurs.
 *
 * Une action qui demande un compte-titres complet (`exige: "titres"`) ou la place de marché ouverte (`exige: "place"`) ne s'affiche pas quand le client ne peut pas la faire : elle se tait, elle ne se grise pas.
 *
 * AUCUN LIBELLÉ D'URGENCE, AUCUNE COULEUR D'ALERTE : c'est une porte, pas une incitation (la conformité peut en juger autrement ; ce n'est pas tranché ici).
 */
export type GroupeDuPlus = "argent" | "placer" | "place" | "joindre";

export interface ActionDuPlus {
  cle: string;
  groupe: GroupeDuPlus;
  libelle: string;
  indice: string;
  href: string;
  /** Ce qu'il faut pour que l'action paraisse : un compte-titres complet, ou la place de marché ouverte à ce client. */
  exige?: "titres" | "place";
}

export const GROUPES_DU_PLUS: { cle: GroupeDuPlus; titre: string }[] = [
  { cle: "argent", titre: "Mon argent" },
  { cle: "placer", titre: "Placer" },
  { cle: "place", titre: "Place de marché" },
  { cle: "joindre", titre: "Nous joindre" },
];

export const ACTIONS_DU_PLUS: ActionDuPlus[] = [
  { cle: "verser", groupe: "argent", libelle: "Verser", indice: "à ma provision", href: "/moi/argent" },
  { cle: "epargner", groupe: "argent", libelle: "Épargner chaque mois", indice: "une somme, un jour", href: "/moi/epargne/nouvelle" },
  { cle: "prelever", groupe: "argent", libelle: "Nouveau prélèvement", indice: "un mandat", href: "/moi/prelevements" },
  { cle: "souscrire", groupe: "placer", libelle: "Souscrire ou acheter", indice: "choisir une ligne", href: "/titres", exige: "titres" },
  { cle: "adjudication", groupe: "placer", libelle: "Répondre à une adjudication", indice: "la prochaine séance", href: "/calendrier", exige: "titres" },
  { cle: "annonce", groupe: "place", libelle: "Déposer une annonce", indice: "vendre ou chercher", href: "/place/deposer", exige: "place" },
  { cle: "conseiller", groupe: "joindre", libelle: "Écrire au conseiller", indice: "WhatsApp ou e-mail", href: "/moi/contact" },
];

/** Les actions qu'un client peut faire, selon ce qu'il peut : la liste que la feuille montre. */
export const actionsDuPlus = (peut: { titres: boolean; place: boolean }): ActionDuPlus[] => ACTIONS_DU_PLUS.filter((a) => !a.exige || peut[a.exige]);
