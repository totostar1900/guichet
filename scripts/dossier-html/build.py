#!/usr/bin/env python3
"""Rend docs/transmission/**/*.md en une page HTML autonome avec un rail à gauche."""
import json
import base64
import os
import posixpath
import re
import sys

import subprocess
import time

try:
    import markdown
except ImportError:
    sys.exit("Il manque le paquet Python « markdown » : pip install markdown")

ICI = os.path.dirname(os.path.abspath(__file__))
DEPOT = os.path.abspath(os.path.join(ICI, "..", ".."))
RACINE = os.path.join(DEPOT, "docs", "transmission")
# Sortie : .mesure/ est ignoré par git (le fichier est confidentiel, il ne se versionne pas).
SORTIE = os.path.join(DEPOT, ".mesure", "dossier-de-transmission.html")
if len(sys.argv) > 1:
    COMMIT = sys.argv[1]
else:
    try:
        COMMIT = " (commit " + subprocess.check_output(
            ["git", "-C", DEPOT, "rev-parse", "--short", "HEAD"], text=True).strip() + ")"
    except Exception:
        COMMIT = ""

# (groupe, [(id, chemin relatif, libellé du rail)])
PLAN = [
    ("Par où commencer", [
        ("index", "README.md", "Plan du dossier"),
        ("points-ouverts", "points-ouverts.md", "Points ouverts (88)"),
        ("cdc", "cible/cahier-des-charges.md", "Cahier des charges"),
    ]),
    ("La cible", [
        ("cahier", "cible/cahier.md", "Cahier de la cible"),
        ("entretien", "entretien/notes.md", "Entretien avec le propriétaire"),
        ("architecture-svc", "annexes/architecture-des-services.md", "Architecture : cinq services, des fonctionnalités"),
    ]),
    ("L'existant", [
        ("services", "existant/services.md", "Services : synthèse des 116"),
        ("services-1-3", "existant/services-1-3-informer-eduquer-outils.md", "Informer, éduquer, outils"),
        ("services-4", "existant/services-4-transactions.md", "Transactions"),
        ("services-5-7", "existant/services-5-7-compte-relation-interne.md", "Compte, relation, interne"),
        ("calculs", "existant/calculs.md", "Calculs financiers (45)"),
        ("donnees", "existant/donnees.md", "Données réelles ou simulées"),
        ("dette", "existant/dette.md", "Dette technique (45)"),
        ("desk-a-l", "existant/desk-A-L.md", "Écrans du desk, A à L"),
        ("desk-m-z", "existant/desk-M-Z.md", "Écrans du desk, M à Z"),
    ]),
    ("Les décisions", [
        ("journal", "decisions/journal.md", "Journal des décisions (157)"),
    ]),
    ("La recette", [
        ("recette-1-3", "recette/informer-eduquer-outils.md", "Informer, éduquer, outils"),
        ("recette-4", "recette/transactions.md", "Transactions"),
        ("recette-5-7", "recette/compte-relation-interne.md", "Compte, relation, interne"),
    ]),
    ("Sécurité et exploitation", [
        ("securite", "securite/securite.md", "Sécurité"),
        ("exploitation", "exploitation/exploitation.md", "Exploitation et runbook"),
    ]),
    ("Annexes", [
        ("communiques", "annexes/communiques-du-tresor.md", "Les communiqués d'annonce (OTA, BTA)"),
        ("adjudication", "annexes/adjudication-de-bout-en-bout.md", "L'adjudication de bout en bout"),
        ("procedure-sgi", "annexes/procedure-adjudication-sgi.md", "Procédure - adjudication (sociétés de bourse)"),
        ("diaspora", "annexes/diaspora-et-rapatriement.md", "Diaspora et rapatriement : audit et étapes"),
        ("proc-boursier", "annexes/procedure-marche-boursier.md", "Procédure - marché boursier"),
        ("proc-secondaire", "annexes/procedure-marche-secondaire.md", "Procédure - gré à gré pro"),
        ("proc-particuliers", "annexes/procedure-marche-secondaire-particuliers.md", "Procédure - gré à gré particuliers"),
        ("sondage", "annexes/sondage-avant-seance.md", "Procédure - sondage d'avant séance"),
        ("partenaires", "annexes/partenaires.md", "Les partenaires : identité, rôle, droits"),
        ("glossaire", "annexes/glossaire.md", "Glossaire (90 termes)"),
    ]),
    ("Référence générée du code", [
        ("ref-ecrans", "reference/ecrans.md", "Écrans"),
        ("ref-routes", "reference/routes.md", "Routes"),
        ("ref-actions", "reference/actions.md", "Actions serveur"),
        ("ref-tables", "reference/tables.md", "Tables"),
        ("ref-variables", "reference/variables.md", "Variables d'environnement"),
        ("ref-taches", "reference/taches-planifiees.md", "Tâches planifiées"),
    ]),
]

