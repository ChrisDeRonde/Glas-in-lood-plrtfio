import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Eén Markdown-bestand per raam, in src/content/projecten/.
 * De tekst onder de streepjes is het verhaal bij het project.
 */
const projecten = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projecten" }),
  schema: ({ image }) =>
    z.object({
      titel: z.string(),
      plaats: z.string(),
      jaar: z.number(),
      techniek: z.enum(["Loodzetting", "Tiffany", "Brandschilderen", "Restauratie"]),
      glassoorten: z.array(z.string()),
      /** Maten in millimeters. */
      breedte: z.number(),
      hoogte: z.number(),
      opdrachtgever: z.string().optional(),
      /** Verschijnt op de voorpagina. */
      uitgelicht: z.boolean().default(false),
      /** Lager komt eerder. */
      volgorde: z.number().default(100),
      beeld: image(),
      beeldAlt: z.string(),
      details: z
        .array(z.object({ beeld: image(), alt: z.string(), bijschrift: z.string() }))
        .default([]),
      /** Zet op false zodra dit een echt project met echte foto's is. */
      voorbeeld: z.boolean().default(false),
    }),
});

export const collections = { projecten };
