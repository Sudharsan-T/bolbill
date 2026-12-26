const test = require("node:test");
const assert = require("node:assert/strict");
const { parseBillText, buildReminderText, formatRupees } = require("../parser.js");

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
  const result = parseBillText("rendu kilo sakkarai 45 roobai, arai kilo paruppu 120");
  assert.equal(result.items.length, 2);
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
  assert.equal(result.total, 150);
});

test("supports Hinglish number words, dedh, dhai, and saat vs saath", () => {
  const result = parseBillText("dedh kilo cheeni 40 rupaye, dhai litre tel 100, saat packet biscuit saath");
  assert.equal(result.items.length, 3);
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
  assert.equal(result.total, 730);
});

test("supports gram, ml, packet, piece and currency symbols", () => {
  const result = parseBillText("250 gram tea rs 80, 500 ml oil ₹75, 3 piece soap 25/-");
  assert.equal(result.items.length, 3);
  assert.equal(result.items[0].unit, "g");
  assert.equal(result.items[0].price, 80);
  assert.equal(result.items[1].unit, "ml");
  assert.equal(result.items[1].price, 75);
  assert.equal(result.items[2].unit, "piece");
  assert.equal(result.items[2].price, 25);
  assert.equal(result.items[2].lineTotal, 75);
});

test("supports item before quantity and connector words", () => {
  const result = parseBillText("arisi 2 kilo 60 aur paal 1 litre 30");
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].item, "Arisi");
  assert.equal(result.items[0].quantity, 2);
  assert.equal(result.items[0].price, 60);
  assert.equal(result.items[1].item, "Paal");
  assert.equal(result.items[1].quantity, 1);
  assert.equal(result.items[1].price, 30);
  assert.equal(result.total, 150);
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
