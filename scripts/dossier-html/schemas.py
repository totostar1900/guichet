#!/usr/bin/env python3
"""Dessine les schémas du dossier de transmission (couloirs par rôle) en SVG.

Sortie : docs/transmission/annexes/schemas/*.svg (versionnés, lus aussi sur GitHub).
Le générateur HTML (build.py) les insère tels quels dans la page.
Aucune dépendance : python3 seul. Relancer après toute modification d'un schéma :
    python3 scripts/dossier-html/schemas.py
"""
import os
import textwrap
from xml.sax.saxutils import escape

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "..", "docs", "transmission", "annexes", "schemas")

BW, GAP = 140, 28          # largeur d'une boîte, espace entre deux colonnes
SLOT = BW + GAP
LABW, HEAD = 108, 30       # colonne des rôles, bandeau des phases
LINE, CHARS = 13.5, 22     # interligne, caractères par ligne
FONT = 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'

CSS = f"""
.sv-bg{{fill:var(--sv-bg,#fbfaf6)}}
.sv-t{{font:11px {FONT};fill:var(--sv-ink,#1d1b17)}}
.sv-tag{{font:700 9.5px {FONT};fill:var(--sv-warn,#a24b00);letter-spacing:.04em}}
.sv-lab{{font:700 11px {FONT};fill:var(--sv-ink2,#58534a)}}
.sv-head{{fill:var(--sv-head,#e9e5da)}}
.sv-headt{{font:700 11px {FONT};fill:var(--sv-ink2,#58534a)}}
.sv-box{{fill:var(--sv-box,#fff);stroke:var(--sv-stroke,#b9b2a2);stroke-width:1.2}}
.sv-auto{{stroke:var(--sv-accent,#2f7d4f);stroke-width:1.8}}
.sv-var{{fill:var(--sv-var,#fff6e5);stroke:var(--sv-warn,#a24b00);stroke-dasharray:5 3}}
.sv-badge{{fill:var(--sv-ink,#1d1b17)}}
.sv-badget{{font:700 10px {FONT};fill:var(--sv-box,#fff)}}
.sv-ar{{fill:none;stroke:var(--sv-ink2,#58534a);stroke-width:1.3}}
.sv-ard{{stroke-dasharray:4 3}}
.sv-arl{{font:italic 10px {FONT};fill:var(--sv-ink2,#58534a)}}
.sv-l0{{fill:var(--sv-l0,#e9eef5)}} .sv-l1{{fill:var(--sv-l1,#f8eed7)}} .sv-l2{{fill:var(--sv-l2,#e1f0e6)}}
.sv-l3{{fill:var(--sv-l3,#efe6f4)}} .sv-l4{{fill:var(--sv-l4,#dff0f2)}} .sv-l5{{fill:var(--sv-l5,#f7e4e1)}}
.sv-leg{{font:10.5px {FONT};fill:var(--sv-ink2,#58534a)}}
"""


def wrap(texte, largeur=CHARS):
    return textwrap.wrap(texte, width=largeur, break_long_words=False) or [""]


