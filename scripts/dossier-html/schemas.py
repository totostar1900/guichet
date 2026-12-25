#!/usr/bin/env python3
"""Dessine les schémas du dossier de transmission (couloirs par rôle) en SVG.

Sortie : docs/transmission/annexes/schemas/*.svg (versionnés, lus aussi sur GitHub).
Le générateur HTML (build.py) les insère tels quels dans la page.
Aucune dépendance : python3 seul. Relancer après toute modification d'un schéma :
    python3 scripts/dossier-html/schemas.py

Lecture : une couleur par rôle (la même dans les cinq schémas), un en-tête coloré
par boîte (numéro, rôle, icône), le délai dans une pastille, l'information en gris
fin, l'ARGENT en vert épais.
"""
import os
import textwrap
from xml.sax.saxutils import escape

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "..", "docs", "transmission", "annexes", "schemas")

BW, GAP = 152, 32          # largeur d'une boîte, espace entre deux colonnes
SLOT = BW + GAP
LABW, HEAD = 112, 34       # colonne des rôles, bandeau des phases
LINE, CHARS = 17, 19       # interligne, caractères par ligne
BAR = 26                   # hauteur de l'en-tête coloré d'une boîte
FONT = 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'

# mot-clé du nom de couloir -> (clé de couleur, nom court, icône)
ROLES = [("trésor", "tresor", "Trésor / BEAC", "bank"), ("svt", "svt", "SVT", "gavel"),
         ("société de gestion", "ges", "Gestionnaire", "coins"), ("intermédiaire", "int", "Intermédiaire", "scale"),
         ("société", "sdb", "Soc. de bourse", "briefcase"), ("plateforme", "pf", "Plateforme", "shield"),
         ("desk", "desk", "Desk", "eye"), ("client", "client", "Client", "user"),
         ("partenaire", "part", "Partenaire", "star")]
COULEURS = {"tresor": "#2f66c8", "sdb": "#b8740a", "pf": "#5b4bc4", "desk": "#5a6573", "client": "#12847f", "svt": "#b8435c", "part": "#a8329a", "int": "#8b5e34", "ges": "#1f8fae"}

ICONES = {
    "doc": "M6 3h9l4 4v14H6z M14 3v5h5 M9 13h7 M9 17h7",
    "eye": "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 100 6 3 3 0 000-6z",
    "check": "M4 12l5 5L20 6",
    "coins": "M12 4c4.4 0 8 1.1 8 2.5S16.4 9 12 9 4 7.9 4 6.5 7.6 4 12 4z M4 6.5v5C4 12.9 7.6 14 12 14s8-1.1 8-2.5v-5 M4 11.5v5C4 17.9 7.6 19 12 19s8-1.1 8-2.5v-5",
    "clock": "M12 4a8 8 0 100 16 8 8 0 000-16z M12 8v4l3 2",
    "user": "M12 4a4 4 0 100 8 4 4 0 000-8z M4 20c0-4 4-6 8-6s8 2 8 6",
    "shield": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
    "send": "M3 11l18-8-8 18-2-8z",
    "bank": "M3 10l9-6 9 6 M5 10v8 M9 10v8 M15 10v8 M19 10v8 M3 20h18",
    "gavel": "M14 4l6 6 M12 6l6 6-5 5-6-6z M4 20l7-7",
    "briefcase": "M4 8h16v11H4z M9 8V5h6v3 M4 13h16",
    "list": "M8 6h12 M8 12h12 M8 18h12 M4 6h1 M4 12h1 M4 18h1",
    "ban": "M12 4a8 8 0 100 16 8 8 0 000-16z M6 6l12 12",
    "pen": "M4 20l1-5L16 4l4 4L9 19z M14 6l4 4",
    "box": "M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9",
    "star": "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
    "scale": "M12 4v16 M6 20h12 M5 8h14 M5 8l-2 6a3 3 0 006 0z M19 8l-2 6a3 3 0 006 0z",
}


def role_de(nom):
    n = nom.lower()
    for mot, cle, court, ico in ROLES:
        if n.startswith(mot):
            return cle, court, ico
    raise SystemExit(f"rôle inconnu : {nom}")


CSS = "\n".join(
    [".sv-bg{fill:var(--sv-bg,#fbfaf6)}",
     f".sv-t{{font:13.5px {FONT};fill:var(--sv-ink,#1d1b17)}}",
     f".sv-tag{{font:700 10.5px {FONT};fill:var(--sv-warn,#a24b00);letter-spacing:.05em}}",
     f".sv-lab{{font:700 12.5px {FONT};fill:var(--sv-on,#fff)}}",
     f".sv-bart{{font:700 10.5px {FONT};fill:var(--sv-on,#fff);letter-spacing:.04em}}",
     f".sv-headt{{font:700 12px {FONT};fill:var(--sv-ink2,#58534a);letter-spacing:.03em}}",
     ".sv-head{fill:var(--sv-head,#e9e5da)}",
     ".sv-box{fill:var(--sv-box,#fff);stroke:var(--sv-stroke,#b9b2a2);stroke-width:1.3}",
     ".sv-auto{stroke-width:2.4}",
     ".sv-var{fill:var(--sv-var,#fff6e5);stroke:var(--sv-warn,#a24b00);stroke-dasharray:6 4;stroke-width:1.8}",
     ".sv-money{stroke:var(--sv-money,#1a8f4c);stroke-width:2.6}",
     ".sv-numc{fill:var(--sv-on,#fff)}",
     f".sv-num{{font:800 11.5px {FONT}}}",
     ".sv-ar{fill:none;stroke:var(--sv-ink2,#58534a);stroke-width:1.6}",
     ".sv-arm{fill:none;stroke:var(--sv-money,#1a8f4c);stroke-width:4.2;stroke-linejoin:round}",
     ".sv-ard{stroke-dasharray:5 4}",
     f".sv-arl{{font:italic 600 11.5px {FONT};fill:var(--sv-ink2,#58534a)}}",
     f".sv-arlm{{font:italic 700 11.5px {FONT};fill:var(--sv-money,#1a8f4c)}}",
     ".sv-pill{fill:var(--sv-bg,#fbfaf6);stroke:none}",
     ".sv-chip{fill:var(--sv-chip,#efece4);stroke:none}",
     f".sv-chipt{{font:600 11px {FONT};fill:var(--sv-ink2,#58534a)}}",
     f".sv-leg{{font:12px {FONT};fill:var(--sv-ink2,#58534a)}}",
     ".sv-ico{fill:none;stroke:var(--sv-on,#fff);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
     ".sv-icoi{fill:none;stroke:var(--sv-ink2,#58534a);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"]
    + [f".sv-c-{k}{{fill:var(--sv-r-{k},{v})}} .sv-s-{k}{{stroke:var(--sv-r-{k},{v})}}" for k, v in COULEURS.items()]
    + [f".sv-w-{k}{{fill:var(--sv-r-{k},{v});fill-opacity:.1}}" for k, v in COULEURS.items()]
)


