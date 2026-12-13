/**
 * LA REFERENCE GENEREE DU DOSSIER DE TRANSMISSION (docs/transmission/reference/).
 *
 * Un dossier ecrit a la main sur 186 pages, 138 migrations et 60 routes ment des
 * le commit suivant. Ce script ecrit donc la partie du dossier qui peut l etre
 * par lecture du code : les ecrans et leur porte, les routes et actions du serveur,
 * les tables, les variables, les taches planifiees. Un cliquet
 * (src/test/transmission-reference.test.ts) refuse que les fichiers du depot
 * s ecartent de ce que le code dit : une reference perimee annoncerait un ecran
 * qui n existe plus, ou en tairait un nouveau.
 *
 *   npm run transmission            reecrit docs/transmission/reference/
 *
 * CE QUE LE SCRIPT NE FAIT PAS, ET DIT. Il lit le TEXTE : une porte posee par un
 * composant partage, une table creee par une fonction SQL, un acces dynamique a
 * process.env ne se voient pas. Chaque fichier genere porte son angle mort en tete.
 * Aucune valeur de variable n est jamais lue : seuls les NOMS le sont.
 *
 * Le resultat ne depend ni de la date, ni du commit, ni de la machine : deux
 * executions sur le meme arbre donnent les memes octets.
 */
import fs from "node:fs";
import path from "node:path";
import { estPublic } from "../src/lib/porte.ts";
import { declarePar } from "../src/lib/domain/schema-declare.ts";
import { scanner } from "./clefs-d-environnement.mjs";

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SORTIE = "docs/transmission/reference";
const lire = (p) => fs.readFileSync(`${RACINE}/${p}`, "utf8");
const existe = (p) => fs.existsSync(`${RACINE}/${p}`);
const slash = (p) => p.replace(/\\/g, "/");

const EN_TETE = (titre, angleMort) =>
  `# ${titre}\n\n> **Fichier généré** par \`npm run transmission\` depuis le code : ne pas le modifier à la main. Un test refuse qu'il soit périmé.\n>\n> **Angle mort.** ${angleMort}\n\n`;

const echapper = (s) => String(s).replace(/\|/g, "\\|");
const tableau = (entetes, lignes) =>
  [`| ${entetes.join(" | ")} |`, `| ${entetes.map(() => "---").join(" | ")} |`, ...lignes.map((l) => `| ${l.map(echapper).join(" | ")} |`)].join("\n");

const parcourir = (depuis, garde, out = []) => {
  for (const e of fs.readdirSync(`${RACINE}/${depuis}`).sort()) {
    if (e === "node_modules" || e.startsWith(".")) continue;
    const p = `${depuis}/${e}`;
    if (fs.statSync(`${RACINE}/${p}`).isDirectory()) parcourir(p, garde, out);
    else if (garde(p)) out.push(p);
  }
  return out;
};

/* ───────────── les gardes reconnues au texte ───────────── */
const GARDES = [
  ["requireResponsable", "direction (responsable)"],
  ["requireDesk", "desk"],
  ["requireGestionnaire", "gestionnaire"],
  ["requireSession", "connecté"],
];
const gardesDe = (src) => GARDES.filter(([m]) => new RegExp(`\\b${m}\\b`).test(src)).map(([, n]) => n);
const plusFortes = (liste) => (liste.length ? liste[0] : undefined); // GARDES est ordonne du plus strict au plus large

/* ───────────── 1. les ecrans ───────────── */
const urlDe = (dossier) =>
  "/" +
  dossier
    .split("/")
    .filter((s) => s && !/^\(.*\)$/.test(s) && !s.startsWith("@"))
    .join("/");

