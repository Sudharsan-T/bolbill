const test = require("node:test");
const assert = require("node:assert/strict");
const {
  PARSE_MODE_LABELS,
  normalizeLlmBillResult,
  parseBillWithMode,
  parseBillText,
  computeLineTotal,
  getRateLabel,
  buildReminderText,
  formatRupees,
} = require("../parser.js");

test("parses Tanglish digit example accurately", () => {
  const result = parseBillText("2 kilo arisi 60 rupees, 1 litre paal 30");
  assert.equal(result.unparsed.length, 0);
  assert.equal(result.items.length, 2);
  assert.deepEqual(result.items[0], {
    item: "Arisi",
    quantity: 2,
    unit: "kg",
    price: 60,
    lineTotal: 120,
  });
  assert.deepEqual(result.items[1], {
    item: "Paal",
    quantity: 1,
    unit: "L",
    price: 30,
    lineTotal: 30,
  });
  assert.equal(result.total, 150);
});

test("parses Hinglish word example accurately", () => {
  const result = parseBillText("do kilo chawal 60 rupaye, ek litre doodh 30");
  assert.equal(result.unparsed.length, 0);
  assert.equal(result.items.length, 2);
  assert.deepEqual(result.items[0], {
    item: "Chawal",
    quantity: 2,
    unit: "kg",
    price: 60,
    lineTotal: 120,
  });
  assert.deepEqual(result.items[1], {
    item: "Doodh",
    quantity: 1,
    unit: "L",
    price: 30,
    lineTotal: 30,
  });
  assert.equal(result.total, 150);
});

test("supports Tanglish number words and fractions", () => {
  const result = parseBillText(
    "rendu kilo sakkarai 45 roobai, arai kilo paruppu 120, onnarai kilo thakkali 40"
  );
  assert.equal(result.items.length, 3);
  assert.deepEqual(result.items[0], {
    item: "Sakkarai",
    quantity: 2,
    unit: "kg",
    price: 45,
    lineTotal: 90,
  });
  assert.deepEqual(result.items[1], {
    item: "Paruppu",
    quantity: 0.5,
    unit: "kg",
    price: 120,
    lineTotal: 60,
  });
  assert.deepEqual(result.items[2], {
    item: "Thakkali",
    quantity: 1.5,
    unit: "kg",
    price: 40,
    lineTotal: 60,
  });
  assert.equal(result.total, 210);
});

test("supports Hinglish number words, dedh, dhai, saade, paune, and saat vs saath", () => {
  const result = parseBillText(
    "dedh kilo cheeni 40 rupaye, dhai litre tel 100, saat packet biscuit saath, saade teen kilo aloo 30, paune kilo pyaaz 60"
  );
  assert.equal(result.items.length, 5);
  assert.equal(result.items[0].quantity, 1.5);
  assert.equal(result.items[0].unit, "kg");
  assert.equal(result.items[0].price, 40);
  assert.equal(result.items[0].lineTotal, 60);

  assert.equal(result.items[1].quantity, 2.5);
  assert.equal(result.items[1].unit, "L");
  assert.equal(result.items[1].price, 100);
  assert.equal(result.items[1].lineTotal, 250);

  assert.equal(result.items[2].quantity, 7);
  assert.equal(result.items[2].unit, "packet");
  assert.equal(result.items[2].price, 60);
  assert.equal(result.items[2].lineTotal, 420);

  assert.equal(result.items[3].quantity, 3.5);
  assert.equal(result.items[3].price, 30);
  assert.equal(result.items[3].lineTotal, 105);

  assert.equal(result.items[4].quantity, 0.75);
  assert.equal(result.items[4].price, 60);
  assert.equal(result.items[4].lineTotal, 45);
  assert.equal(result.total, 880);
});

