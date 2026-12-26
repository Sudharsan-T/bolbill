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
    dozen: 12,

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
    sawa: 1.25,
    dedh: 1.5,
    derh: 1.5,
    dhai: 2.5,
    dhaai: 2.5,
  });

  const HUNDRED_WORDS = new Set(["hundred", "nooru", "noor", "sau", "so"]);

  const UNIT_ALIASES = Object.freeze({
    kilo: "kg",
    kilos: "kg",
    killo: "kg",
    kg: "kg",
    kgs: "kg",
    kilogram: "kg",
    kilograms: "kg",
    gram: "g",
    grams: "g",
    gm: "g",
    gms: "g",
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
    piece: "piece",
    pieces: "piece",
    pc: "piece",
    pcs: "piece",
    pis: "piece",
    nos: "piece",
    item: "piece",
    items: "piece",
    dozen: "dozen",
    bottle: "bottle",
    bottles: "bottle",
    bag: "bag",
    bags: "bag",
    box: "box",
    boxes: "box",
    bundle: "bundle",
    bundles: "bundle",
  });

  const CURRENCY_WORDS = new Set([
    "rupee",
    "rupees",
    "rupaye",
    "rupay",
    "rupya",
    "rupa",
    "rupaiya",
    "rupiya",
    "rupiye",
    "roobai",
    "rubai",
    "roopai",
    "rooba",
    "rs",
    "inr",
    "₹",
  ]);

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
  ]);

  const CONNECTOR_SPLIT_RE =
    /\s*(?:[,;\n\r]+|\band\s+then\b|\band\b|\baur\b|\bplus\b|\bmatrum\b|\bapram\b|\bappuram\b)\s*/i;

  function cleanToken(raw) {
    return raw
      .toLowerCase()
      .replace(/^[^\p{L}\p{N}₹.]+|[^\p{L}\p{N}₹.]+$/gu, "")
      .replace(/\.+$/g, "");
  }

  function tokenize(segment) {
    let normalized = segment
      .replace(/₹\s*/g, " ₹ ")
      .replace(/\brs\.?\s*/gi, " rs ")
      .replace(/\binr\s*/gi, " inr ")
      .replace(/\/-\s*/g, " rupees ")
      .replace(/\b(\d+(?:\.\d+)?)\s*(kg|kgs|kilo|kilos|gm|gms|grams|gram|ml|ltr|ltrs|litres|litre|liters|liter|pkt|pkts|packet|packets|pcs|pc|pieces|piece|rs|rupees|rupaye|roobai)\b/gi, "$1 $2");

    // Collapse "half a" / "quarter of" etc.
    normalized = normalized.replace(/\b(half|quarter|aadha|adha|arai|ara|kaal)\s+(a|an|of)\b/gi, "$1");

    return normalized
      .split(/\s+/)
      .map((raw) => raw.trim())
      .filter(Boolean);
  }

  function readNumberAt(tokens, index) {
    const raw = tokens[index];
    if (!raw) return null;

    // Direct digit number
    if (/^\d+(?:\.\d+)?$/.test(raw)) {
      return { value: parseFloat(raw), length: 1, isDigit: true };
    }

    const tok = cleanToken(raw);
    if (!tok) return null;

    // "1/2", "1/4", "3/4"
    const fracMatch = raw.match(/^(\d+)\/(\d+)$/);
    if (fracMatch) {
      const num = parseFloat(fracMatch[1]);
      const den = parseFloat(fracMatch[2]);
      if (den > 0) {
        return { value: roundQty(num / den), length: 1, isDigit: true };
      }
    }

    // Handle "one hundred", "ek sau bees", "rendu nooru", "do sau pachaas"
    if (Object.prototype.hasOwnProperty.call(WORD_NUMBERS, tok)) {
      let value = WORD_NUMBERS[tok];
      let length = 1;

      const nextTok = tokens[index + 1] ? cleanToken(tokens[index + 1]) : "";
      if (nextTok && HUNDRED_WORDS.has(nextTok) && value > 0 && value < 20) {
        value = value * 100;
        length += 1;
        const afterHundred = readSmallNumberWord(tokens[index + 2]);
        if (afterHundred !== null && afterHundred > 0 && afterHundred < 100) {
          value += afterHundred;
          length += 1;
          // e.g. "ek sau bees paanch" is unlikely, but "ek sau twenty five" is possible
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

    // Standalone "hundred" / "sau" / "nooru"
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

  function readSmallNumberWord(raw) {
    if (!raw) return null;
    if (/^\d+(?:\.\d+)?$/.test(raw)) return parseFloat(raw);
    const tok = cleanToken(raw);
    if (tok && Object.prototype.hasOwnProperty.call(WORD_NUMBERS, tok)) {
      return WORD_NUMBERS[tok];
    }
    return null;
  }

  function getUnit(raw) {
    if (!raw) return null;
    const tok = cleanToken(raw);
    return UNIT_ALIASES[tok] || null;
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

  function titleCase(str) {
    return str
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  function parseSegment(segment) {
    const cleanedSegment = segment.trim();
    if (!cleanedSegment) return null;

    const tokens = tokenize(cleanedSegment);
    if (tokens.length === 0) return null;

    const used = new Array(tokens.length).fill(false);

    // 1. Find explicit currency-marked price first (highest confidence)
    let price = null;
    for (let i = 0; i < tokens.length; i++) {
      if (!isCurrency(tokens[i])) continue;

      // Pattern A: "rs 60" / "₹ 60"
      const after = readNumberAt(tokens, i + 1);
      if (after && !getUnit(tokens[i + 1 + after.length])) {
        price = after.value;
        used[i] = true;
        for (let k = 0; k < after.length; k++) used[i + 1 + k] = true;
        // Mark any stray trailing currency marker too
        if (tokens[i + 1 + after.length] && isCurrency(tokens[i + 1 + after.length])) {
          used[i + 1 + after.length] = true;
        }
        break;
      }

      // Pattern B: "60 rupees" / "60 rupaye" / "60 roobai"
      if (i > 0) {
        let start = i - 1;
        // Walk back up to 4 tokens to catch compound number words like "ek sau bees rupaye"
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
          break;
        }
      }
    }

    // 2. Find explicit quantity + unit pair (e.g. "2 kilo", "do kilo", "500 gram", "1 packet")
    let qty = null;
    let unit = null;
    for (let i = 0; i < tokens.length; i++) {
      if (used[i]) continue;
      const num = readNumberAt(tokens, i);
      if (!num) continue;
      // Ensure none of the number tokens are already used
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

    // 3. Collect remaining number spans (not yet marked used)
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

    // 4. Assign price from trailing number if not explicitly tagged with currency
    if (price === null && remainingNums.length > 0) {
      // If we have quantity + unit, the last remaining number is almost certainly the price.
      if (qty !== null) {
        const last = remainingNums.pop();
        price = last.value;
        for (let k = 0; k < last.length; k++) used[last.idx + k] = true;
      } else if (remainingNums.length >= 2) {
        // e.g. "2 soap 30" or "do anda 10"
        const first = remainingNums.shift();
        const last = remainingNums.pop();
        qty = first.value;
        unit = "piece";
        price = last.value;
        for (let k = 0; k < first.length; k++) used[first.idx + k] = true;
        for (let k = 0; k < last.length; k++) used[last.idx + k] = true;
      } else if (remainingNums.length === 1) {
        // e.g. "paal 30" -> qty 1 piece, price 30
        const only = remainingNums.pop();
        price = only.value;
        qty = 1;
        unit = "piece";
        for (let k = 0; k < only.length; k++) used[only.idx + k] = true;
      }
    }

    // 5. If price was found with currency, and we still need quantity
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
      if (!tok) continue;
      if (isCurrency(tok)) continue;
      if (FILLER_WORDS.has(tok)) continue;
      nameTokens.push(tokens[i].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""));
    }

    const itemName = titleCase(nameTokens.join(" ").trim());

    if (!itemName || price === null || Number.isNaN(price) || price < 0 || qty <= 0) {
      return null;
    }

    const cleanQty = roundQty(qty);
    const cleanPrice = roundMoney(price);

    return {
      item: itemName,
      quantity: cleanQty,
      unit: unit || "piece",
      price: cleanPrice,
      lineTotal: roundMoney(cleanQty * cleanPrice),
    };
  }

  function parseBillText(input) {
    if (!input || typeof input !== "string") {
      return { items: [], unparsed: [], total: 0 };
    }

    const rawSegments = input
      .split(CONNECTOR_SPLIT_RE)
      .map((s) => s.trim())
      .filter(Boolean);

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
    const num = Number(amount) || 0;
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

  return {
    parseBillText,
    parseSegment,
    buildReminderText,
    formatRupees,
    roundMoney,
    roundQty,
  };
});