chemin_vers_id = {chemin: i for _, docs in PLAN for i, chemin, _ in docs}
TAGS = "IMPLÉMENTÉ|PARTIEL|SIMULÉ|HYPOTHÈSE|INCONNU|DÉCIDÉ|PROPOSÉ|ENVISAGÉ|REVENU SUR|INTERPRÉTÉ|OBSERVÉ|À VÉRIFIER|RÉEL|DÉMO|DÉFINITION DU PRODUIT|EXPLICATION TIRÉE DU CODE|À FAIRE VALIDER PAR LA CONFORMITÉ"
RE_TAG = re.compile(r"\[(" + TAGS + r")\]")
TAG_CLASSE = {
    "IMPLÉMENTÉ": "ok", "RÉEL": "ok", "DÉCIDÉ": "ok", "DÉFINITION DU PRODUIT": "ok",
    "PARTIEL": "mid", "PROPOSÉ": "mid", "INTERPRÉTÉ": "mid", "EXPLICATION TIRÉE DU CODE": "mid",
    "SIMULÉ": "warn", "DÉMO": "warn", "HYPOTHÈSE": "warn", "ENVISAGÉ": "warn", "REVENU SUR": "warn",
    "OBSERVÉ": "ok", "À VÉRIFIER": "warn", "INCONNU": "bad", "À FAIRE VALIDER PAR LA CONFORMITÉ": "bad",
}


def slug(texte, sep="-"):
    t = re.sub(r"<[^>]+>", "", texte).lower()
    t = (t.replace("é", "e").replace("è", "e").replace("ê", "e").replace("à", "a").replace("â", "a")
         .replace("ô", "o").replace("î", "i").replace("ï", "i").replace("ç", "c").replace("ù", "u").replace("û", "u"))
    t = re.sub(r"[^a-z0-9]+", sep, t).strip(sep)
    return t[:60] or "section"


def reecrire_liens(html, dossier_du_doc):
    def un_lien(m):
        attrs, texte = m.group(1), m.group(2)
        href = re.search(r'href="([^"]*)"', attrs)
        h = href.group(1) if href else ""
        if re.match(r"https?://", h):
            return f'<a href="{h}" target="_blank" rel="noopener noreferrer">{texte}</a>'
        base = h.split("#")[0]
        if base.endswith(".md"):
            cible = posixpath.normpath(posixpath.join(dossier_du_doc, base))
            if cible in chemin_vers_id:
                return f'<a href="#{chemin_vers_id[cible]}" data-doc="{chemin_vers_id[cible]}">{texte}</a>'
        if h.startswith("#"):
            return f'<a href="{h}">{texte}</a>'
        return f'<span class="lien-mort" title="Fichier du dépôt, hors de cette page">{texte}</span>'
    return re.sub(r"<a ([^>]*)>(.*?)</a>", un_lien, html, flags=re.S)