test("supports gram and ml using per kg and per litre math", () => {
  const result = parseBillText("250 gram tea rs 80, 500 ml oil ₹75, 3 piece soap 25/-");
  assert.equal(result.items.length, 3);
  assert.equal(result.items[0].unit, "g");
  assert.equal(result.items[0].price, 80);
  assert.equal(result.items[0].lineTotal, 20);

  assert.equal(result.items[1].unit, "ml");
  assert.equal(result.items[1].price, 75);
  assert.equal(result.items[1].lineTotal, 37.5);

  assert.equal(result.items[2].unit, "piece");
  assert.equal(result.items[2].price, 25);
  assert.equal(result.items[2].lineTotal, 75);
  assert.equal(result.total, 132.5);

  assert.equal(computeLineTotal(500, "g", 120), 60);
  assert.equal(computeLineTotal(250, "ml", 160), 40);
  assert.equal(getRateLabel("g"), "Rate (₹/kg)");
  assert.equal(getRateLabel("ml"), "Rate (₹/L)");
});

test("supports @ rate, each, per kg, dozen, and stuck units", () => {
  const result = parseBillText(
    "2kg arisi @60, soap 40 each 3 piece, 1 dozen muttai 72, dozen kela 60, 500g cheeni 44, sugar 50 per kg 2 kg, 2pkt megi 14 each"
  );
  assert.equal(result.unparsed.length, 0);
  assert.equal(result.items.length, 7);

  assert.deepEqual(result.items[0], {
    item: "Arisi",
    quantity: 2,
    unit: "kg",
    price: 60,
    lineTotal: 120,
  });
  assert.deepEqual(result.items[1], {
    item: "Soap",
    quantity: 3,
    unit: "piece",
    price: 40,
    lineTotal: 120,
  });
  assert.deepEqual(result.items[2], {
    item: "Muttai",
    quantity: 1,
    unit: "dozen",
    price: 72,
    lineTotal: 72,
  });
  assert.deepEqual(result.items[3], {
    item: "Kela",
    quantity: 1,
    unit: "dozen",
    price: 60,
    lineTotal: 60,
  });
  assert.deepEqual(result.items[4], {
    item: "Cheeni",
    quantity: 500,
    unit: "g",
    price: 44,
    lineTotal: 22,
  });
  assert.deepEqual(result.items[5], {
    item: "Sugar",
    quantity: 2,
    unit: "kg",
    price: 50,
    lineTotal: 100,
  });
  assert.deepEqual(result.items[6], {
    item: "Maggi",
    quantity: 2,
    unit: "packet",
    price: 14,
    lineTotal: 28,
  });
  assert.equal(result.total, 522);
});

test("normalizes common kirana spellings across English, Tanglish, and Hinglish", () => {
  const result = parseBillText(
    "2 kg arshi 60, 1 kg parupu 120, 2 pkt biscut @10, 500g chaval 70, 1 btl coconut oil 180, 1 pkt toor dal 130, 1 pkt aata 55"
  );
  assert.equal(result.unparsed.length, 0);
  assert.deepEqual(
    result.items.map((i) => i.item),
    ["Arisi", "Paruppu", "Biscuit", "Chawal", "Coconut Oil", "Toor Dal", "Atta"]
  );
  assert.equal(result.items[4].unit, "bottle");
  assert.equal(result.total, 660);
});

test("supports a kilo, decimal stuck units, and spaced @ rates", () => {
  const result = parseBillText(
    "a kilo rice 60, 1.5L milk 54, 2 kg sugar @ 40, 500ml oil rs 160, 2 kg dal 110 rupees each"
  );
  assert.equal(result.unparsed.length, 0);
  assert.equal(result.items.length, 5);
  assert.deepEqual(result.items[0], {
    item: "Rice",
    quantity: 1,
    unit: "kg",
    price: 60,
    lineTotal: 60,
  });
  assert.equal(result.items[1].quantity, 1.5);
  assert.equal(result.items[1].unit, "L");
  assert.equal(result.items[1].lineTotal, 81);
  assert.equal(result.items[2].price, 40);
  assert.equal(result.items[2].lineTotal, 80);
  assert.equal(result.items[3].quantity, 500);
  assert.equal(result.items[3].unit, "ml");
  assert.equal(result.items[3].lineTotal, 80);
  assert.equal(result.items[4].price, 110);
  assert.equal(result.items[4].lineTotal, 220);
  assert.equal(result.total, 521);
});

test("handles zero-noise edge cases cleanly", () => {
  const result = parseBillText("40 rupees only, 2 kg, paal 32");
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].item, "Paal");
  assert.equal(result.items[0].price, 32);
  assert.equal(result.unparsed.length, 2);
});

