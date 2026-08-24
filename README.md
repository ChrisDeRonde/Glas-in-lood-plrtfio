# Glas-in-lood portfolio — Martin de Ronde

Portfoliosite voor het glas-in-loodwerk van mijn vader. Gebouwd met
[Astro](https://astro.build): de site is gewone HTML, er is geen database en
geen inlogscherm — elk project is één tekstbestand.

> **Let op:** de projecten en contactgegevens zijn nu nog verzonnen. De site
> zegt dat zelf, onderaan elke pagina. Die melding verdwijnt automatisch zodra
> de echte inhoud erin staat.

## Aan de slag

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # zet de site in dist/
npm run check      # typecontrole
```

## Een project toevoegen

```bash
npm run nieuw -- bovenlicht-delft "Bovenlicht in een jaren-30 woning"
```

Dat maakt `src/content/projecten/bovenlicht-delft.md` aan met alle velden er al
in, en zegt welke foto's er nog in `src/beelden/` moeten. De bestandsnaam wordt
de link: `/werk/bovenlicht-delft/`.

Daarna alleen nog het bestand invullen:

```markdown
---
titel: "Bovenlicht in een jaren-30 woning"
plaats: "Delft"
jaar: 2023
techniek: "Loodzetting"        # of Tiffany, Brandschilderen, Restauratie
glassoorten: ["Antiekglas", "Opaalglas"]
breedte: 820                   # in millimeters
hoogte: 410
opdrachtgever: "Particulier"   # mag weg
uitgelicht: true               # verschijnt op de voorpagina
volgorde: 2                    # lager komt eerder
beeld: "../../beelden/bovenlicht-delft.jpg"
beeldAlt: "Beschrijving van de foto, voor wie hem niet kan zien"
details:
  - beeld: "../../beelden/bovenlicht-delft-detail-1.jpg"
    alt: "Close-up van de soldeerverbindingen"
    bijschrift: "De soldeerpunten zijn met de hand afgewerkt."
voorbeeld: false               # true zolang het nog geen echt project is
---

Hier komt het verhaal. Vijf tot tien zinnen: wat vroeg de klant, welk probleem
loste dit op, wat was lastig. In eigen woorden — dat leest beter dan
verkooppraat.
```

Foto's komen in `src/beelden/` en worden bij het bouwen automatisch omgezet naar
WebP in meerdere formaten; zelf verkleinen hoeft niet. Klopt er iets niet in de
frontmatter, dan zegt `npm run build` precies wat en waar.

## Wat er nog ingevuld moet worden

1. **`src/data/site.ts`** — e-mail, telefoon, plaats. Zet `ingevuld` op `true`
   zodra het klopt.
2. **`src/content/projecten/`** — de zes voorbeeldprojecten vervangen door de
   zes echte, met `voorbeeld: false`.
3. **`src/beelden/`** — de gegenereerde panelen vervangen door foto's. Daarna
   mag `scripts/voorbeeldbeelden.mjs` weg.
4. **`astro.config.mjs`** — `site` op het echte domein zetten.

## Publiceren

**Via GitHub Pages.** De workflow in `.github/workflows/publiceren.yml` bouwt en
publiceert bij elke push naar `main`. Eenmalig aanzetten: repo → Settings →
Pages → Source op *GitHub Actions*. De site komt dan op
`https://<gebruiker>.github.io/<repo>/`; de workflow zet het pad automatisch
goed.

**Op een eigen domein.** De site is volledig statisch, dus elke host volstaat.
Netlify of Cloudflare Pages: repo koppelen, buildopdracht `npm run build`,
uitvoermap `dist`.

**Even laten zien zonder hosting.** `npm run eenbestand` bundelt de hele site
tot één HTML-bestand in `docs/site-eenbestand.html` — stijl, letters, foto's en
scripts zitten erin, er gaat geen enkel verzoek naar buiten. Dat bestand kun je
mailen of ergens neerzetten en het werkt.

## Hoe het in elkaar zit

| Waar | Wat |
|---|---|
| `src/content/projecten/` | de projecten, één Markdown-bestand per raam |
| `src/content.config.ts` | welke velden een project moet hebben |
| `src/beelden/` | de foto's waar de projecten naar verwijzen |
| `src/data/site.ts` | naam, contactgegevens, werkgebied |
| `src/data/pad.ts` | maakt links die ook in een submap kloppen |
| `src/styles/global.css` | kleuren, letters, bouwstenen |
| `src/layouts/`, `src/components/`, `src/pages/` | de site zelf |
| `src/letters/` | de letterbestanden, meegeleverd in de repo |
| `scripts/` | hulpprogramma's, geen onderdeel van de site |

### Commando's

| Commando | Wat het doet |
|---|---|
| `npm run dev` | ontwikkelserver |
| `npm run build` | bouwt naar `dist/` |
| `npm run check` | typecontrole |
| `npm run nieuw -- <naam> "<titel>"` | nieuw projectbestand |
| `npm run eenbestand` | hele site als één HTML-bestand |
| `npm run beelden` | genereert de voorbeeldpanelen opnieuw |
| `npm run letters` | haalt de letterbestanden opnieuw op |

### Een paar keuzes toegelicht

- **Letters staan in de repo** (`src/letters/`) in plaats van dat ze bij Google
  worden opgehaald: geen extern verzoek per bezoek, geen AVG-vraagstuk, en de
  build werkt zonder netwerk.
- **Beelden worden nooit bijgesneden.** Overal `object-fit: contain`, zodat een
  hoog kerkraam ook als hoog kerkraam te zien is.
- **Geen tekst over glas.** Een paneel in tegenlicht is helder; tekst erover
  vraagt om zoveel dimmen dat de kleur verdwijnt. Tekst staat ernaast.
- **Alle beweging respecteert `prefers-reduced-motion`.** Wie bewegende
  interfaces uit heeft staan, krijgt een stille site.
- **Zonder JavaScript werkt alles behalve het filter.** Het filter verbergt
  zichzelf dan, want zonder JavaScript staat toch al alles in beeld.

## Documenten

- [`docs/CONCEPT.md`](docs/CONCEPT.md) — beslissingen, fotografie, bouwvolgorde
- [`docs/concept-pitch.html`](docs/concept-pitch.html) — de drie richtingen
  waaruit *Tegenlicht* is gekozen
