import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Role, Session, Tier } from "./types";

/**
 * UN APPEL À SUPABASE NE PEUT PLUS TRAÎNER (3 décembre 2026) : au-delà de 4 s il est coupé.
 * Sans cela, une réponse qui tarde laisse la page sans réponse, et l'application installée reste sur
 * l'écran d'Android. Le délai vaut pour tout ce que fait ce client : le compte, le profil, le second facteur.
 */
const DELAI_SUPABASE_MS = 4000;
const avecDelai: typeof fetch = (input, init) => {
  const coupe = AbortSignal.timeout(DELAI_SUPABASE_MS);
  return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, coupe]) : coupe });
};
/** Une lecture coupée n'est pas une absence : « pas de compte » et « pas de réponse » ne se confondent pas. */
const estUnDelai = (e: { name?: string; message?: string } | null | undefined) => Boolean(e) && /abort|timeout|timed out|fetch failed|retryable/i.test(`${e?.name ?? ""} ${e?.message ?? ""}`);

/**
 * Supabase Auth on the server (App Router). Cookies are read here and written
 * back only where Next allows it (server actions, route handlers, proxy).
 */
export async function supabaseAuthClient() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { fetch: avecDelai },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server components cannot set cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

const deskEmails = () =>
  (process.env.DESK_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

type ProfileRow = { role: Role; display_name: string | null; segment: string | null; tier: number | null; phone: string | null; mfa_enrolled_at: string | null };

export async function readSupabaseSession(): Promise<Session | null> {
  const sb = await supabaseAuthClient();
  const {
    data: { user },
    error: erreurUtilisateur,
  } = await sb.auth.getUser();
  /* Coupé par le délai : on le dit (page « Connexion lente »), on ne fait pas passer le client pour déconnecté. */
  if (!user && estUnDelai(erreurUtilisateur)) throw new Error("Connexion lente : Supabase n'a pas répondu à temps.");
  if (!user) return null;

  const { data, error: erreurProfil } = await sb.from("profiles").select("role, display_name, segment, tier, phone, mfa_enrolled_at").eq("id", user.id).maybeSingle();
  /* Sans le profil, un desk passerait pour un client le temps de la page : on coupe plutôt que de se tromper de rôle. */
  if (estUnDelai(erreurProfil)) throw new Error("Connexion lente : le profil n'a pas été lu à temps.");
  const p = (data ?? null) as ProfileRow | null;
  const email = user.email?.toLowerCase();
  let role: Role = p?.role === "desk" || p?.role === "responsable" ? p.role : "client";
  // DESK_EMAILS only bootstraps: the first login of a listed address becomes responsable, persisted, then the team page rules.
  if (role === "client" && email && deskEmails().includes(email)) {
    role = "responsable";
    try {
      const { repo } = await import("@/lib/data");
      await repo().setRole(user.id, "responsable", "DESK_EMAILS");
      await repo().logEvent({ kind: "system", html: `<b>${email}</b> promu responsable à la première connexion (DESK_EMAILS)` });
    } catch {
      // Without the service key the promotion stays in memory for this request; the next login retries.
    }
  }
  // Second factor: verified TOTP factor on the account, and the current session's assurance level.
  let mfaEnrolled = false;
  let mfaVerified = false;
  if (role !== "client") {
    const [{ data: factors }, { data: aal }] = await Promise.all([sb.auth.mfa.listFactors(), sb.auth.mfa.getAuthenticatorAssuranceLevel()]);
    mfaEnrolled = (factors?.totp ?? []).some((f) => f.status === "verified");
    mfaVerified = aal?.currentLevel === "aal2";
  }
  return {
    mfaEnrolled,
    mfaVerified,
    userId: user.id,
    role,
    name: p?.display_name || email?.split("@")[0] || "Client",
    email: user.email ?? undefined,
    phone: p?.phone ?? user.phone ?? undefined,
    // Une connexion par téléphone prouve ce numéro, exactement comme une connexion
    // par e-mail prouve l’adresse. Sans cette ligne, le client devait le prouver une
    // seconde fois pour passer un ordre, sur un canal qui n’est pas toujours là.
    phoneVerified: Boolean(user.phone_confirmed_at && user.phone && (!p?.phone || p.phone === user.phone)),
    segment: p?.segment || "Prospect identifié",
    tier: ((p?.tier ?? 1) as Tier) || 1,
    provider: "supabase",
  };
}