test("supports item before quantity, connector words, fractions, and bullets", () => {
  const result = parseBillText("1) arisi 2 kilo 60 aur paal 1 litre 30\n- 1/2 kg sugar 44");
  assert.equal(result.items.length, 3);
  assert.equal(result.items[0].item, "Arisi");
  assert.equal(result.items[0].quantity, 2);
  assert.equal(result.items[0].price, 60);
  assert.equal(result.items[1].item, "Paal");
  assert.equal(result.items[1].quantity, 1);
  assert.equal(result.items[1].price, 30);
  assert.equal(result.items[2].item, "Sugar");
  assert.equal(result.items[2].quantity, 0.5);
  assert.equal(result.items[2].price, 44);
  assert.equal(result.items[2].lineTotal, 22);
  assert.equal(result.total, 172);
});

test("supports rates in words and darjan alias", () => {
  const result = parseBillText("1 darjan anda seventy, 2 packet chai patti ek sau bees rupaye");
  assert.equal(result.unparsed.length, 0);
  assert.equal(result.items[0].unit, "dozen");
  assert.equal(result.items[0].price, 70);
  assert.equal(result.items[0].lineTotal, 70);
  assert.equal(result.items[1].item, "Chai Patti");
  assert.equal(result.items[1].price, 120);
  assert.equal(result.items[1].lineTotal, 240);
  assert.equal(result.total, 310);
});

test("handles empty input and reports unparsed text", () => {
  assert.deepEqual(parseBillText(""), { items: [], unparsed: [], total: 0 });
  const result = parseBillText("hello world, 1 litre paal 30");
  assert.equal(result.items.length, 1);
  assert.equal(result.unparsed.length, 1);
  assert.equal(result.unparsed[0], "hello world");
});

test("formats rupees and builds polite Tanglish and Hinglish reminders", () => {
  assert.equal(formatRupees(150), "150");
  assert.equal(formatRupees(1250), "1,250");
  assert.equal(formatRupees(99.5), "99.50");

  const ta = buildReminderText("Karthik", 150, "tanglish");
  assert.match(ta, /Karthik/);
  assert.match(ta, /₹150/);
  assert.match(ta, /Vanakkam/);

  const hi = buildReminderText("Priya", 150, "hinglish");
  assert.match(hi, /Priya/);
  assert.match(hi, /₹150/);
  assert.match(hi, /Namaste/);
});

test("handles Indian comma-formatted amounts without breaking item separators", () => {
  const result = parseBillText("1 bag arisi ₹1,200, 1 tin ghee 1,500 rs, 500g paruppu 120");
  assert.equal(result.unparsed.length, 0);
  assert.equal(result.items.length, 3);
  assert.equal(result.items[0].price, 1200);
  assert.equal(result.items[0].lineTotal, 1200);
  assert.equal(result.items[1].price, 1500);
  assert.equal(result.items[1].lineTotal, 1500);
  assert.equal(result.items[2].quantity, 500);
  assert.equal(result.items[2].unit, "g");
  assert.equal(result.items[2].lineTotal, 60);
  assert.equal(result.total, 2760);

  const tight = parseBillText("1 kg rice 60,100g tea 80");
  assert.equal(tight.unparsed.length, 0);
  assert.equal(tight.items.length, 2);
  assert.equal(tight.items[0].price, 60);
  assert.equal(tight.items[1].quantity, 100);
  assert.equal(tight.items[1].unit, "g");
  assert.equal(tight.items[1].lineTotal, 8);
});

test("parses all demo sample bills and example chips cleanly", () => {
  const cases = [
    {
      text: "2 kg arisi @60, 1L paal 30, 500g paruppu 120, 2 packet biscuit 20 each",
      items: 4,
      total: 250,
    },
    {
      text: "do kilo chawal 60 rupaye, ek litre doodh 30, 500g daal 120, 2 packet biscuit 20 each",
      items: 4,
      total: 250,
    },
    {
      text: "2 kg arisi @60, 1L paal 30, arai kilo paruppu 120",
      items: 3,
      total: 210,
    },
    {
      text: "250g tea rs 80, 2 packet biscuit 20 each, 1 dozen muttai 72",
      items: 3,
      total: 132,
    },
    {
      text: "do kilo chawal 60 rupaye, ek litre doodh 30, aadha kilo daal 120",
      items: 3,
      total: 210,
    },
    {
      text: "500ml tel rs 160, 3 pkt maggi 14 each, dedh kilo pyaaz 40",
      items: 3,
      total: 182,
    },
  ];

  for (const c of cases) {
    const res = parseBillText(c.text);
    assert.equal(res.unparsed.length, 0, `unexpected unparsed in: ${c.text}`);
    assert.equal(res.items.length, c.items, `unexpected item count in: ${c.text}`);
    assert.equal(res.total, c.total, `unexpected total in: ${c.text}`);
  }
});