docs = []
for groupe, liste in PLAN:
    for i, chemin, libelle in liste:
        brut = open(os.path.join(RACINE, chemin), encoding="utf-8").read()
        md = markdown.Markdown(extensions=["tables", "fenced_code", "sane_lists", "toc"],
                               extension_configs={"toc": {"slugify": lambda v, s, _i=i: f"{_i}--{slug(v)}", "permalink": False}})
        corps = md.convert(brut)
        def _aplatir(ts):
            for t in ts:
                yield t["id"], t["name"]
                yield from _aplatir(t["children"])
        titres = list(_aplatir(md.toc_tokens))
        titre = re.search(r"^# (.+)$", brut, re.M)
        titre = titre.group(1).strip() if titre else libelle
        corps = reecrire_liens(corps, posixpath.dirname(chemin))
        def un_schema(m, _dossier=posixpath.dirname(chemin)):
            alt, src = m.group(1), m.group(2)
            svg = open(os.path.join(RACINE, _dossier, src), encoding="utf-8").read().strip()
            return f'<figure class="schema">{svg}<figcaption>{alt}</figcaption></figure>'
        corps = re.sub(r'<p><img alt="([^"]*)" src="(schemas/[^"]+\.svg)" ?/></p>', un_schema, corps)
        def une_piece(m, _dossier=posixpath.dirname(chemin)):
            alt, src = m.group(1), m.group(2)
            base = re.sub(r"-\d+\.jpg$", "", src)
            jpg = base64.b64encode(open(os.path.join(RACINE, _dossier, src), "rb").read()).decode()
            img = f'<img alt="{alt}" src="data:image/jpeg;base64,{jpg}" loading="lazy">'
            cl = "piece mobile" if "mobile" in src else "piece"
            pdf_chemin = os.path.join(RACINE, _dossier, base + ".pdf")
            if not src.endswith("-1.jpg") or not os.path.exists(pdf_chemin):   # une capture, ou la page suivante d'un PDF
                return f'<figure class="{cl}">{img}<figcaption>{alt}</figcaption></figure>'
            pdf = base64.b64encode(open(pdf_chemin, "rb").read()).decode()
            nom = os.path.basename(base) + ".pdf"
            return (f'<figure class="{cl}"><a download="{nom}" href="data:application/pdf;base64,{pdf}" title="Télécharger le PDF">{img}</a>'
                    f'<figcaption>{alt} · cliquer sur l\'image pour télécharger le PDF</figcaption></figure>')
        corps = re.sub(r'<p><img alt="([^"]*)" src="((?:communiques|sondage)/[^"]+\.jpg)" ?/></p>', une_piece, corps)
        corps = re.sub(r"<table>", '<div class="tbl"><table>', corps)
        corps = re.sub(r"</table>", "</table></div>", corps)
        corps = RE_TAG.sub(lambda m: f'<span class="tag t-{TAG_CLASSE[m.group(1)]}">{m.group(1)}</span>', corps)
        texte = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", corps))
        docs.append({"id": i, "groupe": groupe, "libelle": libelle, "titre": titre, "chemin": "docs/transmission/" + chemin,
                     "html": corps, "texte": texte.lower(), "titres": titres})

# Pastilles du rail : « récent » (modifié il y a moins de RECENT_JOURS jours, ou pas encore commité)
# et « n PO » (points ouverts, au sens de points-ouverts.md, cités par le document).
RECENT_JOURS = 1


def fichiers_recents():
    recents = {}
    try:
        sale = subprocess.check_output(["git", "-C", DEPOT, "status", "--porcelain", "--", "docs/transmission"], text=True)
        for l in sale.splitlines():
            recents[l[3:].strip().strip('"')] = "pas encore commité"
        for _, liste in PLAN:
            for _i, chemin, _l in liste:
                p = "docs/transmission/" + chemin
                t = subprocess.check_output(["git", "-C", DEPOT, "log", "-1", "--format=%ct", "--", p], text=True).strip()
                if t and time.time() - int(t) < RECENT_JOURS * 86400 and p not in recents:
                    recents[p] = "modifié le " + time.strftime("%d/%m/%Y", time.localtime(int(t)))
    except Exception:
        pass
    return recents


