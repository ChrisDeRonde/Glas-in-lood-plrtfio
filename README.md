# Glas-in-lood portfolio

Portfoliosite voor het glas-in-loodwerk van mijn vader. Gebouwd met
[Astro](https://astro.build): de site is gewone HTML, er is geen database en
geen inlogscherm — elk project is één tekstbestand.

**Status:** fase 1 staat er (home, werk, projectpagina, contact) in richting
*Tegenlicht*. De inhoud is nog voorbeeldinhoud; zolang dat zo is, staat er
bovenaan de site een balk die vertelt wat er nog ingevuld moet worden.

## Aan de slag

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # zet de site in dist/
npm run check    # typecontrole
```

## Wat er nog ingevuld moet worden

1. **`src/data/site.ts`** — naam, atelier, regio, e-mail, telefoon. Zet
   `ingevuld` op `true` als het klopt.
2. **`src/content/projecten/`** — de zes voorbeeldprojecten vervangen door
   echte. Zet `voorbeeld: false` bij elk project dat echt is.
3. **`astro.config.mjs`** — `site` op het echte domein zetten (nodig voor
   correcte links in de zoekresultaten).
4. **`src/beelden/`** — de gegenereerde voorbeeldpanelen vervangen door foto's.
   Daarna mag `scripts/voorbeeldbeelden.mjs` weg.

## Een project toevoegen

Maak een bestand `src/content/projecten/naam-van-het-project.md`. De
bestandsnaam wordt de link: `/werk/naam-van-het-project/`.

```markdown
---
titel: "Raam voor een woonhuis"
plaats: "Rotterdam"
jaar: 2024
techniek: "Loodzetting"        # of Tiffany, Brandschilderen, Restauratie
glassoorten: ["Antiekglas", "Opaalglas"]
breedte: 1180                  # in millimeters
hoogte: 640
opdrachtgever: "Particulier"   # mag weg
uitgelicht: true               # verschijnt op de voorpagina
volgorde: 1                    # lager komt eerder
beeld: "../../beelden/woonhuis-rotterdam.jpg"
beeldAlt: "Beschrijving van de foto, voor wie hem niet kan zien"
details:
  - beeld: "../../beelden/woonhuis-rotterdam-detail-1.jpg"
    alt: "Close-up van de soldeerverbindingen"
    bijschrift: "De soldeerpunten zijn met de hand afgewerkt."
voorbeeld: false
---

Hier komt het verhaal. Vijf tot tien zinnen: wat vroeg de klant, welk probleem
loste dit op, wat was lastig. In eigen woorden — dat leest beter dan
verkooppraat.
```

Foto's komen in `src/beelden/`. Ze worden bij het bouwen automatisch omgezet
naar WebP in meerdere formaten; je hoeft ze zelf niet te verkleinen. Klopt er
iets niet in de frontmatter, dan zegt `npm run build` precies wat.

Zie [`docs/CONCEPT.md`](docs/CONCEPT.md) voor de fotografierichtlijnen — dat is
het belangrijkste hoofdstuk van het hele project.

## Hoe het in elkaar zit

| Waar | Wat |
|---|---|
| `src/content/projecten/` | de projecten, één Markdown-bestand per raam |
| `src/content.config.ts` | welke velden een project moet hebben |
| `src/beelden/` | de foto's waar de projecten naar verwijzen |
| `src/data/site.ts` | naam, contactgegevens, werkgebied |
| `src/styles/global.css` | kleuren, letters, bouwstenen |
| `src/pages/` | de pagina's |
| `src/letters/` | de letterbestanden, meegeleverd in de repo |
| `scripts/` | hulpprogramma's, geen onderdeel van de site |

De letters (Cormorant Garamond en Archivo) staan in de repo in plaats van dat
ze bij Google worden opgehaald: dat scheelt een extern verzoek bij elk bezoek
en maakt de build onafhankelijk van het netwerk. Bijwerken kan met
`node scripts/letters-ophalen.mjs`.

## Publiceren

De site is volledig statisch, dus elke gratis host volstaat. Netlify of
Cloudflare Pages: repo koppelen, buildopdracht `npm run build`, uitvoermap
`dist`. Verder niets in te stellen.

## Documenten

- [`docs/CONCEPT.md`](docs/CONCEPT.md) — beslissingen, fotografie, bouwvolgorde
- [`docs/concept-pitch.html`](docs/concept-pitch.html) — de drie richtingen
  waaruit *Tegenlicht* is gekozen
