/**
 * Photos du bloc « Sur le terrain » de l'accueil.
 * Pour renouveler : déposer la photo dans src/images, puis changer une entrée ici.
 * Garder quatre photos (grille 2 × 2 sur mobile, une ligne sur ordinateur).
 */
import photoMelezes from "../images/forest_mountain_hiking.jpg";
import photoVignemale from "../images/vignemal.jpg";
import photoLac from "../images/sunset1.jpg";
import photoBassies from "../images/bassies.jpg";

export interface PhotoTerrain {
  image: ImageMetadata;
  /** Ce que montre la photo, pour les lecteurs d'écran. */
  alt: string;
  lieu: string;
  saison: string;
  /** Recadrage (object-position CSS), si le sujet n'est pas au centre. */
  cadrage?: string;
}

/* Sélection provisoire : lieux à confirmer, saisons tirées des dates de prise de vue. */
export const PHOTOS_TERRAIN: PhotoTerrain[] = [
  {
    image: photoMelezes,
    alt: "Randonneur sur un sentier au milieu de mélèzes dorés, sous un sommet enneigé",
    lieu: "Parmi les mélèzes",
    saison: "Automne",
    cadrage: "88% 50%",
  },
  {
    image: photoVignemale,
    alt: "Randonneur face à une grande paroi rocheuse, sur un terrain encore enneigé",
    lieu: "Vignemale, Pyrénées",
    saison: "Printemps",
  },
  {
    image: photoLac,
    alt: "Lac de montagne calme au crépuscule, crêtes bleutées à l'horizon",
    lieu: "Lac d'altitude au crépuscule",
    saison: "Été",
  },
  {
    image: photoBassies,
    alt: "Ruisseau qui serpente dans une prairie d'altitude aux herbes rousses",
    lieu: "Bassiès, Pyrénées",
    saison: "Été",
  },
];