def wrap(texte, largeur=CHARS):
    return textwrap.wrap(texte, width=largeur, break_long_words=False) or [""]


def icone(nom, x, y, taille=18, cl="sv-ico"):
    return (f'<g transform="translate({x},{y}) scale({taille/24})" class="{cl}">'
            f'<path d="{ICONES[nom]}"/></g>')


class Schema:
    def __init__(self, nom, titre, lanes, slots, phases):
        self.nom, self.titre, self.lanes, self.nslots, self.phases = nom, titre, lanes, slots, phases
        self.boites = {}
        self.fleches = []

    def boite(self, ident, lane, slot, texte, num=None, genre="step", tag=None, delai=None, ico="doc"):
        lignes = wrap(texte)
        h = BAR + 10 + (LINE if tag else 0) + len(lignes) * LINE + (8 + 22 if delai else 0) + 6
        self.boites[ident] = dict(lane=lane, slot=slot, lignes=lignes, num=num, genre=genre, tag=tag,
                                  delai=delai, ico=ico, h=h)

    def fleche(self, a, b, label=None, style="solid", cote="r", argent=False):
        self.fleches.append((a, b, label, style, cote, argent))

    # ---- géométrie ----
    def calcule(self):
        hauteurs = []
        for i in range(len(self.lanes)):
            hs = [b["h"] for b in self.boites.values() if b["lane"] == i]
            hauteurs.append(max(hs + [60]) + 46)
        self.lane_h = hauteurs
        self.lane_y = [HEAD + sum(hauteurs[:i]) for i in range(len(hauteurs))]
        for b in self.boites.values():
            b["x"] = LABW + 18 + b["slot"] * SLOT
            b["y"] = self.lane_y[b["lane"]] + (self.lane_h[b["lane"]] - b["h"]) / 2
            b["cx"], b["cy"] = b["x"] + BW / 2, b["y"] + b["h"] / 2
        self.largeur = LABW + 18 + self.nslots * SLOT - GAP + 14
        self.hauteur = HEAD + sum(hauteurs) + 44

    def entre(self, lane_a, lane_b, slot):
        lo, hi = sorted((lane_a, lane_b))
        return [i for i, b in self.boites.items() if lo < b["lane"] < hi and b["slot"] == slot]

    def chemin(self, a, b):
        A, B = self.boites[a], self.boites[b]
        if B["slot"] > A["slot"]:
            for i, c in self.boites.items():
                if c["lane"] == A["lane"] and A["slot"] < c["slot"] < B["slot"]:
                    raise SystemExit(f"{self.nom}: la flèche {a}→{b} traverse {i}")
            if A["lane"] == B["lane"]:
                return f"M{A['x']+BW},{A['cy']} H{B['x']}", (A["x"] + BW + B["x"]) / 2, A["cy"] - 10
            xm = B["x"] - GAP / 2
            return f"M{A['x']+BW},{A['cy']} H{xm} V{B['cy']} H{B['x']}", xm, (A["cy"] + B["cy"]) / 2
        if B["slot"] == A["slot"]:
            if self.entre(A["lane"], B["lane"], A["slot"]):
                raise SystemExit(f"{self.nom}: la flèche {a}→{b} traverse une boîte")
            if B["lane"] > A["lane"]:
                return f"M{A['cx']},{A['y']+A['h']} V{B['y']}", A["cx"], (A["y"] + A["h"] + B["y"]) / 2
            return f"M{A['cx']},{A['y']} V{B['y']+B['h']}", A["cx"], (A["y"] + B["y"] + B["h"]) / 2
        if abs(A["lane"] - B["lane"]) != 1:
            raise SystemExit(f"{self.nom}: retour {a}→{b} entre couloirs non voisins")
        if B["lane"] < A["lane"]:
            ym = self.lane_y[A["lane"]]
            return f"M{A['cx']},{A['y']} V{ym} H{B['cx']} V{B['y']+B['h']}", (A["cx"] + B["cx"]) / 2, ym
        ym = self.lane_y[B["lane"]]
        return f"M{A['cx']},{A['y']+A['h']} V{ym} H{B['cx']} V{B['y']}", (A["cx"] + B["cx"]) / 2, ym

    # ---- rendu ----
    def svg(self):
        self.calcule()
        W, H = self.largeur, self.hauteur
        roles = [role_de(n) for n in self.lanes]
        o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
             f'role="img" aria-label="{escape(self.titre, {chr(34): "&quot;"})}">',
             f"<style>{CSS}</style>",
             "<defs>"
             f'<marker id="ar-{self.nom}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">'
             '<path d="M0,0 L10,5 L0,10 z" style="fill:var(--sv-ink2,#58534a)"/></marker>'
             f'<marker id="am-{self.nom}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">'
             '<path d="M0,0 L10,5 L0,10 z" style="fill:var(--sv-money,#1a8f4c)"/></marker></defs>',
             f'<rect class="sv-bg" width="{W}" height="{H}"/>']
        # bandeau des phases
        o.append(f'<rect class="sv-head" x="{LABW}" y="0" width="{W-LABW}" height="{HEAD-6}" rx="5"/>')
        for nom, a, b in self.phases:
            x0, x1 = LABW + 18 + a * SLOT - GAP / 2, LABW + 18 + (b + 1) * SLOT - GAP / 2
            o.append(f'<text class="sv-headt" x="{(x0+x1)/2}" y="{HEAD/2+1}" text-anchor="middle">{escape(nom.upper())}</text>')
            if a > 0:
                o.append(f'<line x1="{x0}" y1="4" x2="{x0}" y2="{HEAD-10}" style="stroke:var(--sv-stroke,#b9b2a2)"/>')
        # couloirs : un fond teinté, une étiquette pleine couleur avec icône
        for i, nom in enumerate(self.lanes):
            cle, court, ico = roles[i]
            y, h = self.lane_y[i], self.lane_h[i]
            o.append(f'<rect class="sv-w-{cle}" x="0" y="{y}" width="{W}" height="{h-3}" rx="6"/>')
            o.append(f'<rect class="sv-c-{cle}" x="0" y="{y}" width="{LABW-8}" height="{h-3}" rx="6"/>')
            o.append(icone(ico, 10, y + h / 2 - 32, 24))
            for j, l in enumerate(wrap(nom, 11)):
                o.append(f'<text class="sv-lab" x="10" y="{y + h/2 + 4 + j*15}">{escape(l)}</text>')
        # flèches
        etiquettes = []
        for a, b, label, style, cote, argent in self.fleches:
            d, lx, ly = self.chemin(a, b)
            if argent:
                cl = "sv-arm sv-ard" if style == "dashed" else "sv-arm"
                o.append(f'<path class="{cl}" d="{d}" marker-end="url(#am-{self.nom})"/>')
            else:
                cl = "sv-ar sv-ard" if style == "dashed" else "sv-ar"
                o.append(f'<path class="{cl}" d="{d}" marker-end="url(#ar-{self.nom})"/>')
            if label:
                etiquettes.append((label, lx, ly, cote, argent))
        for label, lx, ly, cote, argent in etiquettes:
            w = len(label) * 6.4 + 14
            x0 = lx - w - 8 if cote == "l" else lx + 8
            o.append(f'<rect class="sv-pill" x="{x0}" y="{ly-11}" width="{w}" height="19" rx="9.5"/>')
            o.append(f'<text class="{"sv-arlm" if argent else "sv-arl"}" x="{x0+7}" y="{ly+3}">{escape(label)}</text>')
        # boîtes
        for ident, b in self.boites.items():
            cle = roles[b["lane"]][0]
            cl = {"step": "sv-box", "auto": f"sv-box sv-auto sv-s-{cle}", "variant": "sv-box sv-var",
                  "money": "sv-box sv-money"}[b["genre"]]
            x, y, h = b["x"], b["y"], b["h"]
            o.append(f'<rect class="{cl}" x="{x}" y="{y}" width="{BW}" height="{h}" rx="9"/>')
            o.append(f'<path class="sv-c-{cle}" d="M{x},{y+BAR} V{y+9} a9,9 0 0 1 9,-9 H{x+BW-9} a9,9 0 0 1 9,9 V{y+BAR} z"/>')
            if b["num"] is not None:
                o.append(f'<circle class="sv-numc" cx="{x+16}" cy="{y+BAR/2}" r="10"/>'
                         f'<text class="sv-num" x="{x+16}" y="{y+BAR/2+4}" text-anchor="middle" '
                         f'style="fill:var(--sv-r-{cle},{COULEURS[cle]})">{b["num"]}</text>')
                tx = x + 32
            else:
                tx = x + 10
            o.append(f'<text class="sv-bart" x="{tx}" y="{y+BAR/2+4}">{escape(roles[b["lane"]][1].upper())}</text>')
            o.append(icone(b["ico"], x + BW - 24, y + 4, 18))
            ty = y + BAR + 20
            if b["tag"]:
                o.append(f'<text class="sv-tag" x="{x+10}" y="{ty}">{escape(b["tag"].upper())}</text>')
                ty += LINE
            for l in b["lignes"]:
                o.append(f'<text class="sv-t" x="{x+10}" y="{ty}">{escape(l)}</text>')
                ty += LINE
            if b["delai"]:
                cw = len(b["delai"]) * 6.1 + 34
                cy0 = y + h - 29
                o.append(f'<rect class="sv-chip" x="{x+8}" y="{cy0}" width="{min(cw, BW-16)}" height="21" rx="10.5"/>')
                o.append(icone("clock", x + 14, cy0 + 4, 13, "sv-icoi"))
                o.append(f'<text class="sv-chipt" x="{x+32}" y="{cy0+14.5}">{escape(b["delai"])}</text>')
        # légende
        ly = H - 22
        x = LABW + 18
        o.append(f'<line x1="{x}" y1="{ly}" x2="{x+34}" y2="{ly}" class="sv-ar" marker-end="url(#ar-{self.nom})"/>'
                 f'<text class="sv-leg" x="{x+44}" y="{ly+4}">information, document</text>')
        x += 200
        o.append(f'<line x1="{x}" y1="{ly}" x2="{x+34}" y2="{ly}" class="sv-arm" marker-end="url(#am-{self.nom})"/>'
                 f'<text class="sv-leg" x="{x+46}" y="{ly+4}">argent</text>')
        x += 116
        o.append(f'<rect x="{x}" y="{ly-8}" width="22" height="16" rx="4" class="sv-box sv-auto sv-s-pf"/>'
                 f'<text class="sv-leg" x="{x+30}" y="{ly+4}">fait par la plateforme</text>')
        x += 190
        o.append(f'<rect x="{x}" y="{ly-8}" width="22" height="16" rx="4" class="sv-box sv-var"/>'
                 f'<text class="sv-leg" x="{x+30}" y="{ly+4}">variante non décidée</text>')
        o.append("</svg>")
        return "\n".join(o)


