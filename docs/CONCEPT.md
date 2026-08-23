# Concept — portfoliosite glas in lood

Werkdocument, versie 1. De visuele uitwerking staat in `concept-pitch.html`
(gepubliceerd als artifact); dit bestand houdt de beslissingen en de open
punten bij.

## Uitgangspunt

Glas in lood bestaat pas als er licht doorheen valt. Een paneel op tafel is
grijs glas met loodstrips; hetzelfde paneel in een raam is het werk. Daar volgt
alles uit: de fotografie is tegenlicht, de site is de donkere ruimte eromheen.

Twee soorten bezoekers: mensen die iets willen laten maken (particulier,
architect, kerk, monumentbeheer) en mensen die het werk mooi vinden. De eerste
groep zoekt bewijs van vakmanschap, de tweede wil kijken.

Grootste risico is niet het ontwerp maar de foto's. Zie het fotografiehoofdstuk.

## Drie richtingen

| | Naam | Kern | Palet | Letters |
|---|---|---|---|---|
| A | **Tegenlicht** | Bijna zwarte site, foto's zijn de enige lichtbron | `#0B0D11` `#15191F` `#EDEAE3` `#C9A24A` `#3C6FB8` | Cormorant Garamond 300 / Archivo 400 |
| B | **Atelier** | Licht en documentair; werktekening, handen, gereedschap | `#F4F2ED` `#E2DED4` `#2A2722` `#7C6A52` `#2E6E63` | Newsreader 400 / Karla 400 |
| C | **Loodlijn** | De site zelf als raster van loodlijnen; elk project een veld | `#FFFFFF` `#EBEDEC` `#101214` `#5B6467` `#1B4F9B` | Archivo 700 / IBM Plex Mono 400 |

**Aanbeveling:** A als basis, plus de atelierpagina uit B en het
specificatieblok uit C op elke projectpagina. Vindt hij donker te somber, dan
is B de tweede keuze en blijft de rest van het plan staan.

Bewust vermeden: gotische letters, perkament, duifjes. Het lood levert de
structuur, het glas de kleur, de site blijft stil.

## Sitemap

- **Home** — één groot raam, 6–9 uitgelichte projecten, één zin over wie hij is · fase 1
- **Werk** — raster van alle projecten; filters op techniek en type vanaf ~15 projecten · fase 1
- **Werk / project** — de kern van de site, zie sjabloon hieronder · fase 1
- **Atelier** — wie hij is, hoe een raam ontstaat, procesfoto's · fase 2
- **Opdracht & contact** — wat hij aanneemt, hoe het traject loopt, waar de prijs van afhangt · fase 1
- **Technieken** — loodzetting, Tiffany, brandschilderen, restauratie; ook goed voor vindbaarheid · fase 3
- **Te koop** — alleen bij vrij werk; geen webshop, een lijst met mailknop volstaat · later

## Sjabloon projectpagina

| Onderdeel | Inhoud | Verplicht |
|---|---|---|
| Hoofdbeeld | Raam in tegenlicht, recht van voren, op locatie | ja |
| Titel & plaats | Concreet: "Bovenlicht voor een jaren-30 woning, Delft" | ja |
| Specificaties | Maat in mm, techniek, glassoorten, jaar, opdrachtgever | ja |
| Detailfoto's | 2–4: soldeerverbinding, gebrandschilderd glas, zetlood | ja |
| Verhaal | 5–10 zinnen in zijn eigen woorden | aanbevolen |
| Werktekening | Cartoon op ware grootte — meest onderschatte beeld | indien aanwezig |
| Vorige / volgende | Zodat niemand doodloopt | ja |

## Fotografie (het halve project)

1. Altijd tegenlicht, bewolkte dag boven felle zon.
2. Statief, recht van voren, loodlijn recht.
3. Geen flits — die doodt de kleur.
4. Belichting op het glas vastzetten, dan nog een stop lager.
5. Omgeving opruimen: vitrage, radiatoren, snoeren.
6. Minstens twee close-ups per raam; daar zit het vakmanschap.
7. Eén beeld met context, voor het maatgevoel.
8. Consistentie boven perfectie — één werkwijze, volhouden.

## Techniek

- **Astro** — kale snelle HTML, projecten als losse bestanden, ingebouwde
  beeldverwerking naar AVIF/WebP in meerdere formaten.
- **Markdown per project**, specificaties in de frontmatter. Geen database.
- **Hosting** Netlify of Cloudflare Pages; gratis op deze omvang, https inbegrepen.
- **Contact** mailto plus een klein formulier (naam, bericht, optioneel foto van
  het kozijn). Geen account, geen cookies.
- **CMS** pas in fase 4 en alleen als hij zelf wil beheren; dan een lichte laag
  bovenop dezelfde Markdown.
- **Vindbaarheid** Nederlands, regio letterlijk in de tekst
  ("glas in lood [regio]", "glas in lood restauratie").
- **Toegankelijkheid** alt-teksten, toetsenbordbediening, contrast.

## Bouwvolgorde

1. **Skelet met echte projecten** — home, werk, projectpagina, contact; 5–8
   echte projecten, geen placeholders. Aan het eind online.
2. **Atelier en verhaal** — atelierpagina, procesfoto's, verhaal per project.
   Hier moet hij zelf het meeste aanleveren.
3. **Archief en vindbaarheid** — overige projecten, filters, technieken, eigen
   domein, SEO op regio.
4. **Zelf onderhouden** — alleen indien gewenst.

## Open vragen

1. Welke richting — A, B of C?
2. Naam, en werkt hij onder een atelier- of bedrijfsnaam?
3. In welke regio werkt hij?
4. Hoeveel projecten, en hoeveel daarvan goed gefotografeerd?
5. Opdrachten, vrij werk, restauratie — of alles?
6. Wil hij later zelf projecten kunnen toevoegen?
7. Domeinnaam al geregeld?
8. Alleen Nederlands of ook Engels?