class Schema:
    def __init__(self, nom, titre, lanes, slots, phases):
        self.nom, self.titre, self.lanes, self.nslots, self.phases = nom, titre, lanes, slots, phases
        self.boites = {}
        self.fleches = []

    def boite(self, ident, lane, slot, texte, num=None, genre="step", tag=None):
        lignes = wrap(texte)
        n = len(lignes) + (1 if tag else 0)
        self.boites[ident] = dict(lane=lane, slot=slot, lignes=lignes, num=num, genre=genre, tag=tag, h=14 + n * LINE)

    def fleche(self, a, b, label=None, style="solid", cote="r"):
        self.fleches.append((a, b, label, style, cote))

    # ---- géométrie ----
    def calcule(self):
        hauteurs = []
        for i in range(len(self.lanes)):
            hs = [b["h"] for b in self.boites.values() if b["lane"] == i]
            hauteurs.append(max(hs + [48]) + 40)
        self.lane_h = hauteurs
        self.lane_y = [HEAD + sum(hauteurs[:i]) for i in range(len(hauteurs))]
        for b in self.boites.values():
            b["x"] = LABW + 14 + b["slot"] * SLOT
            b["y"] = self.lane_y[b["lane"]] + (self.lane_h[b["lane"]] - b["h"]) / 2
            b["w"] = BW
            b["cx"], b["cy"] = b["x"] + BW / 2, b["y"] + b["h"] / 2
        self.largeur = LABW + 14 + self.nslots * SLOT
        self.hauteur = HEAD + sum(hauteurs) + 30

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
                return f"M{A['x']+BW},{A['cy']} H{B['x']}", (A["x"] + BW + B["x"]) / 2, A["cy"] - 4
            xm = B["x"] - GAP / 2
            return f"M{A['x']+BW},{A['cy']} H{xm} V{B['cy']} H{B['x']}", xm + 4, (A["cy"] + B["cy"]) / 2
        if B["slot"] == A["slot"]:
            if self.entre(A["lane"], B["lane"], A["slot"]):
                raise SystemExit(f"{self.nom}: la flèche {a}→{b} traverse une boîte")
            if B["lane"] > A["lane"]:
                return f"M{A['cx']},{A['y']+A['h']} V{B['y']}", A["cx"] + 4, (A["y"] + A["h"] + B["y"]) / 2
            return f"M{A['cx']},{A['y']} V{B['y']+B['h']}", A["cx"] + 4, (A["y"] + B["y"] + B["h"]) / 2
        # retour (vers une colonne à gauche) : par la frontière entre deux couloirs voisins
        if abs(A["lane"] - B["lane"]) != 1:
            raise SystemExit(f"{self.nom}: retour {a}→{b} entre couloirs non voisins")
        if B["lane"] < A["lane"]:
            ym = self.lane_y[A["lane"]]
            return f"M{A['cx']},{A['y']} V{ym} H{B['cx']} V{B['y']+B['h']}", (A["cx"] + B["cx"]) / 2, ym - 4
        ym = self.lane_y[B["lane"]]
        return f"M{A['cx']},{A['y']+A['h']} V{ym} H{B['cx']} V{B['y']}", (A["cx"] + B["cx"]) / 2, ym - 4

    # ---- rendu ----
    def svg(self):
        self.calcule()
        W, H = self.largeur, self.hauteur
        o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
             f'role="img" aria-label="{escape(self.titre, {chr(34): "&quot;"})}">',
             f"<style>{CSS}</style>",
             f'<defs><marker id="ar-{self.nom}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             f'<path d="M0,0 L10,5 L0,10 z" style="fill:var(--sv-ink2,#58534a)"/></marker></defs>',
             f'<rect class="sv-bg" width="{W}" height="{H}"/>']
        # bandeau des phases
        o.append(f'<rect class="sv-head" x="{LABW}" y="0" width="{W-LABW}" height="{HEAD-4}" rx="4"/>')
        for nom, a, b in self.phases:
            x0, x1 = LABW + 14 + a * SLOT - GAP / 2, LABW + 14 + (b + 1) * SLOT - GAP / 2
            o.append(f'<text class="sv-headt" x="{(x0+x1)/2}" y="{HEAD/2+1}" text-anchor="middle">{escape(nom)}</text>')
            if a > 0:
                o.append(f'<line x1="{x0}" y1="3" x2="{x0}" y2="{HEAD-7}" style="stroke:var(--sv-stroke,#b9b2a2)"/>')
        # couloirs
        for i, nom in enumerate(self.lanes):
            y, h = self.lane_y[i], self.lane_h[i]
            o.append(f'<rect class="sv-l{i}" x="0" y="{y}" width="{W}" height="{h-2}" rx="4" opacity=".85"/>')
            for j, l in enumerate(wrap(nom, 13)):
                o.append(f'<text class="sv-lab" x="8" y="{y + h/2 - (len(wrap(nom, 13))-1)*6.5 + j*13 + 4}">{escape(l)}</text>')
        # flèches
        for a, b, label, style, cote in self.fleches:
            d, lx, ly = self.chemin(a, b)
            cl = "sv-ar sv-ard" if style == "dashed" else "sv-ar"
            o.append(f'<path class="{cl}" d="{d}" marker-end="url(#ar-{self.nom})"/>')
            if label:
                if cote == "l":
                    o.append(f'<text class="sv-arl" x="{lx-8}" y="{ly}" text-anchor="end">{escape(label)}</text>')
                else:
                    o.append(f'<text class="sv-arl" x="{lx}" y="{ly}">{escape(label)}</text>')
        # boîtes
        for ident, b in self.boites.items():
            cl = {"step": "sv-box", "auto": "sv-box sv-auto", "variant": "sv-box sv-var"}[b["genre"]]
            o.append(f'<rect class="{cl}" x="{b["x"]}" y="{b["y"]}" width="{BW}" height="{b["h"]}" rx="7"/>')
            y = b["y"] + 17
            if b["tag"]:
                o.append(f'<text class="sv-tag" x="{b["x"]+9}" y="{y}">{escape(b["tag"].upper())}</text>')
                y += LINE
            for l in b["lignes"]:
                o.append(f'<text class="sv-t" x="{b["x"]+9}" y="{y}">{escape(l)}</text>')
                y += LINE
            if b["num"] is not None:
                o.append(f'<circle class="sv-badge" cx="{b["x"]}" cy="{b["y"]}" r="9"/>'
                         f'<text class="sv-badget" x="{b["x"]}" y="{b["y"]+3.5}" text-anchor="middle">{b["num"]}</text>')
        # légende
        ly = H - 12
        o.append(f'<rect class="sv-box" x="{LABW+14}" y="{ly-9}" width="16" height="10" rx="3"/>'
                 f'<text class="sv-leg" x="{LABW+36}" y="{ly}">étape</text>'
                 f'<rect class="sv-box sv-auto" x="{LABW+84}" y="{ly-9}" width="16" height="10" rx="3"/>'
                 f'<text class="sv-leg" x="{LABW+106}" y="{ly}">faite par la plateforme</text>'
                 f'<rect class="sv-box sv-var" x="{LABW+250}" y="{ly-9}" width="16" height="10" rx="3"/>'
                 f'<text class="sv-leg" x="{LABW+272}" y="{ly}">variante non décidée</text>')
        o.append("</svg>")
        return "\n".join(o)