def points_ouverts():
    brut = open(os.path.join(RACINE, "points-ouverts.md"), encoding="utf-8").read()
    tous = set(re.findall(r"^\| (PO-\d+) ", brut, re.M))
    m = re.search(r"^## 1\. .*?(?=^## )", brut, re.M | re.S)
    tranches = set(re.findall(r"^\| (PO-\d+) ", m.group(0), re.M)) if m else set()
    return tous - tranches


RECENTS = fichiers_recents()
OUVERTS = points_ouverts()

# Les procédures distinctes : chaque entrée renvoie à une section qui existe déjà (document, début du titre, genre).
PROCEDURES = [
    ("Procédure - marché boursier", "#2f7d6d", [
        ("Parcours cible : l'ordre sur la cote", "proc-boursier", None, "annexe"),
        ("Ordre sur la cote (T-05)", "services-4", "T-05 ·", "existant"),
        ("Appariement interne (T-06)", "services-4", "T-06 ·", "existant"),
        ("Partenaire : Purpose Capital", "partenaires", "1 bis.", "annexe"),
        ("Recette de l'ordre sur la cote", "recette-4", "RC-T-05 ·", "recette"),
    ]),
    ("Procédure - fonds", "#8b5e34", [
        ("Souscrire des parts (T-13)", "services-4", "T-13 ·", "existant"),
        ("Racheter, arbitrer (T-14, T-15)", "services-4", "T-14 ·", "existant"),
        ("Option 1 tripartite, KYC, plusieurs fonds", "partenaires", "D.", "annexe"),
        ("Apporteur d'affaires (DEC-146)", "journal", "DEC-146", "décision"),
    ]),
    ("Procédure - adjudication", "#5b47c6", [
        ("Les communiqués d'annonce", "communiques", None, "annexe"),
        ("De bout en bout, avec exemple", "adjudication", None, "annexe"),
        ("Parcours cible, omnibus (§ 13)", "procedure-sgi", "13.", "annexe"),
        ("Se porter preneur (T-07 à T-09)", "services-4", "T-07 ·", "existant"),
        ("Omnibus, titres en deux temps (DEC-147)", "journal", "DEC-147", "décision"),
    ]),
    ("Procédure - gré à gré pro", "#b4540a", [
        ("Parcours cible : le gré à gré pro", "proc-secondaire", None, "annexe"),
        ("Annonce, négociation, contrat (T-24 à T-26)", "services-4", "T-24 ·", "existant"),
        ("Inscription des professionnels (§ 2 bis)", "proc-secondaire", "2 bis.", "annexe"),
        ("Information et séance de croisement (§ 4 bis)", "proc-secondaire", "4 bis.", "annexe"),
        ("Recette de l'annonce", "recette-4", "RC-T-24 ·", "recette"),
    ]),
    ("Procédure - gré à gré particuliers", "#c0392b", [
        ("Parcours cible : le gré à gré particuliers", "proc-particuliers", None, "annexe"),
        ("Information et séance de croisement (§ 8 bis)", "proc-particuliers", "8 bis.", "annexe"),
        ("Questions ouvertes (PO-76 à PO-81)", "points-ouverts", None, "questions"),
    ]),
    ("Procédure - sondage d'avant séance", "#a8329a", [
        ("Parcours cible : écrans et exemple", "sondage", None, "annexe"),
        ("Sondage d'avant séance (T-10)", "services-4", "T-10 ·", "existant"),
        ("Durée limitée (DEC-143)", "journal", "DEC-143", "décision"),
        ("Points ouverts du sondage", "points-ouverts", None, "questions"),
    ]),
]