def communique():
    s = Schema("communique", "Publier un communiqué d'annonce sur la plateforme",
               ["Trésor ou BEAC", "Société de bourse (publieur)", "Plateforme", "Desk", "Clients"], 6,
               [("Source", 0, 0), ("Dépôt", 1, 1), ("Lecture", 2, 2), ("Validation", 3, 3), ("Publication", 4, 4), ("Après", 5, 5)])
    s.boite("a", 0, 0, "Publie le communiqué : PDF signé, cacheté, numéroté", 1, delai="3 à 6 j avant la séance", ico="doc")
    s.boite("b", 1, 1, "Récupère le PDF et le dépose (ou saisit à la main)", 2, delai="le jour même", ico="send")
    s.boite("c", 2, 2, "Lit le PDF et propose la retranscription, champ par champ, avec une confiance", 3, "auto", delai="quelques minutes", ico="eye")
    s.boite("d", 1, 3, "Relit contre le PDF, corrige, valide : elle engage sa responsabilité", 4, delai="avant la clôture", ico="check")
    s.boite("e", 2, 4, "Contrôles de cohérence, doublon ; puis publie et archive le PDF", 5, "auto", delai="immédiat", ico="shield")
    s.boite("f", 1, 5, "Publie ses annonces (taux, conditions) sur ce communiqué", 6, ico="list")
    s.boite("g", 3, 5, "Ne valide pas en temps réel ; peut retirer un communiqué erroné, avec motif", 7, delai="à tout moment", ico="ban")
    s.boite("h", 4, 5, "Lisent dates, heures limites, SVT ; le PDF reste consultable", 8, ico="eye")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "f"), ("e", "g"), ("e", "h")]:
        s.fleche(a, b)
    s.fleche("e", "d", "écart : on revient", cote="l")
    return s


