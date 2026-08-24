/**
 * Genereert de voorbeeldbeelden in src/beelden/.
 *
 * Dit is TIJDELIJK. Zodra er echte foto's van het werk zijn, vervangen die
 * deze bestanden en kan dit script weg. Zie docs/CONCEPT.md, hoofdstuk
 * fotografie, voor hoe die foto's gemaakt moeten worden.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const UIT = new URL("../src/beelden/", import.meta.url);

// Deterministische ruis, zodat elke build dezelfde panelen oplevert.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const GLAS = {
  helder: "#E6EEEA",
  matwit: "#F1F3EC",
  rook: "#C6CFCB",
  kobalt: "#2B5CA6",
  diepblauw: "#20447E",
  lucht: "#B9D3E5",
  amber: "#DFA53C",
  honing: "#F0D6A2",
  robijn: "#A22E3C",
  roest: "#C4643A",
  zeegroen: "#4C8C79",
  mosgroen: "#2F6B4F",
  violet: "#6B4A8C",
};

// Per paneel: welke kleuren mogen meedoen, en hoe vaak. Helder glas hoort te
// overheersen — dat is wat een modern paneel rustig houdt.
const WEGING = (kleuren) => [
  ...Array(9).fill(GLAS.helder),
  ...Array(5).fill(GLAS.matwit),
  ...Array(3).fill(GLAS.rook),
  ...kleuren.flatMap((k) => Array(2).fill(k)),
];

function verdeel(random, lengte, aantal, minDeel) {
  const stukken = [];
  let rest = lengte;
  for (let i = 0; i < aantal - 1; i++) {
    const over = aantal - i;
    const max = rest - minDeel * (over - 1);
    const deel = Math.max(minDeel, Math.round(minDeel + random() * (max - minDeel) * 0.55));
    stukken.push(deel);
    rest -= deel;
  }
  stukken.push(rest);
  return stukken;
}

function paneelSvg({ breedte, hoogte, seed, kleuren, kolommen, rijen, band }) {
  const random = rng(seed);
  const pot = WEGING(kleuren);
  const kies = () => pot[Math.floor(random() * pot.length)];

  const rand = Math.round(Math.min(breedte, hoogte) * 0.022);
  const lood = Math.max(4, Math.round(Math.min(breedte, hoogte) * 0.012));
  const binnenB = breedte - rand * 2;
  const binnenH = hoogte - rand * 2;

  const kb = verdeel(random, binnenB, kolommen, Math.round(binnenB / (kolommen * 1.9)));
  let rh = verdeel(random, binnenH, rijen, Math.round(binnenH / (rijen * 1.9)));

  // Eén smalle sierband, zoals je die in veel panelen ziet.
  if (band && rijen >= 3) {
    const i = 1 + Math.floor(random() * (rijen - 2));
    const smal = Math.round(Math.min(binnenB, binnenH) * 0.055);
    const verschil = rh[i] - smal;
    rh[i] = smal;
    rh[(i + 1) % rijen] += verschil;
  }

  const vlakken = [];
  let y = rand;
  rh.forEach((h, ri) => {
    let x = rand;
    const smalleRij = h < Math.min(binnenB, binnenH) * 0.09;
    const cols = smalleRij ? verdeel(random, binnenB, kolommen * 2, Math.round(binnenB / (kolommen * 3.2))) : kb;
    cols.forEach((w, ci) => {
      const kleur = kies();
      vlakken.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${kleur}"/>`);

      // Af en toe een deling binnen een vlak: diagonaal of een ingezet vierkant.
      if (!smalleRij && random() < 0.26) {
        const accent = kleuren[Math.floor(random() * kleuren.length)];
        if (random() < 0.5) {
          vlakken.push(`<polygon points="${x},${y + h} ${x + w},${y} ${x + w},${y + h}" fill="${accent}"/>`);
        } else {
          const m = Math.round(Math.min(w, h) * 0.3);
          vlakken.push(
            `<rect x="${x + m}" y="${y + Math.round(h / 2 - (Math.min(w, h) * 0.2) / 1)}" width="${w - m * 2}" height="${Math.round(Math.min(w, h) * 0.4)}" fill="${accent}"/>`,
          );
        }
      }
      x += w;
      void ci;
    });
    y += h;
    void ri;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breedte}" height="${hoogte}" viewBox="0 0 ${breedte} ${hoogte}">
  <defs>
    <radialGradient id="licht" cx="50%" cy="40%" r="78%">
      <stop offset="0%" stop-color="#FFFDF4"/>
      <stop offset="60%" stop-color="#F4F6F0"/>
      <stop offset="100%" stop-color="#DCE3DE"/>
    </radialGradient>
  </defs>
  <rect width="${breedte}" height="${hoogte}" fill="url(#licht)"/>
  <g stroke="#14171B" stroke-width="${lood}" fill-opacity="0.9" shape-rendering="crispEdges">
    ${vlakken.join("\n    ")}
  </g>
  <rect x="${rand / 2}" y="${rand / 2}" width="${breedte - rand}" height="${hoogte - rand}" fill="none" stroke="#14171B" stroke-width="${rand}"/>
</svg>`;
}

/**
 * Roosvenster: concentrische ringen met radiale spaken, zoals je ze in kapellen
 * ziet. Een andere opbouw dan het rechthoekige raster, en daardoor meteen
 * herkenbaar in het overzicht.
 */
