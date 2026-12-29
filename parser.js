(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BolbillParser = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const WORD_NUMBERS = Object.freeze({
    // English
    zero: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
    twenty: 20,
    thirty: 30,
    forty: 40,
    fourty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90,
    half: 0.5,
    quarter: 0.25,

    // Tanglish
    onnu: 1,
    onru: 1,
    oru: 1,
    or: 1,
    rendu: 2,
    irandu: 2,
    moonu: 3,
    moonru: 3,
    moondru: 3,
    naalu: 4,
    naangu: 4,
    nangu: 4,
    anju: 5,
    ainthu: 5,
    aindhu: 5,
    aaru: 6,
    aru: 6,
    ezhu: 7,
    yezhu: 7,
    elu: 7,
    ettu: 8,
    yettu: 8,
    ombadhu: 9,
    onbadhu: 9,
    onpathu: 9,
    paththu: 10,
    pathu: 10,
    pathinonnu: 11,
    pannirendu: 12,
    panirendu: 12,
    pathimoonu: 13,
    pathinaalu: 14,
    pathinanju: 15,
    pathinaaru: 16,
    pathinezhu: 17,
    pathinettu: 18,
    pathombadhu: 19,
    iruvadhu: 20,
    iruvathu: 20,
    irupadhu: 20,
    irupaththanju: 25,
    iruvathianju: 25,
    muppadhu: 30,
    muppathu: 30,
    naappadhu: 40,
    naapathu: 40,
    naarpadhu: 40,
    naalpadhu: 40,
    aimbadhu: 50,
    aimbathu: 50,
    anbadhu: 50,
    aruvadhu: 60,
    aruvathu: 60,
    ezhuvadhu: 70,
    ezhuvathu: 70,
    enbadhu: 80,
    enbathu: 80,
    thonnooru: 90,
    thonnoothu: 90,
    arai: 0.5,
    ara: 0.5,
    kaal: 0.25,
    mukkaal: 0.75,
    mukkal: 0.75,
    onnarai: 1.5,
    onnara: 1.5,
    rendarai: 2.5,
    rendara: 2.5,
    moonarai: 3.5,
    moonara: 3.5,
    naalarai: 4.5,
    anjarai: 5.5,
    patharai: 10.5,

    // Hinglish
    ek: 1,
    aik: 1,
    do: 2,
    doo: 2,
    teen: 3,
    tin: 3,
    char: 4,
    chaar: 4,
    paanch: 5,
    panch: 5,
    chhe: 6,
    che: 6,
    chhah: 6,
    chah: 6,
    saat: 7,
    sat: 7,
    aath: 8,
    ath: 8,
    nau: 9,
    now: 9,
    das: 10,
    dus: 10,
    gyarah: 11,
    barah: 12,
    terah: 13,
    chaudah: 14,
    pandrah: 15,
    solah: 16,
    satrah: 17,
    atharah: 18,
    unnis: 19,
    bees: 20,
    bis: 20,
    pachees: 25,
    pachis: 25,
    pachchis: 25,
    tees: 30,
    tis: 30,
    chalis: 40,
    chaalis: 40,
    pachaas: 50,
    pachas: 50,
    saath: 60,
    sattar: 70,
    assi: 80,
    nabbe: 90,
    aadha: 0.5,
    adha: 0.5,
    aadhi: 0.5,
    adhi: 0.5,
    paav: 0.25,
    pao: 0.25,
    paune: 0.75,
    pauna: 0.75,
    sawa: 1.25,
    dedh: 1.5,
    derh: 1.5,
    dhai: 2.5,
    dhaai: 2.5,
  });

  const HUNDRED_WORDS = new Set(["hundred", "nooru", "noor", "sau", "so"]);
  const THOUSAND_WORDS = new Set(["thousand", "hazaar", "hajar", "aayiram"]);

  const UNIT_ALIASES = Object.freeze({
    kilo: "kg",
    kilos: "kg",
    killo: "kg",
    kiloa: "kg",
    kg: "kg",
    kgs: "kg",
    kilogram: "kg",
    kilograms: "kg",
    gram: "g",
    grams: "g",
    gm: "g",
    gms: "g",
    grm: "g",
    grms: "g",
    g: "g",
    gr: "g",
    litre: "L",
    litres: "L",
    liter: "L",
    liters: "L",
    ltr: "L",
    ltrs: "L",
    lt: "L",
    l: "L",
    ml: "ml",
    mls: "ml",
    millilitre: "ml",
    millilitres: "ml",
    milliliter: "ml",
    milliliters: "ml",
    packet: "packet",
    packets: "packet",
    pkt: "packet",
    pkts: "packet",
    pack: "packet",
    packs: "packet",
    pouch: "packet",
    pouches: "packet",
    sachet: "packet",
    sachets: "packet",
    pottalam: "packet",
    thaili: "packet",
    piece: "piece",
    pieces: "piece",
    pc: "piece",
    pcs: "piece",
    pis: "piece",
    nos: "piece",
    nag: "piece",
    nags: "piece",
    unit: "piece",
    units: "piece",
    item: "piece",
    items: "piece",
    dozen: "dozen",
    doz: "dozen",
    dz: "dozen",
    darjan: "dozen",
    dajan: "dozen",
    dazan: "dozen",
    bottle: "bottle",
    bottles: "bottle",
    btl: "bottle",
    btls: "bottle",
    botal: "bottle",
    bag: "bag",
    bags: "bag",
    sack: "bag",
    bori: "bag",
    mootai: "bag",
    box: "box",
    boxes: "box",
    dabba: "box",
    dabbe: "box",
    peti: "box",
    tin: "box",
    tins: "box",
    bundle: "bundle",
    bundles: "bundle",
    kattu: "bundle",
    gaddi: "bundle",
  });

  // Normalize common kirana spellings while keeping the shop owner's own language style.
  const ITEM_NORMALIZATION = Object.freeze({
    // Staples & grains
    arshi: "Arisi",
    arici: "Arisi",
    arisi: "Arisi",
    chaval: "Chawal",
    chaawal: "Chawal",
    chawal: "Chawal",
    aata: "Atta",
    atta: "Atta",
    gothumai: "Gothumai",
    godhumai: "Gothumai",
    gehu: "Gehun",
    gehun: "Gehun",
    mayda: "Maida",
    maida: "Maida",
    ravai: "Rava",
    rava: "Rava",
    suji: "Sooji",
    sooji: "Sooji",
    semiya: "Semiya",
    sewai: "Sewai",
    aval: "Aval",
    poha: "Poha",
    besan: "Besan",
    basmati: "Basmati",

    // Pulses & dals
    parupu: "Paruppu",
    parippu: "Paruppu",
    paruppu: "Paruppu",
    ulundu: "Ulundhu",
    ulundhu: "Ulundhu",
    dal: "Dal",
    daal: "Daal",
    kadalai: "Kadalai",
    rajma: "Rajma",
    chana: "Chana",
    chole: "Chole",

    // Sugar, salt, oil, ghee
    sakkara: "Sakkarai",
    sarkarai: "Sakkarai",
    sakkarai: "Sakkarai",
    chini: "Cheeni",
    cheni: "Cheeni",
    cheeni: "Cheeni",
    vellam: "Vellam",
    gur: "Gud",
    gud: "Gud",
    upu: "Uppu",
    uppu: "Uppu",
    namakh: "Namak",
    namak: "Namak",
    ennay: "Ennai",
    enai: "Ennai",
    ennai: "Ennai",
    tail: "Tel",
    tel: "Tel",
    ney: "Nei",
    nei: "Nei",
    ghee: "Ghee",

    // Dairy & eggs
    pal: "Paal",
    paal: "Paal",
    dudh: "Doodh",
    dood: "Doodh",
    doodh: "Doodh",
    tayir: "Thayir",
    thayir: "Thayir",
    dahi: "Dahi",
    venney: "Vennai",
    vennai: "Vennai",
    makhan: "Makkhan",
    makkhan: "Makkhan",
    paneer: "Paneer",
    mutta: "Muttai",
    motta: "Muttai",
    muttai: "Muttai",
    anda: "Anda",
    ande: "Anda",

    // Beverages & snacks
    chai: "Chai",
    chaipatti: "Chaipatti",
    kaapi: "Kaapi",
    kappi: "Kaapi",
    kapi: "Kaapi",
    coffee: "Coffee",
    biscut: "Biscuit",
    biskut: "Biscuit",
    biskit: "Biscuit",
    biscuit: "Biscuit",
    biscuits: "Biscuit",
    bred: "Bread",
    bread: "Bread",
    megi: "Maggi",
    magi: "Maggi",
    maggi: "Maggi",
    muruku: "Murukku",
    murukku: "Murukku",
    namkeen: "Namkeen",
    rusk: "Rusk",
    thanni: "Thanni",
    paani: "Paani",
    pani: "Paani",

    // Vegetables & fruits
    takali: "Thakkali",
    thakali: "Thakkali",
    thakkali: "Thakkali",
    tamaatar: "Tamatar",
    tamatar: "Tamatar",
    vengyam: "Vengayam",
    venkayam: "Vengayam",
    vengayam: "Vengayam",
    pyaz: "Pyaaz",
    piyaz: "Pyaaz",
    pyaaz: "Pyaaz",
    kanda: "Kanda",
    alu: "Aloo",
    aloo: "Aloo",
    batata: "Batata",
    urulai: "Urulai",
    pundu: "Poondu",
    poondu: "Poondu",
    lahsun: "Lehsun",
    lehsun: "Lehsun",
    inji: "Inji",
    adrak: "Adrak",
    dhaniya: "Dhaniya",
    kothmir: "Kothmir",
    pudhina: "Pudhina",
    elumichai: "Elumichai",
    neembu: "Nimbu",
    nimbu: "Nimbu",
    thenga: "Thengai",
    thengai: "Thengai",
    nariyal: "Nariyal",
    kela: "Kela",
    kele: "Kela",
    vendakkai: "Vendakkai",
    bhindi: "Bhindi",
    kathirikkai: "Kathirikkai",
    baingan: "Baingan",
    gobhi: "Gobhi",
    seb: "Seb",
    santra: "Santra",

    // Spices
    manja: "Manjal",
    manjal: "Manjal",
    haldi: "Haldi",
    milaga: "Milagai",
    milagai: "Milagai",
    mirch: "Mirch",
    mirchi: "Mirchi",
    jeera: "Jeera",
    jeeragam: "Seeragam",
    seeragam: "Seeragam",
    kadugu: "Kadugu",
    sombu: "Sombu",
    saunf: "Saunf",
    vendhayam: "Vendhayam",
    methi: "Methi",
    milagu: "Milagu",
    puli: "Puli",
    imli: "Imli",
    perungayam: "Perungayam",
    hing: "Hing",
    elakkai: "Elakkai",
    elaichi: "Elaichi",
    masala: "Masala",

    // Household & personal care
    soappu: "Soappu",
    soppu: "Soappu",
    soap: "Soap",
    sabun: "Sabun",
    shampu: "Shampoo",
    shampoo: "Shampoo",
    toothpaste: "Toothpaste",
    agarbatti: "Agarbathi",
    agarbathi: "Agarbathi",
    oodubathi: "Oodubathi",
    karpooram: "Karpooram",
    theepetti: "Theepetti",
    maachis: "Maachis",
    machis: "Maachis",
    mombatti: "Mombatti",
    detergent: "Detergent",
  });

  const PHRASE_NORMALIZATION = Object.freeze({
    "toor dal": "Toor Dal",
    "tur dal": "Toor Dal",
    "arhar dal": "Arhar Dal",
    "moong dal": "Moong Dal",
    "mung dal": "Moong Dal",
    "urad dal": "Urad Dal",
    "chana dal": "Chana Dal",
    "masoor dal": "Masoor Dal",
    "thuvaram paruppu": "Thuvaram Paruppu",
    "paasi paruppu": "Paasi Paruppu",
    "kadalai maavu": "Kadalai Maavu",
    "kadalai ennai": "Kadalai Ennai",
    "thengai ennai": "Thengai Ennai",
    "nalla ennai": "Nalla Ennai",
    "sarson tel": "Sarson Tel",
    "kali mirch": "Kali Mirch",
    "hari mirch": "Hari Mirch",
    "pachai milagai": "Pachai Milagai",
    "chai patti": "Chai Patti",
    "tea thool": "Tea Thool",
    "kal uppu": "Kal Uppu",
    "kala namak": "Kala Namak",
    "match box": "Matchbox",
    "washing powder": "Washing Powder",
    "garam masala": "Garam Masala",
    "sambar powder": "Sambar Powder",
    "rasam powder": "Rasam Powder",
    "idli arisi": "Idli Arisi",
    "ponni arisi": "Ponni Arisi",
    "basmati rice": "Basmati Rice",
    "green chilli": "Green Chilli",
    "red chilli": "Red Chilli",
    "coconut oil": "Coconut Oil",
    "mustard oil": "Mustard Oil",
    "sunflower oil": "Sunflower Oil",
    "groundnut oil": "Groundnut Oil",
  });

  const CURRENCY_WORDS = new Set([
    "rupee",
    "rupees",
    "rupaye",
    "rupay",
    "rupya",
    "rupa",
    "rupaiya",
    "rupaiye",
    "rupai",
    "rupaai",
    "rupiya",
    "rupiye",
    "roobai",
    "rubai",
    "roopai",
    "roopay",
    "rooba",
    "rs",
    "inr",
    "₹",
  ]);

  const RATE_PREFIX_WORDS = new Set(["@", "rate", "price", "each"]);
  const RATE_SUFFIX_WORDS = new Set(["each", "per"]);

  const FILLER_WORDS = new Set([
    "of",
    "for",
    "at",
    "each",
    "per",
    "rate",
    "price",
    "cost",
    "ka",
    "ki",
    "ke",
    "la",
    "ku",
    "and",
    "aur",
    "also",
    "plus",
    "then",
    "please",
    "give",
    "me",
    "need",
    "want",
    "chahiye",
    "venum",
    "kudu",
    "podu",
    "dedo",
    "bhai",
    "anna",
    "akka",
    "ji",
    "only",
    "just",
    "total",
    "wala",
    "wali",
    "wale",
    "x",
  ]);

  const CONNECTOR_SPLIT_RE =
    /\s*(?:[,;\n\r+]+|\band\s+then\b|\band\b|\baur\b|\bplus\b|\bmatrum\b|\bapram\b|\bappuram\b)\s*|(?<=\/-)\s+(?!(?:only|each|per|rs|inr|rupees?|rupaye|rupaiye|roobai|rubai)\b)(?=\S)/i;

  const STUCK_UNIT_RE =
    /(?<![\d./])(\d+(?:[./]\d+)?)\s*(kilograms|kilogram|kilos|kilo|kgs|kg|grams|gram|grms|grm|gms|gm|gr|g|millilitres|millilitre|milliliters|milliliter|mls|ml|litres|litre|liters|liter|ltrs|ltr|lt|l|packets|packet|pkts|pkt|packs|pack|pouches|pouch|sachets|sachet|pieces|piece|pcs|pc|pis|nos|dozens|dozen|darjan|dazan|dajan|doz|dz|bottles|bottle|btls|btl|botal|bags|bag|boxes|box|bundles|bundle|tins|tin|rupees|rupee|rupaye|roobai|rubai|rs)\b/gi;

  function cleanToken(raw) {
    if (!raw) return "";
    if (raw === "@") return "@";
    if (raw === "₹") return "₹";
    return raw
      .toLowerCase()
      .replace(/^[^\p{L}\p{N}₹@.]+|[^\p{L}\p{N}₹@.]+$/gu, "")
      .replace(/\.+$/g, "");
  }

  function tokenize(segment) {
    let normalized = segment
      .replace(/^\s*(?:\d+[.)]\s+|[-•*]\s+)/, "")
      .replace(/(\d+)\s+(\d+)\/(\d+)/g, (_, whole, num, den) => {
        const w = parseFloat(whole);
        const n = parseFloat(num);
        const d = parseFloat(den);
        if (d > 0 && n > 0 && n < d) {
          return String(roundQty(w + n / d));
        }
        return `${whole} ${num}/${den}`;
      })
      .replace(/(\d+(?:\.\d+)?)\s*[*×]\s*(\d+(?:\.\d+)?)/g, "$1 $2")
      .replace(/(?<![\p{L}\d])(\d+(?:\.\d+)?)\s*[xX]\s*(\d+(?:\.\d+)?)(?![\p{L}\d])/gu, "$1 $2")
      .replace(/₹\s*/g, " ₹ ")
      .replace(/@\s*/g, " @ ")
      .replace(/\brs\.?\s*/gi, " rs ")
      .replace(/\binr\s*/gi, " inr ")
      .replace(/\/-\s*/g, " rupees ")
      .replace(STUCK_UNIT_RE, "$1 $2");

    // Collapse "half a" / "quarter of" etc.
    normalized = normalized.replace(
      /\b(half|quarter|aadha|adha|arai|ara|kaal)\s+(a|an|of)\b/gi,
      "$1"
    );

    return normalized
      .split(/\s+/)
      .map((raw) => raw.trim())
      .filter(Boolean);
  }

  function readSmallNumberWord(raw) {
    if (!raw) return null;
    if (/^\d+(?:\.\d+)?$/.test(raw)) return parseFloat(raw);
    const tok = cleanToken(raw);
    if (tok && Object.prototype.hasOwnProperty.call(WORD_NUMBERS, tok)) {
      return WORD_NUMBERS[tok];
    }
    return null;
  }

  function readNumberAt(tokens, index) {
    const raw = tokens[index];
    if (!raw) return null;

    if (/^\d+(?:\.\d+)?$/.test(raw)) {
      return { value: parseFloat(raw), length: 1, isDigit: true };
    }

    const fracMatch = raw.match(/^(\d+)\/(\d+)$/);
    if (fracMatch) {
      const num = parseFloat(fracMatch[1]);
      const den = parseFloat(fracMatch[2]);
      if (den > 0) {
        return { value: roundQty(num / den), length: 1, isDigit: true };
      }
    }

    const tok = cleanToken(raw);
    if (!tok) return null;

    // Handle Hinglish "saade teen" (3.5), "saade char" (4.5), etc.
    if (tok === "saade" || tok === "sade") {
      const nextVal = readSmallNumberWord(tokens[index + 1]);
      if (nextVal !== null && nextVal >= 1 && nextVal < 100 && Number.isInteger(nextVal)) {
        return { value: nextVal + 0.5, length: 2, isDigit: false };
      }
      return null;
    }

    // Handle "one hundred", "ek sau bees", "rendu nooru", "do hazaar"
    if (Object.prototype.hasOwnProperty.call(WORD_NUMBERS, tok)) {
      let value = WORD_NUMBERS[tok];
      let length = 1;

      const nextTok = tokens[index + 1] ? cleanToken(tokens[index + 1]) : "";
      if (nextTok && THOUSAND_WORDS.has(nextTok) && value > 0 && value < 100) {
        value = value * 1000;
        length += 1;
        const afterThousand = readNumberAt(tokens, index + 2);
        if (afterThousand && afterThousand.value > 0 && afterThousand.value < 1000) {
          value += afterThousand.value;
          length += afterThousand.length;
        }
      } else if (nextTok && HUNDRED_WORDS.has(nextTok) && value > 0 && value < 20) {
        value = value * 100;
        length += 1;
        const afterHundred = readSmallNumberWord(tokens[index + 2]);
        if (afterHundred !== null && afterHundred > 0 && afterHundred < 100) {
          value += afterHundred;
          length += 1;
          const afterTens = readSmallNumberWord(tokens[index + 3]);
          if (
            afterHundred >= 20 &&
            afterHundred % 10 === 0 &&
            afterTens !== null &&
            afterTens > 0 &&
            afterTens < 10
          ) {
            value += afterTens;
            length += 1;
          }
        }
      } else if (value >= 20 && value < 100 && value % 10 === 0) {
        const ones = readSmallNumberWord(tokens[index + 1]);
        if (ones !== null && ones > 0 && ones < 10) {
          value += ones;
          length += 1;
        }
      } else if (value === 1 && nextTok === "half") {
        value = 1.5;
        length += 1;
      }

      return { value, length, isDigit: false };
    }

    if (HUNDRED_WORDS.has(tok)) {
      let value = 100;
      let length = 1;
      const afterHundred = readSmallNumberWord(tokens[index + 1]);
      if (afterHundred !== null && afterHundred > 0 && afterHundred < 100) {
        value += afterHundred;
        length += 1;
      }
      return { value, length, isDigit: false };
    }

    return null;
  }

  const MAX_INPUT_LENGTH = 5000;
  const MAX_SEGMENTS = 100;

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function getUnit(raw) {
    if (!raw) return null;
    const tok = cleanToken(raw);
    return tok && hasOwn(UNIT_ALIASES, tok) ? UNIT_ALIASES[tok] : null;
  }

  function isCurrency(raw) {
    if (!raw) return false;
    if (raw === "₹") return true;
    const tok = cleanToken(raw);
    return CURRENCY_WORDS.has(tok);
  }

  function roundQty(value) {
    return Math.round(value * 1000) / 1000;
  }

  function roundMoney(value) {
    return Math.round(value * 100) / 100;
  }

  function computeLineTotal(quantity, unit, price) {
    const qty = Number(quantity);
    const rate = Number(price);
    const safeQty = Number.isFinite(qty) && qty > 0 ? qty : 0;
    const safeRate = Number.isFinite(rate) && rate > 0 ? rate : 0;
    if (unit === "g" || unit === "ml") {
      return roundMoney((safeQty / 1000) * safeRate);
    }
    return roundMoney(safeQty * safeRate);
  }

  function getRateLabel(unit) {
    if (unit === "kg" || unit === "g") return "Rate (₹/kg)";
    if (unit === "L" || unit === "ml") return "Rate (₹/L)";
    if (unit === "dozen") return "Rate (₹/doz)";
    if (unit === "packet") return "Rate (₹/pkt)";
    return "Rate (₹)";
  }

  function titleCase(str) {
    return str
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  function normalizeItemName(nameTokens) {
    const cleaned = nameTokens
      .map((t) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
      .filter(Boolean);
    if (cleaned.length === 0) return "";

    const out = [];
    for (let i = 0; i < cleaned.length; i++) {
      if (i + 1 < cleaned.length) {
        const pair = `${cleaned[i].toLowerCase()} ${cleaned[i + 1].toLowerCase()}`;
        if (Object.prototype.hasOwnProperty.call(PHRASE_NORMALIZATION, pair)) {
          out.push(PHRASE_NORMALIZATION[pair]);
          i += 1;
          continue;
        }
      }
      const lower = cleaned[i].toLowerCase();
      if (Object.prototype.hasOwnProperty.call(ITEM_NORMALIZATION, lower)) {
        out.push(ITEM_NORMALIZATION[lower]);
      } else {
        out.push(titleCase(cleaned[i]));
      }
    }
    return out.join(" ").trim();
  }

  function parseSegment(segment) {
    const cleanedSegment = segment.trim();
    if (!cleanedSegment) return null;

    const tokens = tokenize(cleanedSegment);
    if (tokens.length === 0) return null;

    const used = new Array(tokens.length).fill(false);

    // 1. Find highest-confidence explicit rate/price markers first
    let price = null;

    // 1a. "@" marker ("@40", "@ 40", "@40 rs")
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] !== "@") continue;
      const after = readNumberAt(tokens, i + 1);
      if (after) {
        price = after.value;
        used[i] = true;
        for (let k = 0; k < after.length; k++) used[i + 1 + k] = true;
        if (tokens[i + 1 + after.length] && isCurrency(tokens[i + 1 + after.length])) {
          used[i + 1 + after.length] = true;
        }
        break;
      }
    }

    // 1b. Currency words ("rs 60", "₹ 60", "60 rupees", "60 rs", "60 rupaye", "60 roobai")
    if (price === null) {
      for (let i = 0; i < tokens.length; i++) {
        if (!isCurrency(tokens[i])) continue;

        const after = readNumberAt(tokens, i + 1);
        if (after && !getUnit(tokens[i + 1 + after.length])) {
          price = after.value;
          used[i] = true;
          for (let k = 0; k < after.length; k++) used[i + 1 + k] = true;
          if (tokens[i + 1 + after.length] && isCurrency(tokens[i + 1 + after.length])) {
            used[i + 1 + after.length] = true;
          }
          const trailIdx = i + 1 + after.length;
          const trailTok = tokens[trailIdx] ? cleanToken(tokens[trailIdx]) : "";
          if (trailTok === "per" && trailIdx + 1 < tokens.length && getUnit(tokens[trailIdx + 1])) {
            used[trailIdx] = true;
            used[trailIdx + 1] = true;
          } else if (trailTok === "each") {
            used[trailIdx] = true;
          }
          break;
        }

        if (i > 0) {
          let best = null;
          for (let back = 1; back <= Math.min(4, i); back++) {
            const idx = i - back;
            const candidate = readNumberAt(tokens, idx);
            if (candidate && idx + candidate.length === i) {
              best = { idx, candidate };
            }
          }
          if (best) {
            price = best.candidate.value;
            used[i] = true;
            for (let k = 0; k < best.candidate.length; k++) {
              used[best.idx + k] = true;
            }
            const nextAfterCurrency = tokens[i + 1] ? cleanToken(tokens[i + 1]) : "";
            if (nextAfterCurrency === "per" && i + 2 < tokens.length && getUnit(tokens[i + 2])) {
              used[i + 1] = true;
              used[i + 2] = true;
            } else if (nextAfterCurrency === "each") {
              used[i + 1] = true;
            }
            break;
          }
        }
      }
    }

    // 1c. Rate keywords ("40 each", "each 40", "rate 40", "40 per kg", "per kg 40")
    if (price === null) {
      for (let i = 0; i < tokens.length; i++) {
        const tok = cleanToken(tokens[i]);
        if (!RATE_PREFIX_WORDS.has(tok) && !RATE_SUFFIX_WORDS.has(tok)) continue;

        // "40 each" / "40 per kg"
        if (RATE_SUFFIX_WORDS.has(tok) && i > 0) {
          let best = null;
          for (let back = 1; back <= Math.min(4, i); back++) {
            const idx = i - back;
            const candidate = readNumberAt(tokens, idx);
            if (candidate && idx + candidate.length === i && !used[idx]) {
              best = { idx, candidate };
            }
          }
          if (best) {
            price = best.candidate.value;
            used[i] = true;
            for (let k = 0; k < best.candidate.length; k++) {
              used[best.idx + k] = true;
            }
            if (tok === "per" && i + 1 < tokens.length && getUnit(tokens[i + 1])) {
              used[i + 1] = true;
            }
            break;
          }
        }

        // "each 40" / "rate 40" / "price 40"
        if (RATE_PREFIX_WORDS.has(tok)) {
          const after = readNumberAt(tokens, i + 1);
          if (after && !used[i + 1]) {
            price = after.value;
            used[i] = true;
            for (let k = 0; k < after.length; k++) used[i + 1 + k] = true;
            break;
          }
        }
      }
    }

    // 2. Find explicit quantity + unit pair (e.g. "2 kilo", "do kilo", "500 gram", "a dozen")
    let qty = null;
    let unit = null;
    for (let i = 0; i < tokens.length; i++) {
      if (used[i]) continue;

      const tok = cleanToken(tokens[i]);
      if ((tok === "a" || tok === "an") && i + 1 < tokens.length && !used[i + 1]) {
        const nextUnit = getUnit(tokens[i + 1]);
        if (nextUnit) {
          qty = 1;
          unit = nextUnit;
          used[i] = true;
          used[i + 1] = true;
          break;
        }
      }

      const num = readNumberAt(tokens, i);
      if (!num) continue;
      let overlaps = false;
      for (let k = 0; k < num.length; k++) {
        if (used[i + k]) overlaps = true;
      }
      if (overlaps) continue;

      const unitIdx = i + num.length;
      if (unitIdx < tokens.length && !used[unitIdx]) {
        const matchedUnit = getUnit(tokens[unitIdx]);
        if (matchedUnit) {
          qty = num.value;
          unit = matchedUnit;
          for (let k = 0; k < num.length; k++) used[i + k] = true;
          used[unitIdx] = true;
          break;
        }
      }
    }

    // 2b. Standalone "dozen" / "darjan" / "dazan" with no explicit number -> 1 dozen
    if (qty === null) {
      for (let i = 0; i < tokens.length; i++) {
        if (used[i]) continue;
        if (getUnit(tokens[i]) === "dozen") {
          qty = 1;
          unit = "dozen";
          used[i] = true;
          break;
        }
      }
    }

    // 3. Collect remaining number spans
    const remainingNums = [];
    for (let i = 0; i < tokens.length; i++) {
      if (used[i]) continue;
      const num = readNumberAt(tokens, i);
      if (!num) continue;
      let overlaps = false;
      for (let k = 0; k < num.length; k++) {
        if (used[i + k]) overlaps = true;
      }
      if (overlaps) continue;

      remainingNums.push({ idx: i, value: num.value, length: num.length });
      i += num.length - 1;
    }

    // 4. Assign price from trailing number if not explicitly tagged
    if (price === null && remainingNums.length > 0) {
      if (qty !== null) {
        const last = remainingNums.pop();
        price = last.value;
        for (let k = 0; k < last.length; k++) used[last.idx + k] = true;
      } else if (remainingNums.length >= 2) {
        const first = remainingNums.shift();
        const last = remainingNums.pop();
        qty = first.value;
        unit = "piece";
        price = last.value;
        for (let k = 0; k < first.length; k++) used[first.idx + k] = true;
        for (let k = 0; k < last.length; k++) used[last.idx + k] = true;
      } else if (remainingNums.length === 1) {
        const only = remainingNums.pop();
        price = only.value;
        qty = 1;
        unit = "piece";
        for (let k = 0; k < only.length; k++) used[only.idx + k] = true;
      }
    }

    // 5. If price was found with a marker and we still need quantity
    if (qty === null) {
      if (remainingNums.length > 0) {
        const first = remainingNums.shift();
        qty = first.value;
        unit = unit || "piece";
        for (let k = 0; k < first.length; k++) used[first.idx + k] = true;
      } else {
        qty = 1;
        unit = unit || "piece";
      }
    }

    // 6. Gather leftover words as item name
    const nameTokens = [];
    for (let i = 0; i < tokens.length; i++) {
      if (used[i]) continue;
      const tok = cleanToken(tokens[i]);
      if (!tok || tok === "@") continue;
      if (isCurrency(tok)) continue;
      if (FILLER_WORDS.has(tok)) continue;
      nameTokens.push(tokens[i]);
    }

    const itemName = normalizeItemName(nameTokens);

    if (!itemName || price === null || Number.isNaN(price) || price < 0 || qty <= 0) {
      return null;
    }

    const cleanQty = roundQty(qty);
    const cleanPrice = roundMoney(price);
    const cleanUnit = unit || "piece";

    return {
      item: itemName,
      quantity: cleanQty,
      unit: cleanUnit,
      price: cleanPrice,
      lineTotal: computeLineTotal(cleanQty, cleanUnit, cleanPrice),
    };
  }

  function stripGroupingCommas(text) {
    // Single-pass removal of digit-grouping commas inside numbers (e.g. ₹1,200 or 1,20,000)
    // without eating item separators like "60, 100g" or "60,100g", and without O(N^2) loops.
    return text.replace(
      /\d+(?:,\d{2,3})+(?!\d|\p{L})/gu,
      (match) => match.replace(/,/g, "")
    );
  }

  function parseBillText(input) {
    if (!input || typeof input !== "string") {
      return { items: [], unparsed: [], total: 0 };
    }

    const boundedInput =
      input.length > MAX_INPUT_LENGTH ? input.slice(0, MAX_INPUT_LENGTH) : input;
    const normalizedInput = stripGroupingCommas(boundedInput);

    const rawSegments = normalizedInput
      .split(CONNECTOR_SPLIT_RE)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, MAX_SEGMENTS);

    const items = [];
    const unparsed = [];

    for (const seg of rawSegments) {
      const parsed = parseSegment(seg);
      if (parsed) {
        items.push(parsed);
      } else {
        unparsed.push(seg);
      }
    }

    const total = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
    return { items, unparsed, total };
  }

  function formatRupees(amount) {
    const raw = Number(amount);
    const num = Number.isFinite(raw) ? raw : 0;
    const isWhole = Math.abs(num - Math.round(num)) < 0.005;
    return num.toLocaleString("en-IN", {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function buildReminderText(customerName, amount, lang) {
    const name = (customerName || "").trim() || "Customer";
    const rupees = formatRupees(amount);

    if (lang === "hinglish") {
      return `Namaste ${name} ji, dukaan par aapka ₹${rupees} baaki hai. Jab suvidha ho bhej dijiyega. Bahut dhanyavaad!`;
    }

    return `Vanakkam ${name}, kadaiyil unga pending bill ₹${rupees} irukku. Vasadhiyaaga irukkumbodhu anuppidunga. Romba nandri!`;
  }

  const PARSE_MODE_LABELS = Object.freeze({
    local: "Local parser (default, offline)",
    live: "Live LLM (BYO key)",
  });
  const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
  const DEFAULT_LLM_MODEL = "gpt-4o-mini";
  const ALLOWED_LLM_UNITS = new Set([
    "kg",
    "g",
    "L",
    "ml",
    "packet",
    "piece",
    "dozen",
    "bottle",
    "bag",
    "box",
    "bundle",
  ]);

  function normalizeLlmBillResult(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.items)) {
      return null;
    }

    const items = [];
    for (const entry of raw.items.slice(0, MAX_SEGMENTS)) {
      if (!entry || typeof entry !== "object") continue;
      const itemName = String(entry.item || "").trim().slice(0, 120);
      const qtyNum = Number(entry.quantity);
      const priceNum = Number(entry.price);
      if (!itemName || !Number.isFinite(qtyNum) || qtyNum <= 0) continue;
      if (!Number.isFinite(priceNum) || priceNum < 0) continue;

      const rawUnit = String(entry.unit || "piece").trim();
      const unit = ALLOWED_LLM_UNITS.has(rawUnit)
        ? rawUnit
        : getUnit(rawUnit) || "piece";
      const quantity = roundQty(Math.min(qtyNum, 100000));
      const price = roundMoney(Math.min(priceNum, 1000000000));
      const lineTotal = computeLineTotal(quantity, unit, price);
      items.push({ item: itemName, quantity, unit, price, lineTotal });
    }

    const unparsed = Array.isArray(raw.unparsed)
      ? raw.unparsed
          .map((s) => String(s || "").trim())
          .filter(Boolean)
          .slice(0, MAX_SEGMENTS)
      : [];

    const total = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
    return { items, unparsed, total };
  }

  async function parseBillWithMode(input, options) {
    const opts = options || {};
    const requestedMode = opts.mode === "live" ? "live" : "local";
    const apiKey = typeof opts.apiKey === "string" ? opts.apiKey.trim() : "";
    const fetchFn =
      typeof opts.fetchFn === "function"
        ? opts.fetchFn
        : typeof fetch === "function"
        ? fetch
        : null;
    const model =
      typeof opts.model === "string" && opts.model.trim()
        ? opts.model.trim()
        : DEFAULT_LLM_MODEL;

    const now = () =>
      typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now();

    const runLocalFallback = (fallbackReason) => {
      const t0 = now();
      const result = parseBillText(input);
      const latencyMs = Math.max(0.1, now() - t0);
      return {
        result,
        modeUsed: "local",
        provider: PARSE_MODE_LABELS.local,
        engine: "BolbillParser v1.0",
        latencyMs,
        fallbackReason: fallbackReason || null,
      };
    };

    if (requestedMode !== "live") {
      return runLocalFallback(null);
    }

    if (!apiKey) {
      return runLocalFallback(
        "No API key provided — fell back to local parser (offline)."
      );
    }

    if (!fetchFn) {
      return runLocalFallback(
        "Network fetch unavailable — fell back to local parser (offline)."
      );
    }

    const boundedInput =
      typeof input === "string" && input.length > MAX_INPUT_LENGTH
        ? input.slice(0, MAX_INPUT_LENGTH)
        : String(input || "");

    const t0 = now();
    try {
      const response = await fetchFn(OPENAI_CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                'Parse Tanglish/Hinglish/English shop orders into strict JSON: {"items":[{"item":string,"quantity":number,"unit":"kg"|"g"|"L"|"ml"|"packet"|"piece"|"dozen"|"bottle"|"bag"|"box"|"bundle","price":number}],"unparsed":string[]}. For g/ml, price is rate per kg/L. Put unreadable fragments in unparsed.',
            },
            {
              role: "user",
              content: boundedInput,
            },
          ],
        }),
      });

      if (!response || !response.ok) {
        const statusCode = response && response.status ? `HTTP ${response.status}` : "request failed";
        return runLocalFallback(
          `Live LLM error (${statusCode}) — fell back to local parser (offline).`
        );
      }

      const payload = await response.json();
      const content =
        payload &&
        Array.isArray(payload.choices) &&
        payload.choices[0] &&
        payload.choices[0].message
          ? payload.choices[0].message.content
          : "";
      const parsedJson =
        typeof content === "string" ? JSON.parse(content) : null;
      const normalized = normalizeLlmBillResult(parsedJson);
      if (!normalized) {
        return runLocalFallback(
          "Live LLM returned invalid format — fell back to local parser (offline)."
        );
      }

      return {
        result: normalized,
        modeUsed: "live",
        provider: "OpenAI · BYO key",
        engine: `${model} (live)`,
        latencyMs: Math.max(0.1, now() - t0),
        fallbackReason: null,
      };
    } catch {
      return runLocalFallback(
        "Live LLM unavailable — fell back to local parser (offline)."
      );
    }
  }

  return {
    PARSE_MODE_LABELS,
    normalizeLlmBillResult,
    parseBillWithMode,
    parseBillText,
    parseSegment,
    computeLineTotal,
    getRateLabel,
    buildReminderText,
    formatRupees,
    roundMoney,
    roundQty,
  };
});