def annonce():
    s = Schema("annonce", "De l'annonce de la société à l'ordre signé",
               ["Société de bourse", "Plateforme", "Desk", "Client"], 6,
               [("Annonce", 0, 1), ("Choix", 2, 2), ("Dossier", 3, 4), ("Ordre", 5, 5)])
    s.boite("a", 0, 0, "Publie son annonce : taux ferme, décote, taux actuariel, minimum, SVT utilisé", 1, delai="avant la limite", ico="list")
    s.boite("b", 1, 1, "Vérifie la cohérence (taux, décote, prix) ; publie sur la page de la séance", 2, "auto", delai="immédiat", ico="shield")
    s.boite("c", 2, 1, "Surveille ; peut retirer une annonce, avec motif", 3, delai="à tout moment", ico="ban")
    s.boite("d", 3, 2, "Compare, trie et classe lui-même ; simule son décaissement (sans engagement)", 4, ico="scale")
    s.boite("e", 3, 3, "Remplit son dossier une seule fois ; consent à le partager avec la société choisie", 5, delai="KYC avant les fonds", ico="user")
    s.boite("f", 0, 4, "Accepte ou refuse le client (motif) ; ouvre son compte-titres", 6, delai="délai affiché", ico="check")
    s.boite("g", 1, 4, "La plateforme est la seule cliente de la société ; le client reste anonyme", None, "variant", "variante E", ico="shield")
    s.boite("h", 1, 5, "Affiche l'état de la demande : déclaré par la société", 7, "auto", ico="eye")
    s.boite("i", 3, 5, "Signe un ordre ferme : montant, totalité ou minimum, taux, plafond figé", 8, delai="avant la clôture", ico="pen")
    for a, b in [("a", "b"), ("b", "c"), ("b", "d"), ("d", "e")]:
        s.fleche(a, b)
    s.fleche("e", "f", "dossier partagé", cote="l")
    s.fleche("e", "g", style="dashed")
    s.fleche("f", "h")
    s.fleche("h", "i")
    return s


def argent():
    s = Schema("argent", "Les fonds, la clôture de la collecte et la soumission à la séance",
               ["Client", "Plateforme", "Société de bourse", "SVT", "Trésor ou BEAC"], 6,
               [("Fonds", 0, 1), ("Clôture", 2, 2), ("Soumission", 3, 3), ("Séance", 4, 5)])
    s.boite("a", 0, 0, "Envoie ses fonds directement à la société", 1, "money", delai="avant la limite", ico="coins")
    s.boite("b", 1, 0, "Reçoit les fonds sur un compte dédié et les route vers la société", None, "variant", "variante E", ico="coins")
    s.boite("c", 2, 1, "Confirme la réception des fonds, avec sa pièce", 2, "money", ico="check")
    s.boite("d", 1, 2, "Clôt la collecte avant l'heure de la société ; affiche les états déclarés", 3, "auto", delai="avant la séance", ico="clock")
    s.boite("e", 2, 3, "Groupe les ordres, établit le bordereau, le remet à un SVT du communiqué", 4, delai="avant la limite", ico="list")
    s.boite("f", 3, 4, "Dépose les ordres à la séance", 5, delai="10 h ou 12 h", ico="gavel")
    s.boite("g", 4, 5, "Tient la séance, adjuge, annonce les résultats", 6, delai="avant 15 h", ico="gavel")
    for a, b in [("c", "d"), ("d", "e"), ("e", "f"), ("f", "g")]:
        s.fleche(a, b)
    s.fleche("a", "c", "FCFA", argent=True)
    s.fleche("b", "c", style="dashed", argent=True)
    return s