function ecrans() {
  const fichiers = parcourir("src/app", (p) => /\/page\.tsx$/.test(p));
  const lignes = [];
  for (const f of fichiers) {
    const dossier = slash(path.dirname(f)).replace(/^src\/app\/?/, "");
    // Une route parallele ou interceptee n'est pas une adresse a part entiere.
    if (dossier.split("/").some((s) => s.startsWith("@") || s.startsWith("(."))) continue;
    const route = dossier ? urlDe(dossier) : "/";
    const surLaChaine = [f];
    let d = dossier;
    for (;;) {
      const l = `src/app${d ? "/" + d : ""}/layout.tsx`;
      if (existe(l)) surLaChaine.push(l);
      if (!d) break;
      d = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "";
    }
    const trouvees = gardesDe(surLaChaine.map(lire).join("\n"));
    const garde = plusFortes(trouvees);
    let acces;
    if (estPublic(route)) acces = "public (liste blanche `porte.ts`)" + (garde ? ` — le texte cite aussi « ${garde} »` : "");
    else if (garde) acces = garde;
    else acces = "connexion exigée par la porte (`proxy.ts`)";
    lignes.push([route, acces, `\`${f}\``]);
  }
  lignes.sort((a, b) => a[0].localeCompare(b[0]));
  const compte = (pred) => lignes.filter(pred).length;
  let md = EN_TETE(
    "Écrans et accès",
    "L'accès est lu au texte (appel de `requireDesk`, `requireResponsable`, `requireGestionnaire`, `requireSession` dans la page ou l'un de ses `layout.tsx`, sinon la liste blanche de `src/lib/porte.ts`). Une garde posée par un composant partagé ou par une action n'apparaît pas : « connexion exigée par la porte » veut dire que la page n'exige que d'être connecté **ou** que sa garde est ailleurs. Les routes parallèles (`@…`) et interceptées (`(.)…`) ne sont pas des adresses à part et ne sont pas listées. Le contenu d'une page (objectif, états vides) n'est pas décrit ici : voir la carte de l'existant.",
  );
  md += `${lignes.length} écrans · ${compte((l) => l[1].startsWith("public"))} publics · ${compte((l) => l[1] === "desk")} desk · ${compte((l) => l[1].startsWith("direction"))} direction · ${compte((l) => l[1] === "gestionnaire")} gestionnaire · ${compte((l) => l[1] === "connecté")} avec une garde de session · ${compte((l) => l[1].startsWith("connexion exigée"))} derrière la porte seule.\n\n`;
  md += tableau(["Adresse", "Accès", "Fichier"], lignes) + "\n";
  return md;
}

