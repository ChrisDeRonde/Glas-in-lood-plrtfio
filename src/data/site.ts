/**
 * Alle gegevens over de maker staan hier bij elkaar — één bestand aanpassen en
 * de hele site loopt mee.
 *
 * LET OP: de contactgegevens hieronder zijn nog verzonnen. Vervang ze door de
 * echte voordat de site het internet op gaat.
 */
export const site = {
  /** Zet op true zodra de contactgegevens hieronder kloppen. */
  ingevuld: false,

  naam: "Martin de Ronde",
  atelier: "Atelier De Ronde",
  plaats: "Berkel en Rodenrijs",
  regio: "Zuid-Holland",

  email: "martin@atelierderonde.nl",
  telefoon: "06 24 51 88 03",

  /** Sinds wanneer hij dit vak doet — gebruikt op de atelierpagina. */
  sinds: 1994,

  /** Eén zin op de voorpagina. Kort houden. */
  pitch:
    "Glas in lood op maat: nieuw werk voor woonhuizen en bedrijven, en restauratie van bestaande ramen.",

  /** Wat hij aanneemt — verschijnt op de contactpagina. */
  werkzaamheden: [
    "Nieuw glas in lood naar eigen ontwerp of naar dat van de opdrachtgever",
    "Restauratie en herstel van bestaande ramen",
    "Brandschilderen en het bijmaken van ontbrekende stukken",
    "Isolatieglas met een glas-in-loodpaneel ertussen",
  ],
} as const;
