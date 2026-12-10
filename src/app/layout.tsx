import { EcranDeDemarrage } from "@/components/EcranDeDemarrage";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Instrument_Serif, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./palettes.css";
import { HoteDeLaBulle } from "@/components/mobile/Bulle";
import styles from "./layout.module.css";
import { COMPANY, PRODUCT, TUILES } from "@/lib/config";
import { FAMILLE_BOOT } from "@/lib/famille";
import { MARQUE_CSS } from "@/lib/marque";
import { CAMPAGNE, cssDeCampagne } from "@/lib/campagne";
import { NavTabs } from "@/components/NavTabs";
import { repo } from "@/lib/data";
import { backendName } from "@/lib/data";
import { getSession } from "@/lib/auth";
import { UserMenu } from "@/components/UserMenu";
import { Colonne } from "@/components/Colonne";
import { PosteDuDesk } from "@/components/PosteDuDesk";
import { chargerPoste } from "@/lib/desk/poste";
import { ColonneStore } from "@/components/ColonneStore";
import { RelectureDuDesk } from "@/components/RelectureDuDesk";
import { MobileShell } from "@/components/mobile/MobileShell";
import { Presentation } from "@/components/mobile/Presentation";
import { isDesk } from "@/lib/auth/types";
import type { ClientPrefs } from "@/lib/domain/types";
import { RegistryProvider } from "@/components/RegistryProvider";
import { getFraisClient, getFraisHistorique } from "@/lib/frais-registre";
import { loadIssuerRegistry, loadRegistry } from "@/lib/reference";
import { issuersForClient } from "@/data/issuer-registry";
import { lessonsForClient } from "@/data/lessons";
import { LangProvider } from "@/i18n/client";
import { getLang, getT } from "@/i18n/server";
import { AuthHashRedirect } from "@/components/AuthHashRedirect";
import { AppMenu } from "@/components/AppMenu";
import { PorteVitrine } from "@/components/PorteVitrine";
import { BandeauDAnnonce } from "@/components/BandeauDAnnonce";
import { SaufSurLaPorte } from "@/components/SaufSurLaPorte";
import { ConsentGate } from "@/components/ConsentGate";
import { PreventionFraude } from "@/components/PreventionFraude";
import { VerrouDeLApp } from "@/components/VerrouDeLApp";
import { TermSheetHost } from "@/components/TermSheet";
import { PROFONDEUR_BOOT } from "@/lib/nav-profondeur";
import { DESK_BOOT, DESK_T_COOKIE, PALETTE_BOOT, P_COOKIE, T_COOKIE, deskAttrs, paletteAttrs } from "@/lib/palette";
import { PaletteKeeper } from "@/components/PaletteSwitch";
import { DeskThemeKeeper, DeskThemeSwitch } from "@/components/DeskThemeSwitch";
import { BarProbe } from "@/components/mobile/BarProbe";
import { cookies, headers } from "next/headers";
import { clientOrigin, deskSplit, isDeskHost } from "@/lib/hosts";
import { LEGAL_VERSION } from "@/data/legal";
import { attentesPourLaBarre } from "@/lib/domain/contexte-client";
import { aDesFavoris } from "@/lib/domain/favoris";
import { RaccourcisColonne } from "@/components/RaccourcisColonne";
import { echeancesProches } from "@/lib/domain/echeances";
import { attentesDeLaPlace, peutParticiper, peutVoirLaPlace, placeOuverte } from "@/lib/place-donnees";

// One family for everything, display, text and figures, with tabular numerals; see globals.css.
const ui = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-ui", display: "swap" });
/**
 * La seconde famille, et la seule.
 *
 * L app a longtemps tenu sur une police unique, et le disait : « every face is
 * the same family now ». Un titre en serif a fort contraste est ce qui donne a
 * l accueil son caractere, et c est la seule chose que Manrope ne sait pas
 * faire. Elle ne sert qu aux titres : les chiffres restent en Manrope, avec
 * ses chiffres tabulaires, plutot que d ouvrir une troisieme famille.
 */
