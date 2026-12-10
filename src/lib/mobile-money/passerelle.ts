import "server-only";
import { backendName } from "@/lib/data";
import type { AvisMM, OperateurMM } from "@/lib/domain/mobile-money";

/**
 * LA PASSERELLE : LE SEUL ENDROIT QUI PARLE À L'AGRÉGATEUR.
 *
 * Aucun agrégateur n'est encore choisi (10 décembre 2026). Tout le reste du versement (état, crédit, avis, écrans) est écrit contre
 * cette interface, et le jour du choix une seule classe est à écrire : `initier` envoie la demande de débit au portefeuille du client,
 * `lireAvis` vérifie la signature de l'avis reçu et le traduit en `AvisMM`.
 *
 *   · `simulee` : essai à blanc, sans réseau. Elle règle après quelques secondes, et refuse un numéro qui finit par 0 (« fonds
 *     insuffisants »), pour qu'on voie les deux fins en démonstration. Elle n'existe qu'avec le dépôt en mémoire, ou si
 *     MOBILE_MONEY_PROVIDER=simulee : jamais en production par défaut.
 *   · `agregateur` : l'emplacement du vrai. Tant qu'il n'est pas écrit, il refuse tout, et le versement reste fermé (`mobileMoneyOuvert`).
 *
 * Les clefs du contrat ne se mettent JAMAIS dans le dépôt : variables d'environnement du serveur, saisies par la direction.
 */
export interface DemandeDeDebit {
  versementId: string;
  /** Notre référence, rendue par l'agrégateur dans son avis. */
  reference: string;
  amount: number;
  msisdn: string;
  operator: OperateurMM;
}

export interface Passerelle {
  nom: string;
  simulee: boolean;
  /** Vraie quand la classe sait réellement parler à l'agrégateur ; fausse pour l'emplacement vide. */
  prete: boolean;
  initier(d: DemandeDeDebit): Promise<{ providerRef: string }>;
  /** Vérifie la signature et traduit l'avis ; lève si la signature ne tient pas. */
  lireAvis(req: Request): Promise<AvisMM>;
}

/** Ce que la simulation décide : un numéro qui finit par 0 n'a pas de fonds, tout le reste passe. */
export const SIMULATION_DELAI_S = 5;
export const simulationRefuse = (msisdn: string): boolean => msisdn.endsWith("0");

const simulee: Passerelle = {
  nom: "simulation",
  simulee: true,
  prete: true,
  async initier(d) {
    return { providerRef: `sim-${d.versementId}` };
  },
  async lireAvis() {
    throw new Error("La passerelle simulée n'envoie pas d'avis : elle règle à la lecture de l'état.");
  },
};

const agregateur: Passerelle = {
  nom: "agrégateur",
  simulee: false,
  prete: false,
  async initier() {
    throw new Error("Aucun agrégateur n'est encore branché : écrire cette classe quand le choix est fait.");
  },
  async lireAvis() {
    throw new Error("Aucun agrégateur n'est encore branché : la signature de ses avis ne peut pas être vérifiée.");
  },
};

/** La passerelle en service, ou rien : sans elle, la tuile « mobile money » ne s'offre pas. */
export function passerelle(): Passerelle | undefined {
  const choix = process.env.MOBILE_MONEY_PROVIDER;
  if (choix === "simulee") return simulee;
  if (choix === "agregateur") return agregateur;
  return backendName() === "memory" ? simulee : undefined;
}

export const mobileMoneyOuvert = (): boolean => passerelle()?.prete === true;