test("handles /- separators, + separators, mixed fractions, per kg after currency, rupaiye, wala, and multipliers", () => {
  const slashRes = parseBillText("2 kg rice 60/- 1 kg dal 120/-");
  assert.equal(slashRes.unparsed.length, 0);
  assert.equal(slashRes.items.length, 2);
  assert.equal(slashRes.items[0].item, "Rice");
  assert.equal(slashRes.items[0].lineTotal, 120);
  assert.equal(slashRes.items[1].item, "Dal");
  assert.equal(slashRes.items[1].lineTotal, 120);
  assert.equal(slashRes.total, 240);

  const plusRes = parseBillText("2 kg rice @ 60 + 1 kg dal @ 120");
  assert.equal(plusRes.unparsed.length, 0);
  assert.equal(plusRes.items.length, 2);
  assert.equal(plusRes.total, 240);

  const mixedFrac = parseBillText("1 1/2 kg sugar 44");
  assert.equal(mixedFrac.unparsed.length, 0);
  assert.deepEqual(mixedFrac.items[0], {
    item: "Sugar",
    quantity: 1.5,
    unit: "kg",
    price: 44,
    lineTotal: 66,
  });

  const perKgAfter = parseBillText("500 g dal 120 rupees per kg, 250 ml ghee rs 600 per litre");
  assert.equal(perKgAfter.unparsed.length, 0);
  assert.equal(perKgAfter.items[0].item, "Dal");
  assert.equal(perKgAfter.items[0].lineTotal, 60);
  assert.equal(perKgAfter.items[1].item, "Ghee");
  assert.equal(perKgAfter.items[1].lineTotal, 150);

  const rupaiyeRes = parseBillText("2 kg arisi 60 rupaiye");
  assert.equal(rupaiyeRes.unparsed.length, 0);
  assert.equal(rupaiyeRes.items[0].item, "Arisi");
  assert.equal(rupaiyeRes.items[0].price, 60);

  const walaRes = parseBillText("20 rupees wala 3 biscuit");
  assert.equal(walaRes.unparsed.length, 0);
  assert.equal(walaRes.items[0].item, "Biscuit");
  assert.equal(walaRes.items[0].quantity, 3);
  assert.equal(walaRes.items[0].price, 20);
  assert.equal(walaRes.items[0].lineTotal, 60);

  const multStar = parseBillText("2*10 biscuit, 3 x 15 soap");
  assert.equal(multStar.unparsed.length, 0);
  assert.equal(multStar.items.length, 2);
  assert.equal(multStar.items[0].item, "Biscuit");
  assert.equal(multStar.items[0].quantity, 2);
  assert.equal(multStar.items[0].price, 10);
  assert.equal(multStar.items[1].item, "Soap");
  assert.equal(multStar.items[1].quantity, 3);
  assert.equal(multStar.items[1].price, 15);
  assert.equal(multStar.total, 65);
});

test("security regression: prototype keys never leak as units", () => {
  const protoInputs = [
    "2 constructor 50",
    "2 toString 50",
    "2 __proto__ 50",
    "2 valueOf 50",
    "2 hasOwnProperty 50",
  ];
  for (const input of protoInputs) {
    const res = parseBillText(input);
    for (const item of res.items) {
      assert.equal(typeof item.unit, "string", `unit must be string for: ${input}`);
      assert.equal(item.unit, "piece", `unexpected unit for: ${input}`);
    }
  }
  const ctor = parseBillText("2 constructor 50");
  assert.equal(ctor.items.length, 1);
  assert.equal(ctor.items[0].unit, "piece");
  assert.equal(ctor.items[0].lineTotal, 100);
});