/* ───────────── 2. les routes du serveur ───────────── */
function routes(crons) {
  const fichiers = parcourir("src/app", (p) => /\/route\.ts$/.test(p));
  const lignes = [];
  for (const f of fichiers) {
    const dossier = slash(path.dirname(f)).replace(/^src\/app\/?/, "");
    const route = urlDe(dossier);
    const src = lire(f);
    const methodes = [...src.matchAll(/export\s+(?:async\s+)?(?:function|const)\s+(GET|POST|PUT|PATCH|DELETE)\b/g)].map((m) => m[1]);
    const gardes = [...gardesDe(src)];
    if (/CRON_SECRET|\brouteDuRobot\b/.test(src)) gardes.unshift("secret de cron");
    if (/\bisResponsable\(/.test(src)) gardes.push("contrôle direction (isResponsable)");
    else if (/\bisDesk\(/.test(src)) gardes.push("contrôle desk (isDesk)");
    if (/\bgetSession\(/.test(src)) gardes.push("session lue (getSession)");
    if (/INBOUND_SECRET|RESEND_WEBHOOK_SECRET|WHATSAPP_VERIFY_TOKEN|signature/i.test(src)) gardes.push("jeton ou signature d'un tiers");
    const cron = crons.find((c) => c.path === route);
    lignes.push([
      route,
      [...new Set(methodes)].join(", ") || "—",
      gardes.length ? [...new Set(gardes)].join(" ; ") : "aucune détectée : à lire",
      estPublic(route) ? "publique" : "connexion exigée",
      cron ? `\`${cron.schedule}\` (UTC)` : "",
      `\`${f}\``,
    ]);
  }
  lignes.sort((a, b) => a[0].localeCompare(b[0]));
  const sansGarde = lignes.filter((l) => l[2].startsWith("aucune")).length;
  let md = EN_TETE(
    "Routes du serveur (route handlers)",
    "Les méthodes et les gardes sont lues au texte. « Aucune détectée » ne veut pas dire « ouverte » : une garde peut vivre dans une fonction appelée ; c'est une consigne de lecture. La colonne « Porte » dit si l'adresse est sur la liste blanche de `src/lib/porte.ts` (toute la branche `/api/` l'est, chaque route portant sa propre garde). Les fichiers de métadonnées (`robots.ts`, `sitemap.ts`, `manifest.ts`) et les routes d'images ne sont pas listés.",
  );
  md += `${lignes.length} routes · ${sansGarde} sans garde détectée au texte.\n\n`;
  md += tableau(["Adresse", "Méthodes", "Garde détectée dans le code", "Porte (`proxy.ts`)", "Planification", "Fichier"], lignes) + "\n";
  return md;
}

/* ───────────── 3. les actions du serveur ───────────── */
function actions() {
  const fichiers = parcourir("src", (p) => /\.(ts|tsx)$/.test(p) && !p.startsWith("src/test/"));
  const lignes = [];
  let total = 0;
  for (const f of fichiers) {
    const src = lire(f);
    if (!/^\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*["']use server["']/.test(src)) continue;
    const noms = [...src.matchAll(/export\s+(?:async\s+function\s+(\w+)|const\s+(\w+)\s*=\s*async)/g)].map((m) => m[1] ?? m[2]);
    total += noms.length;
    const g = gardesDe(src);
    lignes.push([`\`${f}\``, String(noms.length), g.length ? g.join(" ; ") : "aucune détectée : à lire", noms.map((n) => `\`${n}\``).join(", ")]);
  }
  lignes.sort((a, b) => a[0].localeCompare(b[0]));
  let md = EN_TETE(
    "Actions du serveur (« use server »)",
    "Une action est un point d'entrée appelable depuis le navigateur : sa garde compte autant que celle d'une route. La garde est lue au niveau du **fichier** (au moins une des gardes ci-dessus y est appelée), pas fonction par fonction : une action sans garde dans un fichier qui en porte une n'est pas distinguée. Les fonctions exportées qui ne sont pas asynchrones ne sont pas listées.",
  );
  md += `${lignes.length} fichiers · ${total} actions exportées.\n\n`;
  md += tableau(["Fichier", "Actions", "Garde détectée dans le fichier", "Noms"], lignes) + "\n";
  return md;
}

/* ───────────── 4. les tables ───────────── */
const nu = (s) => s.replace(/"/g, "").replace(/^public\./, "");

function decouperTop(corps) {
  const out = [];
  let prof = 0;
  let cur = "";
  for (const c of corps) {
    if (c === "(") prof++;
    if (c === ")") prof--;
    if (c === "," && prof === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function tables() {
  const noms = fs.readdirSync(`${RACINE}/supabase/migrations`).filter((x) => x.endsWith(".sql")).sort();
  const fichiers = noms.map((nom) => ({ nom, sql: fs.readFileSync(`${RACINE}/supabase/migrations/${nom}`, "utf8") }));
  const declare = declarePar(fichiers);
  const T = new Map(); // table -> { cree, cols: Map, rls, politiques }
  const prise = (t) => {
    if (!T.has(t)) T.set(t, { cree: "", cols: new Map(), rls: false, politiques: 0 });
    return T.get(t);
  };
  for (const f of fichiers) {
    const sql = f.sql.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n");
    for (const m of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)\s*\(/gi)) {
      const t = nu(m[1]);
      const debut = m.index + m[0].length;
      let prof = 1;
      let i = debut;
      for (; i < sql.length && prof > 0; i++) {
        if (sql[i] === "(") prof++;
        if (sql[i] === ")") prof--;
      }
      const corps = sql.slice(debut, i - 1);
      const e = prise(t);
      if (!e.cree) e.cree = f.nom;
      for (const item of decouperTop(corps)) {
        if (/^(primary\s+key|foreign\s+key|unique|check|constraint|exclude)\b/i.test(item)) continue;
        const c = /^"?(\w+)"?\s+([^\s,]+(?:\s*\([^)]*\))?(?:\s*\[\])?)/.exec(item);
        if (c) e.cols.set(c[1], c[2].toLowerCase());
      }
    }
    for (const m of sql.matchAll(/alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?([\w."]+)\s+([^;]*);/gi)) {
      const t = nu(m[1]);
      if (!T.has(t)) continue;
      const e = T.get(t);
      if (/enable\s+row\s+level\s+security/i.test(m[2])) e.rls = true;
      for (const a of m[2].matchAll(/add\s+column\s+(?:if\s+not\s+exists\s+)?"?(\w+)"?\s+([^\s,]+(?:\s*\([^)]*\))?)/gi)) e.cols.set(a[1], a[2].toLowerCase());
      for (const d of m[2].matchAll(/drop\s+column\s+(?:if\s+exists\s+)?"?(\w+)"?/gi)) e.cols.delete(d[1]);
    }
    for (const m of sql.matchAll(/create\s+policy\s+"[^"]*"\s+on\s+([\w."]+)/gi)) {
      const t = nu(m[1]);
      if (T.has(t)) T.get(t).politiques++;
    }
    for (const m of sql.matchAll(/drop\s+policy\s+(?:if\s+exists\s+)?"[^"]*"\s+on\s+([\w."]+)/gi)) {
      const t = nu(m[1]);
      if (T.has(t)) T.get(t).politiques = Math.max(0, T.get(t).politiques - 1);
    }
    for (const m of sql.matchAll(/drop\s+table\s+(?:if\s+exists\s+)?([\w."]+)/gi)) T.delete(nu(m[1]));
  }
  const liste = [...T.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const lignes = liste.map(([t, e]) => [`\`${t}\``, String(e.cols.size), e.rls ? "oui" : "**non**", String(e.politiques), e.cree.replace(/\.sql$/, "")]);
  const sansRls = liste.filter(([, e]) => !e.rls).length;
  let md = EN_TETE(
    "Base de données : tables, colonnes, accès",
    "Lecture **textuelle** des 138 migrations de `supabase/migrations/` (pas de la base en ligne) : les types et colonnes sont ceux déclarés, pas ceux d'une base qui aurait dérivé ; les politiques de sécurité sont comptées, pas décrites ; les fonctions, déclencheurs et vues ne sont pas listés. **En cas de doute, la migration fait foi** ; pour l'état réel de la base, voir la page Santé du desk (comparaison schéma attendu / schéma vu).",
  );
  md = md.replace("138 migrations", `${noms.length} migrations`);
  const nomsSansRls = liste.filter(([, e]) => !e.rls).map(([t]) => `\`${t}\``);
  md += `${liste.length} tables · ${noms.length} migrations · ${sansRls} table(s) dont aucune migration n'active « row level security » · ${declare.incompris.length} déclaration(s) non comprise(s) par le lecteur de migrations.\n\n`;
  if (nomsSansRls.length)
    md += `**À savoir avant de reconstruire une base par les seules migrations :** ${nomsSansRls.join(", ")} n'ont pas leur sécurité par ligne dans les migrations. Une base reconstruite à partir du dépôt les laisserait ouvertes à la clé publique ; la base en ligne peut les protéger par un réglage du projet ou une action manuelle (voir la carte de l'existant). Toute nouvelle migration doit écrire \`alter table … enable row level security\`.\n\n`;
  md += "## Vue d'ensemble\n\n" + tableau(["Table", "Colonnes", "RLS", "Politiques", "Créée par"], lignes) + "\n\n";
  md += "## Colonnes par table\n\n";
  for (const [t, e] of liste) {
    md += `### \`${t}\`\n\n`;
    md += tableau(["Colonne", "Type déclaré"], [...e.cols.entries()].map(([c, ty]) => [`\`${c}\``, `\`${ty}\``])) + "\n\n";
  }
  if (declare.valeurs.length) {
    const parType = new Map();
    for (const v of declare.valeurs) {
      const [ty, ...val] = v.split(".");
      parType.set(ty, [...(parType.get(ty) ?? []), val.join(".")]);
    }
    md += "## Énumérations\n\n" + tableau(["Type", "Valeurs"], [...parType.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([ty, v]) => [`\`${ty}\``, v.map((x) => `\`${x}\``).join(", ")])) + "\n";
  }
  return { md, nbTables: liste.length, nbMigrations: noms.length };
}

/* ───────────── 5. les variables (noms seulement) ───────────── */
function variables() {
  const app = scanner("src");
  const exemple = lire(".env.example").split(/\r?\n/);
  const roles = new Map();
  let bloc = [];
  for (const l of exemple) {
    if (l.startsWith("#")) bloc.push(l.replace(/^#\s?/, ""));
    else {
      const m = /^([A-Z0-9_]+)=/.exec(l);
      if (m) {
        roles.set(m[1], bloc.join(" ").trim());
        // Un commentaire qui precede une suite de variables les decrit toutes ; il tombe a la ligne vide.
      } else if (!l.trim()) bloc = [];
    }
  }
  const noms = [...new Set([...app.lues.keys(), ...roles.keys()])].sort();
  const lignes = noms.map((n) => {
    const ou = app.lues.has(n) ? [...app.lues.get(n)].sort() : [];
    return [
      `\`${n}\``,
      n.startsWith("NEXT_PUBLIC_") ? "navigateur **et** serveur (publique)" : "serveur seulement",
      roles.has(n) ? "oui" : "**non**",
      ou.length ? ou.slice(0, 3).map((x) => `\`${x}\``).join(", ") + (ou.length > 3 ? ` (+${ou.length - 3})` : "") : "—",
      (roles.get(n) ?? "").slice(0, 160),
    ];
  });
  let md = EN_TETE(
    "Variables d'environnement (noms et rôles seulement)",
    "**Aucune valeur n'est lue ni écrite ici.** Le scanner lit `process.env.NOM` et `tmpl(\"NOM\")` ; une lecture dynamique d'un autre type lui échappe (elles sont listées en fin de fichier). Le rôle est le commentaire de `.env.example` qui précède la variable (il peut décrire un groupe). Où elles sont stockées : `.env.local` en développement (ignoré par git) ; *Settings › Environment Variables* du projet Vercel en production ; les clés Supabase sont aussi dans le tableau de bord du projet Supabase. Les clés exposées au navigateur (`NEXT_PUBLIC_*`) ne sont jamais secrètes.",
  );
  md += `${noms.length} variables · ${[...roles.keys()].length} décrites dans \`.env.example\`.\n\n`;
  md += tableau(["Variable", "Visibilité", "Dans .env.example", "Lue par", "Rôle (commentaire de l'exemple)"], lignes) + "\n\n";
  md += `## Lectures hors de vue du scanner\n\n${app.horsDeVue.length ? app.horsDeVue.map((x) => `- \`${x}\``).join("\n") : "Aucune."}\n`;
  return md;
}

/* ───────────── 6. les taches planifiees ───────────── */
function taches(crons) {
  const lignes = crons.map((c) => {
    const f = `src/app${c.path}/route.ts`;
    return [`\`${c.path}\``, `\`${c.schedule}\``, existe(f) ? `\`${f}\`` : "**fichier introuvable**"];
  });
  let md = EN_TETE(
    "Tâches planifiées (Vercel Cron)",
    "Lues dans `vercel.json`. L'heure est en **UTC** (Douala = UTC+1 : 18 h 30 UTC = 19 h 30 à Douala). Ce que chaque tâche fait n'est pas décrit ici (voir la carte de l'existant) ; leur garde est le secret de cron que Vercel envoie. Le plan d'hébergement limite la fréquence minimale.",
  );
  md += `${lignes.length} tâches · région de calcul : \`${JSON.parse(lire("vercel.json")).regions?.join(", ")}\`.\n\n`;
  md += tableau(["Route", "Cron (UTC)", "Fichier"], lignes) + "\n";
  return md;
}

/* ───────────── l index ───────────── */
export function produire() {
  const crons = JSON.parse(lire("vercel.json")).crons ?? [];
  const t = tables();
  const sorties = new Map();
  sorties.set("ecrans.md", ecrans());
  sorties.set("routes.md", routes(crons));
  sorties.set("actions.md", actions());
  sorties.set("tables.md", t.md);
  sorties.set("variables.md", variables());
  sorties.set("taches-planifiees.md", taches(crons));
  const ref = [
    ["ecrans.md", "Chaque écran, son adresse, qui peut l'ouvrir"],
    ["routes.md", "Routes du serveur (API, cron, webhooks, exports), méthodes, garde"],
    ["actions.md", "Actions du serveur appelables depuis le navigateur"],
    ["tables.md", "Tables, colonnes, types, sécurité par ligne"],
    ["variables.md", "Variables d'environnement : noms, visibilité, rôle"],
    ["taches-planifiees.md", "Les 18 tâches de `vercel.json`".replace("18", String(crons.length))],
  ];
  const index =
    EN_TETE("Référence générée", "Voir l'angle mort de chaque fichier : tout est lu au texte du code, rien n'est exécuté.") +
    "Cette référence est la couche 1 du dossier de transmission : elle est **toujours exacte** parce qu'elle est régénérée depuis le code, et un test échoue si elle ne l'est plus.\n\n" +
    "Pour la régénérer : `npm run transmission`.\n\n" +
    tableau(["Fichier", "Contenu"], ref.map(([f, d]) => [`[${f}](${f})`, d])) +
    "\n";
  sorties.set("README.md", index);
  return sorties;
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const dir = `${RACINE}/${SORTIE}`;
  fs.mkdirSync(dir, { recursive: true });
  for (const [nom, contenu] of produire()) fs.writeFileSync(`${dir}/${nom}`, contenu);
  fs.writeSync(1, `${SORTIE} : ${produire().size} fichiers écrits\n`);
}
