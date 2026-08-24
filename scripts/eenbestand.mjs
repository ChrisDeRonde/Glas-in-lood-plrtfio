/**
 * Bundelt de gebouwde site tot één zelfstandig HTML-bestand, zonder verwijzingen
 * naar buiten: stijl, letters, beelden en scripts zitten er allemaal in.
 *
 *   npm run build && npm run eenbestand
 *
 * Bedoeld om de site te kunnen laten zien via één link, zonder hosting. De
 * echte site draait gewoon uit dist/ — dit bestand is een showexemplaar.
 */
import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { join, extname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const UIT = fileURLToPath(new URL("../docs/site-eenbestand.html", import.meta.url));

/** Grootste variant die nog onder deze grens blijft — houdt het bestand hanteerbaar. */
const MAX_BEELD = 70 * 1024;

const MIME = { ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml" };

async function loop(map) {
  const uit = [];
  for (const naam of await readdir(map)) {
    const pad = join(map, naam);
    if ((await stat(pad)).isDirectory()) uit.push(...(await loop(pad)));
    else uit.push(pad);
  }
  return uit;
}

const alles = await loop(DIST);

// ── beelden en letters kiezen ────────────────────────────────
// Astro maakt per beeld een stuk of tien varianten. Voor één bestand pakken we
// er per beeld precies één en laten we alle varianten daarnaar wijzen.
const groepen = new Map();
for (const pad of alles) {
  const ext = extname(pad);
  if (ext !== ".webp") continue;
  const naam = pad.split("/").pop();
  const basis = naam.split(".")[0];
  if (!groepen.has(basis)) groepen.set(basis, []);
  groepen.get(basis).push(pad);
}

const urlNaarData = new Map();
// Elk beeld komt op meerdere pagina's voor. Als we de data bij elk <img> zetten
// staat dezelfde foto zo vier keer in het bestand — vandaar een sleutel per
// beeld, en de data precies één keer in een tabel achterin.
const urlNaarSleutel = new Map();
const beeldTabel = new Map();
let beeldBytes = 0;

for (const [basis, paden] of groepen) {
  const metGrootte = await Promise.all(
    paden.map(async (p) => ({ p, n: (await stat(p)).size })),
  );
  metGrootte.sort((a, b) => a.n - b.n);
  const gekozen = metGrootte.filter((x) => x.n <= MAX_BEELD).pop() ?? metGrootte[0];
  beeldTabel.set(basis, `data:image/webp;base64,${(await readFile(gekozen.p)).toString("base64")}`);
  beeldBytes += gekozen.n;
  for (const { p } of metGrootte) {
    urlNaarSleutel.set("/" + relative(DIST, p), basis);
  }
}

for (const pad of alles) {
  const ext = extname(pad);
  if (ext !== ".woff2" && ext !== ".svg") continue;
  const buf = await readFile(pad);
  urlNaarData.set("/" + relative(DIST, pad), `data:${MIME[ext]};base64,${buf.toString("base64")}`);
}

/** Vervangt elke verwijzing naar een meegebouwd bestand door de inhoud zelf. */
function inline(tekst) {
  for (const [url, data] of urlNaarData) tekst = tekst.split(url).join(data);
  return tekst;
}

// ── pagina's inlezen ─────────────────────────────────────────
const paginas = [];
const stijlen = [];
const scripts = [];
const gezien = new Set();

for (const pad of alles.filter((p) => p.endsWith("index.html")).sort()) {
  const html = await readFile(pad, "utf8");
  const route = "/" + relative(DIST, pad).replace(/index\.html$/, "");

  const head = html.match(/<head[^>]*>([\s\S]*?)<\/head>/)?.[1] ?? "";
  // Let op: Astro zet de paginascripts ná </body></html>. Afknippen op </body>
  // laat precies die scripts achter — daarom alles vanaf <body> tot het eind.
  const start = html.indexOf(">", html.indexOf("<body")) + 1;
  let body = html.slice(start).replace(/<\/body>|<\/html>/g, "");
  const titel = head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
  const omschrijving = head.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";

  // stijl uit de kop, plus de losse stylesheet
  for (const m of head.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
    if (!gezien.has(m[1])) { gezien.add(m[1]); stijlen.push(m[1]); }
  }
  for (const m of head.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
    const css = await readFile(join(DIST, m[1].replace(/^\//, "")), "utf8");
    if (!gezien.has(css)) { gezien.add(css); stijlen.push(css); }
  }

  // stijl die in de body staat (Astro zet component-CSS soms daar neer)
  body = body.replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => {
    if (!gezien.has(css)) { gezien.add(css); stijlen.push(css); }
    return "";
  });

  // De ClientRouter heeft in één bestand geen functie: die haalt hele pagina's op.
  body = body.replace(/<script type="module" src="[^"]*"><\/script>/g, "");

  // Eigen scripts naar buiten halen: in een <template> zouden ze nooit draaien.
  body = body.replace(/<script type="module">([\s\S]*?)<\/script>/g, (_, js) => {
    if (!gezien.has(js)) { gezien.add(js); scripts.push(js); }
    return "";
  });

  // srcset en sizes zijn hier zinloos: er is per beeld nog maar één versie.
  body = body.replace(/\s(?:srcset|sizes)="[^"]*"/g, "");
  body = body.replace(/src="(\/_astro\/[^"]+\.webp)"/g, (heel, url) => {
    const sleutel = urlNaarSleutel.get(url);
    return sleutel ? `data-beeld="${sleutel}"` : heel;
  });
  // Ook de lijst voor de vergrootweergave wijst naar sleutels.
  for (const [url, sleutel] of urlNaarSleutel) {
    if (body.includes(url)) body = body.split(url).join(`beeld:${sleutel}`);
  }

  paginas.push({ route, titel, omschrijving, body });
}

// ── links omzetten naar routes binnen dit ene bestand ────────
const routes = new Set(paginas.map((p) => p.route));
function herschrijfLinks(tekst) {
  return tekst.replace(/href="(\/[^"#]*)"/g, (heel, doel) =>
    routes.has(doel) ? `href="#${doel}"` : heel,
  );
}

// De naam van het atelier uit src/data/site.ts, zodat de titel meeloopt.
const siteBron = await readFile(fileURLToPath(new URL("../src/data/site.ts", import.meta.url)), "utf8");
const titelStart = siteBron.match(/atelier:\s*"([^"]+)"/)?.[1] ?? "Glas in lood";