test("security regression: bounds pathological input length, segments, commas, and non-finite numbers", () => {
  const longInput = Array(200).fill("1 kg rice 50").join(", ");
  const longRes = parseBillText(longInput);
  assert.ok(longRes.items.length <= 100, "segment count should be capped at 100");

  const hugeCommas = "1," + Array(500).fill("234").join(",") + " bag arisi 50";
  const t0 = performance.now();
  const commaRes = parseBillText(hugeCommas);
  const elapsed = performance.now() - t0;
  assert.ok(elapsed < 200, `comma-heavy parse should stay fast, took ${elapsed}ms`);
  assert.ok(Array.isArray(commaRes.items));

  const validIndian = parseBillText("1 bag rice ₹1,20,000, 500g dal 120");
  assert.equal(validIndian.items.length, 2);
  assert.equal(validIndian.items[0].price, 120000);
  assert.equal(validIndian.items[1].lineTotal, 60);

  assert.equal(computeLineTotal(Infinity, "kg", 50), 0);
  assert.equal(computeLineTotal(2, "kg", Infinity), 0);
  assert.equal(computeLineTotal(-3, "kg", 50), 0);
  assert.equal(computeLineTotal(2, "kg", -50), 0);
  assert.equal(computeLineTotal(NaN, "g", 100), 0);
  assert.equal(formatRupees(Infinity), "0");
  assert.equal(formatRupees(NaN), "0");
});

test("BYO-key mode labels and honest local fallback", async () => {
  assert.equal(PARSE_MODE_LABELS.local, "Local parser (default, offline)");
  assert.equal(PARSE_MODE_LABELS.live, "Live LLM (BYO key)");

  const localRun = await parseBillWithMode("2 kg arisi 60", { mode: "local" });
  assert.equal(localRun.modeUsed, "local");
  assert.equal(localRun.provider, "Local parser (default, offline)");
  assert.equal(localRun.fallbackReason, null);
  assert.equal(localRun.result.total, 120);

  const missingKeyRun = await parseBillWithMode("2 kg arisi 60", {
    mode: "live",
    apiKey: "   ",
  });
  assert.equal(missingKeyRun.modeUsed, "local");
  assert.equal(missingKeyRun.provider, "Local parser (default, offline)");
  assert.match(missingKeyRun.fallbackReason, /no api key/i);
  assert.equal(missingKeyRun.result.total, 120);

  const errorRun = await parseBillWithMode("2 kg arisi 60", {
    mode: "live",
    apiKey: "sk-test-key-not-real",
    fetchFn: async () => ({ ok: false, status: 401 }),
  });
  assert.equal(errorRun.modeUsed, "local");
  assert.equal(errorRun.provider, "Local parser (default, offline)");
  assert.match(errorRun.fallbackReason, /401/);
  assert.ok(!errorRun.fallbackReason.includes("sk-test-key-not-real"));
  assert.equal(errorRun.result.total, 120);

  const liveRun = await parseBillWithMode("2 kg arisi 60", {
    mode: "live",
    apiKey: "sk-test-key-not-real",
    fetchFn: async (url, init) => {
      assert.equal(url, "https://api.openai.com/v1/chat/completions");
      assert.equal(init.headers.Authorization, "Bearer sk-test-key-not-real");
      return {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  items: [{ item: "Arisi", quantity: 500, unit: "g", price: 120 }],
                  unparsed: [],
                }),
              },
            },
          ],
        }),
      };
    },
  });
  assert.equal(liveRun.modeUsed, "live");
  assert.equal(liveRun.provider, "OpenAI · BYO key");
  assert.equal(liveRun.fallbackReason, null);
  assert.equal(liveRun.result.total, 60);
  assert.equal(liveRun.result.items[0].lineTotal, 60);

  const normalized = normalizeLlmBillResult({
    items: [{ item: "Dal", quantity: 250, unit: "g", price: 160 }],
    unparsed: ["bad"],
  });
  assert.deepEqual(normalized, {
    items: [{ item: "Dal", quantity: 250, unit: "g", price: 160, lineTotal: 40 }],
    unparsed: ["bad"],
    total: 40,
  });
});