def reglement():
    s = Schema("reglement", "Résultats, règlement-livraison et remise des titres",
               ["Trésor ou BEAC", "SVT", "Société de bourse", "Plateforme", "Client"], 6,
               [("Résultats", 0, 1), ("Allocation", 2, 3), ("Règlement-livraison", 4, 4), ("Remise", 5, 5)])
    s.boite("a", 0, 0, "Publie les résultats : taux ou prix servis, montants", 1, delai="S, avant 15 h", ico="gavel")
    s.boite("b", 1, 1, "Informe la société de ce qui est servi", 2, ico="send")
    s.boite("c", 2, 2, "Alloue ses clients (prorata, totalité ou minimum respectés) et saisit chaque résultat", 3, delai="entre S et V", ico="scale")
    s.boite("d", 3, 3, "Contrôle : servi = 0 ou entre minimum et demandé, coût ≤ plafond", 4, "auto", delai="immédiat", ico="shield")
    s.boite("e", 4, 3, "Reçoit l'avis servi ou non servi ; le non-servi est restitué", 5, "money", ico="coins")
    s.boite("f", 2, 4, "À la date de valeur, règle le SVT ; titres inscrits au nom du client", 6, "money", delai="V, avant 15 h", ico="coins")
    s.boite("g", 1, 4, "Livre les titres et reçoit le règlement", 7, "money", delai="V", ico="box")
    s.boite("h", 2, 5, "Confirme le règlement-livraison avec sa pièce", 8, ico="check")
    s.boite("i", 3, 5, "Met à jour la position ; ordre « réglé » ; envoie l'avis d'opéré", 9, "auto", ico="doc")
    s.boite("j", 4, 5, "Titres reçus ; coupons et remboursement suivent (variante E : après cession)", 10, ico="box")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e")]:
        s.fleche(a, b)
    s.fleche("e", "f", "date de valeur")
    s.fleche("f", "g", "règlement", argent=True)
    s.fleche("f", "h")
    s.fleche("h", "i")
    s.fleche("i", "j")
    return s


def sondage():
    s = Schema("sondage", "Le sondage d'avant séance : un partenaire sonde une ligne, le public simule sa participation",
               ["Partenaire privilégié", "Plateforme", "Desk", "Clients"], 6,
               [("Préparer", 0, 0), ("Ouvrir", 1, 1), ("Répondre", 2, 3), ("Lire", 4, 4), ("Après", 5, 5)])
    s.boite("a", 0, 0, "Compose la ligne à sonder : OTA ou BTA, pays, ligne, rendement visé, date et taille de l'opération", 1, delai="avant l'annonce", ico="pen")
    s.boite("b", 1, 1, "Contrôle la fiche, fixe la date de fermeture, ouvre le sondage et prévient le public par push", 2, "auto", delai="durée limitée", ico="shield")
    s.boite("c", 2, 1, "Peut suspendre un sondage, avec motif [à confirmer]", 3, delai="à tout moment", ico="ban")
    s.boite("d", 3, 2, "Voient la ligne ; disent leur rendement minimum, une plage de dates, un montant fixe ; ou passent", 4, ico="user")
    s.boite("e", 1, 3, "Retient chaque intention (horodatée, modifiable), conservée pour un usage ultérieur ; rien ne s'engage", 5, "auto", ico="doc")
    s.boite("f", 1, 4, "Ferme seul à la date prévue et agrège la demande, sans les noms", 6, "auto", ico="scale")
    s.boite("g", 0, 4, "Lit la demande agrégée, sans les noms ; ajuste sa ligne", 7, ico="eye")
    s.boite("h", 0, 5, "Pousse sa ligne vers le Trésor ou renonce", 8, ico="send")
    s.boite("i", 2, 5, "Analyse le sondage fermé ; le cycle s'arrête là", 9, ico="eye")
    s.boite("j", 3, 5, "Prévenu si une séance correspond ; confirme alors un ordre ferme", None, "variant", "à décider", ico="check")
    for a, b in [("a", "b"), ("b", "c"), ("b", "d"), ("d", "e"), ("e", "f"), ("f", "g"), ("g", "h"), ("f", "i")]:
        s.fleche(a, b)
    s.fleche("i", "j", style="dashed")
    return s


def fonds_kyc():
    s = Schema("fonds-kyc", "Option 1 : le partenaire puis le client sont contrôlés avant le premier ordre dans un fonds",
               ["Client", "Plateforme", "Intermédiaire agréé"], 6,
               [("Le partenaire entre", 0, 1), ("Le client entre", 2, 4), ("Premier ordre", 5, 5)])
    s.boite("a", 2, 0, "Dépose sa fiche : agrément, bénéficiaires effectifs, personnes habilitées, accord sur le compte d'opérations", 1, ico="doc")
    s.boite("b", 1, 1, "Revue KYB : agrément vérifié à la source, sanctions, diligence ; convention ; accrédite", 2, "auto", delai="avant tout client", ico="shield")
    s.boite("c", 0, 2, "S'inscrit : identité, adresse, origine des fonds, résidence fiscale, profil de risque", 3, ico="user")
    s.boite("d", 1, 2, "Contrôle de premier niveau : pièces lisibles, sanctions et PPE ; dossier partagé", 4, "auto", ico="shield")
    s.boite("e", 0, 3, "Choisit le partenaire, signe les conditions de la plateforme et la convention du partenaire", 5, ico="pen")
    s.boite("g", 1, 3, "Transmet le dossier et la convention, avec le consentement du client", 6, "auto", ico="send")
    s.boite("f", 2, 3, "Revoit le dossier sous sa propre responsabilité ; accepte ou refuse", 7, ico="eye")
    s.boite("h", 2, 4, "Ouvre le dossier du client (registre) ; associé au compte d'opérations cantonné", 8, ico="coins")
    s.boite("i", 1, 4, "Opère le compte par interface ; ne reçoit ni fonds ni titres", 9, "auto", ico="shield")
    s.boite("j", 0, 5, "Peut passer un ordre ; dossier revu chaque année", 10, ico="check")
    s.boite("k", 2, 5, "Surveille en continu : alertes, mise à jour du KYC, gel si sanction", 11, ico="eye")
    for a, b in [("a", "b"), ("b", "d"), ("c", "d"), ("d", "e"), ("e", "g"), ("g", "f"), ("f", "h"), ("h", "i"), ("i", "j"), ("h", "k")]:
        s.fleche(a, b)
    return s


