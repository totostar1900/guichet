"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/client";
import styles from "./AnimerLaPeriode.module.css";

/**
 * QUAND ON CHANGE DE PÉRIODE, LA LISTE RÉPOND (30 novembre 2026, planche « Le i et la période », 1B + C). Avant : la colonne de variation, le tri et le tracé changeaient d'un coup, sans un mot.
 *
 * B — les cases qui ont changé s'éclairent en or et s'éteignent en 1 s, et une pastille dit « Mesuré sur 3 mois » deux secondes (annoncée aux lecteurs d'écran).
 * C — quand l'ordre change (liste triée par variation), les lignes glissent à leur nouvelle place en 0,45 s.
 *
 * LE MÉCANISME NE TOUCHE PAS AUX LISTES : une ligne se déclare par `data-flip="son identifiant"`, la case qui dépend de la période par `data-variation`. Au choix de la période, la page appelle `signalerUnChangementDePeriode`, qui photographie les positions et
 * les textes ; quand le DOM s'est calmé (80 ms sans changement), le composant compare et anime. Sous « réduire les animations », rien ne bouge : seule la pastille reste, et le texte est annoncé.
 */
const EVENEMENT = "guichet:periode";

interface Instantane {
  positions: Map<string, number>;
  textes: Map<string, string>;
}

function photographier(): Instantane {
  const positions = new Map<string, number>();
  const textes = new Map<string, string>();
  document.querySelectorAll<HTMLElement>("[data-flip]").forEach((n) => {
    const id = n.dataset.flip ?? "";
    if (!id) return;
    positions.set(id, n.getBoundingClientRect().top + window.scrollY);
    const v = n.querySelector<HTMLElement>("[data-variation]");
    if (v) textes.set(id, v.textContent ?? "");
  });
  return { positions, textes };
}

const moinsDeMouvement = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** À appeler AVANT de poser la nouvelle période : `libelle` est le nom de la période, déjà traduit. */
export function signalerUnChangementDePeriode(libelle: string): void {
  window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: { libelle, avant: photographier() } }));
}

export function AnimerLaPeriode() {
  const t = useT();
  const [pastille, setPastille] = useState<{ cle: number; texte: string } | null>(null);
  const compteur = useRef(0);
  useEffect(() => {
    let minuterie: number | undefined;
    let observateur: MutationObserver | undefined;
    let calme: number | undefined;
    let abandon: number | undefined;
    const finir = () => {
      observateur?.disconnect();
      window.clearTimeout(calme);
      window.clearTimeout(abandon);
    };
    const comparer = (avant: Instantane) => {
      finir();
      if (moinsDeMouvement()) return;
      document.querySelectorAll<HTMLElement>("[data-flip]").forEach((n) => {
        const id = n.dataset.flip ?? "";
        const v = n.querySelector<HTMLElement>("[data-variation]");
        const ancien = avant.textes.get(id);
        if (v && ancien !== undefined && ancien !== (v.textContent ?? "")) {
          v.classList.add("periode-change");
          window.setTimeout(() => v.classList.remove("periode-change"), 1200);
        }
        const d = avant.positions.get(id);
        if (d != null) {
          const dy = d - (n.getBoundingClientRect().top + window.scrollY);
          if (Math.abs(dy) > 2) n.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
        }
      });
    };
    const surChangement = (e: Event) => {
      const { libelle, avant } = (e as CustomEvent<{ libelle: string; avant: Instantane }>).detail;
      compteur.current += 1;
      setPastille({ cle: compteur.current, texte: libelle });
      window.clearTimeout(minuterie);
      minuterie = window.setTimeout(() => setPastille(null), 2200);
      finir();
      /* La liste change quand la page a fini de se refaire : on attend que le DOM se calme, au plus 2 s. */
      observateur = new MutationObserver(() => {
        window.clearTimeout(calme);
        calme = window.setTimeout(() => comparer(avant), 80);
      });
      observateur.observe(document.body, { childList: true, subtree: true, characterData: true });
      abandon = window.setTimeout(finir, 2000);
    };
    window.addEventListener(EVENEMENT, surChangement);
    return () => {
      window.removeEventListener(EVENEMENT, surChangement);
      finir();
      window.clearTimeout(minuterie);
    };
  }, []);
  if (!pastille) return null;
  return (
    <p key={pastille.cle} className={styles.pastille} role="status">
      {t("Mesuré sur {p}", { p: pastille.texte })}
    </p>
  );
}
