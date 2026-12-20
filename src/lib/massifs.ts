/**
 * Massifs où se déroulent les sorties. L'ordre est celui des boutons de filtre ;
 * un massif sans sortie publiée n'est pas affiché.
 */
export const MASSIFS = ["bauges", "bornes-aravis", "beaufortain", "mont-blanc", "haut-giffre"] as const;

export type Massif = (typeof MASSIFS)[number];

export const MASSIF_INFO: Record<Massif, { label: string; complet: string }> = {
  bauges: { label: "Bauges", complet: "Massif des Bauges" },
  "bornes-aravis": { label: "Bornes et Aravis", complet: "Massif des Bornes-Aravis" },
  beaufortain: { label: "Beaufortain", complet: "Massif du Beaufortain" },
  "mont-blanc": { label: "Mont-Blanc", complet: "Massif du Mont-Blanc" },
  "haut-giffre": { label: "Haut-Giffre", complet: "Massif du Haut-Giffre" },
};