def communique():
    s = Schema("communique", "Publier un communiqué d'annonce sur la plateforme",
               ["Trésor ou BEAC", "Société de bourse (publieur)", "Plateforme", "Desk", "Clients"], 6,
               [("Source", 0, 0), ("Dépôt", 1, 1), ("Lecture", 2, 2), ("Validation", 3, 3), ("Publication", 4, 4), ("Après", 5, 5)])
    s.boite("a", 0, 0, "Publie le communiqué d'annonce : PDF signé, cacheté, numéroté", 1)
    s.boite("b", 1, 1, "Récupère le PDF et le dépose sur la plateforme (ou saisit à la main)", 2)
    s.boite("c", 2, 2, "Lit le PDF et propose la retranscription, champ par champ", 3, "auto")
    s.boite("d", 1, 3, "Relit contre le PDF, corrige, complète, puis valide : elle engage sa responsabilité", 4)
    s.boite("e", 2, 4, "Contrôles de cohérence, détection d'un doublon ; puis publie et archive le PDF", 5, "auto")
    s.boite("f", 1, 5, "Publie ses annonces (taux, conditions) sur ce communiqué", 6)
    s.boite("g", 3, 5, "Ne valide pas en temps réel ; surveille ; peut retirer un communiqué erroné", 7)
    s.boite("h", 4, 5, "Lisent dates, heures limites et SVT ; le PDF source reste consultable", 8)
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e"), ("e", "f"), ("e", "g"), ("e", "h")]:
        s.fleche(a, b)
    s.fleche("e", "d", "écart signalé")
    return s