const document = `<title>${titelStart}</title>

<style>
${stijlen.join("\n")}
</style>

<div id="app"></div>

${paginas
  .map(
    (p) =>
      `<template data-route="${p.route}" data-titel="${p.titel.replace(/"/g, "&quot;")}">${herschrijfLinks(p.body)}</template>`,
  )
  .join("\n")}

<script type="application/json" id="beeldtabel">__BEELDTABEL__</script>

<script type="module">
/*
 * Kleine router. De site bestaat hier uit templates; deze wisselt de juiste
 * pagina in en meldt dat daarna, zodat de scripts hieronder opnieuw binden —
 * precies zoals Astro dat op de echte site doet.
 */
const app = document.getElementById("app");
const templates = new Map(
  [...document.querySelectorAll("template[data-route]")].map((t) => [t.dataset.route, t]),
);

const beelden = JSON.parse(document.getElementById("beeldtabel").textContent);

/** Zet de foto's terug op hun plek en lost de sleutels in de vergrootlijst op. */
function koppelBeelden(stuk) {
  for (const img of stuk.querySelectorAll("img[data-beeld]")) {
    const bron = beelden[img.dataset.beeld];
    if (bron) img.src = bron;
  }
  for (const json of stuk.querySelectorAll("script[data-vergrotingen]")) {
    json.textContent = json.textContent.replace(
      /beeld:([A-Za-z0-9_-]+)/g,
      (heel, sleutel) => beelden[sleutel] ?? heel,
    );
  }
}

function huidigeRoute() {
  const h = location.hash.replace(/^#/, "");
  return templates.has(h) ? h : "/";
}

function toon(eerste = false) {
  const route = huidigeRoute();
  const sjabloon = templates.get(route);
  if (!sjabloon) return;

  const wissel = () => {
    const stuk = sjabloon.content.cloneNode(true);
    koppelBeelden(stuk);
    app.replaceChildren(stuk);
    document.title = sjabloon.dataset.titel || document.title;
    if (!eerste) window.scrollTo({ top: 0, behavior: "instant" });
    document.dispatchEvent(new Event("astro:page-load"));
  };

  const stil = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!eerste && !stil && document.startViewTransition) document.startViewTransition(wissel);
  else wissel();
}

window.addEventListener("hashchange", () => toon(false));
document.documentElement.classList.add("js");
toon(true);
</script>

${scripts.map((js) => `<script type="module">${js}</script>`).join("\n")}
`;

const klaar = inline(document).replace("__BEELDTABEL__", JSON.stringify(Object.fromEntries(beeldTabel)));
await writeFile(UIT, klaar);

const mb = (n) => (n / 1024 / 1024).toFixed(2) + " MB";
console.log(`docs/site-eenbestand.html`);
console.log(`  ${paginas.length} pagina's, ${groepen.size} beelden`);
console.log(`  beelden ${mb(beeldBytes)} → totaal ${mb(Buffer.byteLength(klaar))}`);
