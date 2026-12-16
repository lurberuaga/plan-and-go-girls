export type EmergencyInfo = {
  services: { label: string; number: string }[];
  sourceLabel: string;
  sourceUrl: string;
};

const EU_COUNTRIES = [
  "alemania", "austria", "belgica", "bulgaria", "chipre", "croacia", "dinamarca", "eslovaquia", "eslovenia",
  "espana", "estonia", "finlandia", "francia", "grecia", "hungria", "irlanda", "italia", "letonia", "lituania",
  "luxemburgo", "malta", "paises bajos", "holanda", "polonia", "portugal", "republica checa", "chequia", "rumania", "suecia",
];

const EU_SOURCE = { sourceLabel: "Comisión Europea", sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/112" };
const ALL_112: EmergencyInfo = { services: [{ label: "Policía, ambulancia y bomberos", number: "112" }], ...EU_SOURCE };

const SPECIAL: Record<string, EmergencyInfo> = {
  "reino unido": {
    services: [{ label: "Policía, ambulancia y bomberos", number: "999" }, { label: "También válido", number: "112" }],
    sourceLabel: "Policía de West Yorkshire",
    sourceUrl: "https://stage.westyorkshire.police.uk/ask-the-police/question/Q619",
  },
  marruecos: {
    services: [{ label: "Policía", number: "190" }, { label: "Ambulancia y bomberos", number: "150" }, { label: "Gendarmería", number: "177" }],
    sourceLabel: "GOV.UK",
    sourceUrl: "https://www.gov.uk/foreign-travel-advice/morocco/getting-help",
  },
  japon: {
    services: [{ label: "Policía", number: "110" }, { label: "Ambulancia y bomberos", number: "119" }],
    sourceLabel: "GOV.UK",
    sourceUrl: "https://www.gov.uk/foreign-travel-advice/japan/getting-help",
  },
  "estados unidos": {
    services: [{ label: "Policía, ambulancia y bomberos", number: "911" }],
    sourceLabel: "GOV.UK",
    sourceUrl: "https://www.gov.uk/foreign-travel-advice/usa/getting-help",
  },
  mexico: {
    services: [{ label: "Policía, ambulancia y bomberos", number: "911" }],
    sourceLabel: "GOV.UK",
    sourceUrl: "https://www.gov.uk/foreign-travel-advice/mexico/getting-help",
  },
};

/**
 * Resto de países, comprobados con la lista internacional de teléfonos de emergencia de Wikipedia.
 * Formato: "Etiqueta número" separados por "|". G = todas las emergencias, P = policía, A = ambulancia, B = bomberos.
 */
const WIKI_SOURCE = { sourceLabel: "Wikipedia · teléfonos de emergencia por país", sourceUrl: "https://en.wikipedia.org/wiki/List_of_emergency_telephone_numbers" };
const TABLE: Record<string, string> = {
  espana: "G 112|Policía Nacional 091|Guardia Civil 062",
  francia: "G 112|P 17|A 15|B 18",
  italia: "G 112",
  portugal: "G 112|Incendios forestales 117",
  alemania: "P 110|Ambulancia y bomberos 112",
  grecia: "G 112|P 100|A 166|B 199",
  croacia: "G 112|P 192|A 194|B 193",
  "republica checa": "G 112|P 158|A 155|B 150",
  chequia: "G 112|P 158|A 155|B 150",
  irlanda: "G 112|También válido 999",
  "paises bajos": "G 112",
  holanda: "G 112",
  belgica: "G 112|P 101",
  suiza: "P 117|A 144|B 118",
  austria: "G 112|P 133|A 144|B 122",
  noruega: "P 112|A 113|B 110",
  islandia: "G 112",
  polonia: "G 112|P 997|A 999|B 998",
  hungria: "G 112|P 107|A 104|B 105",
  andorra: "P 110|A 116|B 118|Rescate en montaña 112",
  albania: "P 129|A 127|B 128",
  montenegro: "G 112|P 122|A 124|B 123",
  serbia: "P 192|A 194|B 193",
  bosnia: "P 122|A 124|B 123",
  rusia: "G 112|P 102|A 103|B 101",
  turquia: "G 112",
  egipto: "P 122|A 123|B 180|Policía turística 126",
  tunez: "P 197|A 190|B 198",
  sudafrica: "P 10111|A 10177|Desde el móvil 112",
  tanzania: "P 112|A 115|B 114",
  senegal: "P 17|A 1515|B 18",
  "cabo verde": "P 132|A 130|B 131",
  canada: "G 911",
  cuba: "P 106|A 104|B 105",
  "republica dominicana": "G 911",
  "costa rica": "G 911",
  panama: "G 911|P 104|B 103",
  colombia: "G 123|P 112|A 125|B 119",
  peru: "P 105|A 106|B 116",
  chile: "P 133|A 131|B 132",
  argentina: "G 911|A 107|B 100",
  brasil: "P 190|A 192|B 193",
  uruguay: "G 911",
  ecuador: "G 911",
  bolivia: "P 110|A 118|B 119",
  china: "P 110|A 120|B 119",
  "corea del sur": "P 112|Ambulancia y bomberos 119",
  tailandia: "P 191|A 1669|B 199",
  vietnam: "P 113|A 115|B 114",
  camboya: "P 117|A 119|B 118",
  indonesia: "G 112|P 110|A 118|B 113",
  india: "G 112",
  singapur: "P 999|Ambulancia y bomberos 995",
  malasia: "G 999",
  filipinas: "G 911",
  "sri lanka": "P 119|Ambulancia y bomberos 110",
  nepal: "P 100|A 102|B 101",
  "emiratos arabes": "P 999|A 998|B 997",
  jordania: "G 911",
  israel: "P 100|A 101|B 102",
  catar: "G 999",
  qatar: "G 999",
  australia: "G 000",
  "nueva zelanda": "G 111",
};
const SHORT: Record<string, string> = { G: "Todas las emergencias", P: "Policía", A: "Ambulancia", B: "Bomberos" };

function fromTable(row: string): EmergencyInfo {
  return {
    services: row.split("|").map((part) => {
      const at = part.lastIndexOf(" ");
      const label = part.slice(0, at);
      return { label: SHORT[label] ?? label, number: part.slice(at + 1) };
    }),
    ...WIKI_SOURCE,
  };
}

function normalized(value: string): string {
  return value.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Países con teléfonos confirmados (para saber cuántos cubre la app). */
export const emergencyCountries = [...new Set([...Object.keys(SPECIAL), ...Object.keys(TABLE), ...EU_COUNTRIES])];

/** Teléfonos confirmados por país; si no consta, la pantalla no muestra ninguno. */
export function emergencyInfo(country: string): EmergencyInfo | null {
  const value = normalized(country);
  if (!value.trim()) return null;
  const special = Object.entries(SPECIAL).find(([name]) => value.includes(name));
  if (special) return special[1];
  // El nombre más largo gana ("republica dominicana" antes que otro más corto que también encaje).
  const row = Object.entries(TABLE).filter(([name]) => value.includes(name)).toSorted((a, b) => b[0].length - a[0].length)[0];
  if (row) return fromTable(row[1]);
  return EU_COUNTRIES.some((name) => value.includes(name)) ? ALL_112 : null;
}

/**
 * Teléfono nacional de ayuda a mujeres víctimas de violencia, por país.
 * Solo los que constan en la lista de la red WAVE (Women Against Violence Europe, edición 2025); el resto no se inventa.
 */
const WOMEN_SOURCE = { sourceLabel: "WAVE · Women’s Helplines in 46 European countries (2025)", sourceUrl: "https://wave-network.org/list-of-helplines-in-46-countries/" };
const WOMEN: Record<string, string> = {
  espana: "016", francia: "3919", italia: "1522", portugal: "+351 800 202 148", alemania: "116 016", grecia: "15900",
  croacia: "116 016", "republica checa": "116 016", chequia: "116 016", "reino unido": "+44 808 2000 247", irlanda: "+353 1800 341 900",
  austria: "+43 800 222 555", suecia: "116 016", noruega: "116 006", finlandia: "+358 800 05005", dinamarca: "1888", estonia: "116 006",
  hungria: "+36 80 505 101", islandia: "+354 561 1205", polonia: "+48 800 107 777", rumania: "+40 800 500 333", eslovaquia: "+421 800 212 212",
  eslovenia: "+386 80 11 55", chipre: "1440", malta: "179", lituania: "+370 800 66366", luxemburgo: "+352 2060 1060", bulgaria: "+359 800 18676",
  albania: "116 117", montenegro: "+382 80 111 111", serbia: "+381 800 222 003", turquia: "183", rusia: "+7 8800 7000 600",
};
export type WomenHelpline = { label: string; number: string; sourceLabel: string; sourceUrl: string };
export function womenHelpline(country: string): WomenHelpline | null {
  const value = normalized(country);
  if (!value.trim()) return null;
  const row = Object.entries(WOMEN).filter(([name]) => value.includes(name)).toSorted((a, b) => b[0].length - a[0].length)[0];
  return row ? { label: "Ayuda a mujeres (violencia machista)", number: row[1], ...WOMEN_SOURCE } : null;
}