def annonce():
    s = Schema("annonce", "De l'annonce de la société à l'ordre signé",
               ["Société de bourse", "Plateforme", "Desk", "Client"], 6,
               [("Annonce", 0, 1), ("Intérêt", 2, 2), ("Dossier", 3, 4), ("Ordre", 5, 5)])
    s.boite("a", 0, 0, "Publie son annonce : taux ferme, décote, taux actuariel, minimum, heures limites, SVT utilisé", 1)
    s.boite("b", 1, 1, "Vérifie la cohérence taux, décote, taux actuariel, prix ; publie sur la page de la séance", 2, "auto")
    s.boite("c", 2, 1, "Surveille ; peut retirer une annonce avec un motif", 3)
    s.boite("d", 3, 2, "Compare, trie et classe lui-même ; indique un montant (sans engagement)", 4)
    s.boite("e", 3, 3, "Remplit son dossier une seule fois (KYC) ; consent à le partager avec la société choisie", 5)
    s.boite("f", 0, 4, "Accepte le client ou le refuse (motif, délai borné) ; ouvre son compte-titres", 6)
    s.boite("g", 1, 4, "La plateforme est la seule cliente de la société ; le client reste anonyme", None, "variant", "variante E")
    s.boite("h", 1, 5, "Affiche l'état de la demande : déclaré par la société", 7, "auto")
    s.boite("i", 3, 5, "Signe l'ordre au PIN : montant, taux de l'annonce, plafond de dépense figé", 8)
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
    s.boite("a", 0, 0, "Envoie ses fonds avant l'heure limite : directement à la société", 1)
    s.boite("b", 1, 0, "Reçoit les fonds sur un compte dédié et les route vers la société", None, "variant", "variante E")
    s.boite("c", 2, 1, "Confirme la réception, avec sa pièce", 2)
    s.boite("d", 1, 2, "Clôt la collecte avant l'heure de la société ; affiche les états déclarés", 3, "auto")
    s.boite("e", 2, 3, "Groupe les ordres, établit le bordereau, le remet à un SVT de la liste du communiqué", 4)
    s.boite("f", 3, 4, "Dépose les ordres à la séance avant l'heure limite du communiqué", 5)
    s.boite("g", 4, 5, "Tient la séance, adjuge, annonce les résultats avant 15 h", 6)
    for a, b in [("a", "c"), ("c", "d"), ("d", "e"), ("e", "f"), ("f", "g")]:
        s.fleche(a, b)
    s.fleche("b", "c", style="dashed")
    return s


def reglement():
    s = Schema("reglement", "Résultats, règlement-livraison et remise des titres",
               ["Trésor ou BEAC", "SVT", "Société de bourse", "Plateforme", "Client"], 6,
               [("Résultats", 0, 1), ("Allocation", 2, 3), ("Règlement-livraison", 4, 4), ("Remise", 5, 5)])
    s.boite("a", 0, 0, "Publie les résultats : taux ou prix servis, montants", 1)
    s.boite("b", 1, 1, "Informe la société de ce qui est servi", 2)
    s.boite("c", 2, 2, "Alloue ses clients (prorata, arrondi à l'entier inférieur) et saisit le résultat de chaque ordre", 3)
    s.boite("d", 3, 3, "Contrôle : servi au plus égal au demandé, coût au plus égal au plafond signé, cohérent avec le communiqué", 4, "auto")
    s.boite("e", 4, 3, "Reçoit l'avis servi ou non servi ; le non-servi est restitué", 5)
    s.boite("f", 2, 4, "À la date de valeur, règle le SVT ; les titres sont inscrits au nom du client", 6)
    s.boite("g", 1, 4, "Livre les titres et reçoit le règlement", 7)
    s.boite("h", 2, 5, "Confirme le règlement-livraison avec sa pièce", 8)
    s.boite("i", 3, 5, "Met à jour la position ; l'ordre passe à réglé ; envoie l'avis d'opéré", 9, "auto")
    s.boite("j", 4, 5, "Titres reçus ; coupons et remboursement suivent (variante E : remise après cession)", 10)
    for a, b in [("a", "b"), ("b", "c"), ("c", "d"), ("d", "e")]:
        s.fleche(a, b)
    s.fleche("e", "f", "date de valeur")
    s.fleche("f", "g")
    s.fleche("f", "h")
    s.fleche("h", "i")
    s.fleche("i", "j")
    return s


