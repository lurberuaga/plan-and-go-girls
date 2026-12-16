import type { IconName } from "./icons";

export type PhraseGroup = { title: string; icon: IconName; phrases: { es: string; tr: string; say: string }[] };

/** Las mismas frases en todos los idiomas, en este orden; cada idioma da su traducción y cómo se pronuncia. */
const PHRASES: { title: string; icon: IconName; es: string[] }[] = [
  { title: "Frases útiles", icon: "translate", es: ["Hola", "Buenos días", "Por favor", "Gracias", "¿Cuánto cuesta?", "¿Dónde está el baño?", "La cuenta, por favor", "No entiendo", "¿Habla español?"] },
  { title: "Avisos", icon: "info", es: ["Necesito ayuda", "Estoy perdida", "Soy alérgica a…", "Llame a un médico"] },
  { title: "Carteles", icon: "description", es: ["Salida", "Entrada", "Abierto", "Cerrado", "Prohibido el paso"] },
];

type Pair = [tr: string, say: string];
const TABLE: Record<string, { flag: string; countries: string[]; pairs: Pair[] }> = {
  Inglés: {
    flag: "🇬🇧", countries: ["reino unido", "inglaterra", "escocia", "gales", "irlanda", "estados unidos", "eeuu", "canada", "australia", "malta"],
    pairs: [["Hello", "jelóu"], ["Good morning", "gud mórnin"], ["Please", "plis"], ["Thank you", "zenk iú"], ["How much is it?", "jau mach is it"], ["Where is the toilet?", "uer is de tóilet"], ["The bill, please", "de bil, plis"], ["I don't understand", "ai dount anderstand"], ["Do you speak Spanish?", "du iú spik spánish"],
      ["I need help", "ai nid jelp"], ["I'm lost", "aim lost"], ["I'm allergic to…", "aim alérchik tu"], ["Call a doctor", "col a dóctor"],
      ["Exit / Way out", "éksit / uei aut"], ["Entrance", "éntrans"], ["Open", "óupen"], ["Closed", "clóusd"], ["No entry", "nou éntri"]],
  },
  Francés: {
    flag: "🇫🇷", countries: ["francia", "belgica", "monaco", "luxemburgo"],
    pairs: [["Salut", "salí"], ["Bonjour", "bonyur"], ["S'il vous plaît", "sil vu ple"], ["Merci", "mersí"], ["Combien ça coûte ?", "combián sa cut"], ["Où sont les toilettes ?", "u son le tualet"], ["L'addition, s'il vous plaît", "ladisión, sil vu ple"], ["Je ne comprends pas", "ye ne comprán pa"], ["Parlez-vous espagnol ?", "parlé vu español"],
      ["J'ai besoin d'aide", "ye besuán ded"], ["Je suis perdue", "ye suí perdí"], ["Je suis allergique à…", "ye suí alershik a"], ["Appelez un médecin", "aplé an medsán"],
      ["Sortie", "sortí"], ["Entrée", "antré"], ["Ouvert", "uver"], ["Fermé", "fermé"], ["Accès interdit", "aksé anterdí"]],
  },
  Italiano: {
    flag: "🇮🇹", countries: ["italia", "san marino", "vaticano"],
    pairs: [["Ciao", "chao"], ["Buongiorno", "buonyorno"], ["Per favore", "per favore"], ["Grazie", "gratsie"], ["Quanto costa?", "cuanto costa"], ["Dov'è il bagno?", "dové il baño"], ["Il conto, per favore", "il conto, per favore"], ["Non capisco", "non capisco"], ["Parla spagnolo?", "parla spañolo"],
      ["Ho bisogno di aiuto", "o bisoño di aiuto"], ["Mi sono persa", "mi sono persa"], ["Sono allergica a…", "sono alérchica a"], ["Chiami un medico", "kiami un médico"],
      ["Uscita", "ushita"], ["Entrata", "entrata"], ["Aperto", "aperto"], ["Chiuso", "kiuso"], ["Vietato l'ingresso", "vietato lingreso"]],
  },
  Alemán: {
    flag: "🇩🇪", countries: ["alemania", "austria", "suiza"],
    pairs: [["Hallo", "jalo"], ["Guten Morgen", "guten morguen"], ["Bitte", "bite"], ["Danke", "danke"], ["Wie viel kostet das?", "vi fil kóstet das"], ["Wo ist die Toilette?", "vo ist di toalete"], ["Die Rechnung, bitte", "di rejnung, bite"], ["Ich verstehe nicht", "ij fershtee nijt"], ["Sprechen Sie Spanisch?", "shprejen si shpanish"],
      ["Ich brauche Hilfe", "ij brauje jilfe"], ["Ich habe mich verlaufen", "ij jabe mij ferlaufen"], ["Ich bin allergisch gegen…", "ij bin alérguish gueguen"], ["Rufen Sie einen Arzt", "rufen si ainen artst"],
      ["Ausgang", "ausgang"], ["Eingang", "aingang"], ["Geöffnet", "gueéfnet"], ["Geschlossen", "gueshlosen"], ["Zutritt verboten", "tsutrit ferboten"]],
  },
  Portugués: {
    flag: "🇵🇹", countries: ["portugal", "brasil"],
    pairs: [["Olá", "olá"], ["Bom dia", "bon día"], ["Por favor", "pur favor"], ["Obrigada", "obrigada"], ["Quanto custa?", "cuantu cushta"], ["Onde fica a casa de banho?", "onde fica a casa de bañu"], ["A conta, por favor", "a conta, pur favor"], ["Não percebo", "naun persebu"], ["Fala espanhol?", "fala shpañol"],
      ["Preciso de ajuda", "presisu de ayuda"], ["Estou perdida", "shtou perdida"], ["Sou alérgica a…", "so alérgica a"], ["Chame um médico", "shame un médicu"],
      ["Saída", "saída"], ["Entrada", "entrada"], ["Aberto", "abertu"], ["Fechado", "feshadu"], ["Entrada proibida", "entrada pruibida"]],
  },
  Neerlandés: {
    flag: "🇳🇱", countries: ["paises bajos", "holanda"],
    pairs: [["Hallo", "jalo"], ["Goedemorgen", "judemorjen"], ["Alstublieft", "alstublift"], ["Dank u wel", "dank u vel"], ["Hoeveel kost het?", "jufeil cost jet"], ["Waar is het toilet?", "var is jet tualet"], ["De rekening, alstublieft", "de reikening, alstublift"], ["Ik begrijp het niet", "ik bejreip jet nit"], ["Spreekt u Spaans?", "spreikt u spans"],
      ["Ik heb hulp nodig", "ik jep julp nodij"], ["Ik ben verdwaald", "ik ben ferdvalt"], ["Ik ben allergisch voor…", "ik ben alerjis for"], ["Bel een dokter", "bel en dokter"],
      ["Uitgang", "autjang"], ["Ingang", "injang"], ["Open", "open"], ["Gesloten", "jesloten"], ["Verboden toegang", "ferboden tujang"]],
  },
  Checo: {
    flag: "🇨🇿", countries: ["chequia", "republica checa"],
    pairs: [["Ahoj", "ajoi"], ["Dobré ráno", "dobré rano"], ["Prosím", "prosim"], ["Děkuji", "diekuyi"], ["Kolik to stojí?", "kolik to stoyí"], ["Kde je toaleta?", "kde ye toaleta"], ["Účet, prosím", "uchet, prosim"], ["Nerozumím", "nerozumim"], ["Mluvíte španělsky?", "mluvite shpañelski"],
      ["Potřebuji pomoc", "potrshebuyi pomots"], ["Ztratila jsem se", "stratila sem se"], ["Jsem alergická na…", "sem alerguitská na"], ["Zavolejte lékaře", "zavoleite lekarshe"],
      ["Východ", "víjod"], ["Vchod", "fjod"], ["Otevřeno", "otevrsheno"], ["Zavřeno", "zavrsheno"], ["Vstup zakázán", "fstup zakazan"]],
  },
  Croata: {
    flag: "🇭🇷", countries: ["croacia"],
    pairs: [["Bok", "bok"], ["Dobro jutro", "dobro yutro"], ["Molim", "molim"], ["Hvala", "jvala"], ["Koliko košta?", "koliko koshta"], ["Gdje je WC?", "gdie ye vetsé"], ["Račun, molim", "rachun, molim"], ["Ne razumijem", "ne razumiyem"], ["Govorite li španjolski?", "govorite li shpañolski"],
      ["Trebam pomoć", "trebam pomoch"], ["Izgubila sam se", "izgubila sam se"], ["Alergična sam na…", "alerguichna sam na"], ["Zovite liječnika", "zovite liechnika"],
      ["Izlaz", "izlaz"], ["Ulaz", "ulaz"], ["Otvoreno", "otvoreno"], ["Zatvoreno", "zatvoreno"], ["Zabranjen ulaz", "zabrañen ulaz"]],
  },
  Griego: {
    flag: "🇬🇷", countries: ["grecia", "chipre"],
    pairs: [["Γεια σου", "ya su"], ["Καλημέρα", "kaliméra"], ["Παρακαλώ", "parakaló"], ["Ευχαριστώ", "efjaristó"], ["Πόσο κάνει;", "póso káni"], ["Πού είναι η τουαλέτα;", "pu íne i tualéta"], ["Τον λογαριασμό, παρακαλώ", "ton logariasmó, parakaló"], ["Δεν καταλαβαίνω", "den katalavéno"], ["Μιλάτε ισπανικά;", "miláte ispaniká"],
      ["Χρειάζομαι βοήθεια", "jriázome voízia"], ["Έχω χαθεί", "éjo jazí"], ["Είμαι αλλεργική σε…", "íme alerguikí se"], ["Καλέστε έναν γιατρό", "kaléste énan yatró"],
      ["Έξοδος", "éxodos"], ["Είσοδος", "ísodos"], ["Ανοιχτό", "anijtó"], ["Κλειστό", "klistó"], ["Απαγορεύεται η είσοδος", "apagorévete i ísodos"]],
  },
  Árabe: {
    flag: "🇲🇦", countries: ["marruecos", "egipto", "tunez", "jordania"],
    pairs: [["مرحبا", "marjaba"], ["صباح الخير", "sabaj al jair"], ["من فضلك", "min fádlak"], ["شكرا", "shukran"], ["بكم هذا؟", "bikam jada"], ["أين الحمام؟", "aina al jammam"], ["الحساب من فضلك", "al jisab min fádlak"], ["لا أفهم", "la afjam"], ["هل تتكلم الإسبانية؟", "jal tatakálam al isbaníia"],
      ["أحتاج إلى مساعدة", "ajtach ila musáada"], ["لقد ضعت", "laqad daatu"], ["عندي حساسية من…", "indi jasasíia min"], ["اتصل بطبيب", "ittásil bi tabib"],
      ["خروج", "jurúch"], ["دخول", "dujúl"], ["مفتوح", "maftúj"], ["مغلق", "múglaq"], ["ممنوع الدخول", "mamnúa ad dujúl"]],
  },
  Japonés: {
    flag: "🇯🇵", countries: ["japon"],
    pairs: [["こんにちは", "konnichiwa"], ["おはようございます", "ojayó gozaimas"], ["お願いします", "onegai shimas"], ["ありがとうございます", "arigató gozaimas"], ["いくらですか？", "ikura des ka"], ["トイレはどこですか？", "toire wa doko des ka"], ["お会計をお願いします", "okaikei o onegai shimas"], ["わかりません", "wakarimasén"], ["スペイン語を話せますか？", "supeingo o janasemas ka"],
      ["助けてください", "tasukete kudasai"], ["道に迷いました", "michi ni mayoimáshita"], ["…アレルギーがあります", "arerugui ga arimas"], ["医者を呼んでください", "isha o yonde kudasai"],
      ["出口", "deguchi"], ["入口", "iriguchi"], ["営業中", "eiguioochuu"], ["閉店", "jeiten"], ["立入禁止", "tachiiri kinshi"]],
  },
};

const plain = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();

function build(pairs: Pair[]): PhraseGroup[] {
  let index = 0;
  return PHRASES.map((group) => ({
    title: group.title,
    icon: group.icon,
    phrases: group.es.map((es) => {
      const [tr, say] = pairs[index] ?? ["", ""];
      index += 1;
      return { es, tr, say };
    }),
  }));
}

export const languages: Record<string, { flag: string; groups: PhraseGroup[] }> = Object.fromEntries(
  Object.entries(TABLE).map(([name, entry]) => [name, { flag: entry.flag, groups: build(entry.pairs) }]),
);

/** Idioma de la guía para un país («Francia» → «Francés»); `null` si se habla español o no lo tenemos. */
export function languageForCountry(country: string): string | null {
  const value = plain(country);
  if (!value) return null;
  return Object.entries(TABLE).find(([, entry]) => entry.countries.some((name) => ` ${value} `.includes(` ${name} `)))?.[0] ?? null;
}
