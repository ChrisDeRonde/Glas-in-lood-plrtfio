/**
 * Haalt de letterbestanden op bij Google Fonts en zet ze in src/letters/,
 * samen met een gegenereerd configuratiebestand.
 *
 * Waarom niet rechtstreeks Astro's Google-provider? Omdat de site dan bij elke
 * build het internet op moet, en de bezoeker bij elk bezoek een verzoek naar
 * Google stuurt. Zo staan de letters gewoon in de repo: geen externe
 * verzoeken, geen AVG-vraagstuk, en de build werkt ook zonder netwerk.
 *
 * Opnieuw draaien als er een letter of gewicht bij moet:  node scripts/letters-ophalen.mjs
 */
import { writeFile, mkdir } from "node:fs/promises";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// Nederlands heeft genoeg aan latin; latin-ext vangt namen met Poolse of
// Tsjechische tekens op. De rest laten we staan — dat scheelt bestanden.
const SUBSETS = ["latin", "latin-ext"];

const FAMILIES = [
  { naam: "Archivo", sleutel: "archivo", gewichten: [400, 500, 600] },
  { naam: "Cormorant Garamond", sleutel: "cormorantGaramond", gewichten: [300, 400] },
];

const MAP = new URL("../src/letters/", import.meta.url);

/** Knipt de CSS van Google op in blokken, met de subsetnaam uit het commentaar erboven. */
function leesFontFaces(css) {
  const blokken = [];
  const re = /\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const [, subset, body] = m;
    const veld = (naam) => body.match(new RegExp(`${naam}:\\s*([^;]+);`))?.[1]?.trim();
    const url = body.match(/url\(([^)]+)\)/)?.[1];
    if (!url) continue;
    blokken.push({
      subset,
      url,
      weight: Number(veld("font-weight")),
      style: veld("font-style") ?? "normal",
      unicodeRange: veld("unicode-range"),
    });
  }
  return blokken;
}

async function haal(url, opties = {}) {
  const res = await fetch(url, { headers: { "user-agent": UA }, ...opties });
  if (!res.ok) throw new Error(`${res.status} bij ${url}`);
  return res;
}

await mkdir(MAP, { recursive: true });

const config = {};

for (const { naam, sleutel, gewichten } of FAMILIES) {
  const css = await (
    await haal(
      `https://fonts.googleapis.com/css2?family=${encodeURIComponent(naam)}:wght@${gewichten.join(";")}&display=swap`,
    )
  ).text();

  const blokken = leesFontFaces(css).filter((b) => SUBSETS.includes(b.subset));

  // Archivo en Cormorant Garamond zijn variabele fonts: Google levert per subset
  // één bestand dat álle gewichten bevat, en zet het gewicht in de @font-face.
  // Daarom ontdubbelen we op url — anders staat hetzelfde bestand er drie keer in.
  const perSubset = new Map();
  for (const b of blokken) {
    if (!perSubset.has(b.subset)) perSubset.set(b.subset, new Set());
    perSubset.get(b.subset).add(b.url);
  }

  const bestandsnamen = new Map();
  for (const b of blokken) {
    if (bestandsnamen.has(b.url)) continue;
    const meerdere = perSubset.get(b.subset).size > 1;
    const naamdeel = meerdere ? `${b.subset}-${b.weight}` : b.subset;
    bestandsnamen.set(b.url, `${sleutel.toLowerCase()}-${naamdeel}.woff2`);
  }

  for (const [url, bestand] of bestandsnamen) {
    const bytes = Buffer.from(await (await haal(url)).arrayBuffer());
    await writeFile(new URL(bestand, MAP), bytes);
    console.log(`  ${bestand}  ${(bytes.length / 1024).toFixed(0)} kB`);
  }

  const varianten = blokken.map((b) => ({
    src: [`./src/letters/${bestandsnamen.get(b.url)}`],
    weight: b.weight,
    style: b.style,
    unicodeRange: b.unicodeRange.split(",").map((r) => r.trim()),
  }));

  config[sleutel] = varianten;
}

const inhoud = `// Gegenereerd door scripts/letters-ophalen.mjs — niet met de hand aanpassen.
// De woff2-bestanden staan in src/letters/ en worden meegebouwd.

/**
 * @typedef {object} Variant
 * @property {[string, ...string[]]} src
 * @property {number} weight
 * @property {"normal" | "italic" | "oblique"} style
 * @property {[string, ...string[]]} unicodeRange
 */

${Object.entries(config)
  .map(
    ([sleutel, varianten]) =>
      `/** @type {[Variant, ...Variant[]]} */\nexport const ${sleutel} = ${JSON.stringify(varianten, null, 2)};`,
  )
  .join("\n\n")}
`;

await writeFile(new URL("varianten.js", MAP), inhoud);
console.log("klaar — src/letters/varianten.js bijgewerkt");
