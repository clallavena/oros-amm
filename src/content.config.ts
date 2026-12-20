import { defineCollection } from "astro:content";
// Depuis Astro 6, `z` s'importe depuis astro/zod (l'export de astro:content est déprécié).
import { z } from "astro/zod";
import { glob } from "astro/loaders";

import { UNIVERS } from "./lib/univers";
import { FORMATS, NIVEAUX, TARIFS } from "./lib/formats";
import { MASSIFS } from "./lib/massifs";
import { THEMATIQUES } from "./lib/thematiques";

/* Carnet (ex-blog) : récits et conseils. Dossier : src/content/carnet/ */
const carnet = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/carnet" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).optional(),
    /**
     * Univers dont parle le récit : il apparaît alors dans la section
     * « Récits » de /sorties/<univers>. Absent = conseil général.
     */
    univers: z.enum(UNIVERS).optional(),
  }),
});

/*
 * Une sortie = un fichier .md dans src/content/sorties/.
 * Le nom du fichier devient l'identifiant et la fin de l'URL :
 * semnoz.md → /sorties/<univers>/semnoz
 *
 * Frontmatter : tout ce qui s'affiche dans un bloc structuré
 * (chiffres clés, prix, programme…).
 * Corps du Markdown : le texte libre de la fiche (« L'idée »).
 */
const sorties = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/sorties" }),

  // Le schéma est une fonction pour recevoir le helper `image()` :
  // les chemins d'images sont vérifiés au build et optimisés par <Image />.
  schema: ({ image }) => {
    const photo = z.object({
      src: image(),
      // Obligatoire : une image sans texte alternatif ne respecte pas WCAG 1.1.1.
      alt: z.string().min(1, { error: "Texte alternatif obligatoire" }),
    });

    const prix = z
      .object({
        /** Prix « dès », par personne. */
        des: z.number().positive(),
        jusqua: z.number().positive().optional(),
      })
      .refine((p) => p.jusqua === undefined || p.des <= p.jusqua, {
        error: "prix.des doit être inférieur ou égal à prix.jusqua",
      });

    return z.object({
      title: z.string(),
      /** Résumé court : cartes et balise meta description. */
      description: z.string(),

      univers: z.enum(UNIVERS),
      format: z.enum(FORMATS),
      niveau: z.enum(NIVEAUX),

      lieu: z
        .object({
          massif: z.enum(MASSIFS),
          depart: z.string().optional(),
        })
        .optional(),

      // Chiffres clés : tous optionnels, une sortie sur mesure n'a pas de dénivelé fixe.
      // Durées en texte libre : « 2 j · 1 nuit », « 4 à 5 h »… s'affichent telles quelles.
      duree: z.string().optional(),
      marcheParJour: z.string().optional(),
      distanceKm: z.number().positive().optional(),
      deniveleM: z.number().int().nonnegative().optional(),
      altitudeMaxM: z.number().int().positive().optional(),

      groupe: z
        .object({
          min: z.number().int().positive(),
          max: z.number().int().positive().optional(),
        })
        .refine((g) => g.max === undefined || g.min <= g.max, {
          error: "groupe.min doit être inférieur ou égal à groupe.max",
        }),

      /** Absent = tarif commun de la demi-journée ou de la journée (TARIFS). */
      prix: prix.optional(),

      /**
       * Durées proposées, quand une même sortie existe en demi-journée ET en
       * journée. Vide = une seule durée, décrite par les champs ci-dessus.
       * Sinon, le prix de la sortie se déduit des formules.
       */
      formules: z
        .array(
          z.object({
            format: z.enum(["demi-journee", "journee"]),
            duree: z.string().optional(),
            distanceKm: z.number().positive().optional(),
            deniveleM: z.number().int().nonnegative().optional(),
            /** Absent = tarif commun (TARIFS). */
            prix: prix.optional(),
            /** Ce qu'on fait dans cette formule, en une ou deux phrases. */
            texte: z.string(),
          }),
        )
        .default([]),

      /**
       * Thématiques de découverte (lib/thematiques.ts) : faune, flore,
       * milieu, vie-en-montagne. Affichées sur la fiche.
       * Une valeur inconnue fait échouer le build.
       */
      thematiques: z.array(z.enum(THEMATIQUES)).default([]),

      couverture: photo,
      galerie: z.array(photo).default([]),

      programme: z
        .array(
          z.object({
            moment: z.string(), // « Jour 1 », « Soir »…
            heure: z.string().optional(), // « 9 h »
            texte: z.string(),
          }),
        )
        .default([]),

      inclus: z.array(z.string()).default([]),
      /** Ce que les participants apportent. */
      aPrevoir: z.array(z.string()).default([]),

      /* ---------- Lot 5 : fiche complète ---------- */

      /**
       * true = itinéraire type, adaptable selon la météo et le groupe.
       * Affiche le badge « Sortie type » et l'encadré d'explication.
       */
      itineraireType: z.boolean().default(false),

      /**
       * Le niveau en termes concrets, affiché dans « Le terrain »
       * après « Niveau : modéré. » (commence donc par une majuscule).
       * Ex. : « Vous marchez régulièrement et tenez 4 à 5 h de marche
       * avec un sac de 6 à 8 kg. Pas de passage technique ni de vide. »
       */
      niveauDetail: z.string().optional(),

      /**
       * Dates programmées. Format AAAA-MM-JJ dans le frontmatter.
       * Seules les dates à venir s'affichent (calculé au moment du build).
       */
      departs: z
        .array(
          z
            .object({
              debut: z.coerce.date(),
              fin: z.coerce.date().optional(),
              /** Places restantes ; 0 = complet ; absent = non affiché. */
              places: z.number().int().nonnegative().optional(),
            })
            .refine((d) => d.fin === undefined || d.fin >= d.debut, {
              error: "departs.fin doit être postérieure ou égale à departs.debut",
            }),
        )
        .default([]),

      /** Conditions d'annulation, en une phrase. */
      annulation: z.string().optional(),

      /**
       * Sortie générique d'un univers : sa page met en avant les thématiques et la
       * sortie privative, puis range les autres sorties par massif. Une seule par univers.
       */
      phare: z.boolean().default(false),

      /** Ordre d'affichage dans les listes (petit = en premier). */
      ordre: z.number().int().default(0),
      /** true = la sortie n'est pas publiée (visible seulement avec `astro dev`). */
      brouillon: z.boolean().default(false),
    })
      // Complète les prix absents avec les tarifs communs : les pages ont toujours un prix.
      .transform((data, ctx) => {
        const formules = data.formules.map((f) => ({ ...f, prix: f.prix ?? TARIFS[f.format] }));
        const tarif =
          data.format === "demi-journee" || data.format === "journee" ? TARIFS[data.format] : undefined;
        const prix =
          formules.length > 0
            ? {
                des: Math.min(...formules.map((f) => f.prix.des)),
                jusqua: Math.max(...formules.map((f) => f.prix.jusqua ?? f.prix.des)),
              }
            : (data.prix ?? tarif);
        if (!prix) {
          ctx.addIssue({ code: "custom", path: ["prix"], message: "prix obligatoire pour ce format" });
          return z.NEVER;
        }
        // La page Randonnée range les sorties par massif : sans lui, la fiche n'y serait pas listée.
        if (data.univers === "randonnee" && !data.phare && !data.lieu) {
          ctx.addIssue({ code: "custom", path: ["lieu"], message: "lieu.massif obligatoire pour une randonnée" });
          return z.NEVER;
        }
        return { ...data, formules, prix };
      });
  },
});

export const collections = { carnet, sorties };