/** LA POLICE DE LA VITRINE (21 novembre 2026, planche « Accueil », 2A) : Plus Jakarta Sans, ronde et chaleureuse, pour l'accueil du visiteur seul ; le reste de l'application reste en Manrope. */
const vitrine = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-vitrine", display: "swap" });
const titre = Instrument_Serif({ subsets: ["latin"], weight: ["400"], variable: "--font-titre", display: "swap" });

export const metadata: Metadata = {
  /**
   * L'origine des adresses absolues d'une carte de partage.
   *
   * Sans elle, Next la devine, et en production elle tombait sur l'hôte du
   * desk : chaque ligne partagée sur WhatsApp portait une image hébergée sur
   * « desk.purposecapital.africa », que le proxy renvoyait ensuite vers le
   * hôte client. Cela marchait par accident, cela montrait une adresse qui ne
   * regarde personne, et cela dépendait d'une redirection dans la main d'un
   * robot. Tout ce qui se partage vit sur le hôte client : il est nommé ici.
   */
  metadataBase: new URL(clientOrigin() || "http://localhost:3000"),
  title: { default: `${PRODUCT.name} · ${COMPANY.name}`, template: `%s · ${PRODUCT.name}` },
  description: "Opportunités et instruments financiers en CEMAC : titres publics, BVMAC, opérations de marché.",
  applicationName: "Guichet",
  appleWebApp: { capable: true, title: "Guichet", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b2545",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/*
 * « countOffers » VIVAIT ICI, et lisait TOUTES les offres à chaque rendu de
 * CHAQUE page — le gabarit est sur toutes — pour poser trois chiffres à côté
 * de trois noms dans le menu. Ces chiffres sont partis le 29 octobre 2026
 * (« ne plus annoncer le nombre de lignes ou de services dans les
 * intitulés ») et la lecture est partie avec eux. Une requête de moins
 * partout, et c'est le genre de coût qu'on ne retrouve jamais en cherchant
 * la lenteur : il était caché derrière un détail d'affichage.
 */

/** What the menu says under « Sécurité » (proven channels, trusted devices) and what the account sheet shows (each channel, the preferences). Never fails the page. */
async function accountLine(userId: string): Promise<{ security: { channels: number; devices: number }; phone?: string; email?: string; phoneOk: boolean; emailOk: boolean; prefs: ClientPrefs } | undefined> {
  try {
    const [ch, devices, prefs] = await Promise.all([repo().getChannelStatus(userId), repo().listDevices(userId), repo().getPrefs(userId).catch(() => ({}) as ClientPrefs)]);
    const emailOk = Boolean(ch.emailVerifiedAt);
    return { security: { channels: (ch.phoneVerifiedAt ? 1 : 0) + (emailOk || ch.email ? 1 : 0), devices: devices.length }, phone: ch.phone, email: ch.email, phoneOk: Boolean(ch.phoneVerifiedAt), emailOk, prefs };
  } catch {
    return undefined;
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const backend = backendName();
  const [session, registry, issuers, lang, t, jar, hdrs] = await Promise.all([getSession(), loadRegistry(), loadIssuerRegistry(), getLang(), getT(), cookies(), headers()]);
  /* L'ESPACE GESTIONNAIRE A SA PROPRE MISE EN PAGE (28 novembre 2026) : une bande sobre et la page. Aucune barre du client, aucune porte vers le marché : un gestionnaire n'est pas un client qui s'égare. */
  if ((hdrs.get("x-chemin") ?? "").split("?")[0] === "/gestion" || (hdrs.get("x-chemin") ?? "").startsWith("/gestion/")) {
    return (
      <html lang={lang} className={`${ui.variable} ${titre.variable} ${vitrine.variable}`} suppressHydrationWarning>
        <head>
          <style dangerouslySetInnerHTML={{ __html: MARQUE_CSS + cssDeCampagne(CAMPAGNE) }} />
        </head>
        <body>
          <LangProvider lang={lang}>{children}</LangProvider>
        </body>
      </html>
    );
  }
  const desk = isDesk(session);
  // With the desk on its own host, the client site shows no desk control, even to staff.
  const onDeskHost = isDeskHost(hdrs.get("host"));
  const deskUi = desk && (!deskSplit() || onDeskHost);
  const navMode = deskSplit() ? (onDeskHost ? "desk" : "client") : "all";
  /* LE COMPTEUR SUIT LA SURFACE, PAS LE RÔLE.
     Il était éteint pour quiconque a le rôle « desk » ou « responsable ». Or
     un membre de la maison est aussi client chez elle : mesuré le 8 octobre
     2026, un compte « responsable » avec sa propre convention à accepter
     voyait la bande « Ce qui vous attend » sur sa page d'arrivée, puisque la
     bande, elle, ne regarde pas le rôle, et n'avait AUCUNE pastille. Deux
     lectures de la même chose, deux réponses. C'est la surface qui tranche :
     sur le site client, on est client, quel que soit son rôle ailleurs. */
  /**
   * QUATRE ÉTAGES EN SÉRIE SONT DEVENUS DEUX, et c'est de la latence pure.
   *
   * Mesuré le 20 octobre 2026, lecture par lecture contre la base : AUCUNE
   * n'est lente. La pire fait 669 ms, la plupart entre 200 et 600, et le
   * temps ne suit pas le nombre de lignes : zéro ligne coûte 216 ms, deux
   * cent soixante en coûtent 603. Ce qu'on paie est l'ALLER-RETOUR, pas la
   * donnée.
   *
   * Leur somme faisait 4 583 ms, leur maximum 669. Toute lecture mise en
   * série coûte donc son aller-retour entier, et la mise en page en
   * enchaînait quatre : le compte, le consentement, le poste, chacun
   * attendant le précédent alors qu'aucun n'a besoin de lui. Ils n'ont
   * besoin que de la SESSION, qui vient de l'étage d'avant.
   *
   * Un seul « Promise.all » les porte maintenant tous.
   *
   * ET IL EN PORTE UN DE MOINS DEPUIS LE 24 OCTOBRE 2026. Le profil financier
   * ne servait qu'à écrire « prudent » sous une tuile de la feuille du compte ;
   * la feuille est devenue une page, qui lit elle-même ce qu'elle montre. Une
   * lecture par page rendue, sur toutes les pages de l'application, pour un mot
   * affiché derrière un clic : c'est le genre de ligne qui ne se retire que le
   * jour où son seul lecteur disparaît.
   */
  /* Le desk voit l'onglet en aperçu, lecture seule (9 décembre 2026) : `peutVoirLaPlace` ; les gestes restent à `peutAllerSurLaPlace`. */
  const placeOk = Boolean(session && placeOuverte() && peutVoirLaPlace(session));
  const [account, attentes, consent, poste, echeances, favoris, codeDuCompte, attentesPlace] = session
    ? await Promise.all([
        accountLine(session.userId),
        deskUi ? [] : attentesPourLaBarre(session.userId),
        // A client accepts the legal text once per version of it; the desk is bound by its contract, not by this box.
        !desk ? repo().getConsent(session.userId).catch(() => ({}) as { version?: string }) : undefined,
        deskUi ? chargerPoste(session.userId, session.role).catch(() => undefined) : undefined,
        /* Le nombre de l'horloge : toutes les lignes que sa page liste (celles qui ferment dans le mois) ; sans aucune, l'horloge n'existe pas. Les offres sont lues une fois par requête (memo), la page les relit sans coût. */
        deskUi ? 0 : repo().listOffers().then((o) => echeancesProches(o).length).catch(() => 0),
        /* L'ÉTOILE N'EXISTE QUE S'IL Y A UN FAVORI : deux lectures bornées au client (les offres sont déjà lues, par la mémoire de la requête). */
        deskUi ? false : Promise.all([repo().listWatches(session.userId), repo().listOffers(), repo().listFavoris(session.userId)]).then(([w, o, p]) => aDesFavoris(w, o, p)).catch(() => false),
        /* LE CODE DU COMPTE (19 novembre 2026) : tout compte client en a un, sinon le verrou en fait poser un avant tout. En cas de doute (lecture en échec) on suppose qu'il existe : une panne ne doit pas enfermer un client. */
        !desk ? repo().listDevices(session.userId).then((d) => d.some((x) => x.kind === "code")).catch(() => true) : true,
        /* LES ACCORDS DE LA PLACE À SIGNER (30 novembre 2026) : une lecture, seulement quand la place est ouverte à ce client. */
        placeOk && !deskUi ? attentesDeLaPlace(session.userId).catch(() => []) : [],
      ])
    : [undefined, [], undefined, undefined, 0, false, true, []];
  /* LA CRÉATION DE COMPTE PORTE SA PROPRE ACCEPTATION (« Avant d'entrer ») : la fenêtre générale se tait sur cette seule adresse, et reprend partout ailleurs. */
  const creation = (hdrs.get("x-chemin") ?? "").startsWith("/connexion/creer");
  const needsConsent = Boolean(session && !desk && !creation && consent?.version !== LEGAL_VERSION);
  /* LA SURFACE, ET POURQUOI C'EST LA SESSION QUI LA DIT.
     Le système de design décrit la vitrine devant la porte et l'espace de
     travail derrière, et « la porte » est la connexion : un visiteur est devant,
     un client connecté et le desk sont derrière. Ce n'est donc pas la route qui
     décide, et c'est voulu : si la vitrine se jugeait par la liste blanche de
     porte.ts, un client connecté qui ouvre « Risques et limites » verrait le
     thème basculer en cours de navigation. */
  const surface = session ? "travail" : "vitrine";

  const menu = <AppMenu signedIn={Boolean(session)} desk={deskUi} name={session?.name} vapidKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} build={process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7)} />;
  return (
    <html lang={lang} data-tuiles={TUILES} className={`${ui.variable} ${titre.variable} ${vitrine.variable}`} suppressHydrationWarning {...(deskUi ? deskAttrs(jar.get(DESK_T_COOKIE)?.value) : paletteAttrs(jar.get(P_COOKIE)?.value, jar.get(T_COOKIE)?.value, surface))}>
      <head>
        {/* the device's palette and theme, applied before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: deskUi ? DESK_BOOT : PALETTE_BOOT }} />
        {/* la profondeur (racine ou page) avant la première image : le dock et la barre du haut en dépendent (nav-profondeur) */}
        <script dangerouslySetInnerHTML={{ __html: PROFONDEUR_BOOT }} />
        {/* LES TROIS OR DE LA MARQUE, posés une fois (src/lib/marque.ts) : la barre du haut les lit */}
        <style dangerouslySetInnerHTML={{ __html: MARQUE_CSS + cssDeCampagne(CAMPAGNE) }} />
        {/* la famille de la page et son accent avant la première image */}
        <script dangerouslySetInnerHTML={{ __html: FAMILLE_BOOT }} />
      </head>
      <body>
        {/* L'ÉCRAN DE DÉMARRAGE ANIMÉ de l'application installée (28 novembre 2026) : le logo vit dès la première image, jusqu'à l'hydratation. */}
        <EcranDeDemarrage />
        <LangProvider lang={lang}>
        <AuthHashRedirect />
        {deskUi ? <DeskThemeKeeper saved={account?.prefs?.deskTheme} /> : <PaletteKeeper saved={account?.prefs} />}
        <BarProbe />
        <ColonneStore>
        <RegistryProvider types={registry.types} bondTerms={[...registry.bondTerms.values()]} glossary={registry.glossary} lessons={lessonsForClient(registry.lessons)} issuers={issuersForClient(issuers)} frais={getFraisClient()} historiqueDeFrais={getFraisHistorique()}>
        <TermSheetHost />
        <header className={styles.top}>
          <div className={styles.topIn}>
            {/* L'ENSEIGNE NOMME LA MAISON ; ELLE NE NAVIGUE PLUS POUR UN
                CLIENT (24 octobre 2026). Pour un visiteur elle est la seule
                porte vers la racine — ses onglets sont « Nos placements », « À
                propos », « Guide » — et elle reste un lien. Pour un client,
                l'onglet « Accueil » est à quelques dizaines de pixels et mène
                au même endroit : deux cibles pour une destination, c'est le
                défaut que la barre du téléphone s'est fait retirer, où
                l'enseigne menait à « / » depuis « / ».
                ELLE NE DISPARAÎT PAS POUR AUTANT. Le pied réglementaire ne
                paraît qu'au visiteur ; retirée ici, la maison ne se nommerait
                plus nulle part sur l'écran large d'un client. */}
            {session ? (
              <span className={styles.brand}>
                <b>{COMPANY.name.toUpperCase()}</b>
                <span>
                  <em>{PRODUCT.name}</em> · {PRODUCT.tagline}
                </span>
              </span>
            ) : (
              <Link className={styles.brand} href="/">
                <b>{COMPANY.name.toUpperCase()}</b>
                <span>
                  <em>{PRODUCT.name}</em> · {PRODUCT.tagline}
                </span>
              </Link>
            )}
            <NavTabs mode={navMode} connecte={Boolean(session)} />
            <div className={styles.right}>
              {/* CE QUI A QUITTÉ LA BARRE, ET POURQUOI.
                  « À décider » est passé dans le « ⋮ », qui en porte le
                  compte sur son bouton : la barre n'a pas la largeur en
                  portrait, et le compteur y disputait sa place au seul appel
                  à l'action de la page, « Ouvrir un compte titres ».
                  Le sélecteur de langue part aussi, pour les 67 px qu'il
                  prenait, mesurés : il vit déjà dans le menu, nommé, et se
                  touche une fois dans la vie d'un compte. */}
              {backend === "memory" && (
                <span className={styles.backend} title={t("Aucun backend configuré : données de démonstration en mémoire")}>
                  {t("démo · mémoire")}
                </span>
              )}
              <UserMenu session={session} deskUi={deskUi} account={session ? { name: session.name, desk: deskUi, attentes: deskUi ? [] : [...attentes, ...attentesPlace], echeances: echeances ?? 0, favoris: Boolean(favoris) } : undefined} />
              {menu}
            </div>
          </div>
        </header>
        {deskUi && <RelectureDuDesk />}
        <MobileShell signedIn={Boolean(session)} name={session?.name} attentes={deskUi ? [] : [...attentes, ...attentesPlace]} echeances={echeances ?? 0} favoris={Boolean(favoris)} desk={deskUi} deskHost={onDeskHost} place={placeOk} titres={Boolean(session && !deskUi && peutParticiper(session))} menu={menu} />
        {needsConsent ? <ConsentGate previous={consent?.version} /> : null}
        {/* Une fois par appareil, après les mentions : ce que la maison ne demandera jamais. */}
        {session && !desk && !creation && !needsConsent ? <PreventionFraude auto /> : null}
        {/* LE VERROU : les clients seulement, le desk a son second facteur (19 novembre 2026). */}
        {session && !desk ? <VerrouDeLApp aUnCode={Boolean(codeDuCompte)} prenom={session.name} /> : null}
        <Presentation visiteur={!session} />
        {/* LA NAVIGATION PASSE À GAUCHE AU-DELÀ DE 1040 PIXELS, et le haut est
            rendu à la page : 224 pixels gelés au desk, 62 au guichet.
            En dessous, rien ne change : la barre ci-dessus sert les écrans
            intermédiaires et le dock sert le téléphone. */}
        <div className={styles.avecColonne}>
          {/* SUR L'ADRESSE DU DESK, UN VISITEUR N'A PAS DE COLONNE.
              Faute de session, « deskUi » est faux et la colonne servait les
              groupes du VISITEUR : « Nos placements », « À propos », « Le
              guide ». C'est la vitrine de Guichet, dressée à gauche d'un
              formulaire d'administration — la même faute que la rangée de
              liens que le pied y affichait, et qui en est partie le
              12 octobre 2026. La console ne fait pas la publicité de la
              maison. Entré, l'opérateur retrouve la colonne du desk. */}
          {!(onDeskHost && !session) && (
          <Colonne
            mode={deskUi ? "desk" : "client"}
            connecte={Boolean(session)}
            raccourcis={session && !deskUi ? <RaccourcisColonne echeances={echeances ?? 0} favoris={Boolean(favoris)} /> : undefined}
            enseigne={
              /* Même règle qu'en haut de la barre : l'enseigne de la
                 colonne nomme la maison, et le groupe « Accueil » juste en
                 dessous porte déjà la racine dans sa première rubrique. */
              session ? (
                <span className={styles.marque}>
                  <b>{COMPANY.name.toUpperCase()}</b>
                  <span>{deskUi ? t("Desk") : PRODUCT.name}</span>
                </span>
              ) : (
                <Link className={styles.marque} href="/">
                  <b>{COMPANY.name.toUpperCase()}</b>
                  <span>{deskUi ? t("Desk") : PRODUCT.name}</span>
                </Link>
              )
            }
            pied={
              /* AU DESK, LA FEUILLE DU COMPTE N'EST PAS CELLE DU CLIENT.
                 Celle du Guichet répond à « qui suis-je comme client » :
                 canaux prouvés, notifications, palier, statut KYC. Un
                 opérateur n'a rien de tout cela, et elle lui montrait des
                 cases vides sous un « Bonjour ». */
              deskUi && session && poste ? (
                <>
                  <DeskThemeSwitch />
                  <PosteDuDesk nom={session.name} poste={poste} build={process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7)} dock="bottom-left" />
                </>
              ) : (
              <UserMenu
                session={session}
                deskUi={deskUi}
                /* Au pied de la colonne, la feuille du compte s'ouvre en bas à
                   gauche. Ancrée en haut à droite, elle s'ouvrait à douze cents
                   pixels de l'avatar qu'on venait de toucher. */
                dock="bottom-left"
                account={session ? { name: session.name, desk: deskUi, attentes: deskUi ? [] : [...attentes, ...attentesPlace] } : undefined}
              />
              )
            }
          />
          )}
          {/* LE RAIL DES PAGES DU MARCHÉ A ÉTÉ RETIRÉ LE 24 OCTOBRE 2026, et il
              ne manquera à personne : sa feuille de style l'effaçait sous
              1041 px (« le téléphone a la feuille du siège ») ET au-dessus
              (« il listait les pages de la famille marché, ce qui est mot pour
              mot le groupe Marché de la colonne »). Les deux règles couvraient
              toute la plage : le composant n'a été visible à AUCUNE largeur
              depuis que la colonne existe, et chaque page du marché portait
              quand même sa grille à deux colonnes pour un rail invisible. */}
          {/* L'ANNONCE DE LA MAISON (14 novembre 2026) : au-dessus de la page, jamais au desk, et EN PLUS de ce que la page dit (le préavis d'un ordre reste le premier bloc de l'Accueil). */}
          <main className={styles.main}>
            {deskUi ? null : <BandeauDAnnonce />}
            {children}
          </main>
          <HoteDeLaBulle />
        </div>
        </RegistryProvider>
        </ColonneStore>
        {/* LE PIED RÉGLEMENTAIRE NE PARAÎT PAS DANS LA CONSOLE.
            Il adresse un CLIENT : l'agrément COSUMAF, l'adresse du siège, la
            mention « communication promotionnelle », la convention de
            rendement, le risque de perte en capital. Le desk n'est pas le
            destinataire de ces phrases, il en est l'auteur, et cent treize
            pixels de texte qu'on ne lit jamais ferment chaque page.
            Sur le guichet il reste entier : c'est là qu'il a un lecteur. */}
        {/* LE PIED NE S'ADRESSE QU'À QUI N'EST PAS ENCORE ENTRÉ.
            L'agrément, l'adresse, le téléphone et la convention de rendement
            fermaient CHAQUE écran d'un client connecté : cent treize pixels
            qu'on lit une fois, puis plus jamais, et qui repoussaient d'autant
            ce qu'on était venu voir. Ils ne disparaissent pas pour autant —
            ils vivent dans « Mentions légales » (/info/mentions), sous « Qui
            vous parle », où on vient les chercher. Devant la porte, en
            revanche, ils restent : un visiteur ne connaît pas encore la
            maison, et l'agrément est précisément ce qui l'autorise à lui
            confier de l'argent. */}
        {!onDeskHost && !session && (
        <SaufSurLaPorte>
        <footer className={styles.footer}>
          {/* CE QUE LE « ⋮ » PORTAIT POUR UN VISITEUR, RESSORTI ET NOMMÉ.
              Le menu à trois points a disparu de la page publique le
              12 octobre 2026 : il cachait précisément ce qu'un visiteur
              cherche. Les deux choses qui comptaient reparaissent ici, en
              toutes lettres.

              SEULEMENT POUR QUI N'EST PAS ENTRÉ, et c'est la même règle qui a
              fait retirer le « ⋮ » au client : une porte par audience, pas
              deux. Le client règle sa langue derrière son initiale, où vit
              déjà tout son compte.

              ET SEULEMENT SUR LE SITE CLIENT. Sur l'adresse du desk, cette
              rangée vendait Guichet à qui venait ouvrir la console : trois
              liens de vitrine sous un formulaire d'administration. Une page
              d'administration ne fait pas la publicité de la maison. */}
          {/* LE SÉLECTEUR DE LANGUE N'EST PLUS ICI, et ce n'est pas qu'une
              question de place : « LangSwitch » pose un « form », ce « p » le
              contenait, et un « form » dans un « p » est du HTML invalide. Le
              navigateur défaisait l'imbrication au parsing, l'arbre rendu ne
              correspondait plus à celui du serveur, et chaque page publique
              rendait une erreur d'hydratation au premier clic — il fallait
              recharger pour la voir s'afficher. Il vit maintenant dans la
              pastille du coin (PorteVitrine), où il est dans un « div ». */}
          {!session && !onDeskHost && (
            <p className={styles.porteVisiteur}>
              {/* LE LIEN NOMME LA PAGE QU'IL OUVRE. « Le guide » nommait une
                  page démontée le 29 octobre 2026 : elle n'est plus qu'une
                  redirection, et le mot promettait un sommaire qu'on
                  n'atteignait plus. */}
              <Link href="/info/eclairages">{t("Éclairages")}</Link>
              <Link href="/aide">{t("Aide et contact")}</Link>
              <Link href="/info/risques">{t("Risques et limites")}</Link>
            </p>
          )}
          <p>
            <b>{COMPANY.legalName}</b>, {t(COMPANY.licence)}. {COMPANY.address} · {COMPANY.phone} · {COMPANY.email}
          </p>
        </footer>
        </SaufSurLaPorte>
        )}
        {/* LES DEUX PORTES ET LA LANGUE, EN HAUT À DROITE, POUR QUI N'EST PAS
            ENTRÉ. La pastille est fixée à la fenêtre : elle ne dépend donc
            d'aucune des trois barres, dont deux n'existent pas au-delà de
            1040 px. Elle décide elle-même de paraître — la surface publique
            est une liste blanche, et seule l'adresse courante la connaît
            (porte.ts). */}
        <PorteVitrine signedIn={Boolean(session)} deskHost={onDeskHost} />
        </LangProvider>
      </body>
    </html>
  );
}