def fonds_ordres():
    s = Schema("fonds-ordres", "Un client place des ordres dans plusieurs fonds auprès de plusieurs gestionnaires",
               ["Client", "Plateforme", "Intermédiaire agréé", "Société de gestion X", "Société de gestion Y"], 6,
               [("Ordres", 0, 1), ("Fonds du client", 2, 2), ("Agrégation", 3, 3), ("Souscription", 4, 4), ("Confirmation", 5, 5)])
    s.boite("a", 0, 0, "Choisit trois fonds de deux gestionnaires, un montant par fonds ; signe", 1, ico="pen")
    s.boite("b", 1, 1, "Contrôle : KYC à jour, profil, plafond ; prix inconnu, valeur liquidative du jour", 2, "auto", ico="shield")
    s.boite("c", 0, 2, "Verse le total sur le compte d'opérations cantonné, même RIB", 3, "money", delai="avant l'heure limite", ico="coins")
    s.boite("d", 2, 2, "Voit les fonds sur le compte auquel il est associé ; les affecte au client", 4, "money", ico="coins")
    s.boite("e", 1, 3, "Éclate l'ordre en trois lignes, une par fonds, et les transmet", 5, "auto", ico="send")
    s.boite("f", 2, 3, "Agrège les ordres de tous ses clients par fonds et par date de valeur", 6, ico="scale")
    s.boite("g", 3, 4, "Fonds A et C : reçoit la souscription en bloc ; calcule la valeur liquidative", 7, ico="doc")
    s.boite("h", 4, 4, "Fonds B : reçoit la souscription en bloc ; calcule la valeur liquidative", 7, ico="doc")
    s.boite("i", 2, 5, "Reçoit les parts confirmées ; rapproche ; les répartit entre clients (registre)", 8, ico="check")
    s.boite("j", 1, 5, "Met à jour la position du client, fonds par fonds ; avis d'opéré", 9, "auto", ico="doc")
    s.boite("k", 0, 5, "Voit trois positions et un seul relevé, sans voir les autres clients", 10, ico="eye")
    for a, b in [("a", "b"), ("b", "c"), ("e", "f"), ("g", "i"), ("h", "i"), ("i", "j"), ("j", "k"), ("d", "e")]:
        s.fleche(a, b)
    s.fleche("c", "d", "FCFA", argent=True)
    s.fleche("f", "g", "souscription", argent=True)
    s.fleche("f", "h", argent=True)
    return s


def adjudication_omnibus():
    s = Schema("adjudication-omnibus", "Adjudication avec un intermédiaire agréé : ordres consolidés, titres livrés en deux temps",
               ["Client", "Plateforme", "Intermédiaire agréé", "Société de bourse choisie", "SVT"], 6,
               [("Ordre", 0, 1), ("Fonds", 2, 2), ("Séance", 3, 3), ("Titres", 4, 5)])
    s.boite("a", 0, 0, "Choisit une annonce d'une société de bourse ; ordre ferme : totalité, ou partiel avec minimum ; signe", 1, ico="pen")
    s.boite("b", 1, 1, "Contrôle, centralise les ordres de tous les clients et les transmet au partenaire", 2, "auto", ico="send")
    s.boite("c", 0, 2, "Verse les fonds sur le compte d'opérations cantonné, même RIB", 3, "money", delai="avant l'heure limite", ico="coins")
    s.boite("d", 2, 2, "Détient tout le KYC ; consolide par société de bourse et par annonce ; route les fonds", 4, "money", ico="scale")
    s.boite("f", 3, 3, "Reçoit les fonds consolidés ; présente l'offre au SVT sous la bannière du partenaire", 5, "money", ico="briefcase")
    s.boite("g", 4, 3, "Tient la séance ; publie les résultats", 6, ico="gavel")
    s.boite("h", 3, 4, "Reçoit les titres servis, au nom du partenaire", 7, "money", delai="date de valeur", ico="box")
    s.boite("i", 2, 4, "Titres inscrits à son nom ; alloue aux clients (totalité, minimum) ; restitue le non-servi", 8, ico="scale")
    s.boite("j", 2, 5, "Second temps : titres inscrits au nom de chaque client", 9, "money", ico="box")
    s.boite("k", 1, 5, "Avis d'opéré ; position à jour, ordre par ordre", 10, "auto", ico="doc")
    s.boite("l", 0, 5, "Voit ses titres, à son nom ; ne contacte pas la société de bourse", 11, ico="eye")
    for a, b in [("a", "b"), ("b", "c"), ("f", "g"), ("g", "h"), ("h", "i"), ("i", "j"), ("j", "k"), ("k", "l")]:
        s.fleche(a, b)
    s.fleche("b", "d", "ordres")
    s.fleche("c", "d", "FCFA", argent=True)
    s.fleche("d", "f", "fonds consolidés", argent=True)
    return s