function roosSvg({ breedte, hoogte, seed, kleuren }) {
  const random = rng(seed);
  const pot = WEGING(kleuren);
  const kies = () => pot[Math.floor(random() * pot.length)];

  const cx = breedte / 2;
  const cy = hoogte / 2;
  const straal = Math.min(breedte, hoogte) / 2 - Math.round(Math.min(breedte, hoogte) * 0.03);
  const lood = Math.max(4, Math.round(straal * 0.022));

  const ringen = [0.26, 0.52, 0.78, 1];
  const spaken = [8, 8, 16, 16];

  const vlakken = [];
  ringen.forEach((buiten, ri) => {
    const binnen = ri === 0 ? 0 : ringen[ri - 1];
    const n = spaken[ri];
    for (let i = 0; i < n; i++) {
      const a1 = (i / n) * Math.PI * 2 - Math.PI / 2;
      const a2 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const rb = binnen * straal;
      const rc = buiten * straal;
      const punt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;

      if (ri === 0) {
        // Het hart is een gesloten roos van driehoeken rond het middelpunt.
        vlakken.push(`<polygon points="${cx},${cy} ${punt(rc, a1)} ${punt(rc, a2)}" fill="${kies()}"/>`);
      } else {
        const groot = 0;
        vlakken.push(
          `<path d="M ${punt(rb, a1)} L ${punt(rc, a1)} A ${rc} ${rc} 0 ${groot} 1 ${punt(rc, a2)} L ${punt(rb, a2)} A ${rb} ${rb} 0 ${groot} 0 ${punt(rb, a1)} Z" fill="${kies()}"/>`,
        );
      }
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breedte}" height="${hoogte}" viewBox="0 0 ${breedte} ${hoogte}">
  <defs>
    <radialGradient id="licht" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stop-color="#FFFDF4"/>
      <stop offset="60%" stop-color="#F4F6F0"/>
      <stop offset="100%" stop-color="#DCE3DE"/>
    </radialGradient>
    <clipPath id="rond"><circle cx="${cx}" cy="${cy}" r="${straal}"/></clipPath>
  </defs>
  <g clip-path="url(#rond)">
    <rect width="${breedte}" height="${hoogte}" fill="url(#licht)"/>
    <g stroke="#14171B" stroke-width="${lood}" fill-opacity="0.9" stroke-linejoin="round">
      ${vlakken.join("\n      ")}
    </g>
  </g>
  <circle cx="${cx}" cy="${cy}" r="${straal}" fill="none" stroke="#14171B" stroke-width="${Math.round(straal * 0.055)}"/>
</svg>`;
}

/** Kiest de juiste opbouw voor dit paneel. */
function tekenPaneel(opties) {
  return opties.rond ? roosSvg(opties) : paneelSvg(opties);
}

/** Het paneel in een donkere ruimte, zoals je het van binnenuit ziet. */
async function hero(naam, opties) {
  const uit = 1800;
  const verhouding = opties.hoogte / opties.breedte;
  const marge = 0.14;
  const paneelB = Math.round(uit * (1 - marge * 2));
  const paneelH = Math.round(paneelB * verhouding);
  const doekH = Math.round(paneelH + uit * marge * 2);

  const svg = Buffer.from(tekenPaneel({ ...opties, breedte: paneelB, hoogte: paneelH }));
  // density 72 = de SVG rendert op exact de maat die erin staat.
  const paneel = await sharp(svg, { density: 72 }).png().toBuffer();

  const gloed = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${uit}" height="${doekH}">
      <defs><radialGradient id="g" cx="50%" cy="48%" r="60%">
        <stop offset="0%" stop-color="#2A3038" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#0B0D11" stop-opacity="0"/>
      </radialGradient></defs>
      <rect width="${uit}" height="${doekH}" fill="url(#g)"/>
    </svg>`,
  );

  // Het licht dat door het glas komt slaat af op de muur eromheen. Zonder die
  // afstraling ziet een paneel op zwart er uitgeknipt uit in plaats van verlicht.
  // Niet groter dan het doek: bij staande panelen loopt de gloed anders het beeld uit.
  const bloomB = Math.min(uit, Math.round(paneelB * 1.34));
  const bloomH = Math.min(doekH, Math.round(paneelH * 1.34));
  const bloom = await sharp(paneel)
    .resize(bloomB, bloomH)
    .blur(Math.max(24, Math.round(paneelB * 0.085)))
    .toBuffer();

  await sharp({ create: { width: uit, height: doekH, channels: 3, background: "#0B0D11" } })
    .composite([
      { input: gloed, blend: "over" },
      {
        input: await sharp(bloom).ensureAlpha(0.3).png().toBuffer(),
        top: Math.round((doekH - bloomH) / 2),
        left: Math.round((uit - bloomB) / 2),
        blend: "screen",
      },
      { input: paneel, top: Math.round((doekH - paneelH) / 2), left: Math.round((uit - paneelB) / 2) },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(new URL(`${naam}.jpg`, UIT).pathname);
}

/** Uitsnede uit hetzelfde paneel, als close-up van het loodwerk. */
async function detail(naam, opties, deel) {
  // Ruim bemeten bron, zodat een uitsnede van een derde nog scherp is.
  const bron = 4200;
  const verhouding = opties.hoogte / opties.breedte;
  const width = bron;
  const height = Math.round(bron * verhouding);
  const svg = Buffer.from(tekenPaneel({ ...opties, breedte: width, hoogte: height }));
  const vol = sharp(svg, { density: 72 });

  const bB = Math.round(width * 0.34);
  const bH = Math.round(bB * 0.72);
  // Bij een rond venster naar het midden toe schuiven, anders snijd je in het zwart.
  const krimp = opties.rond ? 0.45 : 1;
  const left = Math.round((width - bB) / 2 + (width - bB) * (deel[0] - 0.5) * krimp);
  const top = Math.round((height - bH) / 2 + (height - bH) * (deel[1] - 0.5) * krimp);

  await sharp(await vol.png().toBuffer())
    .extract({ left, top, width: bB, height: bH })
    .resize(1400)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(new URL(`${naam}.jpg`, UIT).pathname);
}

const PANELEN = {
  "woonhuis-rotterdam": { breedte: 1180, hoogte: 640, seed: 21, kolommen: 5, rijen: 3, band: true, kleuren: [GLAS.kobalt, GLAS.amber, GLAS.zeegroen] },
  "bovenlicht-delft": { breedte: 820, hoogte: 410, seed: 47, kolommen: 5, rijen: 2, band: false, kleuren: [GLAS.amber, GLAS.honing, GLAS.roest] },
  "kerkraam-restauratie": { breedte: 900, hoogte: 2100, seed: 8, kolommen: 3, rijen: 7, band: true, kleuren: [GLAS.diepblauw, GLAS.robijn, GLAS.amber] },
  "deurpaneel-veldbloemen": { breedte: 600, hoogte: 300, seed: 63, kolommen: 4, rijen: 2, band: false, kleuren: [GLAS.zeegroen, GLAS.mosgroen, GLAS.honing] },
  "trappenhuis-den-haag": { breedte: 700, hoogte: 1600, seed: 15, kolommen: 3, rijen: 6, band: true, kleuren: [GLAS.kobalt, GLAS.lucht, GLAS.violet] },
  "schuifdeuren-utrecht": { breedte: 1900, hoogte: 800, seed: 92, kolommen: 7, rijen: 3, band: true, kleuren: [GLAS.robijn, GLAS.amber, GLAS.kobalt] },
  "serrewand-berkel": { breedte: 2400, hoogte: 1100, seed: 134, kolommen: 8, rijen: 4, band: true, kleuren: [GLAS.zeegroen, GLAS.lucht, GLAS.honing] },
  "voordeur-bergschenhoek": { breedte: 900, hoogte: 2000, seed: 77, kolommen: 3, rijen: 6, band: true, kleuren: [GLAS.amber, GLAS.roest, GLAS.diepblauw] },
  "boerderijraam-zevenhuizen": { breedte: 1100, hoogte: 700, seed: 56, kolommen: 5, rijen: 3, band: false, kleuren: [GLAS.mosgroen, GLAS.honing, GLAS.rook] },
  "roosvenster-kapel": { breedte: 1200, hoogte: 1200, seed: 3, rond: true, kleuren: [GLAS.diepblauw, GLAS.robijn, GLAS.amber, GLAS.violet] },
  "kastdeurtjes-kralingen": { breedte: 450, hoogte: 900, seed: 108, kolommen: 2, rijen: 5, band: false, kleuren: [GLAS.zeegroen, GLAS.honing] },
  "isolatieglas-pijnacker": { breedte: 1000, hoogte: 1400, seed: 41, kolommen: 4, rijen: 5, band: true, kleuren: [GLAS.lucht, GLAS.kobalt, GLAS.amber] },
};


await mkdir(UIT, { recursive: true });
for (const [naam, opties] of Object.entries(PANELEN)) {
  await hero(naam, opties);
  await detail(`${naam}-detail-1`, opties, [0.2, 0.25]);
  await detail(`${naam}-detail-2`, opties, [0.75, 0.7]);
  console.log("  ", naam);
}
console.log("klaar");
