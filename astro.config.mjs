// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import { archivo, cormorantGaramond } from "./src/letters/varianten.js";

export default defineConfig({
  // TODO: vervangen door het echte domein zodra dat er is.
  site: "https://voorbeeld.nl",

  // Letters staan in src/letters/ en worden meegebouwd. Dat scheelt een verzoek
  // naar Google bij elk bezoek (schermt ook AVG-gedoe af) en maakt de build
  // onafhankelijk van het netwerk. Bijwerken: node scripts/letters-ophalen.mjs
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Cormorant Garamond",
      cssVariable: "--letter-titel",
      fallbacks: ["Georgia", "serif"],
      options: { variants: cormorantGaramond },
    },
    {
      provider: fontProviders.local(),
      name: "Archivo",
      cssVariable: "--letter-tekst",
      fallbacks: ["Helvetica Neue", "Arial", "sans-serif"],
      options: { variants: archivo },
    },
  ],
});
