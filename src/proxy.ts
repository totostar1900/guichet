import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { clientOrigin, deskHostServes, deskOrigin, deskSplit, gestionHostServes, gestionOrigin, gestionSplit, isDeskHost, isDeskPath, isGestionHost, isGestionPath } from "@/lib/hosts";
import { estPublic } from "@/lib/porte";

/**
 * Runs before matched routes:
 *  - Two hosts (once NEXT_PUBLIC_DESK_HOST is set): /desk lives on the desk host, the rest on the
 *    client host; a request on the wrong host is sent to the right one, same path.
 *  - Supabase mode: refreshes the auth cookies (server components can't write them).
 *  - Both modes: an anonymous visitor is sent to the login page for every address
 *    outside the public spine (src/lib/porte.ts). /desk is one of those, so it no
 *    longer needs a rule of its own here.
 * Role checks (desk vs client) happen in src/app/desk/layout.tsx and in actions.
 */
export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  // « /desk » ou sous « /desk/ », jamais « /deskonaute » : lu autrement que
  // deskHostServes, il faisait rebondir l'adresse entre les deux hôtes.
  const wantsDesk = isDeskPath(path);
  // La porte. Une adresse qui n'est pas sur la colonne vertébrale publique
  // demande une connexion, quelle qu'elle soit.
  const ferme = !estPublic(path);
  if (deskSplit()) {
    const onDesk = isDeskHost(req.headers.get("host"));
    if (onDesk && path === "/") return NextResponse.redirect(new URL("/desk", req.url));
    if (onDesk && !deskHostServes(path) && clientOrigin()) return NextResponse.redirect(clientOrigin() + path + req.nextUrl.search);
    if (!onDesk && wantsDesk) return NextResponse.redirect(deskOrigin() + path + req.nextUrl.search);
  }
  /* L'ESPACE GESTIONNAIRE, SUR SON HÔTE quand il est posé : « / » y mène à l'espace, ce qu'il ne sert pas retourne au site du client, et « /gestion » ne se lit pas ailleurs. */
  if (gestionSplit()) {
    const surGestion = isGestionHost(req.headers.get("host"));
    if (surGestion && path === "/") return NextResponse.redirect(new URL("/gestion", req.url));
    if (surGestion && !gestionHostServes(path) && clientOrigin()) return NextResponse.redirect(clientOrigin() + path + req.nextUrl.search);
    if (!surGestion && isGestionPath(path)) return NextResponse.redirect(gestionOrigin() + path + req.nextUrl.search);
  }
  /* L'ADRESSE EST DITE À LA MISE EN PAGE. Elle ne la connaît pas, et la fenêtre
     des mentions doit se taire pendant la création d'un compte : le parcours
     a son propre écran « Avant d'entrer », et deux portes de suite feraient
     lire le même texte deux fois. */
  const entetes = new Headers(req.headers);
  entetes.set("x-chemin", path);
  const res = NextResponse.next({ request: { headers: entetes } });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (url) {
    const sb = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => list.forEach(({ name, value, options }) => res.cookies.set(name, value, options)),
      },
    });
    /* LA PORTE NE FAIT PLUS D'ALLER-RETOUR RÉSEAU (3 décembre 2026, le client : l'écran de
       démarrage d'Android reste affiché, « il faut relancer plusieurs fois »). `getUser()`
       interrogeait Supabase à chaque page, sans délai : une réponse qui tarde laissait la page
       sans réponse, donc l'écran du système, sans rien d'autre. `getClaims()` vérifie la
       signature du jeton sur place (clé publique du projet, ES256, gardée en mémoire) et ne sort
       sur le réseau que pour renouveler un jeton expiré. La lecture complète du compte (profil,
       rôle, second facteur) reste faite par la mise en page, qui interroge toujours Supabase.
       Et si même ce renouvellement tarde plus de 4 s, la porte laisse passer qui porte un cookie
       de session : la mise en page tranchera, avec son propre délai. */
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const verifie = sb.auth.getClaims().then(
      ({ data }) => Boolean(data?.claims?.sub),
      () => false,
    );
    const delai = new Promise<"lent">((r) => {
      minuteur = setTimeout(() => r("lent"), 4000);
    });
    const verdict = await Promise.race([verifie, delai]);
    clearTimeout(minuteur);
    const connecte = verdict === "lent" ? req.cookies.getAll().some((c) => c.name.startsWith("sb-")) : verdict;
    if (ferme && !connecte) return redirectToLogin(req);
    return res;
  }

  // Dev mode: presence of the signed cookie is enough here; the layout verifies the signature.
  if (ferme && !req.cookies.get("guichet_dev_session")) return redirectToLogin(req);
  return res;
}

function redirectToLogin(req: NextRequest) {
  const login = new URL("/connexion", req.url);
  // La recherche compte : un lien partagé porte souvent son contexte dedans.
  login.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico|css|js|html)$).*)"],
};