def lien_de_procedure(doc_id, debut):
    if debut is None:
        return doc_id
    d = next(x for x in docs if x["id"] == doc_id)
    for hid, nom in d["titres"]:
        if nom.startswith(debut):
            return hid
    sys.exit(f"Procédure : aucun titre de « {doc_id} » ne commence par « {debut} »")


procs_html = ['<div class="rl"><span>Les procédures</span><span class="gn">%d</span></div><div class="procs">' % len(PROCEDURES)]
for nom, couleur, entrees in PROCEDURES:
    procs_html.append(f'<div class="proc" style="--c:{couleur}"><button class="pt" type="button" aria-expanded="false">'
                      f'<span class="chev" aria-hidden="true"></span><span class="dot"></span><span class="pn">{nom}</span>'
                      f'<span class="gn">{len(entrees)}</span></button><div class="pc">')
    for lib, doc_id, debut, genre in entrees:
        h = lien_de_procedure(doc_id, debut)
        procs_html.append(f'<a class="pe" href="#{h}" data-doc="{doc_id}" data-h="{h}"><span class="lib">{lib}</span><small>{genre}</small></a>')
    procs_html.append("</div></div>")
procs_html.append('</div><div class="rl"><span>Les documents</span></div>')


rail = []
for n, (groupe, liste) in enumerate(PLAN):
    depart = n == 0
    rail.append(f'<div class="groupe{" depart ouvert" if depart else ""}" data-groupe="{n}">'
                f'<button class="gt" type="button" aria-expanded="{"true" if depart else "false"}">'
                f'<span class="gl">{groupe}</span><span class="gn">{len(liste)}</span><span class="chev" aria-hidden="true"></span></button>'
                f'<div class="gc">')
    for i, chemin, libelle in liste:
        brut = open(os.path.join(RACINE, chemin), encoding="utf-8").read()
        pas = ""
        quand = RECENTS.get("docs/transmission/" + chemin)
        if quand:
            pas += f'<i class="nv" title="{quand}">récent</i>'
        k = len(OUVERTS & set(re.findall(r"PO-\d+", brut))) if i != "points-ouverts" else 0
        if k:
            pas += f'<i class="po" title="{k} point(s) ouvert(s) cité(s) dans ce document">{k} PO</i>'
        rail.append(f'<div class="ligne"><button class="ic" type="button" data-ic="{i}" aria-expanded="false" '
                    f'aria-label="Sections de « {libelle} »"><span class="chev" aria-hidden="true"></span></button>'
                    f'<a class="item" href="#{i}" data-id="{i}"><span class="lib">{libelle}</span>'
                    f'<span class="pas">{pas}</span><span class="n"></span></a></div>'
                    f'<div class="plan" data-plan="{i}"></div>')
    rail.append("</div></div>")
    if depart:
        rail.extend(procs_html)

sections = "\n".join(
    f'<article class="doc" id="doc-{d["id"]}" data-id="{d["id"]}" hidden>'
    f'<div class="fil"><span>{d["groupe"]}</span><code>{d["chemin"]}</code></div>{d["html"]}'
    f'<nav class="voisins" data-voisins="{d["id"]}"></nav></article>'
    for d in docs)

index_recherche = json.dumps({d["id"]: d["texte"] for d in docs}, ensure_ascii=False)
ordre = json.dumps([d["id"] for d in docs])
libelles = json.dumps({d["id"]: d["libelle"] for d in docs}, ensure_ascii=False)

page = open(os.path.join(ICI, "modele.html"), encoding="utf-8").read()
page = (page.replace("{{RAIL}}", "\n".join(rail)).replace("{{SECTIONS}}", sections)
        .replace("{{INDEX}}", index_recherche.replace("</", "<\\/"))
        .replace("{{ORDRE}}", ordre).replace("{{LIBELLES}}", libelles.replace("</", "<\\/"))
        .replace("{{COMMIT}}", COMMIT))
os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
open(SORTIE, "w", encoding="utf-8").write(page)
print(len(docs), "documents,", round(len(page) / 1024), "Ko")
