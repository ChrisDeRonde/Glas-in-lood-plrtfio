/**
 * Alle gegevens die nog ingevuld moeten worden staan hier bij elkaar.
 * Zolang `ingevuld` op false staat, toont de site bovenaan een melding dat
 * het om voorbeeldinhoud gaat. Zet hem op true als alles hieronder klopt.
 */
export const site = {
  ingevuld: false,

  naam: "Naam Achternaam",
  atelier: "Atelier voor glas in lood",
  regio: "Zuid-Holland",

  email: "naam@voorbeeld.nl",
  telefoon: "06 12 34 56 78",

  /** Eén zin op de voorpagina. Kort houden. */
  pitch:
    "Glas in lood op maat: nieuw werk voor woonhuizen en bedrijven, en restauratie van bestaande ramen.",

  /** Waar hij zich mee bezighoudt — verschijnt op de contactpagina. */
  werkzaamheden: [
    "Nieuw glas in lood naar eigen ontwerp of naar dat van de opdrachtgever",
    "Restauratie en herstel van bestaande ramen",
    "Brandschilderen en het bijmaken van ontbrekende stukken",
    "Isolatieglas met glas-in-loodpaneel ertussen",
  ],
} as const;