def changement_partenaire():
    s = Schema("changement-partenaire", "Changer de partenaire : la banque en est avisée, le RIB et le mobile money ne changent pas",
               ["Client", "Plateforme", "Partenaire bancaire", "Intermédiaire sortant", "Intermédiaire entrant"], 6,
               [("Décision", 0, 1), ("Préavis", 2, 2), ("Bascule", 3, 4), ("Après", 5, 5)])
    s.boite("a", 1, 0, "Décide le changement ; le nouvel intermédiaire est déjà accrédité (KYB)", 1, "auto", ico="shield")
    s.boite("b", 0, 1, "Reçoit le préavis ; accepte, refuse ou sort", 2, delai="30 jours", ico="eye")
    s.boite("c", 1, 2, "Signale le nouveau partenaire à la banque, avec la date d'effet", 3, "auto", ico="send")
    s.boite("d", 2, 3, "Associe le nouveau partenaire au compte ; retire l'ancien", 4, ico="scale")
    s.boite("e", 3, 4, "Remet le registre par client et les positions", 5, ico="doc")
    s.boite("f", 4, 4, "Reprend le registre ; rapproche avec la banque", 6, ico="check")
    s.boite("g", 0, 5, "Même RIB, même numéro de monnaie mobile : rien à changer", 7, ico="coins")
    s.boite("h", 1, 5, "Journal ; avis au client ; suivi du transfert", 8, "auto", ico="doc")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "f")]:
        s.fleche(a, b)
    return s


def boursier():
    s = Schema("marche-boursier", "Marché boursier : l'intermédiaire agréé, membre de la BVMAC, exécute au nom du client",
               ["Client", "Plateforme", "Intermédiaire agréé"], 6,
               [("Ordre", 0, 1), ("Fonds", 2, 2), ("Exécution", 3, 4), ("Règlement", 5, 5)])
    s.boite("a", 0, 0, "Choisit une action ou une obligation cotée ; signe l'ordre par son code ; plafond « au plus »", 1, ico="pen")
    s.boite("b", 1, 1, "Contrôle : KYC, sous-compte titres, plafond ; estimation avec une ligne de frais", 2, "auto", ico="shield")
    s.boite("c", 0, 2, "Alimente la provision si elle ne couvre pas l'achat (compte d'opérations, même RIB)", 3, "money", delai="avant l'ordre", ico="coins")
    s.boite("d", 1, 3, "Transmet l'ordre à l'intermédiaire par l'interface ; apporteur d'affaires seulement", 4, "auto", ico="send")
    s.boite("e", 2, 4, "Revoit le dossier ; exécute directement sur la BVMAC, au nom du client ; confirme prix et quantité", 5, ico="scale")
    s.boite("g", 2, 5, "Règlement-livraison à la date de valeur ; titres inscrits au nom du client", 6, "money", delai="date de valeur", ico="box")
    s.boite("h", 1, 5, "Position à jour ; avis d'opéré ; mouvement d'espèces écrit", 7, "auto", ico="doc")
    s.boite("i", 0, 5, "Voit sa position et son avis d'opéré", 8, ico="eye")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "g"), ("g", "h"), ("h", "i")]:
        s.fleche(a, b)
    return s


def secondaire():
    s = Schema("marche-secondaire", "Gré à gré professionnel : les parties se parlent, l'intermédiaire règle la livraison contre paiement",
               ["Client vendeur", "Plateforme", "Client acheteur", "Intermédiaire agréé"], 6,
               [("Annonce", 0, 1), ("Négociation", 2, 3), ("Contrat", 4, 4), ("Règlement", 5, 5)])
    s.boite("a", 0, 0, "Dépose une annonce : titre, taux, échéance, nominal, prix ; elle est anonyme", 1, ico="pen")
    s.boite("b", 1, 1, "Publie tout de suite ; modère après coup ; vérifie la détention", 2, "auto", ico="shield")
    s.boite("c", 2, 2, "Propose un prix et une quantité", 3, ico="user")
    s.boite("d", 0, 3, "Accepte, décline ou contre-propose (dix tours au plus, 48 h par prix)", 4, delai="48 h", ico="scale")
    s.boite("e", 1, 3, "Accord de principe ; met les parties en contact", 5, "variant", "à décider", ico="send")
    s.boite("f", 2, 4, "Lit le contrat d'échange, frais convenus, et le signe par son code", 6, delai="72 h", ico="pen")
    s.boite("g", 3, 4, "Bloque les titres du vendeur et les fonds de l'acheteur", 7, "money", ico="coins")
    s.boite("h", 3, 5, "Livre les titres contre paiement ; confirme", 8, "money", ico="box")
    s.boite("i", 1, 5, "Positions à jour ; avis d'opéré aux deux parties", 9, "auto", ico="doc")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "f"), ("f", "g"), ("g", "h"), ("h", "i")]:
        s.fleche(a, b)
    return s


def secondaire_particuliers():
    s = Schema("marche-secondaire-particuliers", "Gré à gré particuliers : vente validée, titre mis de côté, échange par le partenaire",
               ["Client vendeur", "Plateforme", "Client acheteur", "Intermédiaire agréé"], 6,
               [("Mise en vente", 0, 2), ("Annonce", 3, 3), ("Accord", 4, 4), ("Échange", 5, 5)])
    s.boite("a", 0, 0, "Demande à vendre un titre : quantité, prix souhaité", 1, ico="pen")
    s.boite("b", 1, 1, "Valide la demande : dossier, titre, prix par rapport au repère", 2, "auto", delai="sous un jour ouvré", ico="shield")
    s.boite("c", 3, 2, "Reçoit ou bloque le titre sur le compte titres dédié ; confirme qu'il est disponible", 3, "money", ico="box")
    s.boite("d", 1, 3, "Publie l'annonce validée, sans nom du vendeur", 4, "auto", ico="send")
    s.boite("e", 2, 3, "Consulte, ouvre la discussion anonyme avec le vendeur", 5, ico="eye")
    s.boite("f", 0, 4, "Discute ; s'accorde sur le prix et la quantité ; confirme", 6, ico="user")
    s.boite("g", 1, 4, "Fige l'accord ; les deux le signent par leur code", 7, "auto", delai="48 h", ico="pen")
    s.boite("h", 3, 5, "Bloque les fonds de l'acheteur ; livre les titres par écriture interne", 8, "money", ico="scale")
    s.boite("i", 1, 5, "Avis d'opéré aux deux ; positions à jour", 9, "auto", ico="doc")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "f"), ("f", "g"), ("g", "h"), ("h", "i")]:
        s.fleche(a, b)
    return s


