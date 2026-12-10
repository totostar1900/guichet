import { NextResponse } from "next/server";
import { passerelle } from "@/lib/mobile-money/passerelle";
import { appliquerUnAvis } from "@/lib/mobile-money/versement";

/**
 * L'AVIS DE L'OPÉRATEUR (10 décembre 2026) : l'agrégateur appelle cette adresse quand le client a validé, refusé ou laissé expirer.
 *
 * C'est elle qui crédite la provision, sans que le desk intervienne. Trois règles :
 *   · la signature se vérifie AVANT toute lecture (`lireAvis` lève sinon) ; un avis non signé ne touche rien ;
 *   · l'avis est idempotent : l'écriture d'état est conditionnelle, un avis rejoué répond 200 sans régler deux fois ;
 *   · une demande inconnue répond 200 (l'agrégateur ne doit pas rejouer à l'infini) mais se trace, parce qu'un avis sans demande est une
 *     panne qu'on veut voir.
 * Sans agrégateur branché, la route répond 501 : elle n'invente aucune signature.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const pass = passerelle();
  if (!pass || pass.simulee) return new NextResponse("Not found", { status: 404 });
  if (!pass.prete) return new NextResponse("Aucun agrégateur branché", { status: 501 });
  let avis;
  try {
    avis = await pass.lireAvis(req);
  } catch {
    return new NextResponse("Signature refusée", { status: 401 });
  }
  const v = await appliquerUnAvis(avis);
  if (!v) console.error("[mobile-money] avis pour une demande inconnue", { versementId: avis.versementId, providerRef: avis.providerRef, etat: avis.etat });
  return NextResponse.json({ ok: true });
}
