"use client";

import { useEffect } from "react";
import { effacerLeBrouillon } from "./brouillon";

/** L'annonce est déposée : le brouillon de l'onglet s'efface, la prochaine saisie repart de zéro. */
export function EffacerLeBrouillon() {
  useEffect(() => effacerLeBrouillon(), []);
  return null;
}