def croisement():
    s = Schema("croisement", "Séance de croisement : un prix unique, des ordres réservés, un règlement par le partenaire",
               ["Client", "Plateforme", "Intermédiaire agréé"], 6,
               [("Ordres", 0, 2), ("Heure limite", 3, 3), ("Croisement", 4, 4), ("Résultat", 5, 5)])
    s.boite("a", 0, 0, "Dépose un ordre : titre, quantité, prix limite ; son titre ou ses fonds sont réservés", 1, "money", ico="pen")
    s.boite("b", 1, 1, "Contrôle l'ordre ; publie un prix indicatif et un volume, sans noms", 2, "auto", ico="eye")
    s.boite("c", 0, 2, "Peut réviser ou annuler son ordre jusqu'à l'heure limite", 3, delai="heure limite", ico="user")
    s.boite("d", 1, 3, "À l'heure fixe : calcule le prix unique qui échange le plus de titres", 4, "auto", ico="scale")
    s.boite("e", 2, 4, "Alloue au prorata ; écritures internes ; libère le reste", 5, "money", ico="coins")
    s.boite("f", 1, 5, "Publie prix et volume comme repère observé ; avis d'opéré", 6, "auto", ico="doc")
    s.boite("g", 0, 5, "Reçoit ses titres ou ses fonds ; l'ordre non servi est reconduit ou libéré", 7, ico="check")
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "f"), ("f", "g")]:
        s.fleche(a, b)
    return s


class Chrono:
    """Une frise d'échéances (pas à l'échelle) : un jalon, qui le tient, sa contrainte."""
    nom = "chronologie"
    titre = "Les échéances d'une séance, du communiqué à la remise des titres"
    JALONS = [
        ("Communiqué daté", "Trésor", "3 à 6 jours avant la séance (exemples lus)", "doc"),
        ("Publié sur la plateforme", "Société de bourse", "le jour même, sans validation du desk", "send"),
        ("Annonces des sociétés", "Société de bourse", "taux ferme, conditions, SVT utilisé", "list"),
        ("Choix, KYC, ordre ferme", "Client", "totalité ou minimum ; KYC avant les fonds", "pen"),
        ("Clôture de la collecte", "Plateforme", "avant celle de la société", "clock"),
        ("Clôture de la société", "Société de bourse", "avant celle du SVT", "clock"),
        ("Heure limite du communiqué", "SVT", "séance S : 10 h, 12 h ou heure non écrite", "gavel"),
        ("Résultats", "Trésor ou BEAC", "S, avant 15 h", "gavel"),
        ("Règlement et valeur", "SVT", "V = S + 2 jours, avant 15 h", "coins"),
        ("Remise des titres", "Société de bourse", "après V (variante E : la plateforme, après cession)", "box"),
    ]

    def svg(self):
        n = len(self.JALONS)
        pas = 112
        bw = 2 * pas - 18
        W, H = 130 + n * pas, 330
        y = H / 2
        o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{escape(self.titre)}">',
             f"<style>{CSS}</style>", f'<rect class="sv-bg" width="{W}" height="{H}"/>']
        o.append(f'<line x1="26" y1="{y}" x2="{W-26}" y2="{y}" style="stroke:var(--sv-ink2,#58534a);stroke-width:3"/>')
        o.append(f'<path d="M{W-26},{y} l-11,-7 v14 z" style="fill:var(--sv-ink2,#58534a)"/>')
        for i, (titre, qui, note, ico) in enumerate(self.JALONS):
            x = 60 + i * pas + pas / 2
            haut = i % 2 == 0
            cle, court, _ = role_de(qui)
            col = f"var(--sv-r-{cle},{COULEURS[cle]})"
            t_l, n_l = wrap(titre, 24), wrap(note, 26)
            hh = BAR + 16 + (len(t_l) + len(n_l)) * LINE + 8
            y0 = y - 34 if haut else y + 34
            top = y0 - hh if haut else y0
            o.append(f'<line x1="{x}" y1="{y-12 if haut else y+12}" x2="{x}" y2="{y0}" style="stroke:{col};stroke-width:2.2"/>')
            o.append(f'<circle cx="{x}" cy="{y}" r="12" style="fill:{col}"/><text class="sv-num sv-numc" x="{x}" y="{y+4.2}" text-anchor="middle">{i+1}</text>')
            bx = x - bw / 2
            o.append(f'<rect class="sv-box" x="{bx}" y="{top}" width="{bw}" height="{hh}" rx="9"/>')
            o.append(f'<path d="M{bx},{top+BAR} V{top+9} a9,9 0 0 1 9,-9 H{bx+bw-9} a9,9 0 0 1 9,9 V{top+BAR} z" style="fill:{col}"/>')
            o.append(f'<text class="sv-bart" x="{bx+10}" y="{top+BAR/2+4}">{escape(court.upper())}</text>')
            o.append(icone(ico, bx + bw - 24, top + 4, 18))
            ty = top + BAR + 20
            for l in t_l:
                o.append(f'<text class="sv-t" style="font-weight:700" x="{bx+10}" y="{ty}">{escape(l)}</text>')
                ty += LINE
            ty += 2
            for l in n_l:
                o.append(f'<text class="sv-leg" x="{bx+10}" y="{ty}">{escape(l)}</text>')
                ty += LINE
        o.append("</svg>")
        return "\n".join(o)


def chrono():
    return Chrono()


SCHEMAS = [communique, annonce, argent, reglement, chrono, sondage, fonds_kyc, fonds_ordres, adjudication_omnibus, changement_partenaire, boursier, secondaire, secondaire_particuliers, croisement]

if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    for f in SCHEMAS:
        s = f()
        chemin = os.path.join(SORTIE, s.nom + ".svg")
        open(chemin, "w", encoding="utf-8").write(s.svg() + "\n")
        print(os.path.relpath(chemin), round(os.path.getsize(chemin) / 1024, 1), "Ko")
