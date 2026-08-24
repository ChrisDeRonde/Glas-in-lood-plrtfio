/**
 * Maakt een nieuw projectbestand aan, met alle velden er al in.
 *
 *   npm run nieuw -- serrewand-berkel "Serrewand van vijf panelen"
 *
 * Het eerste woord is de bestandsnaam en meteen de link: /werk/<naam>/.
 * Daarna alleen nog de tekst invullen en de foto's in src/beelden/ zetten.
 */
import { writeFile, access, readdir } from "node:fs/promises";
import { constants } from "node:fs";

const MAP = new URL("../src/content/projecten/", import.meta.url);
const BEELDEN = new URL("../src/beelden/", import.meta.url);

const [naam, ...rest] = process.argv.slice(2);
const titel = rest.join(" ");

if (!naam) {
  console.error(`Geef een naam op, bijvoorbeeld:

  npm run nieuw -- bovenlicht-delft "Bovenlicht in een jaren-30 woning"

De naam wordt de bestandsnaam en de link. Gebruik kleine letters en
streepjes, geen spaties of hoofdletters.`);
  process.exit(1);
}

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(naam)) {
  console.error(`"${naam}" kan niet als naam. Alleen kleine letters, cijfers en streepjes.`);
  process.exit(1);
}

const bestand = new URL(`${naam}.md`, MAP);
if (await access(bestand, constants.F_OK).then(() => true, () => false)) {
  console.error(`Er bestaat al een project ${naam}.md — kies een andere naam.`);
  process.exit(1);
}

const jaar = new Date().getFullYear();
const inhoud = `---
titel: "${titel || "Titel van het project"}"
plaats: "Plaats"
jaar: ${jaar}
# Loodzetting, Tiffany, Brandschilderen of Restauratie
techniek: "Loodzetting"
glassoorten: ["Antiekglas"]
# maten in millimeters
breedte: 1000
hoogte: 600
opdrachtgever: "Particulier"
# op true zetten om het op de voorpagina te tonen
uitgelicht: false
# lager komt eerder in het overzicht
volgorde: 50
beeld: "../../beelden/${naam}.jpg"
beeldAlt: "Beschrijf wat er te zien is, voor wie de foto niet kan zien"
details:
  - beeld: "../../beelden/${naam}-detail-1.jpg"
    alt: "Beschrijf wat er te zien is"
    bijschrift: "Wat is hier bijzonder aan?"
voorbeeld: false
---

Vijf tot tien zinnen over dit raam. Wat vroeg de klant, welk probleem loste dit
op, wat was er lastig aan? In eigen woorden — dat leest beter dan verkooppraat.
`;

await writeFile(bestand, inhoud);
console.log(`\nAangemaakt: src/content/projecten/${naam}.md`);

// Meteen zeggen welke foto's er nog moeten komen, dan hoeft niemand
// de foutmelding van de build af te wachten.
const aanwezig = new Set(await readdir(BEELDEN));
const nodig = [`${naam}.jpg`, `${naam}-detail-1.jpg`].filter((f) => !aanwezig.has(f));

if (nodig.length) {
  console.log(`\nNog te doen — zet deze foto's in src/beelden/:`);
  nodig.forEach((f) => console.log(`  ${f}`));
  console.log(`\nDe build meldt het ook als er iets ontbreekt.`);
}
console.log(`\nDaarna: npm run dev\n`);