class Chrono:
    """Une frise d'échéances (pas à l'échelle) : un jalon, qui le tient, sa contrainte."""
    nom = "chronologie"
    titre = "Les échéances d'une séance, du communiqué à la remise des titres"
    JALONS = [
        ("Communiqué daté", "Trésor", "3 à 6 jours avant la séance (exemples lus)"),
        ("Publié sur la plateforme", "Société de bourse", "le jour même, sans validation du desk"),
        ("Annonces des sociétés", "Sociétés de bourse", "taux ferme, conditions, SVT utilisé"),
        ("Intérêt, KYC, signature", "Client", "KYC établi avant l'envoi des fonds"),
        ("Clôture de la collecte", "Plateforme", "avant celle de la société"),
        ("Clôture de la société", "Société de bourse", "avant celle du SVT"),
        ("Heure limite du communiqué", "SVT", "séance S : 10 h, 12 h, ou heure non écrite"),
        ("Résultats", "Trésor ou BEAC", "S, avant 15 h"),
        ("Règlement et valeur", "SVT, société", "V = S + 2 jours, avant 15 h"),
        ("Remise des titres", "Société", "après V (variante E : la plateforme, après cession)"),
    ]

    def svg(self):
        n = len(self.JALONS)
        pas = 122
        W, H = 60 + n * pas, 250
        o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{escape(self.titre)}">',
             f"<style>{CSS}</style>", f'<rect class="sv-bg" width="{W}" height="{H}"/>']
        y = H / 2
        o.append(f'<line x1="30" y1="{y}" x2="{W-30}" y2="{y}" style="stroke:var(--sv-ink2,#58534a);stroke-width:2.2"/>')
        o.append(f'<path d="M{W-30},{y} l-9,-5 v10 z" style="fill:var(--sv-ink2,#58534a)"/>')
        for i, (titre, qui, note) in enumerate(self.JALONS):
            x = 60 + i * pas + pas / 2 - 30
            haut = i % 2 == 0
            o.append(f'<circle class="sv-badge" cx="{x}" cy="{y}" r="10"/><text class="sv-badget" x="{x}" y="{y+3.7}" text-anchor="middle">{i+1}</text>')
            y0 = y - 26 if haut else y + 26
            o.append(f'<line x1="{x}" y1="{y-10 if haut else y+10}" x2="{x}" y2="{y0}" style="stroke:var(--sv-stroke,#b9b2a2)"/>')
            lignes = [("sv-lab", l) for l in wrap(titre, 17)] + [("sv-tag", qui.upper())] + [("sv-t", l) for l in wrap(note, 19)]
            hauteur = len(lignes) * LINE + 12
            top = y0 - hauteur if haut else y0
            o.append(f'<rect class="sv-box" x="{x-pas/2+6}" y="{top}" width="{pas-12}" height="{hauteur}" rx="7"/>')
            ty = top + 17
            for cl, l in lignes:
                o.append(f'<text class="{cl}" x="{x-pas/2+13}" y="{ty}">{escape(l)}</text>')
                ty += LINE
        o.append("</svg>")
        return "\n".join(o)


def chrono():
    return Chrono()


SCHEMAS = [communique, annonce, argent, reglement, chrono]

if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    for f in SCHEMAS:
        s = f()
        chemin = os.path.join(SORTIE, s.nom + ".svg")
        open(chemin, "w", encoding="utf-8").write(s.svg() + "\n")
        print(os.path.relpath(chemin), round(os.path.getsize(chemin) / 1024, 1), "Ko")
